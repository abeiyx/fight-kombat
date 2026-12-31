# Árboles y estatuas hechos en Blender: tronco con el modificador Skin, copas y cuerpos fundidos con Remesh, luz de contacto calculada con rayos
import bpy,bmesh,math,random,json,struct,base64,sys
from mathutils import Vector as V,noise,Matrix
from mathutils.bvhtree import BVHTree
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def nuevo(n,me=None):
    me=me or bpy.data.meshes.new(n);o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);return o
def activa(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def aplica(o):
    activa(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def tris(o): o.data.calc_loop_triangles();return len(o.data.loop_triangles)
def diezma(o,n):
    t=tris(o)
    if t>n: m=o.modifiers.new('d','DECIMATE');m.ratio=n/t;aplica(o)
def tronco(P,E,Rd,n=900):
    """P puntos, E aristas, Rd radios → malla orgánica"""
    me=bpy.data.meshes.new('tr');me.from_pydata([tuple(p) for p in P],E,[]);o=nuevo('tr',me);m=o.modifiers.new('s','SKIN');m.use_smooth_shade=True;m.branch_smoothing=.6
    for i,v in enumerate(me.skin_vertices[0].data): v.radius=(Rd[i],Rd[i])
    me.skin_vertices[0].data[0].use_root=True;s=o.modifiers.new('u','SUBSURF');s.levels=2;aplica(o)
    # corteza: surcos a lo largo
    for v in o.data.vertices:
        c=v.co;k=noise.noise(V((c.x*7,c.y*7,c.z*1.6)))*.10+noise.noise(V((c.x*17,c.y*17,c.z*4)))*.05;v.co+=v.normal*k*min(.35,.12+.6*max(0,.5-c.z*.1))*.5
    diezma(o,n);return o
def rama(P,E,Rd,i,d,L,r,niv,rnd,puntas,cae=.0):
    p=V(P[i]);n=3 if niv else 4
    for k in range(n):
        d=(d+V((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-.2,.5)))*.28+V((0,0,-cae))).normalized();p=p+d*L/n;r*=.80;P.append(p.copy());Rd.append(max(r,.018));E.append((i,len(P)-1));i=len(P)-1
    if niv<=0: puntas.append((p.copy(),d.copy()));return
    m=rnd.choice([2,3]) if niv>1 else 2;a0=rnd.uniform(0,6.28)
    for k in range(m):
        a=a0+k/m*6.283+rnd.uniform(-.4,.4);e=V((math.cos(a),math.sin(a),0));nd=(d*.55+e*.85+V((0,0,.25))).normalized();rama(P,E,Rd,i,nd,L*rnd.uniform(.62,.8),r*.82,niv-1,rnd,puntas,cae)
def bolas(L,vox=.10,suave=6):
    """funde esferas (centro, radios) en una sola piel"""
    obs=[]
    for c,s in L:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1,location=c);o=bpy.context.object;o.scale=s;obs.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m.use_smooth_shade=True
    if suave: s=o.modifiers.new('s','SMOOTH');s.iterations=suave;s.factor=.5
    aplica(o);return o
def grumos(o,f=1.9,a=.20,f2=5,a2=.06):
    """la copa se parte en matas redondas: celdas de Voronoi abombadas"""
    for v in o.data.vertices:
        c=v.co;d,_=noise.voronoi(c*f,distance_metric='DISTANCE',exponent=2.5);k=(1-min(1,d[0]*1.25))**.7;v.co+=v.normal*(a*(k-.45)+a2*noise.noise(c*f2))
    o.data.update()
def hojas(o,n,rnd,L=.26,W=.11,cae=0):
    """hojas sueltas que rompen el contorno"""
    me=o.data;me.calc_loop_triangles();T=[(t.area,t) for t in me.loop_triangles];S=sum(a for a,_ in T);Pv=[];Fv=[]
    for i in range(n):
        x=rnd.random()*S
        for a,t in T:
            x-=a
            if x<=0:break
        A,B,C=[me.vertices[q].co for q in t.vertices];u,w=rnd.random(),rnd.random()
        if u+w>1:u,w=1-u,1-w
        p=A+(B-A)*u+(C-A)*w;N=t.normal.copy();q=N.orthogonal().normalized();q=Matrix.Rotation(rnd.uniform(0,6.28),3,N)@q;d=(N*.75+q*.8+V((0,0,-cae))).normalized();s=d.cross(N).normalized();k=rnd.uniform(.7,1.25);b=len(Pv);m=p+d*L*k*.45+N*.025
        Pv+=[p-N*.03,m+s*W*k*.5,p+d*L*k,m-s*W*k*.5];Fv+=[(b,b+1,b+2),(b,b+2,b+3),(b,b+2,b+1),(b,b+3,b+2)]
    return Pv,Fv
