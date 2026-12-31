# Troncos por especie (Blender: Skin + Subdivisión) y puntos donde van las hojas
import sys,math,random,json,os
sys.path.insert(0,'/home/claude/z/bl')
from arboles import *
import arboles as A
PU={}
def raices(P,E,Rd,i,n,r,L,rnd,z=-.08):
    for k in range(n):
        a=k/n*6.283+rnd.uniform(-.3,.3);q=P[i]+V((math.cos(a)*L*.5,math.sin(a)*L*.5,-P[i].z*.75));P.append(q);Rd.append(r);E.append((i,len(P)-1));P.append(V((P[0].x+math.cos(a)*L,P[0].y+math.sin(a)*L,z)));Rd.append(r*.55);E.append((len(P)-2,len(P)-1))
def eje(P,E,Rd,pts,i=0):
    for p,r in pts:P.append(V(p));Rd.append(r);E.append((i,len(P)-1));i=len(P)-1
    return i
def crece(P,E,Rd,i,d,L,r,niv,rnd,pu,o):
    """rama que se tuerce y se reparte; o: torc, sube, abre, hijos, cae, fr"""
    p=V(P[i]);n=o.get('n',4);d=d.normalized()
    for k in range(n):
        d=(d+V((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-.7,.7)))*o['torc']+V((0,0,o['sube'])));d.normalize();p=p+d*L/n;r*=o.get('fr',.84);P.append(p.copy());Rd.append(max(r,.02));E.append((i,len(P)-1));i=len(P)-1
        if niv==0 and k==n-2 and o.get('medio'):pu.append((p.copy(),d.copy(),.8))
    if niv<=0:pu.append((p.copy(),d.copy(),1));return
    m=o['hijos'][niv-1] if niv-1<len(o['hijos']) else 2;a0=rnd.uniform(0,6.28);t=d.orthogonal().normalized();b=d.cross(t)
    for k in range(m):
        a=a0+k/m*6.283+rnd.uniform(-.35,.35);e=t*math.cos(a)+b*math.sin(a);nd=(d*(1-o['abre'])+e*o['abre']*1.2).normalized();crece(P,E,Rd,i,nd,L*rnd.uniform(.60,.82),r*.80,niv-1,rnd,pu,o)
def fin(nom,P,E,Rd,pu,n,extra=None,colores=0):
    tr=tronco(P,E,Rd,n);saca(nom,[(tr,0,0)],1);g=lambda v:[round(v.x,2),round(v.z,2),round(v.y,2)];PU[nom]=[[*g(p),round(s,2),*g(d)] for p,d,s in pu]
    if extra:PU[nom+'_c']=extra
def roble(nom,seed,H=1.5,R0=.40,m=5,L=1.55):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[R0*1.25];i=eje(P,E,Rd,[((.02,.02,.30),R0*1.0),((.07,-.03,.8),R0*.82),((.02,.05,H),R0*.80)]);raices(P,E,Rd,1,5,R0*.42,R0*2.3,rnd);pu=[]
    for k in range(m):a=k/m*6.283+rnd.uniform(-.3,.3);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),rnd.uniform(.25,.75))),L*rnd.uniform(.85,1.15),R0*.50,2,rnd,pu,{'torc':.30,'sube':.10,'abre':.50,'hijos':[2,2],'n':3,'medio':1})
    crece(P,E,Rd,i,V((.1,0,1)),L*1.0,R0*.52,2,rnd,pu,{'torc':.24,'sube':.12,'abre':.48,'hijos':[3,2],'n':3});fin(nom,P,E,Rd,pu,1500)
def arce(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.24];i=eje(P,E,Rd,[((.03,0,.25),.19),((.10,.04,.7),.15),((.04,.10,1.15),.14)]);raices(P,E,Rd,1,4,.08,.42,rnd);pu=[]
    for k in range(4):a=k/4*6.283+rnd.uniform(-.4,.4);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),rnd.uniform(.5,.9))),1.15,.10,1,rnd,pu,{'torc':.25,'sube':.06,'abre':.62,'hijos':[3],'n':3,'medio':1})
    crece(P,E,Rd,i,V((0,0,1)),1.2,.10,1,rnd,pu,{'torc':.2,'sube':.1,'abre':.6,'hijos':[3],'n':3});fin(nom,P,E,Rd,pu,1000)
def abedul(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.17];Q=[((.10*math.sin(z*.9+seed),.08*math.cos(z*.7+seed)-.08*math.cos(seed),z),max(.03,.15-.022*z)) for z in(.2,.8,1.5,2.2,2.9,3.6,4.3,5.0)];pu=[];i=0
    for q in Q:P.append(V(q[0]));Rd.append(q[1]);E.append((i,len(P)-1));i=len(P)-1
    for j in range(3,9):
        for k in range(2):a=j*2.4+k*3.0+rnd.uniform(-.3,.3);crece(P,E,Rd,j,V((math.cos(a),math.sin(a),.9)),1.25-.13*(j-3),.045,0,rnd,pu,{'torc':.16,'sube':.03,'abre':.4,'hijos':[],'n':3,'medio':1})
    pu.append((P[8]+V((0,0,.25)),V((0,0,1)),.8));fin(nom,P,E,Rd,pu,1100)
