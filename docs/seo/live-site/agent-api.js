// Machine-readable discovery for agents: RFC 9727 API catalog, an OpenAPI
// description of the site's public read-only endpoints, their docs, a health
// endpoint and /auth.md. Everything described here already exists; nothing
// here offers accounts, keys or write access.

const SITE = "https://www.ecbtechkenya.com";

export const API_CATALOG = {
  linkset: [
    {
      anchor: `${SITE}/api`,
      "service-desc": [{ href: `${SITE}/api/openapi.json`, type: "application/vnd.oai.openapi+json" }],
      "service-doc": [
        { href: `${SITE}/api/docs`, type: "text/html" },
        { href: `${SITE}/llms.txt`, type: "text/plain" },
      ],
      status: [{ href: `${SITE}/api/health`, type: "application/json" }],
    },
  ],
};

export const OPENAPI = {
  openapi: "3.1.0",
  info: {
    title: "ECB Technologies public catalogue API",
    version: "1.0.0",
    description:
      "Read-only, public access to ECB Technologies' (Nairobi CBD) product catalogue, prices and buying guides, as JSON and Markdown. No authentication, no keys. Prices in Kenya shillings (KSh). To buy, a person uses the website checkout.",
    contact: { name: "ECB Technologies", url: `${SITE}/contact` },
  },
  servers: [{ url: SITE }],
  paths: {
    "/api/health": {
      get: {
        summary: "Service health",
        operationId: "getHealth",
        responses: { 200: { description: "Service status", content: { "application/json": { schema: { $ref: "#/components/schemas/Health" } } } } },
      },
    },
    "/api/md/_catalog": {
      get: {
        summary: "Index of every page and product, with Markdown and HTML addresses",
        operationId: "getCatalog",
        responses: { 200: { description: "Catalogue index", content: { "application/json": { schema: { $ref: "#/components/schemas/Catalog" } } } } },
      },
    },
    "/item/{slug}.md": {
      get: {
        summary: "One product as Markdown: name, price in KSh, availability, specifications",
        operationId: "getProductMarkdown",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" }, description: "Product address from the catalogue index" }],
        responses: {
          200: { description: "Product page", content: { "text/markdown": { schema: { type: "string" } } } },
          301: { description: "The product moved; follow Location" },
          404: { description: "Unknown product" },
        },
      },
    },
    "/guides/pages.json": {
      get: {
        summary: "All buying guides (laptops and phones) with titles, sections, FAQs and listed products",
        operationId: "getGuides",
        responses: { 200: { description: "Guides", content: { "application/json": { schema: { type: "object" } } } } },
      },
    },
    "/llms.txt": {
      get: {
        summary: "Site overview for language models (llms.txt)",
        operationId: "getLlmsTxt",
        responses: { 200: { description: "Overview", content: { "text/plain": { schema: { type: "string" } } } } },
      },
    },
    "/llms-full.txt": {
      get: {
        summary: "Full site content for language models",
        operationId: "getLlmsFullTxt",
        responses: { 200: { description: "Full content", content: { "text/plain": { schema: { type: "string" } } } } },
      },
    },
  },
  components: {
    schemas: {
      Health: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["ok", "degraded"] },
          products: { type: "integer", description: "Products in the live catalogue" },
          checked: { type: "string", format: "date-time" },
        },
      },
      Catalog: {
        type: "object",
        properties: {
          site: { type: "string" },
          generated: { type: "string", format: "date-time" },
          count: { type: "integer" },
          routes: { type: "array", items: { type: "object", properties: { markdown: { type: "string" }, html: { type: "string" } } } },
        },
      },
    },
  },
};

export const API_DOCS_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Public catalogue API | ECB Technologies</title><meta name="description" content="Read-only JSON and Markdown endpoints for ECB Technologies' product catalogue, prices and buying guides. No authentication required."><meta name="robots" content="noindex, follow"><link rel="canonical" href="${SITE}/api/docs"><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 16px;line-height:1.55;color:#1a2840}code{background:#f2f4f8;padding:1px 5px;border-radius:4px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e3e8f0;padding:6px 8px;text-align:left;vertical-align:top}</style></head><body>
<h1>ECB Technologies public catalogue API</h1>
<p>Read-only access to the product catalogue, live prices (KSh) and buying guides of ECB Technologies, Iconic Business Plaza, Moi Avenue, Nairobi CBD. No sign-up, keys or authentication. To buy, a person uses the website checkout.</p>
<table><tr><th>Endpoint</th><th>Returns</th></tr>
<tr><td><code>GET /api/md/_catalog</code></td><td>JSON index of every page and product, with Markdown and HTML addresses</td></tr>
<tr><td><code>GET /item/{slug}.md</code></td><td>One product as Markdown: name, price, availability, specs (301 if the product moved)</td></tr>
<tr><td><code>GET /{any page}.md</code></td><td>Any page as Markdown (also with <code>Accept: text/markdown</code>)</td></tr>
<tr><td><code>GET /guides/pages.json</code></td><td>All laptop and phone buying guides as JSON</td></tr>
<tr><td><code>GET /llms.txt</code>, <code>/llms-full.txt</code></td><td>Site overview and full content for language models</td></tr>
<tr><td><code>GET /api/health</code></td><td>Service status</td></tr></table>
<p>Machine-readable: <a href="/api/openapi.json">OpenAPI description</a>, <a href="/.well-known/api-catalog">API catalog</a> (RFC 9727), <a href="/auth.md">auth.md</a>.</p>
<p>Please identify your client in the User-Agent header and respect <a href="/robots.txt">robots.txt</a>. Questions: <a href="/contact">contact us</a> or WhatsApp 0717 040 531.</p>
</body></html>`;

export const AUTH_MD = `# ECB Technologies auth.md

How AI agents and automated clients get access to ECB Technologies (www.ecbtechkenya.com), a laptop and phone shop in Nairobi CBD, Kenya.

## Audience

AI agents, assistants, crawlers and scripts that read the product catalogue, prices and buying guides.

## Registration

No registration is needed. There is no agent registration endpoint, no API keys, no OAuth and no client credentials: every endpoint below is public and read-only, so agents use them anonymously.

## Supported methods

- **Anonymous public access** (the only method): send plain HTTPS GET requests with no credentials.

## Endpoints

- \`GET ${SITE}/api/md/_catalog\`: JSON index of every page and product.
- \`GET ${SITE}/item/{slug}.md\`: one product as Markdown (price in KSh, availability, specs).
- \`GET ${SITE}/guides/pages.json\`: buying guides as JSON.
- \`GET ${SITE}/llms.txt\` and \`/llms-full.txt\`: site overview and full content.
- \`GET ${SITE}/api/health\`: service status.

Descriptions: [OpenAPI](${SITE}/api/openapi.json), [API catalog (RFC 9727)](${SITE}/.well-known/api-catalog), [docs](${SITE}/api/docs).

## Credential use

None. Do not send passwords, tokens or cookies. Agents must not create customer accounts, sign in, or place orders on a person's behalf without that person: purchases are made by a person at checkout (customer account at ${SITE}/user/register; payment by M-Pesa or card through Paystack, or pay on delivery within Nairobi; courier delivery outside Nairobi takes 1-2 days).

## Etiquette

Identify your client in the User-Agent header, follow ${SITE}/robots.txt, and keep request rates modest.

## Contact

ECB Technologies, Iconic Business Plaza, 3rd floor, room T12, Moi Avenue, Nairobi CBD. WhatsApp 0717 040 531. ${SITE}/contact
`;