def luz(bv,p,n,R=64,D=1.6):
    """cuánto cielo ve cada punto"""
    t=n.orthogonal().normalized();b=n.cross(t);h=0;s=0
    for i in range(R):
        u=(i+.5)/R;a=i*2.39996;r=math.sqrt(u);d=t*(r*math.cos(a))+b*(r*math.sin(a))+n*math.sqrt(1-u);s+=1;q=bv.ray_cast(p+n*.012,d,D)
        if q[0] is not None:h+=1-(q[3]/D)**1.0
    return 1-h/s
OUT={}
def saca(nom,partes,suelo=1):
    """partes: [(objeto o (P,F), color 0..1 de paleta, dibuja contorno)]"""
    P=[];N=[];I=[];K=[];grp=[]
    TV=[];TF=[]
    for q,mat,nl in partes:
        if isinstance(q,tuple): vs=[V(p) for p in q[0]];fs=q[1]
        else: q.data.calc_loop_triangles();vs=[v.co.copy() for v in q.data.vertices];fs=[tuple(t.vertices) for t in q.data.loop_triangles]
        if not nl: b=len(TV);TV+=vs;TF+=[tuple(b+i for i in f) for f in fs]
    if suelo: b=len(TV);TV+=[V((-6,-6,0)),V((6,-6,0)),V((6,6,0)),V((-6,6,0))];TF+=[(b,b+1,b+2),(b,b+2,b+3)]
    bv=BVHTree.FromPolygons(TV,TF)
    for q,mat,nl in partes:
        b=len(P);i0=len(I)
        if isinstance(q,tuple):
            vs=[V(p) for p in q[0]];fs=q[1];ns=[V((0,0,0)) for _ in vs]
            for f in fs[::4]: pass
            for k in range(0,len(vs),4):
                c=(vs[k]+vs[k+2])*.5;nn=(vs[k+1]-vs[k]).cross(vs[k+2]-vs[k]).normalized()
                for j in range(4): ns[k+j]=(nn*.35+(vs[k]-V((0,0,2.6))).normalized()*.9).normalized()
        else:
            for p in q.data.polygons:p.use_smooth=True
            q.data.update();vs=[v.co.copy() for v in q.data.vertices];ns=[v.normal.copy() for v in q.data.vertices];fs=[tuple(t.vertices) for t in q.data.loop_triangles]
        for v,n in zip(vs,ns): P.append(v);N.append(n);K.append(luz(bv,v,n) if n.length>.5 else 1)
        for f in fs:I+=[b+i for i in f]
        grp.append([mat,b,len(vs),i0,len(I)-i0,1 if nl else 0])
    lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];sc=max(hi[i]-lo[i] for i in range(3))/65535
    # Blender mira hacia arriba con Z; el juego, con Y
    B=b''.join(struct.pack('<3H',*[int(round((p[i]-lo[i])/sc)) for i in(0,2,1)]) for p in P);B+=b''.join(struct.pack('<3b',*[max(-127,min(127,int(round(n[i]*127)))) for i in(0,2,1)]) for n in N);B+=bytes(int(max(0,min(1,k))*255) for k in K);J=[]
    for i in range(0,len(I),3):J+=[I[i],I[i+2],I[i+1]]
    B+=struct.pack('<%dH'%len(J),*J)
    OUT[nom]={'v':len(P),'i':len(J),'s':sc,'o':[lo[0],lo[2],lo[1]],'g':grp,'b':base64.b64encode(B).decode()};print(nom,len(P),'vértices',len(J)//3,'triángulos',[round(hi[i]-lo[i],2) for i in range(3)],'luz',round(min(K),2),round(sum(K)/len(K),2))
def arbol(nom,seed,cerezo=0):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.05))];E=[];Rd=[.26];p=V((0,0,0));d=V((rnd.uniform(-.2,.2),rnd.uniform(-.2,.2),1)).normalized();i=0
    for z,r in((.10,.215),(.45,.165),(.85,.145),(1.2,.135)):
        p=V((d.x*z+.05*math.sin(z*3+seed),d.y*z+.05*math.cos(z*2.4+seed),z));P.append(p);Rd.append(r);E.append((i,len(P)-1));i=len(P)-1
    for k in range(4):# raíces
        a=k*1.57+rnd.uniform(-.4,.4);P.append(V((math.cos(a)*.42,math.sin(a)*.42,-.06)));Rd.append(.06);E.append((1,len(P)-1))
    pu=[];m=3
    for k in range(m):
        a=k/m*6.283+rnd.uniform(-.5,.5);rama(P,E,Rd,i,V((math.cos(a)*.75,math.sin(a)*.75,.9)).normalized(),rnd.uniform(.75,.95),.105,1 if not cerezo else 1,rnd,pu)
    tr=tronco(P,E,Rd,1000);L=[]
    for q,dd in pu:
        s=rnd.uniform(.52,.74);L.append((q+dd*.15+V((0,0,.12)),(s*1.08,s*1.08,s*.80)))
        if rnd.random()<.6:a=rnd.uniform(0,6.28);L.append((q+V((math.cos(a)*.42,math.sin(a)*.42,rnd.uniform(-.05,.30))),(s*.7,s*.7,s*.55)))
    c=sum((q for q,_ in L),V((0,0,0)))/len(L);L.append((c+V((0,0,.38)),(.92,.92,.62)));co=bolas(L,.085,4);grumos(co,1.75,.30 if not cerezo else .26,4.5,.07);diezma(co,2300);ho=hojas(co,130 if not cerezo else 150,rnd,.25 if not cerezo else .17,.12)
    saca(nom,[(tr,0,0),(co,1,0),(ho,1,1)])
