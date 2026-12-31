import json,base64,re,sys
OUT='index.html'
d=json.load(open('out/digits.json')); pick=sys.argv[1] if len(sys.argv)>1 else 'league'
s=d[pick]; dig={k:{'d':v['d'],'b':v['b']} for k,v in s.items()}; dig['h']=s['2']['b'][3]
js=open('src/main.js').read().replace('@@DIGITS@@',json.dumps(dig,separators=(',',':')))
plain=open('src/plain.js').read() if __import__('os').path.exists('src/plain.js') else ''
js=js.replace('@@PLAIN@@',plain)
h=open('src/index.src.html').read()
words=re.findall(r"var DATE='(.*?)'",js)[0],*re.findall(r"'([^']+[。])'",js)
html=h.replace('@@FONT@@',base64.b64encode(open('out/glass.woff','rb').read()).decode()).replace('@@WORDS@@',''.join(words)).replace('@@JS@@',js)
open(OUT,'w').write(html); print(len(html.encode()),'bytes',words)
