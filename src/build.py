import pathlib
r=pathlib.Path(__file__).parent
js=(r/'main.js').read_text().replace('@@HZ@@',(r/'hz.json').read_text())
o=(r/'index.src.html').read_text().replace('@@JS@@',js);(r.parent/'index.html').write_text(o);print(len(o.encode()),'bytes')
