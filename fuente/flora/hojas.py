# Atlas de hojas pintadas a mano por código: R = luz de la hoja, G = segundo color, B = distancia al borde (contorno nítido a cualquier tamaño)
import numpy as np,math,random,sys
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt
C=320;S=4;N=5;W=C*S
class Cel:
    def __init__(s,seed):
        s.L=Image.new('L',(W,W),0);s.G=Image.new('L',(W,W),0);s.M=Image.new('L',(W,W),0);s.d=[ImageDraw.Draw(i) for i in(s.L,s.G,s.M)];s.r=random.Random(seed)
    def pol(s,P,l,g=0):
        P=[(x*W,(1-y)*W) for x,y in P];s.d[0].polygon(P,fill=int(max(0,min(1,l))*255));s.d[1].polygon(P,fill=int(max(0,min(1,g))*255));s.d[2].polygon(P,fill=255)
    def lin(s,P,w,l,g=0,m=1):
        P=[(x*W,(1-y)*W) for x,y in P];w=max(1,int(w*W));s.d[0].line(P,fill=int(max(0,min(1,l))*255),width=w,joint='curve');s.d[1].line(P,fill=int(max(0,min(1,g))*255),width=w,joint='curve')
        if m:s.d[2].line(P,fill=255,width=w,joint='curve')
    def cir(s,x,y,r,l,g=0,ry=None):
        ry=ry or r;b=[(x-r)*W,(1-y-ry)*W,(x+r)*W,(1-y+ry)*W];s.d[0].ellipse(b,fill=int(max(0,min(1,l))*255));s.d[1].ellipse(b,fill=int(max(0,min(1,g))*255));s.d[2].ellipse(b,fill=255)
    def fin(s,pad=.012):
        m=np.asarray(s.M)>127;p=int(pad*W);m=m.copy();m[:p]=0;m[-p:]=0;m[:,:p]=0;m[:,-p:]=0
        d=(edt(m)-edt(~m))/S;b=np.clip(.5+d/14,0,1);L=np.asarray(s.L,float)/255;G=np.asarray(s.G,float)/255
        # el color se extiende fuera del borde para que no salgan orlas
        i=edt(~m,return_distances=False,return_indices=True);L=L[i[0],i[1]];G=G[i[0],i[1]]
        f=lambda a:a.reshape(C,S,C,S).mean((1,3));return np.stack([f(L),f(G),f(b)],-1)
def rot(P,a,x,y,k=1):
    c,s=math.cos(a),math.sin(a);return[(x+(u*c-v*s)*k,y+(u*s+v*c)*k) for u,v in P]
# formas: devuelven medio perfil (t a lo largo 0..1, ancho)
def perfil(tipo,n=18):
    R=[]
    for i in range(n+1):
        t=i/n
        if tipo=='ovada':w=.36*math.sin(math.pi*t**.80)**.9
        elif tipo=='roble':w=(.10+.26*math.sin(math.pi*min(1,t*.95+.02)**1.25))*(1+.34*math.sin(t*math.pi*7-.9))*(1 if t<.97 else .3)*(min(1,t*7))
        elif tipo=='lanza':w=.13*math.sin(math.pi*t**.7)
        elif tipo=='fina':w=.085*math.sin(math.pi*t**.75)
        elif tipo=='redonda':w=.42*math.sin(math.pi*t**.62)**.75
        elif tipo=='boj':w=.36*math.sin(math.pi*t**.9)**.7
        elif tipo=='olivo':w=.12*math.sin(math.pi*t)**.8
        R.append((t,max(0,w)))
    return R
PF={k:perfil(k) for k in('ovada','roble','lanza','fina','redonda','boj','olivo')}
def hoja(c,tipo,x,y,a,L,l,g=0,curva=.12,nerv=1):
    P=PF[tipo];cv=lambda t:curva*math.sin(t*math.pi)*(1 if c.r.random()<.5 else 1)
    A=[(t,w+cv(t)) for t,w in P];B=[(t,-w+cv(t)) for t,w in P];M=[(t,cv(t)) for t,_ in P]
    c.pol(rot(A+B[::-1],a,x,y,L),l*.80,g)            # mitad en sombra y contorno
    c.pol(rot(A+M[::-1],a,x,y,L),l,g)                 # mitad con luz
    if nerv:c.lin(rot(M[:-2],a,x,y,L),L*.022,l*1.16,g,0)
