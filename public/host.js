// Мир ведущего в отдельном потоке: не замирает, когда вкладка свёрнута
import {World} from './world.js';
const W=new World({storage:{sql:{exec:()=>({toArray:()=>[]})}}},{P2P:1,CAP:8}),L=new Map();
onmessage=({data:{id,k,d}})=>{let l=L.get(id);
 if(k==='open'){if(l)l.end();const f={message:[],close:[],error:[]};l={f,end(){if(L.get(id)===l)L.delete(id);f.close.forEach(q=>q())}};L.set(id,l);W.join({addEventListener:(t,q)=>f[t].push(q),send:d=>L.get(id)===l&&postMessage({id,d}),close:()=>{if(L.get(id)===l){postMessage({id,x:1});l.end()}}});W.pl&&postMessage({n:W.pl.size})}
 else if(k==='msg')l?.f.message.forEach(q=>q({data:d}));else if(k==='close')l?.end()};
setInterval(()=>postMessage({n:W.pl.size}),1000);postMessage({ready:1});