def pino(nom,seed):
    limpia();rnd=random.Random(seed);P=[V((0,0,-.05))];E=[];Rd=[.24];i=0;L=[];s0=rnd.choice([-1,1])
    esp=[(.12,.20),(.5,.165),(.95,.15),(1.4,.135),(1.85,.12),(2.3,.10),(2.75,.075)];C=lambda z:V((s0*(.42*math.sin(z*1.35)),.22*math.sin(z*1.9+1),z))
    for z,r in esp:P.append(C(z));Rd.append(r);E.append((i,len(P)-1));i=len(P)-1
    for k in range(4):a=k*1.57+.4;P.append(V((math.cos(a)*.40,math.sin(a)*.40,-.06)));Rd.append(.05);E.append((1,len(P)-1))
    for z,a,l in((1.30,.4,1.15),(1.62,3.5,1.05),(2.0,1.9,.95),(2.25,5.1,.85)):# brazos horizontales con su nube de agujas
        j=min(range(1,8),key=lambda q:abs(P[q].z-z));a+=rnd.uniform(-.3,.3);d=V((math.cos(a),math.sin(a),.18));b=j
        for t in(.35,.7,1):q=P[j]+d*l*t+V((0,0,-.10*math.sin(t*3)));P.append(q);Rd.append(.075*(1-t*.55));E.append((b,len(P)-1));b=len(P)-1
        L.append((P[b]+V((0,0,.10)),(rnd.uniform(.58,.72),rnd.uniform(.50,.62),.20)));L.append((P[b]+V((math.cos(a+1)*.34,math.sin(a+1)*.34,.20)),(.42,.40,.17)))
    top=C(2.75);L+=[(top+V((0,0,.12)),(.66,.60,.26)),(top+V((.25*s0,.15,.34)),(.42,.40,.20)),(top+V((-.30,-.2,.20)),(.40,.36,.18))];tr=tronco(P,E,Rd,1100);co=bolas(L,.06,2);grumos(co,3.4,.13,9,.05);diezma(co,2400);ho=hojas(co,170,rnd,.20,.045);saca(nom,[(tr,0,0),(co,1,0),(ho,1,1)])