def arce(c,x,y,a,L,l,g=0):
    P=[]
    for k,(da,r) in enumerate(((-2.05,.42),(-1.05,.78),(0,1.0),(1.05,.78),(2.05,.42))):
        P+=[(math.cos(da-.36)*r*.34+.18,math.sin(da-.36)*r*.34),(math.cos(da-.13)*r*.66+.10,math.sin(da-.13)*r*.66),(math.cos(da)*r+.05,math.sin(da)*r),(math.cos(da+.13)*r*.66+.10,math.sin(da+.13)*r*.66)]
    P+=[(0,.05),(0,-.05)];c.pol(rot(P,a,x,y,L*.62),l,g)
    for da,r in((-1.05,.6),(0,.8),(1.05,.6)):c.lin(rot([(.05,0),(math.cos(da)*r,math.sin(da)*r)],a,x,y,L*.62),L*.016,l*.78,g,0)
def mata(c,tipo,n,L,R=.40,fn=None,g=(0,1),l0=.34,hueco=.0,fuera=.55):
    """mata redonda: de atrás (oscuro) a delante (claro), las hojas miran hacia fuera"""
    r=c.r
    for i in range(n):
        t=i/n;rr=R*math.sqrt(r.random())*(1-.42*t)*(1 if r.random()>hueco else 1.1);a=r.uniform(0,6.283);x=.5+math.cos(a)*rr;y=.5+math.sin(a)*rr;b=a+r.uniform(-.9,.9) if r.random()<fuera+.3*(1-t) else r.uniform(0,6.283)
        k=L*r.uniform(.75,1.2);x-=math.cos(b)*k*.45;y-=math.sin(b)*k*.45;l=l0+(1-l0)*t**.8*r.uniform(.86,1.05)*(.86+.14*(y-.1)/.8);gg=r.uniform(*g)*t
        (fn or hoja)(c,*([] if fn else [tipo]),x,y,b,k,l,gg)
def tallo(c,P,w,l,g=0):c.lin(P,w,l,g)
CEL={}
def cel(i,seed):
    def d(f):
        c=Cel(seed);f(c);CEL[i]=c.fin();return f
    return d
@cel(0,3)
def _(c):mata(c,'roble',92,.27,.37)
@cel(1,5)
def _(c):mata(c,'ovada',110,.225,.38)
@cel(2,8)
def _(c):mata(c,None,95,.27,.38,arce)
@cel(3,11)
def _(c):
    def flor(c,x,y,a,k,l,g):
        k*=.5;l=min(1,l*1.02+.05)
        for j in range(5):
            b=a+j*1.2566;P=[(0,0),(.30,.30),(.72,.36),(1.0,.17),(.88,0),(1.0,-.17),(.72,-.36),(.30,-.30)];c.pol(rot(P,b,x,y,k),l*(1 if j%2 else .92),g*.45);c.lin(rot([(.15,0),(.6,0)],b,x,y,k),k*.05,l*.85,.75,0)
        c.cir(x,y,k*.17,l*.78,1)
    mata(c,None,120,.20,.39,flor,l0=.55)
    for i in range(26):a=c.r.uniform(0,6.28);q=c.r.uniform(.30,.45);c.cir(.5+math.cos(a)*q,.5+math.sin(a)*q,.013,.9,.4)
