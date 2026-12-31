# mapa del planeta para el mundo abierto: relieve, costa, climas, luces de noche y países
import json,numpy as np,base64,io,os
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
W,H=2048,1024;S='/tmp/wa/'
def topo(f,obj):
    d=json.load(open(f));tr=d['transform'];sc,tl=tr['scale'],tr['translate'];A=[]
    for a in d['arcs']:
        x=y=0;L=[]
        for p in a:x+=p[0];y+=p[1];L.append((x*sc[0]+tl[0],y*sc[1]+tl[1]))
        A.append(L)
    def ring(r):
        L=[]
        for i in r:
            q=A[i] if i>=0 else A[~i][::-1];L+=q if not L else q[1:]
        return L
    out=[]
    for g in d['objects'][obj]['geometries']:
        P=[]
        if g['type']=='Polygon':P=[g['arcs']]
        elif g['type']=='MultiPolygon':P=g['arcs']
        out.append((g.get('id'),g.get('properties',{}).get('name'),[[ring(r) for r in p] for p in P]))
    return out
K=2
def pinta(geos,w,h,val,modo='L'):
    im=Image.new(modo,(w,h),0);d=ImageDraw.Draw(im)
    for i,(id_,n,P) in enumerate(geos):
        v=val(i,id_,n)
        if n=='Antarctica':
            q=max((r for p in P for r in p),key=len);q=[a for a in q if a[1]>-89];q=sorted(q,key=lambda a:a[0]);top={}
            for x,y in q:top[round(x)]=max(top.get(round(x),-90),min(y,-60))
            L=sorted(top.items());d.polygon([(0,h),*[((x+180)/360*w,(90-y)/180*h) for x,y in L],(w,h)],fill=v);continue
        for p in P:
            def f(r,o=0):
                L=[];px=None;k=0
                for x,y in r:
                    if px is not None:
                        if x-px>180:k-=360
                        elif x-px<-180:k+=360
                    px=x;L.append((x+k,y))
                if abs(L[0][0]-L[-1][0])>180:L+= [(L[-1][0],-90),(L[0][0],-90)]
                return [((x+180+o)/360*w,(90-y)/180*h) for x,y in L]
            xs=[q[0] for q in f(p[0])]
            for o in ([0]+([360] if min(xs)<0 else [])+([-360] if max(xs)>w else [])):
                d.polygon(f(p[0],o),fill=v)
            for r in p[1:]:
                if len(r)>2:d.polygon(f(r),fill=0)
    return im
C=topo(S+'node_modules/world-atlas/countries-50m.json','countries')
m=pinta(C,W*K,H*K,lambda *a:255);M=np.asarray(m.resize((W,H),Image.BOX))/255.
land=M>.5
# distancia a la costa en grados, corregida por la latitud
lat=(np.arange(H)+.5)/H*180-90;cs=np.maximum(.12,np.cos(np.radians(lat)))
def dist(b):
    # tres copias en horizontal para que no haya costura; el ancho se corrige por franjas
    t=np.concatenate([b[:,-200:],b,b[:,:200]],1);D=np.full(b.shape,99.)
    for k in range(0,H,64):
        c=cs[min(H-1,k+32)];y0,y1=max(0,k-120),min(H,k+184);d=N.distance_transform_edt(t[y0:y1],sampling=(1,c));D[k:k+64]=d[k-y0:k-y0+64,200:200+W]
    return D*180/H
