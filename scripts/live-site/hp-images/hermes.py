"""HP Catalog Service API (Hermes) client.

Follows HP's "HP Hermes API PROD - External Access" guide (May 2026) and the
"HP Product Content API (Hermes) Overview" (v2.0, June 2026):

- OAuth 2.0 client credentials: POST https://core.api.hp.com/hpid/oauth/v1/token
  with Basic auth (client ID / secret), grant_type=client_credentials,
  scope=hermes.pdb.api. Tokens last ~899 s; we reuse one until 60 s before expiry.
- Content: POST https://hpit-gw.hpcloud.hp.com/generic-router/api/hermes/<endpoint>
  with a Bearer token and a JSON body {sku: [...], countryCode, languageCode,
  layoutName, requestor}.
- HP's rules: the calling server's IP must be whitelisted by hermesapi@hp.com;
  caching is mandatory; 1-2 SKUs per call is ideal (10 max); simultaneous calls
  are capped (e.g. 25). This client sends ONE SKU per call, runs calls one after
  another, caches every response on disk for 30 days and backs off on 429/5xx.

Credentials come only from the environment (never stored in the repo):
  HP_HERMES_CLIENT_ID, HP_HERMES_CLIENT_SECRET, HP_HERMES_REQUESTOR
Optional: HP_HERMES_COUNTRY (default US), HP_HERMES_LANGUAGE (EN),
  HP_HERMES_LAYOUT (All-Specs), HP_HERMES_ENDPOINT (productcontent).
"""
import base64
import hashlib
import json
import os
import time
from pathlib import Path

import requests

TOKEN_URL = "https://core.api.hp.com/hpid/oauth/v1/token"
API_ROOT = "https://hpit-gw.hpcloud.hp.com/generic-router/api/hermes"
CACHE_DIR = Path(__file__).parent / "data" / "api-cache"
CACHE_DAYS = 30
MIN_GAP_S = 1.0  # at most ~1 call per second, one at a time


class HermesNotConfigured(RuntimeError):
    pass


class Hermes:
    def __init__(self):
        self.client_id = os.environ.get("HP_HERMES_CLIENT_ID", "")
        self.secret = os.environ.get("HP_HERMES_CLIENT_SECRET", "")
        self.requestor = os.environ.get("HP_HERMES_REQUESTOR", "")
        self.country = os.environ.get("HP_HERMES_COUNTRY", "US")
        self.language = os.environ.get("HP_HERMES_LANGUAGE", "EN")
        self.layout = os.environ.get("HP_HERMES_LAYOUT", "All-Specs")
        self.endpoint = os.environ.get("HP_HERMES_ENDPOINT", "productcontent")
        self._token = None
        self._token_exp = 0.0
        self._last_call = 0.0
        self.session = requests.Session()
        self.session.headers["User-Agent"] = "ECB-Technologies-HP-content/1.0"

    @property
    def configured(self):
        return bool(self.client_id and self.secret and self.requestor)

    def require(self):
        if not self.configured:
            raise HermesNotConfigured(
                "HP Catalog Service API credentials are not set (HP_HERMES_CLIENT_ID, "
                "HP_HERMES_CLIENT_SECRET, HP_HERMES_REQUESTOR). See README.md: register at "
                "developers.hp.com, request the Hermes API group, and have hermesapi@hp.com "
                "whitelist the IP address of the machine that runs this script."
            )

    def token(self):
        self.require()
        if self._token and time.time() < self._token_exp - 60:
            return self._token
        basic = base64.b64encode(f"{self.client_id}:{self.secret}".encode()).decode()
        r = self.session.post(
            TOKEN_URL,
            headers={"Authorization": f"Basic {basic}"},
            data={"grant_type": "client_credentials", "scope": "hermes.pdb.api"},
            timeout=30,
        )
        if r.status_code in (401, 403):
            raise PermissionError(f"HP token request refused ({r.status_code}): check the credentials and IP whitelisting.")
        r.raise_for_status()
        j = r.json()
        self._token = j["access_token"]
        self._token_exp = time.time() + int(j.get("expires_in", 899))
        return self._token

    def _cache_path(self, endpoint, sku):
        key = f"{endpoint}|{self.layout}|{self.country}|{self.language}|{sku.upper()}"
        return CACHE_DIR / (hashlib.sha256(key.encode()).hexdigest()[:24] + ".json")

    def content(self, sku, endpoint=None, refresh=False):
        """Content for ONE SKU. Returns (json, meta) where meta has the request
        details and retrieval time. Cached for CACHE_DAYS (HP requires caching)."""
        endpoint = endpoint or self.endpoint
        cp = self._cache_path(endpoint, sku)
        if not refresh and cp.exists() and time.time() - cp.stat().st_mtime < CACHE_DAYS * 86400:
            c = json.loads(cp.read_text())
            return c["response"], c["meta"]
        self.require()
        body = {
            "sku": [sku],
            "countryCode": self.country,
            "languageCode": self.language,
            "layoutName": self.layout,
            "requestor": self.requestor,
        }
        url = f"{API_ROOT}/{endpoint}"
        for attempt in range(5):
            wait = self._last_call + MIN_GAP_S - time.time()
            if wait > 0:
                time.sleep(wait)
            self._last_call = time.time()
            r = self.session.post(url, json=body, headers={"Authorization": f"Bearer {self.token()}"}, timeout=60)
            if r.status_code == 401 and attempt == 0:
                self._token = None  # expired early: get a new token once
                continue
            if r.status_code in (429, 500, 502, 503, 504):
                time.sleep(float(r.headers.get("Retry-After") or 2 ** (attempt + 1)))
                continue
            if r.status_code == 403:
                raise PermissionError("HP API refused the call (403): the calling IP is probably not whitelisted.")
            r.raise_for_status()
            meta = {
                "endpoint": url,
                "sku": sku,
                "countryCode": self.country,
                "languageCode": self.language,
                "layoutName": self.layout,
                "retrieved": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            }
            resp = r.json()
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            cp.write_text(json.dumps({"meta": meta, "response": resp}))
            return resp, meta
        raise RuntimeError(f"HP API kept failing for {sku} after retries")
