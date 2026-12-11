# usage: sheet.py picks.json prefix key1 key2 ...
import json,sys
from PIL import Image,ImageDraw
p=json.load(open(sys.argv[1])); names=sys.argv[3:] or list(p); S=140
for k in range(0,len(names),6):
    grp=names[k:k+6]; W=Image.new('RGB',(S*12,S*len(grp)),'white'); d=ImageDraw.Draw(W)
    for r,n in enumerate(grp):
        for c,f in enumerate([x for x in p[n]['files']][:12]):
            if f: im=Image.open(f); W.paste(im.resize((S,S)),(c*S,r*S)); d.text((c*S+3,r*S+S-12),f'{c} {min(im.size)}',fill='blue')
        d.text((3,r*S+3),n,fill='red')
    W.save(f'/private/tmp/claude-501/s/486835978267/scratchpad/{sys.argv[2]}_{k//6}.jpg',quality=80)