dl,dw=dist(land),dist(~land);sd=np.where(land,dl,-dw)
sd=N.gaussian_filter(sd,1.0,mode=('nearest','wrap'))
costa=np.clip(.5+np.sign(sd)*np.sqrt(np.abs(sd)/9.)*.5,0,1)
# relieve
e=np.asarray(Image.open(S+'tg/package/example/img/earth-topology.png').convert('L')).astype(float)/255
print('relieve',e.min(),e.max(),np.percentile(e[land],[5,50,90,99]))
base=np.percentile(e[land],3);e=np.clip(e-base,0,None);e/=np.percentile(e[land],99.7)
e=np.clip(e,0,1.15);e=np.clip(e-.52*N.gaussian_filter(e,11,mode=('nearest','wrap')),0,None);e/=np.percentile(e[land],99.6);e=np.clip(e,0,1.1);e=N.gaussian_filter(e,.8,mode=('nearest','wrap'))
hh=np.clip(np.power(e,.80),0,1)*np.clip(dl/1.2,0,1)*land
# climas a partir de la foto de la NASA
b=np.asarray(Image.open(S+'tg/package/example/img/earth-blue-marble.jpg').convert('RGB').resize((W,H),Image.BOX)).astype(float)/255
mx,mn=b.max(2),b.min(2);sat=(mx-mn)/(mx+1e-3);R,G_,B=b[...,0],b[...,1],b[...,2]
ice=np.clip((mn-.52)*4,0,1)*np.clip((.35-sat)*6,0,1)
arid=np.clip((R-B-.10)*5,0,1)*np.clip((mx-.30)*4,0,1)
verde=np.clip((G_-R+.02)*14,0,1)*np.clip((.55-mx)*4,0,1)
La=lat[:,None]*-1
ice=np.maximum(ice,(La<-62)*1.);ice=np.maximum(ice,np.clip((La-72)/5,0,1)*.9)
def suave(a,s):
    w=N.gaussian_filter(land.astype(float),s,mode=('nearest','wrap'))+1e-3
    return np.clip(N.gaussian_filter(a*land,s,mode=('nearest','wrap'))/w,0,1)
clima=np.stack([suave(arid,1.6),suave(verde,1.6),suave(ice,1.2)],2)
n=np.asarray(Image.open(S+'tg/package/example/img/earth-night.jpg').convert('RGB').resize((W,H),Image.BOX)).astype(float)/255
luz=np.clip((n[...,0]*.6+n[...,1]*.4-.075-.07*arid)*2.8,0,1)*land*(ice[...]<.5)
luz=N.gaussian_filter(luz,.6)
# países
from babel import Locale
from babel.core import get_global
es=Locale('es').territories;al=get_global('territory_aliases');nom=['Océano']
for id_,nn,P in C:
    a2=None
    if id_ and str(id_).zfill(3) in al:a2=al[str(id_).zfill(3)][0]
    t=es.get(a2) if a2 else None
    if not t:print('sin nombre',id_,nn)
    nom.append(t or nn)
ids=np.asarray(pinta(C,W,H,lambda i,a,b:i+1));print('países',len(nom),ids.max())
def sv(a,f,q=None,wh=None):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    if wh:im=im.resize(wh,Image.LANCZOS)
    im.save(f,**({'quality':q,'method':6} if q else {'optimize':True}));print(f,os.path.getsize(f))
sv(hh,'h.webp',86);sv(costa,'c.webp',88);sv(clima,'b.webp',84,(1024,512));sv(luz,'n.webp',78)
im=Image.fromarray(ids.astype(np.uint8)).resize((1024,512),Image.NEAREST);im.save('p.png',optimize=True);print('p',os.path.getsize('p.png'))
u=lambda f:'data:image/'+('png' if f.endswith('png') else 'webp')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
open('/home/claude/z/src/tierradat.js','w').write('/* mapa del planeta: hecho con relieve y luces de la NASA y costas de Natural Earth (dominio público) */\nexport const TD='+json.dumps({k:u(f) for k,f in dict(h='h.webp',c='c.webp',b='b.webp',n='n.webp',p='p.png').items()})+';\nexport const PAIS='+json.dumps(nom,ensure_ascii=False)+';\n')
v=np.zeros((H,W,3));v[...]=[.1,.35,.7];v=np.where(land[...,None],clima[...,[0]]*[.9,.75,.45]+clima[...,[1]]*[.2,.55,.2]+clima[...,[2]]+.1+hh[...,None]*.3,v+costa[...,None]*.4)
Image.fromarray((np.clip(v,0,1)*255).astype(np.uint8)).save('/tmp/tierra.jpg')
Image.fromarray((np.clip(np.concatenate([hh,luz],1),0,1)*255).astype(np.uint8)).resize((2048,512)).save('/tmp/tierra2.jpg')
