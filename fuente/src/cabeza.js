/* ================= Cabeza con relieve: afina la malla de la cara y le da perfil =================
   frente, entrecejo hundido, puente y punta de nariz, labios, barbilla y mandíbula. Medidas en metros respecto al centro de la cabeza. */
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},ga=(x,c,s)=>{const d=(x-c)/s;return Math.exp(-d*d*.5)};
export function relieve(X,Y,Z,f){const s=X>=0?1:-1;let ax=Math.abs(X);
 /* barbilla más alta y mandíbula que se estrecha: nada de media cara vacía */
 const cq=ss(-.088,-.101,Y),del=Math.max(ss(-.045,.035,Z),.35)*(1-cq)+ss(.028,.058,Z)*cq,low=ss(f?-.048:-.036,-.108,Y),cu=1-ss(-.112,-.150,Y);
 let y=Y;if(Y<-.040)y=Y+(-.040-Y)*(f?.20:.15)*del*cu;
 const ta=(f?.27:.20)*low*cu*(1-cq*(1-ss(.028,.055,Z)))*ss(-.03,.02,Z);ax*=1-ta*ss(.006,.03,ax);
 if(!f)ax+=.0035*ga(y,-.070,.014)*ga(ax,.056,.013)*ss(-.01,.02,Z);
 let z=Z;const w=ss(.018,.050,Z);if(w>0){const y_=y;let d=0;
  d-=(f?.0062:.0078)*ga(ax,.032,.0155)*ga(y_,-.013,.0125);                       /* cuencas */
  d+=(f?.0010:.0038)*ga(y_,.012,.0085)*(1-ss(.040,.066,ax));                      /* arco de las cejas */
  d-=(f?.0040:.0052)*ga(ax,0,.0125)*ga(y_,-.0045,.0068);                         /* entrecejo */
  {const t=Math.max(0,Math.min(1,(-.004-y_)/.0325)),cae=1-ss(-.0372,-.0445,y_),h=(f?.0108:.0142)*Math.pow(t,1.05)*cae,an=.0044+.0032*t;d+=h*(.80*ga(ax,0,an)+.20*ga(ax,0,an*2.1))} /* nariz */
  d+=(f?.0030:.0044)*ga(ax,.0088,.0040)*ga(y_,-.0385,.0046);                      /* aletas */
  const L_=f?.62:1;d+=L_*(.0036*ga(ax,0,.0150)*ga(y_,-.0565,.0044)+.0034*ga(ax,0,.0125)*ga(y_,-.0662,.0042)-.0024*ga(ax,0,.017)*ga(y_,-.0614,.0017)); /* labios */
  d-=L_*.0026*ga(ax,0,.0150)*ga(y_,-.0745,.0045);d+=(f?.0034:.0062)*ga(ax,0,.0165)*ga(y_,-.0880,.0085);  /* barbilla */
  d+=.0030*ga(ax,.050,.013)*ga(y_,-.030,.013);d-=(f?0:.0026)*ga(ax,.045,.012)*ga(y_,-.060,.013);  /* pómulo y mejilla */
  z+=d*w}
 return[s*ax,y,z]}
