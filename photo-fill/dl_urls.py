# usage: dl_urls.py groups.json picks_out.json sheetprefix   groups: {name:[url,...]}
import json,os,hashlib,sys,concurrent.futures as cf
from normalize import fetch,square,save
from PIL import Image,ImageDraw
groups=json.load(open(sys.argv[1])); out=sys.argv[2]; pre=sys.argv[3]
picks=json.load(open(out)) if os.path.exists(out) else {}
os.makedirs('img/web',exist_ok=True)
def one(u):
    fn='img/web/'+hashlib.md5(u.encode()).hexdigest()[:12]+'.jpg'
    if not os.path.exists(fn):
        try: img,_=square(fetch(u)); save(img,fn)
        except Exception as e: print('FAIL',u,str(e)[:80]); return None
    return fn
for n,urls in groups.items():
    with cf.ThreadPoolExecutor(6) as ex: files=list(ex.map(one,urls))
    picks[n]={'source':'web','images':urls,'files':files}
json.dump(picks,open(out,'w'),indent=1)
S=140; names=list(groups)
for k in range(0,len(names),6):
    grp=names[k:k+6]; W=Image.new('RGB',(S*12,S*len(grp)),'white'); d=ImageDraw.Draw(W)
    for r,n in enumerate(grp):
        for c,f in enumerate(picks[n]['files'][:12]):
            if f:
                im=Image.open(f); W.paste(im.resize((S,S)),(c*S,r*S)); d.text((c*S+3,r*S+S-12),f'{c} {min(im.size)}',fill='blue')
        d.text((3,r*S+3),n,fill='red')
    W.save(f'/private/tmp/claude-501/s/486835978267/scratchpad/{pre}_{k//6}.jpg',quality=80)
print('ok')
