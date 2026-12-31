# Amaris: el mundo propio del juego. Continentes inventados, cordilleras, ríos, lagos, climas, luces y regiones
import numpy as np,json,base64,os,io,sys
from PIL import Image
from scipy import ndimage as N
W,H=2048,1024;rg=np.random.default_rng(77)
la=(90-(np.arange(H)+.5)/H*180);lo=((np.arange(W)+.5)/W*360-180);LA,LO=np.meshgrid(np.radians(la),np.radians(lo),indexing='ij')
P=np.stack([np.cos(LA)*np.sin(LO),np.sin(LA),np.cos(LA)*np.cos(LO)],-1).astype(np.float32)
def D(a,b):a,b=np.radians(a),np.radians(b);return np.array([np.cos(a)*np.sin(b),np.sin(a),np.cos(a)*np.cos(b)],np.float32)
# ruido suave en la esfera
G=rg.random((64,64,64)).astype(np.float32)
def ruido(f,s=0):
    q=(P*f+[s*7.3+31.,s*3.1+17.,s*5.7+23.])%64;i=np.floor(q).astype(int);u=q-i;u=u*u*(3-2*u);j=(i+1)%64;x,y,z=i[...,0],i[...,1],i[...,2];X,Y,Z=j[...,0],j[...,1],j[...,2];a,b,c=u[...,0],u[...,1],u[...,2]
    l=lambda p,q_,k:p+(q_-p)*k
    return l(l(l(G[x,y,z],G[X,y,z],a),l(G[x,Y,z],G[X,Y,z],a),b),l(l(G[x,y,Z],G[X,y,Z],a),l(G[x,Y,Z],G[X,Y,Z],a),b),c)
def fbm(f,s=0,o=5):
    r=0;A=.5;T=0
    for k in range(o):r=r+A*ruido(f*2**k,s+k*1.7);T+=A;A*=.5
    return r/T
# ---- geografía: una espiral de tierra que cambia de clima a lo largo del brazo, una media luna, un atolón y una pinza ----
def desde(a,b,r,ru):
    """punto a r grados de (a,b) con rumbo ru"""
    a,b,r,ru=map(np.radians,(a,b,r,ru));y=np.arcsin(np.sin(a)*np.cos(r)+np.cos(a)*np.sin(r)*np.cos(ru));x=b+np.arctan2(np.sin(ru)*np.sin(r)*np.cos(a),np.cos(r)-np.sin(a)*np.sin(y));return float(np.degrees(y)),float((np.degrees(x)+180)%360-180)
CE=(12,5)
def sp(s,o=0):
    """punto de la espiral: s de 0 (corazón) a 1 (punta helada); o = grados hacia fuera"""
    return desde(*CE,9.5+41*s+o,234+486*s)