/* p: trozo «head» recién leído (12 bytes por punto); devuelve otro con más puntos en la cara y ya con relieve */
export function tallar(p,hs,fem){if(p.uv||p.sk)return p;const V=[],R=p.v;for(let i=0;i<p.nv;i++){const b=i*12;let a=R.getInt8(b+6)/127,c=R.getInt8(b+7)/127,e=1-Math.abs(a)-Math.abs(c);if(e<0){const q=(1-Math.abs(c))*(a>=0?1:-1),r=(1-Math.abs(a))*(c>=0?1:-1);a=q;c=r}const l=Math.hypot(a,c,e)||1;V.push([R.getInt16(b,true)/32767*2/hs,(R.getInt16(b+2,true)/32767*2-1.655)/hs,(R.getInt16(b+4,true)/32767*2-.004)/hs,a/l,c/l,e/l,R.getUint8(b+8),R.getUint8(b+9),R.getUint8(b+10),R.getUint8(b+11)])}
 let I=[...p.i];const largo=(a,b)=>{const A=V[a],B=V[b],x=Math.abs(A[0]+B[0])/2,y=(A[1]+B[1])/2,z=(A[2]+B[2])/2;if(z<.028||y>.045||y<-.125||x>.074||A[5]+B[5]<.1)return 0;const L=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),m=x<.022&&y<.004&&y>-.100?.0034:.0078;return L>m};
 for(let paso=0;paso<5;paso++){const M=new Map,mid=(a,b)=>{const k=a<b?a*1e5+b:b*1e5+a;let m=M.get(k);if(m===undefined){if(!largo(a,b))m=-1;else{const A=V[a],B=V[b],q=A.map((v,i)=>(v+B[i])/2),l=Math.hypot(q[3],q[4],q[5])||1;q[3]/=l;q[4]/=l;q[5]/=l;m=V.length;V.push(q)}M.set(k,m)}return m},N=[];let n=0;for(let i=0;i<I.length;i+=3){let a=I[i],b=I[i+1],c=I[i+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);const k=(x>=0)+(y>=0)+(z>=0);n+=k;if(!k)N.push(a,b,c);else if(k===3)N.push(a,x,z,x,b,y,z,y,c,x,y,z);else{for(let r=0;r<2&&!(k===1?x>=0:z<0);r++)[a,b,c,x,y,z]=[b,c,a,y,z,x];if(k===1)N.push(a,x,c,x,b,c);else N.push(x,b,y,a,x,y,a,y,c)}}I=N;if(!n)break}
 /* las costuras comparten sitio pero no punto: se juntan por posición para sacar normales suaves */
 const P0=V.map(q=>q.slice(0,3)),K=new Map,id=P0.map(q=>{const k=q.map(v=>Math.round(v*2e4)).join();let i=K.get(k);if(i===undefined)K.set(k,i=K.size);return i});for(const q of V){const r=relieve(q[0],q[1],q[2],fem);q[0]=r[0];q[1]=r[1];q[2]=r[2]}
 const S=[...Array(K.size)].map(()=>[0,0,0]);for(let i=0;i<I.length;i+=3){const[a,b,c]=[V[I[i]],V[I[i+1]],V[I[i+2]]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(let k=0;k<3;k++){const s=S[id[I[i+k]]];s[0]+=n[0];s[1]+=n[1];s[2]+=n[2]}}
 const nv=V.length,v=new DataView(new ArrayBuffer(nv*12));V.forEach((q,i)=>{const w=ss(.02,.045,P0[i][2])*ss(.06,.035,P0[i][1])*ss(-.112,-.096,P0[i][1])*ss(0,.25,q[5]);let[a,c,e]=[q[3],q[4],q[5]];if(w>0){const s=S[id[i]],l=Math.hypot(...s)||1;let g=[s[0]/l,s[1]/l,s[2]/l];if(g[0]*a+g[1]*c+g[2]*e<0)g=g.map(x=>-x);a+=(g[0]-a)*w;c+=(g[1]-c)*w;e+=(g[2]-e)*w}const m=Math.abs(a)+Math.abs(c)+Math.abs(e)||1;a/=m;c/=m;e/=m;if(e<0){const r=(1-Math.abs(c))*(a>=0?1:-1),t=(1-Math.abs(a))*(c>=0?1:-1);a=r;c=t}const b=i*12,I16=x=>Math.max(-32767,Math.min(32767,Math.round(x/2*32767)));v.setInt16(b,I16(q[0]*hs),true);v.setInt16(b+2,I16(1.655+q[1]*hs),true);v.setInt16(b+4,I16(.004+q[2]*hs),true);v.setInt8(b+6,Math.round(a*127));v.setInt8(b+7,Math.round(c*127));/* sin tinta vieja en la cara: ahora la forma la da el relieve */v.setUint8(b+8,q[6]*(1-w*.9));v.setUint8(b+9,q[7]+(255-q[7])*w*.6);v.setUint8(b+10,q[8]);v.setUint8(b+11,q[9])});
 return{...p,nv,ni:I.length,v,i:new Uint32Array(I)}}
