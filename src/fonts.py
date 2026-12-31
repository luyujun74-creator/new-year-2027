import json,base64,io,sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
chars=set("0123456789月日星期五炫楠姐，元旦快乐。祝你新一年事事顺手假先挑三天写进历体检早点约别拖到底想吃的那家店就去捏住帘子拉平往边上 ")
f=TTFont('fonts/NotoSansSC.ttf')
o=subset.Options(); o.layout_features=['kern','palt','halt']; o.name_IDs=[0,1,2,13,14]; o.notdef_outline=True; o.hinting=False
s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f)
f=instancer.instantiateVariableFont(f,{'wght':500})
f.flavor='woff'; b=io.BytesIO(); f.save(b); open('out/glass.woff','wb').write(b.getvalue())
print('woff',len(b.getvalue()),'glyphs',len(f.getGlyphOrder()))
res={}
for name,file,w in [('sofia','fonts/SofiaXC.ttf',500),('barlow','fonts/BarlowC.ttf',None)]:
    t=TTFont(file)
    if w: t=instancer.instantiateVariableFont(t,{'wght':w})
    gs=t.getGlyphSet(); cm=t.getBestCmap(); d={}
    for ch in '207':
        g=cm[ord(ch)]; p=SVGPathPen(gs,ntos=lambda v:str(round(v))); gs[g].draw(p); bp=BoundsPen(gs); gs[g].draw(bp)
        d[ch]={'d':p.getCommands(),'b':[round(v) for v in bp.bounds],'a':gs[g].width}
    res[name]=d; print(name,{k:(v['b'],v['a']) for k,v in d.items()})
json.dump(res,open('out/digits.json','w'))