@cel(4,14)
def _(c):# sauce: cortina de ramillas colgantes
    r=c.r
    for i in range(13):
        x=.07+.86*((i*5)%13+.5)/13+r.uniform(-.02,.02);t=i/13;L=r.uniform(.72,.96);am=r.uniform(-.035,.035);X=lambda s:x+am*math.sin(s*3+i);l=.42+.55*t
        c.lin([(X(s/14),.985-s/14*L) for s in range(15)],.006,l*.75,.2)
        for k in range(26):
            s=(k+.6)/27;q=1 if k%2 else -1;hoja(c,'lanza',X(s),.985-s*L,-math.pi/2+q*r.uniform(.25,.60),.115*(1.05-.35*s)*r.uniform(.85,1.15),l*r.uniform(.85,1.06),r.uniform(0,1)*t,.06,0)
@cel(5,17)
def _(c):# ciprés: llamas apretadas que suben
    r=c.r
    for i in range(330):
        t=i/330;x=.5+r.uniform(-1,1)*.37*(1-.2*t);y=.02+r.uniform(0,.80);a=math.pi/2+(x-.5)*-1.5+r.uniform(-.3,.3);k=r.uniform(.10,.17);l=.30+.66*t*r.uniform(.85,1.05)
        P=[(0,.10),(.30,.17),(.62,.12),(1,0),(.62,-.12),(.30,-.17),(0,-.10)];c.pol(rot(P,a,x,y,k),l*.82,r.random()*t);c.pol(rot(P[:4]+[(0,0)],a,x,y,k),l,r.random()*t)
        for j in range(4):
            u=.2+j*.17
            for q in(-1,1):c.lin(rot([(u,0),(u+.10,q*.10)],a,x,y,k),k*.03,l*.66,.3,0)
@cel(6,20)
def _(c):# pino: penachos de agujas en abanico
    r=c.r
    for m in range(9):
        t=m/9;a0=m*2.4;q=.25*(1-t*.8);cx=.5+math.cos(a0)*q;cy=.46+math.sin(a0)*q*.8
        for i in range(62):
            a=r.uniform(-.5,math.pi+.5) if t<.7 else r.uniform(-.2,math.pi+.2);k=r.uniform(.17,.25);l=(.36+.62*t)*r.uniform(.78,1.06);x2,y2=cx+math.cos(a)*k,cy+math.sin(a)*k;n=(-math.sin(a)*.0062,math.cos(a)*.0062);c.pol([(cx+n[0],cy+n[1]),(x2,y2),(cx-n[0],cy-n[1])],l,r.random()*t)
@cel(7,23)
def _(c):# abeto: rama plana que cuelga, con flecos de agujas
    r=c.r
    def fleco(P,L,l):
        for k in range(len(P)-1):
            for j in range(5):
                u=j/5;x=P[k][0]+(P[k+1][0]-P[k][0])*u;y=P[k][1]+(P[k+1][1]-P[k][1])*u;a=math.atan2(P[k+1][1]-P[k][1],P[k+1][0]-P[k][0]);f=1-(k+u)/len(P)*.55
                for q in(-1,1):b=a+q*r.uniform(.65,1.05);z=L*f*r.uniform(.8,1.15);n=(-math.sin(b)*.0060,math.cos(b)*.0060);c.pol([(x+n[0],y+n[1]),(x+math.cos(b)*z,y+math.sin(b)*z),(x-n[0],y-n[1])],l*r.uniform(.80,1.05),r.random()*.8)
        c.lin(P,.006,l*.62,.1)
    # eje de abajo (tronco) hacia arriba (punta)
    ej=[(.5+.02*math.sin(i),.03+i*.098) for i in range(10)]
    for i in range(1,9):
        for q in(-1,1):
            x,y=ej[i];L=.40*(1-i/10.5);P=[(x+q*L*u,y+L*.62*u-.10*L*u*u) for u in(0,.2,.4,.6,.8,1)];fleco(P,.060,.45+.05*i)
    fleco(ej,.070,1.0)
