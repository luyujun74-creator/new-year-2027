"""取出文案用字的笔画中线（真实笔顺），压缩成整数折线"""
import json,sys,pathlib
text=sys.argv[1];out={}
for c in dict.fromkeys(text):
    f=pathlib.Path('hz/package')/f'{c}.json'
    if f.exists(): out[c]=[[v for p in s for v in (round(p[0]/4),round((900-p[1])/4))] for s in json.loads(f.read_text())['medians']]
    else: print('missing',repr(c))
pathlib.Path('src/hz.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(len(out),'chars',len(json.dumps(out)),'bytes')
