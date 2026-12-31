/* banco de pruebas: combate automático y fotogramas */
import * as T from 'three';import{loadModels}from'./rig.js';import{INK,LIGHT}from'./toon.js';import{DEFS}from'./defs.js';import{World}from'./world.js';import{brain}from'./ai.js';import{Virt}from'./input.js';import{STAGES}from'./stages.js';
T.ColorManagement.enabled=false;const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace;document.body.style.margin=0;document.body.append(R.domElement);
let W;const log=[];window.LOG=log;
window.boot=async()=>{await loadModels(Uint8Array.from(atob(window.MODELS),c=>c.charCodeAt(0)));R.setSize(1190,600);INK.res.value.set(1190,600);W=window.W=new World(R,(t,d)=>{if(t!=='dmg'&&t!=='combo'&&t!=='clash')log.push([W.fr,t,...(Array.isArray(d)?d.map(x=>x&&x.name||x):[d&&d.name])])});W.c.aspect=1190/600;W.gfx.resize(1190,600);return 1};
window.fight=(a,b,st,la=2,lb=2)=>{log.length=0;W.stage(st);const d1=la==null?Virt():brain(la),d2=lb==null?Virt():brain(lb);W.set([DEFS[a],DEFS[b]],[d1,d2]);[d1,d2].forEach((d,i)=>{d.f=W.f[i];d.W=W});W.over=0;W.live=true;window.D=[d1,d2];return 1};
/* avanza n fotogramas; a: lista [fotograma, jugador, botón, duración] */
window.run=(n,a=[],dr=true)=>{for(let i=0;i<n;i++){for(const d of D)if(!d.think)d.n={};for(const[t,p,b,l]of a)if(i>=t&&i<t+l)D[p].n[b]=1;W.frame(1)}return W.f.map(f=>[f.name,Math.round(f.hp),f.ki.toFixed(1),f.lvl,f.st,f.p.x.toFixed(1),f.p.y.toFixed(1),f.p.z.toFixed(1)].join(' '))};
window.pic=(q=.9)=>{W.render();return R.domElement.toDataURL('image/jpeg',q)};window.info=()=>[R.info.render.calls,R.info.render.triangles];window.ready=1;
