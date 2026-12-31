import subprocess,base64,gzip,sys
r=subprocess.run(['npx','esbuild','src/entry.js','--bundle','--minify','--format=iife','--target=es2020','--outfile=out/game.js','--log-level=warning','--loader:.webp=dataurl','--loader:.woff2=dataurl'],capture_output=True,text=True)
print(r.stderr[:3000]);
if r.returncode: sys.exit(1)
js=open('out/game.js','rb').read();z=base64.b64encode(gzip.compress(js,9)).decode();m=base64.b64encode(open('out/models.gz','rb').read()).decode()
snd=base64.b64encode(open('out/sonidos.mp3','rb').read()).decode();import glob;qs='\n'.join(open(f,encoding='utf8').read().strip() for f in sorted(glob.glob('trivia/*.txt')));assert '</' not in qs
def pag(jg,tit,Q,X):
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+tit+'</title></head><body style="background:#0a0812"><script>window.JGO="'+jg+'"</script>'+('<script type="text/plain" id="q">\n'+Q+'\n</script>' if Q else '')+('<script type="text/plain" id="t">'+X+'</script>' if X else '')+''+'<script type="text/plain" id="a">'+snd+'</script><script type="text/plain" id="m">'+m+'</script><script type="text/plain" id="c">'+z+'</script><script>(async()=>{const e=document.getElementById("c"),s=atob(e.textContent),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);e.remove();try{const t=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text();const k=document.createElement("script");k.textContent=t;document.body.append(k)}catch(x){document.body.innerHTML="<p style=\\"color:#fff;font:18px Arial;padding:40px\\">Este navegador es demasiado antiguo para el juego. Actualiza Firefox, Chrome o Safari.</p>"}})()</script></body></html>'
h=pag('k','Fight Kombat',qs,'')
if 'todo' in sys.argv:
 open('out/Futbol y basquet.html','w').write(pag('dep','Fútbol y básquet','',''));open('out/Boxeo.html','w').write(pag('box','Boxeo','',''))
open('out/Fight Kombat.html','w').write(h);print('js',len(js),'gz64',len(z),'models64',len(m),'total',len(h.encode()))