def tramo(s0,s1,n,w0,w1):return [(*sp(s0+(s1-s0)*i/(n-1)),w0+(w1-w0)*i/(n-1),1,0) for i in range(n)]
luna=lambda t,o=0:desde(8,-168,25+o,205+150*t)   # t de 0 a 1: de la punta sur a la norte, por el oeste
R={ # nombre: (manchas, árido, verde, hielo)
'Tierra de los Faroles':([(12,5,7.5,1,0)]+tramo(.0,.18,6,7.0,7.6),.08,.50,0),
'Costa Dorada':(tramo(.22,.40,7,7.6,8.2),.34,.32,0),
'Selvaverde':(tramo(.44,.53,5,8.4,9.0),.02,.90,0),
'Arenal':(tramo(.57,.70,6,9.2,9.4),.92,.06,0),
'Tierras de Jade':(tramo(.74,.86,6,9.4,9.4),.10,.58,0),
'Norte Blanco':(tramo(.90,1.0,5,9.2,7.6),.0,.36,.95),
'Brumaria':([(*luna(t),5.0+6.0*np.sin(np.pi*(t*.86+.10)),1,0) for t in np.linspace(0,.84,9)],.06,.55,0),
'Isla Ceniza':([(*luna(1.06),5.4,1.2,30)],.12,.10,.30),
'El Atolón':([(*desde(-40,-98,17,k*40+8),3.0+1.5*((k*5)%3)/2,1.2,k*37) for k in range(9)],.16,.60,0),
'La Pinza':([(*desde(-40,104,12,q),4.6+1.2*np.sin(np.radians(q)*.5),1.1,0) for q in(60,95,130,165,200,235,270,300)],.30,.42,0),
'Las Agujas':([(56,78,3.6,1.6,20),(48,90,3.0,1.7,30),(40,101,2.7,1.7,40),(31,111,2.4,1.7,40),(22,120,2.1,1.6,50)],.04,.44,.35),
'Témpano Mayor':([(-62,20,8.5,1.2,0)],.0,.0,1.)}
wx=(fbm(2.6,1,4)-.5)*.62;wy=(fbm(2.6,9,4)-.5)*.62;wz=(fbm(2.6,17,4)-.5)*.62;Q=P+np.stack([wx,wy,wz],-1)*.62;Q/=np.linalg.norm(Q,axis=-1,keepdims=True)
F=np.full((H,W),-9.,np.float32);reg=np.zeros((H,W),int);best=np.full((H,W),-9.,np.float32);seg=np.full((H,W),-9.,np.float32);AR=np.zeros((H,W));VE=np.zeros((H,W));IC=np.zeros((H,W));SW=np.zeros((H,W))+1e-6
for k,(nm,(M,ar,ve,ic)) in enumerate(R.items()):
    f=np.full((H,W),-9.,np.float32)
    for a,b,r,al,gi in M:
        c=D(a,b);n=np.array([0,1,0],np.float32);e=np.cross(n,c);e/=np.linalg.norm(e)+1e-9;n=np.cross(c,e);g=np.radians(gi);u=e*np.cos(g)+n*np.sin(g);v=-e*np.sin(g)+n*np.cos(g)
        x=Q@u;y=Q@v;z=Q@c;an=np.degrees(np.arctan2(np.hypot(x/al,y*al**.5),z));f=np.maximum(f,1-an/r)
    F=np.maximum(F,f);m=f>best;seg=np.where(m,best,np.maximum(seg,f));reg[m]=k+1;best=np.maximum(best,f);w=np.exp(np.clip(f,-3,1)*2.4);SW+=w;AR+=w*ar;VE+=w*ve;IC+=w*ic
