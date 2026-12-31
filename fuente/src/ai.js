import{Virt}from'./input.js';import{NEED}from'./fighter.js';import{TECH}from'./tech.js';
/* ================= Rival automático: pulsa los mismos botones que un jugador ================= */
const R=Math.random;
export function brain(lv=1){/* 0 fácil · 1 normal · 2 difícil · 3 extremo */const d=Virt();const K=[{re:34,ag:.42,gu:.16,dg:.02,ch:.15,ct:.02,sp:.25},{re:22,ag:.62,gu:.36,dg:.10,ch:.45,ct:.12,sp:.45},{re:13,ag:.78,gu:.58,dg:.24,ch:.75,ct:.32,sp:.7},{re:7,ag:.9,gu:.76,dg:.42,ch:.95,ct:.58,sp:.95},{re:4,ag:.97,gu:.9,dg:.62,ch:1,ct:.85,sp:1.2}][lv];d.lv=lv;let plan=null,t=0,hold=0,cb=0,seen=0;const n=d.n;const clr=()=>{for(const k in n)n[k]=0};const tap=(b,f=3)=>{q.push([b,f])};let q=[],cur=null;
 d.think=(f,W)=>{clr();if(W.idleAI)return;const o=f.foe;const s=W.side(f),fw=s>0?'right':'left',bk=s>0?'left':'right';const ds=f.dist();t++;
  if(W.clash){if(R()<[.09,.13,.18,.24,.32][lv])n[t%2?'P':'K']=1;return}if(W.cine&&f.st==='cine'){if(R()<.08+lv*.05)n.G=t%2;return}
  if(W.duel){return}
  if(cur){n[cur[0]]=1;if(--cur[1]<=0)cur=null;if(cur)return}if(q.length&&!cur){const c=q.shift();if(c[0]==='_'){if(--c[1]>0)q.unshift(c)}else{cur=c;n[c[0]]=1}return}
  /* reacción a ataques */const at=o.st==='atk'||o.st==='spec';if(at&&!seen){seen=1;if(['free','charge'].includes(f.st)&&ds<4.5||o.st==='spec'){const r=R();if(r<K.dg&&f.ki>1)hold={b:'TP',w:o.st==='spec'?18:3,n:2};else if(r<K.dg+K.gu)hold={b:'G',w:Math.max(1,K.re*.3|0),n:26+R()*20}}}if(!at)seen=0;
  if(hold){if(hold.w>0){hold.w--}else{n[hold.b]=1;if(--hold.n<=0)hold=0;if(f.st==='free'&&hold.b==='G'&&ds<1.4&&!at&&R()<.06*(lv+1))hold=0;return}}
  if(W.bm.some(b=>b.f===o)&&f.st==='free'&&f.ki>=2&&R()<K.ct*.12){tap('S1',30);return}
  if((f.st==='hit')&&f.ki>=1.5&&!f.cool&&f.cc>2&&R()<K.ct*.05){n.TP=1;return}if(f.st==='blown'){if(f.ki>1.6&&!f.cool&&R()<K.ct*.03)n.TP=1;else if(R()<.02+.03*lv)n.G=1;return}if(f.st==='down'){if(R()<.05+.05*lv)n.G=1;return}
  /* continuar cadena */if(f.st==='atk'){if(f.chase>0&&o.st==='blown'&&f.ki>.9){if(R()<K.ch*.10){n.E=1;if(R()<.3)n[R()<.5?'up':'down']=1}return}if(cb>0&&t%7===0){const r=R();n[r<.55?'P':r<.92?'K':'E']=1;cb--}return}
  if(f.st!=='free'&&f.st!=='charge')return;
  if(f.chase>0&&o.st==='blown'&&f.ki>.9&&R()<K.ch*.12){n.E=1;return}
  if(plan&&plan.t>0){plan.t--;plan.go();return}
  if(R()>1/(K.re*.55)){if(plan&&plan.idle)plan.idle();return}
  const r=R(),down=['down','getup','ko'].includes(o.st);
  if(f.lvl<3&&f.ki>=NEED[f.lvl]+(lv<2?.4:0)&&(ds>3||down)&&R()<.35+.15*lv){tap('TR');return}
  if(!f.hyper&&f.ki>5.5&&lv>0&&R()<.10*lv&&ds<4){tap('FU');return}
  if(f.ki>=5&&R()<K.sp*.35&&(!down)&&ds<9){tap('SU');return}
  if(f.ki>=2.2&&!down&&R()<K.sp*.26&&ds>2){tap('S1',10+R()*50);return}
  if(f.ki>=2&&!down&&R()<K.sp*.13&&ds<8){const dr=R()<.5?fw:bk;plan={t:4,go:()=>{n[dr]=1;n.S1=plan.t<3?1:0}};return}
  if(f.ki<f.base+(lv?1.6:.4)&&(ds>4.5||down)&&r<.55){const L=30+R()*60;plan={t:L,go:()=>{n.CH=1;if(o.st==='atk'&&f.dist()<3||o.st==='spec')plan.t=0}};return}
  if(down){plan={t:14,go:()=>{n[ds<2.4?bk:fw]=1}};return}
  if(ds>2.2){if(r<K.ag){tap(fw,2);q.push(['_',3]);const L=16+ds*3;tap(fw,L);cb=2+R()*3+lv|0;q.push([R()<.6?'P':'K',2])}else if(r<K.ag+.16&&f.ki>1){const k=1+R()*4|0;for(let i=0;i<k;i++){tap('E',3);q.push(['_',6])}}else plan={t:18+R()*24,go:()=>{n[fw]=1}};return}
  if(r<K.ag){cb=2+R()*2.5+lv|0;if(R()<.12)n[fw]=1;if(R()<.09){n.P=n.K=1}else tap(R()<.6?'P':'K',R()<.12?26:2)}else if(r<K.ag+.12){tap(R()<.5?'up':'down',2)}else if(r<K.ag+.2){tap(bk,2);q.push(['_',3]);tap(bk,4)}else plan={t:10+R()*22,go:()=>{n.G=1}}};
 const up=d.upd;d.reset=()=>{plan=null;q=[];cur=null;hold=0;cb=0};d.upd=()=>{if(d.f&&d.W)d.think(d.f,d.W);return up()};return d}
void TECH;
