// Игра без сервера. Мир считает браузер одного игрока (ведущего), остальные подключены к нему.
// 1) Знакомство через публичные MQTT-ретрансляторы. 2) Дальше напрямую по WebRTC.
// 3) Если напрямую не вышло (строгая мобильная сеть), данные идут через ретранслятор.
export const CAP=8;
const q0=new URLSearchParams(location.search).get('broker'),local=['localhost','127.0.0.1'].includes(location.hostname)&&q0;
const BROKERS=local?[local]:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
export const room=(()=>{try{return decodeURIComponent(location.hash.slice(1)).toLowerCase().replace(/[^\p{L}\p{N}_-]/gu,'').slice(0,24)}catch{return ''}})();
const BASE='mezhsvet-ruslan/v1/'+encodeURIComponent(room||'main').replace(/%/g,'_')+'/';
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],norelay=0,forceRelay=local&&new URLSearchParams(location.search).get('relay');
const me=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join(''),phone=matchMedia('(pointer:coarse)').matches;
const enc=new TextEncoder(),dec=new TextDecoder(),ID=/^[a-z2-9]{8}$/,T=()=>performance.now(),wait=t=>new Promise(r=>setTimeout(r,t));
// --- крошечный MQTT 3.1.1 поверх WebSocket, только QoS 0 ---
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pkt=(t,b)=>{const L=[];let n=b.length;do{let x=n%128;n=n>>7;L.push(n?x|128:x)}while(n);const o=new Uint8Array(1+L.length+b.length);o[0]=t;o.set(L,1);o.set(b,1+L.length);return o};
class Broker{
 constructor(url,onMsg,subs){Object.assign(this,{url,onMsg,subs,ok:false,wait:1500,buf:new Uint8Array(0)});this.open()}
 open(){let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch{return}w.binaryType='arraybuffer';
  w.onopen=()=>w.send(pkt(0x10,[...str('MQTT'),4,2,0,30,...str('mz'+me+Math.random().toString(36).slice(2,6))]));
  w.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b;this.read()};
  w.onclose=()=>{this.ok=false;clearInterval(this.ping);this.buf=new Uint8Array(0);setTimeout(()=>this.open(),this.wait);this.wait=Math.min(30000,this.wait*1.8)};w.onerror=()=>{}}
 read(){for(;;){const b=this.buf;if(b.length<2)return;let n=0,m=1,i=1;for(;;){if(i>=b.length)return;n+=(b[i]&127)*m;m*=128;if(!(b[i++]&128))break;if(i>5){this.ws.close();return}}if(n>262144){this.ws.close();return}if(b.length<i+n)return;const p=b.subarray(i,i+n);this.buf=b.slice(i+n);const t=b[0]>>4;
  if(t===2&&p[1]===0){this.ok=true;this.wait=1500;this.ws.send(pkt(0x82,[0,1,...this.subs.flatMap(s=>[...str(s),0])]));this.ping=setInterval(()=>{if(this.ws.readyState===1)this.ws.send(new Uint8Array([0xc0,0]))},20000);this.onUp?.()}
  else if(t===3){const l=p[0]<<8|p[1];this.onMsg(dec.decode(p.subarray(2,2+l)),dec.decode(p.subarray(2+l)))}}}
 pub(topic,text){if(this.ok&&this.ws.readyState===1&&this.ws.bufferedAmount<262144){const b=enc.encode(text),h=str(topic),o=new Uint8Array(h.length+b.length);o.set(h);o.set(b,h.length);this.ws.send(pkt(0x30,o))}}}

export const net={role:'',relay:false,n:0};
// --- общая доска: ведущие сообщают о себе, новички спрашивают ---
let cur=null;const hosts=new Map(),wants=new Map(),seen=new Set();let k=0,inbox=null,up=null;const upP=new Promise(r=>up=r);
function onMsg(topic,text){if(text.length>200000||!topic.startsWith(BASE))return;let m;try{m=JSON.parse(text)}catch{return}if(!m||!ID.test(m.i)||m.i===me)return;const u=m.i+m.k;if(seen.has(u))return;seen.add(u);if(seen.size>3000){const a=[...seen];seen.clear();a.slice(-800).forEach(x=>seen.add(x))}
 if(topic===BASE+'b'){if(m.h==='x'){hosts.delete(m.i);if(cur&&cur.id===m.i&&cur.w.readyState===1)cur.w.close()}else if(m.h){hosts.set(m.i,{id:m.i,n:+m.n||0,age:+m.a||0,t:T()});H&&meet(m)}else if(m.q&&H)beacon();else if(m.w!==undefined)wants.set(m.i,{w:m.w,t:T()})}
 else if(topic===BASE+'s/'+me)inbox?.(m)}