AR/=SW;VE/=SW;IC/=SW
cam=F+(fbm(5,3,6)-.5)*1.25+(fbm(15,5,4)-.5)*.62+(fbm(44,7,3)-.5)*.30-.06
# ---- sitios: siempre en tierra firme (o donde toque) ----
SI={'kurogane':(12.5,5,'tierra'),'midorino':(*sp(.03),'tierra'),'bosque':(*sp(.13),'tierra'),'tenkuji':(-.5,15.5,'isla'),
'puerto':(*sp(.215,6.3),'costa'),'partenon':(*sp(.255,-5.4),'costa'),'barcelona':(*sp(.275,5.6),'costa'),'sevilla':(*sp(.315),'tierra'),'coliseo':(*sp(.355,3.4),'tierra'),'estambul':(*sp(.385,-6.2),'costa'),
'chichen':(*sp(.435,3),'tierra'),'machu':(*sp(.465,-2.5),'tierra'),'amazonas':(*sp(.50,3.4),'tierra'),'cataratas':(*sp(.525,-4),'tierra'),
'sabana':(*sp(.565,2),'tierra'),'giza':(*sp(.61,-3.4),'tierra'),'vegas':(*sp(.645,4),'tierra'),'akaiwa':(*sp(.685,-2.2),'tierra'),
'taj':(*sp(.735,3.6),'tierra'),'angkor':(*sp(.752,-5),'tierra'),'seul':(*sp(.785,4.6),'tierra'),'unkai':(*sp(.812,-3),'tierra'),'fuji':(*sp(.838,5.4),'costa'),'muralla':(*sp(.868,-2),'tierra'),
'yukihara':(*sp(.905,2),'tierra'),'moscu':(*sp(.935,-3.6),'tierra'),'everest':(*sp(.962,3.4),'tierra'),'fiordo':(*sp(1.0,1.5),'costa'),
'puente':(*luna(.05),'costa'),'nuevayork':(*luna(.24,-4.5),'costa'),'paris':(*luna(.42,2),'tierra'),'londres':(*luna(.57,-4),'tierra'),'castillo':(*luna(.74,2),'tierra'),'averno':(*luna(1.06),'tierra'),
'bahia':(*desde(-40,-98,17,48),'costa'),'moais':(*desde(-40,-98,17,168),'isla'),'sango':(*desde(-40,-98,17,288),'isla'),'fantasma':(-40,-98,'mar'),'empireo':(*sp(.62,-17),'mar'),'polo':(-62,20,'tierra')}
S={k:[round(a,1),round(b,1),t] for k,(a,b,t) in SI.items()};json.dump(S,open('sitios.json','w'))
CZ={'kurogane':(3.4,1),'barcelona':(2.6,.9),'sevilla':(2.2,.75),'coliseo':(2,.7),'estambul':(2.4,.8),'puerto':(1.8,.6),'paris':(2.8,.95),'londres':(2.8,.95),'nuevayork':(3.2,1),'puente':(2,.75),'moscu':(2.4,.8),'yukihara':(1.4,.5),'seul':(2.6,.85),'fuji':(2.4,.8),'taj':(2.2,.75),'muralla':(1.8,.6),'vegas':(2.2,.9),'giza':(1.8,.6),'amazonas':(1.2,.4),'bahia':(2.2,.8)}
LZ=[[S[k][0],S[k][1],r,q] for k,(r,q) in CZ.items()]+[[*sp(.07,2),1.4,.5],[*sp(.16,-2),1.4,.5],[*sp(.30,4),1.4,.5],[*sp(.77,0),1.4,.5],[*sp(.83,-5),1.3,.5],[*luna(.33),1.4,.5],[*luna(.65,3),1.4,.5]]

def dang(a,b):return np.degrees(np.arccos(np.clip(P@D(a,b),-1,1)))
for id_,(a,b,t) in S.items():
    d=dang(a,b)
    if t=='tierra':cam=np.maximum(cam,.45*(1-(d/3.6)**2))
    elif t=='isla':cam=np.maximum(cam,.35*(1-(d/2.6)**2))
    elif t=='costa':cam=np.maximum(cam,.40*(1-(d/2.4)**2))
    elif t=='mar':cam=np.minimum(cam,-.5*(1-(d/5.)**2))
land=cam>0
land=N.binary_opening(land,iterations=1);lab,n=N.label(land);sz=N.sum(land,lab,range(1,n+1))
for i,s in enumerate(sz):
    if s<26:land[lab==i+1]=False
cs=np.maximum(.12,np.cos(np.radians(la)))
def dist(b):
    t=np.concatenate([b[:,-200:],b,b[:,:200]],1);O=np.full(b.shape,99.)
    for k in range(0,H,64):
        c=cs[min(H-1,k+32)];y0,y1=max(0,k-120),min(H,k+184);d=N.distance_transform_edt(t[y0:y1],sampling=(1,c));O[k:k+64]=d[k-y0:k-y0+64,200:200+W]
    return O*180/H
