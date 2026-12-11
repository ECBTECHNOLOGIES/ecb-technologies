# usage: webpage_gal.py spec.json picks_out.json sheetprefix
# spec: {key: {"url": page, "re": regex capturing image url (group 1 = path), "pre": prefix to build full-size url, "post": suffix, "max": n}}
import json,re,sys,urllib.request,gzip,subprocess
spec=json.load(open(sys.argv[1])); groups={}
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
for k,s in spec.items():
    try:
        req=urllib.request.Request(s['url'],headers={'User-Agent':UA,'Accept-Language':'en-US'})
        b=urllib.request.urlopen(req,timeout=60).read()
        if b[:2]==b'\x1f\x8b': b=gzip.decompress(b)
        h=b.decode('utf8','ignore')
    except Exception as e: print('PAGEFAIL',k,e); continue
    seen=[]
    for m in re.finditer(s['re'],h):
        u=s.get('pre','')+m.group(1)+s.get('post','')
        if u not in seen: seen.append(u)
    groups[k]=seen[:s.get('max',10)]; print(k,len(groups[k]))
json.dump(groups,open(sys.argv[1]+'.urls','w'))
subprocess.run(['python3','dl_urls.py',sys.argv[1]+'.urls',sys.argv[2],sys.argv[3]])