@cel(8,26)
def _(c):# palma: hoja entera, nervio de abajo arriba
    r=c.r;ej=lambda t:(.5+.03*math.sin(t*2.6),.02+t*.95)
    for p in(0,1):
        for i in range(46):
            t=.10+.88*i/46;x,y=ej(t);L=.40*math.sin(math.pi*min(1,(t*.86+.16)))**.75;q=-1 if p else 1;a=math.pi/2-q*(1.12-.62*t)+r.uniform(-.05,.05);l=(.62 if p else .92)*r.uniform(.88,1.06);tip=(x+math.cos(a)*L,y+math.sin(a)*L-.05*L);n=(-math.sin(a)*.0115,math.cos(a)*.0115);md=(x+math.cos(a)*L*.4,y+math.sin(a)*L*.4+.004)
            c.pol([(x,y),(md[0]+n[0],md[1]+n[1]),tip,(md[0]-n[0],md[1]-n[1])],l,r.random()*.6)
    c.lin([ej(t/20) for t in range(21)],.013,.80,.9)
@cel(9,29)
def _(c):# helecho: abanico de frondes
    r=c.r
    for m,(a0,L,l) in enumerate(((2.55,.52,.45),(.60,.52,.48),(2.15,.66,.60),(1.0,.66,.66),(1.75,.84,.82),(1.40,.86,.95))):
        P=[(.5+math.cos(a0)*L*u+(math.cos(a0)*.14*u*u),.03+math.sin(a0)*L*u-.16*abs(math.cos(a0))*u*u) for u in[i/20 for i in range(21)]]
        for i in range(2,20):
            x,y=P[i];a=math.atan2(P[i+1][1]-P[i-1][1],P[i+1][0]-P[i-1][0]) if i<20 else a0;k=.17*math.sin(math.pi*(i/20)**.7)**.8+.01
            for q in(-1,1):hoja(c,'lanza',x,y,a+q*1.15,k,l*(1 if q>0 else .84)*r.uniform(.92,1.05),r.random()*.8,.05*q,0)
        c.lin(P,.007,l*.8,.4)
def brizna(c,x,L,a,cur,w,l,g):
    n=9;A=[];B=[]
    for i in range(n+1):t=i/n;b=a+cur*t*t;cx=x+math.cos(a)*L*t+math.sin(-cur)*L*.30*t*t*-1*-1;cy=.015+math.sin(a)*L*t-abs(cur)*L*.20*t*t;k=w*(1-t**1.6);A.append((cx-math.sin(b)*k,cy+math.cos(b)*k));B.append((cx+math.sin(b)*k,cy-math.cos(b)*k))
    c.pol(A+B[::-1],l*.82,g);M=[((p[0]+q[0])/2,(p[1]+q[1])/2) for p,q in zip(A,B)];c.pol(A+M[::-1],l,g)
@cel(10,32)
def _(c):# hierba
    r=c.r
    for i in range(64):t=i/64;x=.5+r.uniform(-1,1)*.40*(1-.25*t);cu=(x-.5)*2.6+r.uniform(-.5,.5);brizna(c,x,r.uniform(.45,.92)*(1-.22*t),math.pi/2-(x-.5)*.55+r.uniform(-.10,.10),-cu*.5,r.uniform(.011,.018),.36+.62*t*r.uniform(.85,1.05),r.random()*t)
@cel(11,35)
def _(c):# espigas
    r=c.r
    for i in range(30):t=i/30;x=.5+r.uniform(-1,1)*.38;brizna(c,x,r.uniform(.35,.62),math.pi/2-(x-.5)*.5,r.uniform(-.5,.5),.012,.36+.5*t,.1)
    for i in range(15):
        t=i/15;x=.5+r.uniform(-1,1)*.38;L=r.uniform(.60,.80);dx=(x-.5)*.30+r.uniform(-.05,.05);P=[(x+dx*u*u,.02+L*u) for u in[j/10 for j in range(11)]];l=.55+.45*t;c.lin(P,.0065,l*.8,.45)
        for j in range(9):
            u=j/9;px,py=P[-1][0]+dx*.3*u,P[-1][1]-.03+.17*u
            for q in(-1,1):c.pol(rot([(0,.012),(.030,.016),(.060,0),(.030,-.010),(0,-.008)],math.pi/2+q*.55,px,py,1),l*(1 if q>0 else .84),1);c.lin([(px,py),(px+q*.030,py+.085)],.0022,l,1)