def caracol(c,n,r,giro=1,vu=1.8,fase=0,K=12,m=4):
    """rizo en espiral tallado: un cordón que se enrolla y sube hacia el centro"""
    if r>.11:K=18
    n=V(n).normalized();t=n.orthogonal().normalized();t=(Matrix.Rotation(fase,3,n)@t);b=n.cross(t);c=V(c);vs=[];fs=[]
    pt=lambda s:c+t*(math.cos(giro*vu*6.283*s)*r*(1-s)*.74)+b*(math.sin(giro*vu*6.283*s)*r*(1-s)*.74)+n*(r*(.02+.52*s**.8))
    for k in range(K+1):
        s=k/K;p=pt(s);d=(pt(min(1,s+.02))-pt(max(0,s-.02))).normalized();u=(n-d*n.dot(d)).normalized();w=d.cross(u);h=r*(.27-.08*s)*min(1,.35+s*5)
        for j in range(m):a=j/m*6.283;vs.append(p+u*(math.cos(a)*h)+w*(math.sin(a)*h))
    for k in range(K):
        for j in range(m):q=k*m+j;q2=k*m+(j+1)%m;fs.append((q,q2,q2+m,q+m) if giro>0 else (q,q+m,q2+m,q2))
    vs.append(pt(1)+n*r*.16)
    for j in range(m):q=K*m+j;q2=K*m+(j+1)%m;fs.append((q,q2,len(vs)-1) if giro>0 else (q2,q,len(vs)-1))
    return vs,fs
def malla_de(L):
    me=bpy.data.meshes.new('c');V_=[];F_=[]
    for vs,fs in L:b=len(V_);V_+=[tuple(v) for v in vs];F_+=[tuple(b+i for i in f) for f in fs]
    me.from_pydata(V_,[],F_);me.update();o=nuevo('c',me);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return o
def junta(L):
    bpy.ops.object.select_all(action='DESELECT');[q.select_set(True) for q in L];bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return o
