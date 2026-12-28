// Пробная версия: сервер работает прямо в странице
import {World} from '../public/world.js';
const K='mezh_local';let H={};try{H=JSON.parse(localStorage.getItem(K))||{}}catch{}
const keep=()=>{try{localStorage.setItem(K,JSON.stringify(H))}catch{}},rows=a=>({toArray:()=>a});
const sql={exec(q,...a){if(q.startsWith('SELECT data'))return rows(H[a[0]]?[{data:H[a[0]].d}]:[]);if(q.startsWith('SELECT 1'))return rows(Object.values(H).filter(h=>h.n===a[0]));if(q.startsWith('INSERT')){H[a[0]]={n:a[1],d:a[2]};keep()}else if(q.startsWith('UPDATE')&&H[a[2]]){H[a[2]].d=a[0];keep()}return rows([])}};
let W=null;window.LOCAL=()=>{W=W||new World({storage:{sql}},{P2P:1});const L={message:[],close:[],error:[]},c={readyState:1,send(d){setTimeout(()=>L.message.forEach(f=>f({data:d})),0)},close(){if(c.readyState===3)return;c.readyState=3;L.close.forEach(f=>f());setTimeout(()=>c.onclose?.(),0)}};
 W.join({addEventListener:(t,f)=>L[t].push(f),send:d=>setTimeout(()=>c.onmessage?.({data:d}),0),close:()=>c.close()});setTimeout(()=>c.onopen?.(),0);return c};
addEventListener('pagehide',()=>{if(W)for(const p of W.pl.values())W.save(p)});