let B=[];const start=()=>{if(!B.length)B=BROKERS.map(u=>{const b=new Broker(u,onMsg,[BASE+'b',BASE+'s/'+me]);b.onUp=()=>up();return b})};
const pub=(t,o)=>{const s=JSON.stringify({i:me,k:++k,...o});for(const b of B)b.pub(BASE+t,s)},sig=(id,o)=>pub('s/'+id,o);
// --- поток через ретранслятор: пачками, по порядку ---
class Relay{constructor(id,onData,onEnd){Object.assign(this,{id,onData,onEnd,q:[],n:0,want:1,buf:new Map(),gap:0});this.iv=setInterval(()=>this.flush(),110)}
 send(d){this.q.push(d)}flush(){if(this.q.length){sig(this.id,{r:++this.n,b:this.q});this.q=[]}if(this.buf.size&&T()-this.gap>2500)this.onEnd()}
 take(m){if(!Number.isInteger(m.r)||!Array.isArray(m.b)||m.r<this.want)return;if(!this.buf.size)this.gap=T();this.buf.set(m.r,m.b);while(this.buf.has(this.want)){const b=this.buf.get(this.want);this.buf.delete(this.want++);this.gap=T();for(const d of b)if(typeof d==='string')this.onData(d)}if(this.buf.size>200)this.onEnd()}
 stop(){clearInterval(this.iv)}}
// ================= ведущий =================
let H=null;
function beacon(){if(H)pub('b',{h:1,n:H.dim>T()?0:H.n,a:Math.round((T()-H.t0)/1000)})}
// два ведущих нашли друг друга: маленький или только что созданный мир уступает
function meet(m){const a=H.dim>T()?0:H.n,b=+m.n||0;if(a+b>CAP||b>=CAP||!b)return;const young=T()-H.t0<25000||a<=1;if(young&&(b>a||b===a&&m.i<me))stopHost()}
async function openHost(){const w=await new Promise((ok,no)=>{let q;try{q=new Worker(new URL('./host.js',import.meta.url),{type:'module'})}catch(e){return no(e)}const t=setTimeout(()=>no(Error('worker')),9000);q.onerror=e=>{clearTimeout(t);no(Error(e.message||'worker'))};q.onmessage=e=>{if(e.data.ready){clearTimeout(t);ok(q)}}});
 H={w,L:new Map(),n:1,t0:T(),dim:0,last:T()};const h=H;w.onmessage=({data:m})=>{if(m.n!==undefined){h.n=m.n;net.n=m.n;return}const l=h.L.get(m.id);if(!l)return;if(m.x){h.L.delete(m.id);l.end()}else l.out(m.d)};
 inbox=m=>{const id=m.i;let g=h.G?.get(id);h.G=h.G||new Map();if(m.x){g?.drop();return}
  if(m.d&&m.d.type==='offer'){g?.drop();if(h.G.size>=CAP+3)return;const pc=new RTCPeerConnection({iceServers:ICE});g={pc,q:[],at:T(),drop(){if(h.G.get(id)===g)h.G.delete(id);h.put(id,'close');h.L.delete(id);try{pc.close()}catch{}}};h.G.set(id,g);pc.onicecandidate=e=>e.candidate&&sig(id,{c:e.candidate.toJSON()});pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState))g.drop()};
   pc.ondatachannel=e=>{const d=e.channel;d.onopen=()=>{if(g.up)return;g.up=1;h.L.set(id,{out:s=>{if(d.readyState==='open'&&d.bufferedAmount<4e6)d.send(s)},end:()=>setTimeout(()=>g.drop(),300)});h.put(id,'open')};if(d.readyState==='open')d.onopen();d.onmessage=e=>{g.at=T();if(typeof e.data==='string'&&e.data.length<9000&&e.data!=='~')h.put(id,'msg',e.data)};d.onclose=()=>g.drop()};
   (async()=>{try{await pc.setRemoteDescription(m.d);await pc.setLocalDescription(await pc.createAnswer());sig(id,{d:pc.localDescription.toJSON()});for(const c of g.q.splice(0))await pc.addIceCandidate(c)}catch{g.drop()}})()}
  else if(m.c&&g&&g.pc){if(g.pc.remoteDescription)g.pc.addIceCandidate(m.c).catch(()=>{});else if(g.q.length<40)g.q.push(m.c)}
  else if(m.o){g?.drop();if(h.G.size>=CAP+3)return;const R=new Relay(id,d=>{g.at=T();if(d.length<9000&&d!=='~')h.put(id,'msg',d)},()=>g.drop());g={R,at:T(),drop(){if(h.G.get(id)===g)h.G.delete(id);R.stop();h.put(id,'close');h.L.delete(id);sig(id,{x:1})}};h.G.set(id,g);h.L.set(id,{out:s=>R.send(s),end:()=>{R.flush();setTimeout(()=>g.drop(),300)}});h.put(id,'open');sig(id,{o:1})}
  else if(m.r&&g&&g.R){g.at=T();g.R.take(m)}};
 h.put=(id,k,d)=>w.postMessage({id,k,d});h.iv=setInterval(()=>{const t=T();if(t-h.last>4500)h.dim=t+9000;h.last=t;for(const g of[...(h.G||new Map()).values()])if(t-g.at>60000)g.drop();beacon()},1400);beacon();net.role='host';return h}