def guardian(nom):
    """perro león de piedra, sentado, una garra sobre la bola, con melena y cola de rizos tallados"""
    limpia();Z0=.13;B=lambda x,y,z,a,b=None,c=None:((x,y,z+Z0),(a,b or a,c or b or a));O=bpy.ops.mesh;add=lambda:bpy.context.object;ex=[]
    # tronco y ancas
    L=[B(0,.10,.60,.29,.33,.34),B(0,.34,.36,.30,.31,.28),B(0,-.13,.80,.28,.25,.27),B(0,-.12,1.0,.26,.24,.20)]
    for s in(-1,1):
        L+=[B(s*.25,.32,.27,.15,.25,.24),B(s*.285,.10,.25,.10,.14,.16),B(s*.28,.02,.075,.082,.17,.066),B(s*.19,-.17,.64,.135,.150,.20)]
        if s<0: L+=[B(s*.185,-.25,.42,.100,.104,.19),B(s*.185,-.27,.20,.088,.090,.17),B(s*.185,-.33,.07,.108,.14,.070)];px,py,pz=s*.185,-.45,.05
        else: L+=[B(s*.185,-.27,.46,.100,.108,.16),B(s*.19,-.36,.34,.088,.11,.09),B(s*.19,-.45,.305,.092,.12,.055)];px,py,pz=s*.19,-.555,.285
        for i in(-1,0,1):
            L+=[B(px+i*.060,py-(.012 if i==0 else 0),pz,.033,.055,.042),B(s*.28+i*.052,-.15-(.012 if i==0 else 0),.05,.029,.048,.038)]
            for x,y,z in((px+i*.060,py-.062,pz-.012),(s*.28+i*.052,-.208,.035)):O.primitive_cone_add(vertices=5,radius1=.017,depth=.06,location=(x,y,z+Z0),rotation=(math.pi/2+.5,0,0));ex.append(add())
    # cabeza: cráneo, cejas, hocico chato, belfos y quijada
    L+=[B(0,-.24,1.17,.235,.225,.21),B(0,-.41,1.135,.155,.13,.075),B(0,-.545,1.185,.070,.045,.042),B(0,-.47,1.20,.055,.09,.045),B(0,-.40,.955,.120,.155,.038),B(0,-.30,1.0,.15,.12,.06)]
    for s in(-1,1):L+=[B(s*.045,-.56,1.168,.036,.034,.030),B(s*.085,-.505,1.105,.070,.070,.044),B(s*.150,-.40,1.075,.060,.085,.070),B(s*.185,-.30,1.03,.075,.10,.10),B(s*.075,-.435,1.262,.050,.045,.030),B(s*.135,-.40,1.285,.050,.048,.034),B(s*.185,-.345,1.325,.036,.042,.036),B(s*.055,-.52,.965,.045,.045,.030)]
    # melena: tres coronas de rizos, espalda y pecho
    R_=[];H=V((0,-.20,1.13+Z0))
    def rizo(p,n,r,g):R_.append(caracol(V(p)-V(n).normalized()*r*.10,n,r,g,1.8,(len(R_)*1.9)%6.28));L.append((tuple(V(p)-V(n).normalized()*r*.42),(r*.80,)*3))
    for q,(n,ry,rz,y,inc,r) in enumerate(((13,.285,.272,-.30,-.42,.090),(12,.320,.305,-.16,.05,.105),(10,.300,.275,-.005,.50,.108),(6,.180,.165,.105,1.1,.100))):
        for k in range(n):
            a=(k+.5*(q%2))/n*6.283;x,z=math.sin(a),math.cos(a)
            if q==0 and z<-.80:continue
            if q==1 and z<-.92:continue
            rizo(H+V((x*ry,y+.20,z*rz)),V((x,inc,z)),r*(1.0+.12*math.sin(k*2.3)),1 if x>=0 else -1)
    rizo(H+V((0,.345,.02)),(0,1,.25),.115,1)
    for k in range(5):
        x=(k-2)*.098;rizo((x,-.335+abs(x)*.35,.845-.045*(2-abs(k-2))+Z0),(x*1.6,-1,-.25),.074,1 if k%2 else -1)
    for k in range(5):rizo((0,.205+.085*k,.98-.125*k+Z0),(0,1,.80),.088-.004*k,1 if k%2 else -1)
    for s in(-1,1):
        # llamas en hombro y anca
        rizo((s*.300,-.16,.70+Z0),(s,-.15,.1),.115,s);rizo((s*.395,.34,.34+Z0),(s,.1,.25),.155,s);rizo((s*.375,.14,.40+Z0),(s,-.1,.45),.090,-s);rizo((s*.30,.0,.80+Z0),(s,.3,.35),.085,-s)
    # cola en llama: tres lenguas y rizos al pie
    for x0,x1,h,r0 in((0,0,.66,.105),(-.10,-.24,.42,.080),(.10,.24,.42,.080)):
        for k in range(11):t=k/10;L.append(B(x0+(x1-x0)*math.sin(t*1.9)+(.05*math.sin(t*5) if x0==0 else 0),.60+.10*math.sin(t*3.0),.50+h*t,r0*(1-t)**.75+.012,(r0*(1-t)**.75+.012)*.72,r0*.75*(1-t)+.03))
    for s in(-1,1):rizo((s*.105,.70,.50+Z0),(s*.6,1,.0),.115,s)
    rizo((0,.735,.68+Z0),(0,1,.1),.100,1)
    o=bolas(L,.021,2)
    for v in o.data.vertices:
        c=v.co;v.co+=v.normal*(.0045*noise.noise(c*11)+.0035*noise.noise(c*31))
    o.data.update();diezma(o,5200)
    # orejas, colmillos, dientes, lengua, cascabel y bola calada
    for s in(-1,1):
        O.primitive_uv_sphere_add(segments=9,ring_count=6,radius=1,location=(s*.255,-.30,1.29+Z0),rotation=(.35,s*.75,s*.5));q=add();q.scale=(.030,.075,.115);ex.append(q)
        for x,y,z,h,r in((.098,-.525,1.055,.085,.021),(.040,-.560,1.075,.040,.014)):O.primitive_cone_add(vertices=6,radius1=r,depth=h,location=(s*x,y,z+Z0),rotation=(math.pi,0,0));ex.append(add())
        for x,y,z,h,r in((.078,-.515,1.005,.065,.018),(.027,-.545,.998,.032,.013)):O.primitive_cone_add(vertices=6,radius1=r,depth=h,location=(s*x,y,z+Z0));ex.append(add())
        O.primitive_torus_add(major_segments=14,minor_segments=5,major_radius=.050,minor_radius=.013,location=(s*.098,-.432,1.205+Z0),rotation=(math.pi/2-.12,0,s*.42));ex.append(add())
    O.primitive_uv_sphere_add(segments=9,ring_count=6,radius=1,location=(0,-.46,.998+Z0));q=add();q.scale=(.055,.095,.018);ex.append(q)
    O.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.052,location=(0,-.405,.715+Z0));ex.append(add());O.primitive_torus_add(major_segments=12,minor_segments=4,major_radius=.052,minor_radius=.008,location=(0,-.405,.715+Z0));ex.append(add())
    O.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.122,location=(.19,-.46,.120+Z0));ex.append(add())
    for k in range(3):O.primitive_torus_add(major_segments=18,minor_segments=4,major_radius=.122,minor_radius=.011,location=(.19,-.46,.120+Z0),rotation=((0,0,0),(1.2,.5,0),(-1.2,.5,0))[k]);ex.append(add())
    # peana con moldura
    for w,d,h,z in((.86,1.44,.055,.0275),(.78,1.36,.05,.080),(.82,1.40,.03,.118)):
        O.primitive_cube_add(size=1,location=(0,.08,z));q=add();q.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);m=q.modifiers.new('b','BEVEL');m.width=.010;m.segments=1;aplica(q);ex.append(q)
    ex.append(malla_de(R_));ex=junta(ex)
    ey=[]
    for s in(-1,1):O.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.042,location=(s*.098,-.425,1.205+Z0));ey.append(add())
    saca(nom,[(o,0,0),(ex,0,0),(junta(ey),1,0)])
