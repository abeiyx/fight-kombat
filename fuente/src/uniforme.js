/* ================= Warfare: policías y terroristas. Nada de luchadores: solo uniformes ================= */
import{DEFS}from'./defs.js';
const NE='#1a1d26',ROP=[
 /* policía: uniforme militar oscuro, casco con visor encendido */[{top:['m:t_basica','#1c2634','#101620'],jkt:['m:j_militar','#26385a','#3a7ea0'],bot:['m:b_cargo','#26334a','#161f2e'],shoe:['m:s_militar','#15181f','#39424f'],glove:['m:g_coderas','#161a22','#2c5670'],belt:['m:c_hebilla','#12151b','#9fb0c0']}],
 /* terroristas: ropa de calle, cara tapada; tres maneras de vestir */[{top:['m:t_cuello','#2a2422','#1a1615'],jkt:['m:j_cuero+jn_cuero','#2b2024','#c8142a'],bot:['m:b_cargo','#4a4236','#2e2920'],shoe:['m:s_militar','#1c1818','#5a4a40'],glove:['m:g_vendas','#8a1424','#3a0a10'],belt:['m:c_hebilla','#1c1614','#c8142a']},
  {top:['m:t_tank','#3a3230','#1c1816'],jkt:['m:j_vaquera+jn_vaquera','#3a2c2e','#7a1420'],bot:['m:b_vaquero','#2c2f38','#1a1c22'],shoe:['m:s_altas','#1a1717','#8a1424'],glove:['m:g_coderas','#1a1717','#8a1424'],belt:['m:c_hebilla','#1c1614','#8a7a60']},
  {top:['m:t_basica','#6a1420','#2a0a0e'],bot:['m:b_cargo','#2e2a28','#1a1716'],shoe:['m:s_militar','#1c1818','#5a4a40'],glove:['m:g_vendas','#2a2624','#120f0e'],belt:['m:c_hebilla','#1c1614','#c8142a']}]];
const PELOS=['pz:cepillo','pz:rayo','pz:raya','pz:lado'],PIEL=['#f5cfae','#e9b98c','#d09a6c','#a8703f','#8a5836','#fce4d4'],PEL=['#1c181c','#3a221a','#6b4423','#1c181c'];
/* t: 0 policía, 1 terrorista; i cambia cara, ropa y altura; f: mujer */
export function uniforme(t,i=0,f=0,nom){const b=DEFS[f?'paula':'esteban'],R_=ROP[t][i%ROP[t].length],g={sock:'no',jkt:'no'},gc={},sx=f?'gf:':'gm:';for(const s in R_){const[p,a,c]=R_[s];g[s]=sx+p.slice(2);gc[s]={a,b:c}}if(f&&g.jkt&&!R_.jkt)g.jkt='no';
 const lk={g,gc,cut:f?'pz:cola':PELOS[i%4],hair:PEL[i%4],skin:PIEL[(i*5+t)%6],eye:'#2a2420',neck:'no',ear:'no',beard:'no',arm:null,head:t?(i%3===1?'acc:xbandana':'acc:xgorro'):'acc:xobra',headC:t?(i%3===1?'#a3142a':NE):'#1f2c42',headC2:t?(i%3===1?'#1a1012':'#7a1420'):'#35c8f0',eyes:t?'acc:xmask2':'acc:xvisor',eyesC:t?['#8a1424','#201c1c','#5a5046'][i%3]:'#35d8f0',ce:null,aura:t?'#e0243a':'#35c8f0'};
 return{...b,id:b.id,name:nom||(t?'Terrorista':'Policía'),h:f?.97:1+((i*7)%5-2)*.012,lk,sp:undefined,car:undefined,ki:t?'#e0243a':'#35a8f0',voz:1}}