dl0=dist(land)
# ---- cordilleras: líneas quebradas (lat,lon) ----
C=[[sp(.06,3.5),sp(.10,4.2),sp(.14,3.6)],[sp(.33,-3),sp(.36,-2.4),sp(.40,-2)],[sp(.45,-3),sp(.47,-2.4),sp(.49,-3)],[sp(.59,3),sp(.62,1),sp(.66,-1)],[sp(.80,0),sp(.84,-1),sp(.88,1),sp(.92,3.6),sp(.96,3),sp(.99,4)],[sp(.93,4),sp(.96,5.4)],[luna(.30,4),luna(.45,5),luna(.60,4)],[luna(1.02),luna(1.10)],[desde(-40,104,13.5,120),desde(-40,104,14,180)]]
mo=np.zeros((H,W),np.float32)
for L in C:
    for (a,b),(c,d) in zip(L,L[1:]):
        A,B=D(a,b),D(c,d)
        for t in np.linspace(0,1,9):
            p=A*(1-t)+B*t;p/=np.linalg.norm(p);x=np.degrees(np.arccos(np.clip(Q@p,-1,1)));mo=np.maximum(mo,np.exp(-(x/3.3)**2))
rid=1-np.abs(fbm(13,11,5)*2-1);rid=np.clip((rid-.62)*3.0,0,1)
hh=mo*(.35+.75*rid)+np.clip(fbm(9,21,5)-.56,0,1)*1.5*rid*.8
hh=np.clip(hh,0,1.05);hh=hh*(.50+.42*np.exp(-(np.degrees(np.arccos(np.clip(P@D(*S['everest'][:2]),-1,1)))/14)**2)+.14*mo)*np.clip((dl0-.6)/2.2,0,1)*land
for id_,(a,b,t) in S.items():
    if id_ in('everest','fuji','machu','averno'):continue
    hh*=np.clip((dang(a,b)-1.6)/3.0,0.04,1)
# ---- ríos: bajan de la montaña al mar buscando la costa, serpenteando ----
ns=fbm(15,31,3);pot=dl0+ (ns-.5)*3.4+hh*2.0;rio=np.zeros((H,W),np.float32);riv=[]
def pix(a,b):return int(np.clip((90-a)/180*H,0,H-1)),int((b+180)/360*W)%W
cand=[]
for i in range(9000):
    y=1-2*(i+.5)/9000;a=np.degrees(np.arcsin(y));b=(i*137.50776+180)%360-180;q=pix(a,b)
    if land[q] and dl0[q]>2.6 and abs(a)<70:cand.append((float(pot[q]+rg.random()*2.5),a,b))
cand.sort(reverse=True);E=[]
for _,a,b in cand:
    if all(np.degrees(np.arccos(np.clip(float(D(a,b)@D(x,z)),-1,1)))>5.2 for x,z,_ in E) and all(np.degrees(np.arccos(np.clip(float(D(a,b)@D(v[0],v[1])),-1,1)))>1.6 for v in S.values()):E.append((a,b,float(rg.random()*360)))
cand=E[:46]
for a,b,ru in cand:
    y,x=pix(a,b)
    if not land[y,x]:continue
    # sale hacia un rumbo y culebrea; se deja atraer por la costa
    pa,pb=a,b;g=np.radians(ru);path=[];f1,f2=rg.random(2)*6.28;ok=0
    for st in range(700):
        y,x=pix(pa,pb)
        if not land[y,x]:ok=1;break
        path.append((pa,pb));t=st*.22;q=8
        gy=dl0[min(H-1,y+q),x]-dl0[max(0,y-q),x];gx=(dl0[y,(x+q)%W]-dl0[y,(x-q)%W])/cs[y];gl=np.hypot(gx,gy)+1e-6
        # rumbo hacia donde baja la distancia a la costa (este=x, norte=-y)
        ob=np.arctan2(-gx/gl,gy/gl);d=(ob-g+np.pi)%(2*np.pi)-np.pi;g+=d*.035
        h=g+1.05*np.sin(t*.31+f1)*np.sin(t*.12+f2)+.55*np.sin(t*.83+f2);pa+=np.cos(h)*.16;pb+=np.sin(h)*.16/max(.2,np.cos(np.radians(pa)))
    if not ok or len(path)<22:continue
    riv.append(len(path))
    for k,(aa,bb) in enumerate(path):
        w=1.25+1.9*min(1,k/len(path)*1.25);yf=(90-aa)/180*H;xf=(bb+180)/360*W;yy=int(yf);r_=int(np.ceil((w+1)/cs[yy]))
        for j in range(-4,5):
            for i in range(-r_,r_+1):
                Y=yy+j;X=int(xf)+i
                if not 0<=Y<H:continue
                d=np.hypot((X+.5-xf)*cs[yy],Y+.5-yf)
                if d<w+.5:rio[Y,X%W]=max(rio[Y,X%W],min(1,(w+.5-d)))
