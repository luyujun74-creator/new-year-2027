import base64,io,pathlib,sys,json
from fontTools import subset
from fontTools.ttLib import TTFont
r=pathlib.Path(__file__).parent;h=(r/'index.src.html').read_text();j=(r/'main.js').read_text()
ch={c for c in h+j if ord(c)>0x2000}|set(map(chr,range(32,127)))
f=TTFont(sys.argv[1]);o=subset.Options();o.flavor='woff2';o.hinting=False;o.layout_features=['kern'];s=subset.Subsetter(o);s.populate(text=''.join(ch));s.subset(f);b=io.BytesIO();f.flavor='woff2';f.save(b)
t=h.replace('@@JS@@',j.replace('@@BULBS@@',(r/'bulbs.json').read_text())).replace('@@FONT@@',base64.b64encode(b.getvalue()).decode());(r.parent/'index.html').write_text(t);print(len(b.getvalue()),'font',len(t.encode()),'page')