function stopHost(){const h=H;if(!h)return;H=null;clearInterval(h.iv);pub('b',{h:'x'});for(const g of[...(h.G||new Map()).values()])g.drop();for(const l of h.L.values())l.end();h.w.terminate();inbox=null;net.role=''}
// ================= вход в мир =================
const pick=skip=>[...hosts.values()].filter(h=>T()-h.t<4200&&h.n<CAP&&!skip.has(h.id)).sort((a,b)=>b.n-a.n||(a.id<b.id?-1:1))[0];
export function dial(){start();const w={readyState:0,send(d){w.out&&w.out(d)},close(){if(w.readyState===3)return;w.readyState=3;w.fin&&w.fin();setTimeout(()=>w.onclose&&w.onclose(),0)}};
 const opened=(out,fin)=>{w.out=out;w.fin=fin;w.readyState=1;w.onopen&&w.onopen()},data=d=>{w.at=T();if(w.readyState===1)w.onmessage&&w.onmessage({data:d})};
 (async()=>{const skip=new Set();for(let a=0;a<6&&w.readyState===0;a++){
   if(H){const h=H;h.L.set('me',{out:data,end:()=>w.close()});net.relay=false;net.role='host';h.put('me','open');opened(d=>h.put('me','msg',d),()=>{h.L.delete('me');h.put('me','close')});return}
   await Promise.race([upP,wait(4500)]);const on=B.some(b=>b.ok);if(on)pub('b',{q:1});
   // ищем ведущего; если его нет, договариваемся, кто им станет: сначала компьютеры, потом телефоны
   const t0=T(),need=on?(phone?3600:2200)+Math.random()*500:0;let h=null,asked=0;while(T()-t0<need){await wait(150);h=pick(skip);if(h&&T()-t0>450)break;if(!asked&&T()-t0>900){asked=1;pub('b',{q:1,w:phone?1:0})}}
   if(!h&&on){const rank=(phone?1:0)+me;for(const[id,x]of wants)if(T()-x.t<5000&&x.w+id<rank){for(let i=0;i<22&&!h;i++){await wait(150);h=pick(skip)}break}}
   if(h){net.role='guest';if(await guest(h.id,w,opened,data))return;skip.add(h.id);continue}
   try{await openHost()}catch(e){console.error(e);break}}
  if(w.readyState===0)w.close()})();return w}
async function guest(id,w,opened,data){let pc,dc,done;cur={id,w};const res=new Promise(r=>done=r),Q=[];const clean=()=>{try{pc&&pc.close()}catch{}pc=null};
 const watch=(lim,ping)=>{w.at=T();const iv=setInterval(()=>{ping();if(T()-w.at>lim){clearInterval(iv);hosts.delete(id);w.close()}if(w.readyState===3)clearInterval(iv)},1000)};
 if(!forceRelay&&self.RTCPeerConnection){pc=new RTCPeerConnection({iceServers:ICE});dc=pc.createDataChannel('g');const p=pc;pc.onicecandidate=e=>e.candidate&&sig(id,{c:e.candidate.toJSON()});inbox=async m=>{if(m.i!==id||pc!==p)return;try{if(m.d&&m.d.type==='answer'){await p.setRemoteDescription(m.d);for(const c of Q.splice(0))await p.addIceCandidate(c)}else if(m.c){if(p.remoteDescription)await p.addIceCandidate(m.c);else Q.push(m.c)}}catch{}};
  dc.onopen=()=>done(1);await pc.setLocalDescription(await pc.createOffer());sig(id,{d:pc.localDescription.toJSON()});const ok=await Promise.race([res,wait(8000).then(()=>0)]);
  if(w.readyState===3){clean();return true}if(ok){net.relay=false;dc.onmessage=e=>typeof e.data==='string'&&data(e.data);dc.onclose=()=>{hosts.delete(id);w.close()};opened(d=>dc.readyState==='open'&&dc.send(d),()=>{sig(id,{x:1});clean()});watch(4500,()=>dc.readyState==='open'&&dc.send('~'));return true}clean()}
 // напрямую не вышло
 let R,yes;const go=new Promise(r=>yes=r);R=new Relay(id,data,()=>w.close());inbox=m=>{if(m.i!==id)return;if(m.o)yes(1);else if(m.x){hosts.delete(id);w.readyState===1?w.close():yes(0)}else if(m.r)R.take(m)};sig(id,{o:1});const ok=await Promise.race([go,wait(5000).then(()=>0)]);if(!ok||w.readyState===3){R.stop();return w.readyState===3}net.relay=true;opened(d=>R.send(d),()=>{R.stop();sig(id,{x:1})});watch(9000,()=>R.send('~'));return true}
addEventListener('pagehide',()=>{if(H)pub('b',{h:'x'})});
export const isHost=()=>!!H;
if(local)self.NET_={net,stopHost,get H(){return H},hosts,me};