@cel(12,38)
def _(c):# juncos y eneas
    r=c.r
    for i in range(34):t=i/34;x=.5+r.uniform(-1,1)*.36;brizna(c,x,r.uniform(.62,.95),math.pi/2-(x-.5)*.35,r.uniform(-.35,.35),.012,.38+.58*t,0)
    for i in range(6):x=.24+i*.105+r.uniform(-.02,.02);h=r.uniform(.62,.82);c.lin([(x,.02),(x+(x-.5)*.10,h)],.007,.72,.2);px=x+(x-.5)*.11;c.pol([(px-.017,h-.01),(px-.017,h+.10),(px,h+.115),(px+.017,h+.10),(px+.017,h-.01)],.62,1);c.pol([(px,h),(px,h+.108),(px+.014,h+.10),(px+.014,h)],.92,1);c.lin([(px,h+.11),(px,h+.155)],.004,.8,.6)
@cel(13,41)
def _(c):# flores silvestres
    r=c.r
    for i in range(26):t=i/26;x=.5+r.uniform(-1,1)*.40;brizna(c,x,r.uniform(.25,.48),math.pi/2-(x-.5)*.6,r.uniform(-.6,.6),.012,.40+.5*t,0)
    for i in range(12):
        t=i/12;x=.12+.76*((i*5)%12+.5)/12;h=r.uniform(.42,.84);xx=x+(x-.5)*.10;c.lin([(x*.7+.15,.02),((x+xx)/2*.9+.05,h*.55),(xx,h)],.0065,.6,0);k=r.uniform(.055,.080);inc=r.uniform(.62,1.0)
        for j in range(9):b=j*.698+i;P=rot([(.12,0),(.55,.24),(1.0,.14),(1.0,-.14),(.55,-.24)],b,0,0,k);c.pol([(xx+u,h+v*inc) for u,v in P],.80+.20*((j*7)%3)/2,1)
        c.cir(xx,h+.004,k*.30,.55,.62,k*.30*inc)
@cel(14,44)
def _(c):mata(c,'boj',230,.125,.42)
@cel(15,47)
def _(c):# hiedra: tira que cae
    r=c.r
    for i in range(5):
        x=.14+.72*i/4+r.uniform(-.03,.03);L=r.uniform(.6,.95);c.lin([(x+.025*math.sin(s*.9+i),.99-s/12*L) for s in range(13)],.006,.45,.2)
        for k in range(24):
            s=(k+.4)/24;px,py=x+.025*math.sin(s*12*.9+i)+r.uniform(-.045,.045),.985-s*L;kk=.10*(1.1-.4*s)*r.uniform(.8,1.2);P=[(0,.30),(.35,.55),(.42,.26),(1,0),(.42,-.26),(.35,-.55),(0,-.30),(.10,0)];l=.42+.56*r.random();c.pol(rot(P,-math.pi/2+r.uniform(-.7,.7),px,py,kk),l,r.random())
@cel(16,50)
def _(c):# bambú: manojos de hojas largas que cuelgan
    r=c.r
    for m in range(8):
        t=m/8;cx=.5+r.uniform(-.22,.22);cy=.60+r.uniform(-.12,.26)
        for i in range(9):a=-math.pi/2+(i-4)*.30+r.uniform(-.12,.12);hoja(c,'fina',cx,cy,a,r.uniform(.26,.40),(.40+.58*t)*r.uniform(.85,1.05),r.random()*t,r.uniform(-.08,.08),1)