def sauce(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.46];i=eje(P,E,Rd,[((.05,0,.35),.36),((.16,.05,1.0),.30),((.20,-.05,1.7),.27)]);raices(P,E,Rd,1,5,.15,.85,rnd);pu=[]
    for k in range(7):
        a=k/7*6.283+rnd.uniform(-.25,.25);j=i;d=V((math.cos(a),math.sin(a),0));L=rnd.uniform(1.7,2.4);z0=P[i].z;h=rnd.uniform(1.5,2.3)
        for t in(.25,.5,.75,1):
            p=P[i]+d*L*t+V((0,0,h*math.sin(min(1.0,t*.95)*2.0)*.95));P.append(p);Rd.append(.15*(1-t*.72));E.append((j,len(P)-1));j=len(P)-1
            if t>.3:pu.append((p.copy(),d.copy(),t))
    p=P[i]+V((0,0,1.2));P.append(p);Rd.append(.16);E.append((i,len(P)-1));p2=p+V((.1,.1,1.0));P.append(p2);Rd.append(.08);E.append((len(P)-2,len(P)-1));pu.append((p2.copy(),V((0,0,1)),1));fin(nom,P,E,Rd,pu,1300)
def pinoj(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.05))];E=[];Rd=[.26];i=0;pu=[];s0=rnd.choice([-1,1]);C=lambda z:V((s0*(.42*math.sin(z*1.35)),.22*math.sin(z*1.9+1),z))
    for z,r in((.12,.21),(.5,.17),(.95,.155),(1.4,.14),(1.85,.125),(2.3,.105),(2.75,.08)):P.append(C(z));Rd.append(r);E.append((i,len(P)-1));i=len(P)-1
    raices(P,E,Rd,1,4,.07,.45,rnd)
    for z,a,l in((1.25,.4,1.25),(1.62,3.5,1.15),(2.0,1.9,1.05),(2.25,5.1,.95)):
        j=min(range(1,8),key=lambda q:abs(P[q].z-z));a+=rnd.uniform(-.3,.3);d=V((math.cos(a),math.sin(a),.18));b=j;p0=P[j].copy()
        for t in(.35,.7,1):
            q=p0+d*l*t+V((0,0,-.10*math.sin(t*3)));P.append(q);Rd.append(.078*(1-t*.55));E.append((b,len(P)-1));b=len(P)-1
            if t>.5:pu.append((q.copy(),d.copy(),.8+.3*t))
    pu+=[(C(2.75)+V((0,0,.1)),V((0,0,1)),1.15),(C(2.75)+V((.3*s0,.2,.25)),V((0,0,1)),.8)];fin(nom,P,E,Rd,pu,1200)
def pinopi(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.27];i=eje(P,E,Rd,[((.03,0,.3),.22),((.14,.05,1.2),.18),((.30,.02,2.2),.165),((.34,-.06,3.1),.15)]);raices(P,E,Rd,1,4,.09,.5,rnd);pu=[]
    for k in range(7):a=k/7*6.283+rnd.uniform(-.25,.25);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),.75)),1.05,.085,1,rnd,pu,{'torc':.16,'sube':.0,'abre':.52,'hijos':[3],'n':3})
    fin(nom,P,E,Rd,pu,1300)
def olivo(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.40];i=eje(P,E,Rd,[((.05,.03,.2),.31),((-.08,.08,.55),.25),((.06,-.02,.9),.23)]);raices(P,E,Rd,1,5,.12,.6,rnd);pu=[]
    for k in range(4):a=k/4*6.283+rnd.uniform(-.4,.4);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),.9)),.95,.13,1,rnd,pu,{'torc':.42,'sube':.12,'abre':.5,'hijos':[3],'n':4,'medio':1})
    fin(nom,P,E,Rd,pu,1200)
def acacia(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.24];i=eje(P,E,Rd,[((.02,0,.3),.19),((.12,.05,1.0),.155),((.05,.1,1.6),.15)]);raices(P,E,Rd,1,4,.08,.42,rnd);pu=[]
    for k in range(5):a=k/5*6.283+rnd.uniform(-.3,.3);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),.72)),1.6,.095,1,rnd,pu,{'torc':.14,'sube':-.02,'abre':.45,'hijos':[3],'n':3})
    z=sorted(p.z for p,_,_ in pu)[len(pu)//2]
    pu=[(V((p.x,p.y,p.z*.35+z*.65)),d,s) for p,d,s in pu];fin(nom,P,E,Rd,pu,1100)
def baobab(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[1.05];i=eje(P,E,Rd,[((0,0,.4),.92),((.04,.02,1.4),.90),((0,.04,2.5),.80),((0,0,3.3),.55)]);raices(P,E,Rd,1,6,.30,1.5,rnd);pu=[]
    for k in range(7):a=k/7*6.283+rnd.uniform(-.3,.3);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),.55)),1.3,.20,1,rnd,pu,{'torc':.25,'sube':.12,'abre':.55,'hijos':[3],'n':3,'fr':.76})
    fin(nom,P,E,Rd,pu,1500)