def roca(nom,seed):
    limpia();rnd=random.Random(seed);L=[((0,0,.34),(.62,.48,.42)),((.42,.16,.20),(.36,.34,.26)),((-.40,-.14,.16),(.34,.30,.22))];o=bolas(L,.05,2)
    for v in o.data.vertices:
        c=v.co*1.7+V((seed,0,0));d,p=noise.voronoi(c,distance_metric='CHEBYCHEV',exponent=2.5);v.co+=v.normal*(.16*(noise.cell(p[0]*3)-.35)-.07*max(0,1-(d[1]-d[0])*7))+V((0,0,-.02));v.co.z=max(-.05,v.co.z)
    o.data.update();diezma(o,700)
    # musgo encima
    L=[(v.co.copy(),v.normal.copy()) for v in o.data.vertices if v.normal.z>.80 and v.co.z>.42];rnd.shuffle(L);mu=bolas([(tuple(c-n*.03),(.15,.15,.06)) for c,n in L[:14]],.04,3) if L else None
    if mu:diezma(mu,420)
    saca(nom,[(o,0,0)]+([(mu,1,0)] if mu else []))
if __name__=='__main__':
 import os
 if os.environ.get('SOLO'):
    eval(os.environ['SOLO'])
    # foto de prueba
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.render.resolution_x=sc.render.resolution_y=560;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.5,.62,1)
    l=bpy.data.lights.new('l','SUN');l.energy=3.2;q=nuevo('l');q=bpy.data.objects.new('s',l);sc.collection.objects.link(q);q.rotation_euler=(.75,.2,-.6)
    cd=bpy.data.cameras.new('c');cm=bpy.data.objects.new('c',cd);sc.collection.objects.link(cm);sc.camera=cm;cd.lens=62
    for i,(x,y,z) in enumerate(((1.0,-3.4,1.5),(3.3,-.9,1.4),(-1.6,3.2,1.7))):
        cm.location=(x,y,z);cm.rotation_euler=(V((0,.05,.76))-V((x,y,z))).to_track_quat('-Z','Y').to_euler();sc.render.filepath='/tmp/leon%d.png'%i;bpy.ops.render.render(write_still=True)
 else:
    arbol('arbol1',3);arbol('arbol2',11);arbol('cerezo1',7,1);arbol('cerezo2',21,1);pino('pino1',4);guardian('guardian');roca('roca1',2);roca('roca2',9)
    json.dump(OUT,open('/home/claude/z/bl/mallas.json','w'));print('KB',sum(len(o['b']) for o in OUT.values())//1024)
    