@cel(17,53)
def _(c):# olivo
    r=c.r
    for m in range(44):
        t=m/44;a=r.uniform(0,6.28);q=.27*math.sqrt(r.random())*(1-t*.3);x,y=.5+math.cos(a)*q,.5+math.sin(a)*q;b=a+r.uniform(-.8,.8);L=r.uniform(.16,.24);x-=math.cos(b)*L*.4;y-=math.sin(b)*L*.4;l=.42+.55*t;c.lin([(x,y),(x+math.cos(b)*L,y+math.sin(b)*L)],.004,l*.6,.3)
        for k in range(7):
            u=(k+1)/7
            for s in(-1,1):hoja(c,'olivo',x+math.cos(b)*L*u,y+math.sin(b)*L*u,b+s*.75,.095,l*r.uniform(.84,1.05),r.random(),0,0)
@cel(18,56)
def _(c):# abedul: hojas menudas y sueltas
    r=c.r
    for i in range(150):t=i/150;a=r.uniform(0,6.28);q=.43*math.sqrt(r.random())*(1-.2*t);hoja(c,'redonda',.5+math.cos(a)*q,.5+math.sin(a)*q,-math.pi/2+r.uniform(-1.1,1.1),r.uniform(.080,.115),.46+.52*t*r.uniform(.88,1.05),r.random()*t,0,1)
@cel(19,59)
def _(c):# lavanda
    r=c.r
    for i in range(26):t=i/26;x=.5+r.uniform(-1,1)*.36;brizna(c,x,r.uniform(.22,.38),math.pi/2-(x-.5)*.8,r.uniform(-.4,.4),.010,.40+.45*t,0)
    for i in range(24):
        t=i/24;x=.12+.76*((i*7)%24+.5)/24;h=r.uniform(.40,.66);xx=x+(x-.5)*.18;c.lin([(.5+(x-.5)*.8,.02),(xx,h)],.0055,.6,0);n=9
        for j in range(n):
            u=j/n;y=h+.24*u;w=.026*(1-u*.7);
            for q in(-1,1):c.cir(xx+(x-.5)*.05*u+q*w*.7,y,w*.62,(.52+.46*t)*(1 if q>0 else .82),1,w*.52)
@cel(20,62)
def _(c):# platanera: una hoja grande rasgada
    r=c.r;n=26
    for p in(0,1):
        q=-1 if p else 1
        for i in range(n):
            t0,t1=.10+.88*i/n,.10+.88*(i+.93 if r.random()<.65 else i+1.02)/n;w=lambda t:.25*math.sin(math.pi*min(1,t*.93+.04))**.55;d=.07*q*0;P=[(.5,.02+t0*.95),(.5+q*w(t0),.02+t0*.95+.05),(.5+q*w(t1),.02+t1*.95+.05),(.5,.02+t1*.95)];c.pol(P,(.72 if p else .98)*r.uniform(.93,1.03),r.random()*.6)
            c.lin([(.5,.02+(t0+t1)/2*.95),(.5+q*w(t0)*.95,.02+(t0+t1)/2*.95+.045)],.003,(.62 if p else .86),.3,0)
    c.lin([(.5,.015),(.5,.96)],.016,1.0,.85)
@cel(21,65)
def _(c):# nenúfar visto desde arriba
    P=[(.5+.43*math.cos(a),.5+.43*math.sin(a)) for a in[.22+i*(6.283-.44)/60 for i in range(61)]]+[(.5,.5)];c.pol(P,.86,0)
    for i in range(14):a=.35+i*(6.283-.7)/13;c.lin([(.5,.5),(.5+.40*math.cos(a),.5+.40*math.sin(a))],.006,.66,.2,0)
    c.lin(P[:-1],.016,.98,.5,0)
    for k,(n,R) in enumerate(((9,.21),(7,.15),(5,.09))):
        for j in range(n):b=j*6.283/n+k*.4;c.pol(rot([(0,0),(.45,.24),(1,0),(.45,-.24)],b,.44,.56,R),.74+.13*k,1)
    c.cir(.44,.56,.030,.9,.55)
