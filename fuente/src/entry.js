import'./det.js';import{texFuente,texFuente2}from'./tex.js';import{sonCarga}from'./audio.js';import{boot}from'./main.js';import{loadQ}from'./trivia.js';
{const e=document.getElementById('q');if(e){loadQ(e.textContent);e.remove()}}
{const e=document.getElementById('t');if(e){texFuente(e.textContent);e.remove()}}
{const e=document.getElementById('t2');if(e){texFuente2(e.textContent);e.remove()}}
{const e=document.getElementById('a');if(e){sonCarga(e.textContent.trim());e.remove()}}
const b=document.getElementById('m').textContent;const s=atob(b.trim()),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);document.getElementById('m').remove();boot(u);