print('ríos',len(riv),riv)
# lagos
for a,b,r in[(*sp(.10,-1.5),1.7),(*sp(.33,2.6),1.4),(*sp(.485,1),1.6),(*sp(.63,1),1.2),(*sp(.80,2),1.9),(*sp(.915,-3),1.8),(*luna(.5),2.0),(*luna(.16,1),1.3)]:
    d=dang(a,b)+(ns-.5)*3.0;rio=np.maximum(rio,np.clip((r-d)/r*1.4,0,1))
for id_,(a,b,t) in S.items():
    if t!='mar':rio*=dang(a,b)>2.0
agua=(rio>.35)&land;dr=dist(~agua);hh*=np.clip((dr-.15)/1.6,0,1)
L2=land&~agua;dl,dw=dist(L2),dist(~L2);sd=np.where(L2,dl,-dw);sd=N.gaussian_filter(sd,.8,mode=('nearest','wrap'));costa=np.clip(.5+np.sign(sd)*np.sqrt(np.abs(sd)/9.)*.5,0,1)
costa=np.where(agua,np.minimum(costa,.462),costa)
# ---- climas ----
Lg=np.degrees(LA);v1=fbm(5,41,4)-.5;v2=fbm(9,51,4)-.5
ice=np.clip(IC*1.25+v1*.34-.06,0,1);ice=np.maximum(ice,np.clip((hh-.40)*2.4,0,.9)*(np.abs(Lg)>18));
ar=np.clip(AR+v2*.42-(ice*.8),0,1);ve=np.clip(VE+v1*.9+v2*.4-ar*.25-ice*.30+np.clip(.6-dr/3,0,.6)*.35,0,1)
sm=lambda a,s:N.gaussian_filter(a,s,mode=('nearest','wrap'));clima=np.stack([sm(ar,9),sm(ve,5),sm(ice,9)],2)
# ---- luces: alrededor de las ciudades y salpicadas por las costas ----
luz=np.zeros((H,W));g2=fbm(70,61,2);g3=fbm(28,71,3)
for a,b,r,k in LZ:luz=np.maximum(luz,k*np.exp(-(dang(a,b)/r)**2)*(.45+1.1*np.clip(g2-.25,0,1)))
luz=np.maximum(luz,np.clip(g3-.66,0,1)*2.6*np.clip(1.6-dl/3,0,1)*(ice<.6)*(ar<.7));luz=np.clip(luz,0,1)*(dl>.25)*L2*(hh<.35)
# ---- regiones y mares ----
nom=['']+list(R)
MAR={'Mar de los Faroles':[sp(.10,-10),sp(.05,-16),sp(.30,-14),sp(.42,-15)],'Canal de la Espiral':[sp(s_,-15.5) for s_ in(.5,.56,.62,.68,.75,.82,.9,.97)],'Mar de la Media Luna':[(8,-168),(14,-150),(0,-150)],'Mar del Errante':[(-40,-98),(-34,-90),(-46,-106)],'Océano Callado':[(20,-110),(0,-100),(40,-120),(-10,-80)],'Mar de Coral':[(-40,104),(-20,110),(-10,130),(-30,140)],'Mar de las Agujas':[(60,100),(35,120),(20,90),(50,130)],'Mar de Hielo':[(84,0),(75,-90),(78,120),(-75,60),(-70,-40),(-80,160)],'Mar de Arena Blanca':[sp(.60,16),sp(.68,16),(-45,40),(-40,-20)]}
mr=np.zeros((H,W),int);bd=np.full((H,W),999.);k0=len(nom)
for k,(n_,L) in enumerate(MAR.items()):
    for a,b in L:
        d=np.degrees(np.arccos(np.clip(Q@D(a,b),-1,1)));m=d<bd;mr[m]=k0+k;bd=np.minimum(bd,d)