@cel(22,68)
def _(c):# matojo seco
    r=c.r
    def ra(x,y,a,L,w,n,l):
        x2,y2=x+math.cos(a)*L,y+math.sin(a)*L;c.lin([(x,y),(x2,y2)],w,l,r.random())
        if n:
            for k in range(3 if r.random()<.5 else 2):ra(x2,y2,a+r.uniform(-.65,.65),L*r.uniform(.62,.85),w*.68,n-1,min(1,l*1.10))
        else:
            for k in range(3):hoja(c,'olivo',x2,y2,r.uniform(0,3.14),.045,min(1,l*1.1),1,0,0)
    for i in range(11):ra(.5+r.uniform(-.05,.05),.02,math.pi/2+(i-5)*.24+r.uniform(-.1,.1),r.uniform(.18,.26),.012,3,.40+.05*i)
@cel(23,71)
def _(c):# acacia: plumas finas
    r=c.r
    for m in range(70):
        t=m/70;a=r.uniform(0,6.28);q=.30*math.sqrt(r.random());x,y=.5+math.cos(a)*q,.5+math.sin(a)*q*.8;b=a+r.uniform(-.8,.8);L=r.uniform(.14,.20);l=.42+.55*t
        for k in range(11):
            u=(k+.5)/11;w=.050*math.sin(math.pi*u**.8)+.012
            for s in(-1,1):c.lin([(x+math.cos(b)*L*u,y+math.sin(b)*L*u),(x+math.cos(b)*L*u+math.cos(b+s*1.25)*w,y+math.sin(b)*L*u+math.sin(b+s*1.25)*w)],.0095,l*(1 if s>0 else .84),r.random()*t)
@cel(24,74)
def _(c):# musgo colgante
    r=c.r
    for i in range(46):
        t=i/46;x=.10+.80*r.random();L=r.uniform(.30,.96)*(1-.5*abs(x-.5));P=[(x+.018*math.sin(s*1.3+i),.985-s/12*L) for s in range(13)]
        for s in range(12):c.lin(P[s:s+2],.010*(1-s/13)+.0022,.40+.55*t,r.random()*.6)
        for s in range(2,12,2):c.lin([P[s],(P[s][0]+r.uniform(-.03,.03),P[s][1]-.045)],.0035,.45+.5*t,.5)
if __name__=='__main__':
    A=np.zeros((N*C,N*C,3));
    for i,a in CEL.items():y,x=divmod(i,N);A[y*C:y*C+C,x*C:x*C+C]=a
    B=(A*255+.5).astype('uint8');np.save('/tmp/atlas.npy',B)
    # tres planos de gris uno sobre otro: así la compresión no mezcla canales
    im=Image.fromarray(np.concatenate([B[...,0],B[...,1],B[...,2]],0),'L').convert('RGB');im.save('/home/claude/z/flora/hojas.webp',quality=70,method=6)
    import os;print(os.path.getsize('/home/claude/z/flora/hojas.webp')//1024,'KB')
    # prueba con color
    V=np.zeros((N*C,N*C,3))+np.array([.62,.78,.95]);COL=dict([(i,((.30,.55,.20),(.62,.78,.26))) for i in range(25)]);COL.update({2:((.80,.24,.12),(.98,.60,.18)),3:((1,.72,.82),(.92,.35,.55)),11:((.60,.62,.24),(.95,.80,.42)),12:((.36,.56,.24),(.45,.26,.14)),13:((.34,.60,.24),(1,.96,.94)),19:((.42,.58,.36),(.58,.42,.88)),22:((.55,.42,.28),(.72,.66,.38)),17:((.40,.50,.34),(.72,.78,.62)),21:((.28,.55,.30),(1,.70,.82))})
    for i in CEL:
        y,x=divmod(i,N);a=A[y*C:y*C+C,x*C:x*C+C];c1,c2=[np.array(q) for q in COL[i]];q=(c1*(1-a[...,1:2])+c2*a[...,1:2])*(.35+.75*a[...,:1]);m=np.clip((a[...,2:3]-.5)*8+.5,0,1);v=V[y*C:y*C+C,x*C:x*C+C];v[:]=v*(1-m)+q*m
    Image.fromarray((np.clip(V,0,1)*255).astype('uint8')).save('/tmp/hojas.jpg',quality=88)