def seco(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.1))];E=[];Rd=[.30];i=eje(P,E,Rd,[((.03,0,.3),.22),((.12,.05,.9),.17),((.02,.12,1.5),.15)]);raices(P,E,Rd,1,5,.10,.6,rnd);pu=[]
    for k in range(4):a=k/4*6.283+rnd.uniform(-.4,.4);crece(P,E,Rd,i,V((math.cos(a),math.sin(a),.9)),1.1,.10,2,rnd,pu,{'torc':.34,'sube':.06,'abre':.46,'hijos':[2,2],'n':3,'fr':.80})
    fin(nom,P,E,Rd,pu,1500)
def secoya(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.2))];E=[];Rd=[1.15];i=eje(P,E,Rd,[((0,0,.5),.86),((.03,.02,2),.66),((0,.05,4.5),.56),((.06,0,7.5),.46),((0,.03,10.5),.34),((.04,0,13.5),.20),((0,0,15.5),.07)]);raices(P,E,Rd,1,7,.26,1.7,rnd);pu=[]
    for j,z in enumerate((5.4,6.4,7.4,8.3,9.2,10.1,11,11.8,12.6,13.3,14,14.7)):
        for k in range(3):a=j*1.1+k*2.09+rnd.uniform(-.3,.3);q=min(range(1,8),key=lambda i:abs(P[i].z-z));L=2.5*(1-(z-5)/11.5)+.35;pu.append((V((math.cos(a)*L*.62,math.sin(a)*L*.62,z)),V((math.cos(a),math.sin(a),-.1)),L*.62))
    pu.append((V((0,0,15.4)),V((0,0,1)),.7));fin(nom,P,E,Rd,pu,1300)
def gigante(nom,seed):
    """roble colosal: ramas anchas y casi planas por las que se puede andar"""
    limpia();rnd=random.Random(seed);P=[V((0,0,-.4))];E=[];Rd=[2.5];tr=[((0,0,.6),1.95),((.10,.05,2.4),1.55),((.05,-.10,5.0),1.38),((-.12,.05,7.6),1.28),((0,.05,10.0),1.10),((.10,0,12.0),.85)];eje(P,E,Rd,tr);raices(P,E,Rd,1,8,.62,4.3,rnd,-.35);pu=[];RA=[]
    for j,(ni,a,L,sub) in enumerate(((3,.5,6.6,.05),(3,2.75,6.2,.04),(4,4.6,6.4,.06),(4,1.6,5.8,.05),(5,3.5,5.4,.08),(5,5.7,5.2,.08),(5,.55,4.6,.12),(6,2.3,3.6,.5),(6,4.4,3.6,.5),(6,6.0,3.4,.55))):
        i=ni;p=P[ni].copy();d=V((math.cos(a),math.sin(a),sub));r=.62 if ni<6 else .42;pts=[]
        for t in(.28,.52,.76,1):
            q=p+d*L*t+V((rnd.uniform(-.15,.15),rnd.uniform(-.15,.15),-.18*math.sin(t*3)));P.append(q);Rd.append(r*(1-.55*t));E.append((i,len(P)-1));i=len(P)-1;pts.append([round(q.x,2),round(q.z,2),round(q.y,2),round(r*(1-.55*t),2)])
        if ni<6:RA.append([[round(P[ni].x,2),round(P[ni].z,2),round(P[ni].y,2),r]]+pts)
        for k in range(3):b=a+(k-1)*.75+rnd.uniform(-.2,.2);crece(P,E,Rd,i,V((math.cos(b),math.sin(b),.55)),1.9,.17,1,rnd,pu,{'torc':.25,'sube':.10,'abre':.5,'hijos':[2],'n':3,'medio':1})
        for q,s in((len(P),.0),):pass
    fin(nom,P,E,Rd,pu,4200,RA)
if __name__=='__main__':
    L=[('roble1',roble,3),('roble2',roble,12),('arce1',arce,5),('arce2',arce,9),('abedul1',abedul,2),('abedul2',abedul,7),('sauce1',sauce,4),('pinoj',pinoj,4),('pinopi',pinopi,6),('olivo1',olivo,3),('acacia1',acacia,8),('baobab',baobab,5),('seco1',seco,6),('secoya',secoya,2),('gigante',gigante,7)]
    S=os.environ.get('SOLO_F');
    for n,f,s in L:
        if S and n not in S.split(','):continue
        f(n,s)
    if S:
        try:o=json.load(open('/home/claude/z/bl/flora.json'));o['m'].update(A.OUT);o['p'].update(PU)
        except Exception:o={'m':A.OUT,'p':PU}
    else:o={'m':A.OUT,'p':PU}
    json.dump(o,open('/home/claude/z/bl/flora.json','w'),separators=(',',':'));print('KB',os.path.getsize('/home/claude/z/bl/flora.json')//1024,{k:len(v) for k,v in PU.items()})