nom+=list(MAR);ids=np.where(sm((L2|agua).astype(float),1)>.5,reg,mr)
def sv(a,f,q=None,wh=None):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    if wh:im=im.resize(wh,Image.LANCZOS)
    im.save(f,quality=q,method=6);print(f,os.path.getsize(f))
sv(hh,'h.webp',86);sv(costa,'c.webp',90);sv(clima,'b.webp',84,(1024,512));sv(luz,'n.webp',76)
im=Image.fromarray(ids.astype(np.uint8)).resize((512,256),Image.NEAREST);im.save('p.png',optimize=True);print('p',os.path.getsize('p.png'))
u=lambda f:'data:image/'+('png' if f.endswith('png') else 'webp')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
# faroles: repartidos por tierra, a buena distancia unos de otros
F_=[];c=[]
for i in range(4000):
    y=1-2*(i+.5)/4000;a=np.degrees(np.arcsin(y));b=(i*137.50776+180)%360-180;q=pix(a,b)
    if L2[q]:c.append((a,b))
rg.shuffle(c);
for sep in(20,17,14,12):
    for a,b in c:
        if len(F_)>=40:break
        if all(np.degrees(np.arccos(np.clip(float(D(a,b)@D(x,z)),-1,1)))>sep for x,z in F_) and all(np.degrees(np.arccos(np.clip(float(D(a,b)@D(v[0],v[1])),-1,1)))>2.5 for v in S.values()):F_.append((round(a),round(b)))
print('faroles',len(F_))
open('/home/claude/z/src/tierradat.js','w').write('/* mapa de Amaris, el mundo del juego: inventado de cabo a rabo (mundo/hace.py) */\nexport const TD='+json.dumps({k:u(f) for k,f in dict(h='h.webp',c='c.webp',b='b.webp',n='n.webp',p='p.png').items()})+';\nexport const PAIS='+json.dumps(nom,ensure_ascii=False)+';\nexport const FAROL='+json.dumps(F_)+';\n')
v=np.zeros((H,W,3));v[...]=[.10,.36,.70];v=v+costa[...,None]*.45
t=np.stack([.55+0*ve,.72+0*ve,.36+0*ve],2);t=np.where((ve>.42)[...,None],[.20,.50,.26],t);t=np.where((ar>.5)[...,None],[.92,.78,.50],t);t=np.where((ice>.5)[...,None],[.95,.97,1.],t);t=t*(1-hh[...,None]*.45);v=np.where(L2[...,None],t,v);v+=luz[...,None]*[.6,.4,.1]
im=Image.fromarray((np.clip(v,0,1)*255).astype(np.uint8));from PIL import ImageDraw;d=ImageDraw.Draw(im)
for k,(a,b,t) in S.items():
    x,y=(b+180)/360*W,(90-a)/180*H;d.ellipse((x-4,y-4,x+4,y+4),fill=(230,30,40));d.text((x+6,y-6),k,fill=(0,0,0))
im.save('/tmp/amaris.jpg',quality=88);print('tierra',L2.mean())
for k,(a,b,t) in S.items():
    q=pix(a,b)
    if (t!='mar')!=bool(L2[q]):print('OJO',k,t,L2[q])
