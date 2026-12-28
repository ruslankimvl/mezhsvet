// Мир: чудовища, бой, вещи, задания. Работает в браузере ведущего игрока (host.js).
import {HALF,SPEED,TICK,MAXLVL,clamp,mix,ZONES,zoneAt,height,WATER,collide,CLASSES,need,heroStats,itemStats,price,upCost,MOBS,NPC,quest,itemScore,FIRES,CANES,RIDE} from './shared.js';

const VIEW=78,now=()=>Date.now(),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):null,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const cleanName=s=>String(s||'').normalize('NFC').replace(/[^\p{L}\p{N} \-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);
const inTown=o=>Math.hypot(o.x,o.z)<46,rift=ZONES.find(z=>z.k==='rift'),inRift=o=>D(o,rift)<rift.r;

export class World{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.cap=env.CAP||70;this.p2p=!!env.P2P;this.dev=env.DEV==='1';this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS heroes(id TEXT PRIMARY KEY,name TEXT,data TEXT,at INTEGER);CREATE UNIQUE INDEX IF NOT EXISTS hn ON heroes(name)');
  this.pl=new Map();this.mobs=[];this.shots=[];this.later=[];this.id=1;this.timer=null;this.t=now();this.chest=null;this.chestT=now()+30000;this.n=0;this.spawnAll()}
 join(b){const c={ws:b,p:null,rate:0,rt:now(),busy:false};
  b.addEventListener('message',e=>{try{this.msg(c,e.data)}catch(x){console.error(x.stack)}});const bye=()=>{if(c.p){this.leave(c.p);c.p=null}};b.addEventListener('close',bye);b.addEventListener('error',bye)}
 // --- вход ---
 async hello(c,m){if(c.busy||c.p)return;c.busy=true;const err=s=>{c.ws.send(JSON.stringify({t:'no',s}));c.busy=false};
  if(this.pl.size>=this.cap)return err('Мир полон, попробуйте через пару минут.');let h=null,id=null,key=null;
  if(this.p2p){if(typeof m.key!=='string'||!/^[0-9a-f]{40}$/.test(m.key))return err('Не получилось войти.');id=key=m.key;if(m.hero){h=cleanHero(m.hero);if(!h)return err('Герой повреждён.')}else{const name=cleanName(m.name);if([...name].length<2)return err('Имя слишком короткое: нужно хотя бы две буквы.');if(!Object.hasOwn(CLASSES,m.c))return err('Выберите класс.');h=this.fresh(name,m.c,num(m.look,0,5)|0)}}else{
  if(typeof m.key==='string'&&/^[0-9a-f]{40}$/.test(m.key)){id=await hash(m.key);const r=this.sql.exec('SELECT data FROM heroes WHERE id=?',id).toArray()[0];if(r){h=JSON.parse(r.data);key=m.key}else if(!m.name)return err('Герой с таким кодом не найден.')}
  if(!h){const name=cleanName(m.name);if([...name].length<2)return err('Имя слишком короткое: нужно хотя бы две буквы.');if(!Object.hasOwn(CLASSES,m.c))return err('Выберите класс.');if(this.sql.exec('SELECT 1 FROM heroes WHERE name=?',name).toArray().length)return err('Такое имя уже занято.');
   key=hex(crypto.getRandomValues(new Uint8Array(20)));id=await hash(key);h=this.fresh(name,m.c,num(m.look,0,5)|0);
   try{this.sql.exec('INSERT INTO heroes VALUES(?,?,?,?)',id,name,JSON.stringify(h),now())}catch{return err('Такое имя уже занято.')}}}
  if(this.dev&&m.dev){Object.assign(h,m.dev);for(const s of[0,1,2])h.eq[s]=this.item(s,3,h.l,h.c)}
  for(const q of this.pl.values())if(q.hid===id){this.tell(q,{t:'no',s:'Этот герой вошёл с другого устройства.'});try{q.ws.close(1000)}catch{}this.leave(q)}
  const s=heroStats(h),p={id:this.id++,k:'p',hid:id,ws:c.ws,c,h,x:h.x,z:h.z,r:0,st:0,s,hp:s.hp,mp:s.mp,cd:[0,0,0,0,0],see:new Map(),lite:m.lite?1:0,mt:now(),dead:0,sh:0,bf:0,slow:0,stun:0,inv:0,dodge:0,potT:0,fight:0,dirty:true,chatT:0,zone:'',jump:0,saveT:now()+rnd(20000,40000)};
  if(!inTown(p)&&zoneAt(p.x,p.z)?.pvp){p.x=0;p.z=9}c.p=p;c.busy=false;this.pl.set(p.id,p);this.tell(p,{t:'w',id:p.id,key,h:this.pub(p),x:p.x,z:p.z,online:this.pl.size,npc:1});this.say(null,`${h.name} входит в Межсвет`,'sys');
  if(!this.timer){this.t=now();this.timer=setInterval(()=>{try{this.tick()}catch(e){console.error(e.stack)}},TICK)}}
 fresh(name,c,look){return{name,c,l:1,xp:0,g:20,hpot:3,eq:[this.item(0,0,1,c),null,null],bag:[],q:{i:0,s:0,n:0},x:0,z:9,look,kills:0,glory:0,bosses:0}}
 pub(p){const h=p.h;return{name:h.name,c:h.c,l:h.l,xp:h.xp,nx:need(h.l),g:h.g,hpot:h.hpot,eq:h.eq,bag:h.bag,q:h.q,s:p.s,look:h.look,kills:h.kills,glory:h.glory,bosses:h.bosses}}
 save(p){const h=p.h;h.x=Math.round(p.x*10)/10;h.z=Math.round(p.z*10)/10;if(p.dead||inRift(p)){h.x=0;h.z=9}if(!this.p2p)this.sql.exec('UPDATE heroes SET data=?,at=? WHERE id=?',JSON.stringify(h),now(),p.hid);p.saveT=now()+30000}
 leave(p){if(!this.pl.delete(p.id))return;this.save(p);for(const m of this.mobs){m.dmgBy.delete(p.id);if(m.tg===p.id)m.tg=0}if(!this.pl.size){clearInterval(this.timer);this.timer=null;this.shots=[];this.later=[]}}
 tell(p,o){try{p.ws.send(typeof o==='string'?o:JSON.stringify(o))}catch{}}
 near(o,m,r=VIEW){const s=JSON.stringify(m);for(const p of this.pl.values())if(D(p,o)<r)this.tell(p,s)}
 fx(o,m){this.near(o,{t:'f',...m})}
 say(p,s,k='all'){const o=JSON.stringify({t:'c',n:p?p.h.name:'',s,k});for(const q of this.pl.values())this.tell(q,o)}
 note(p,s,k=''){this.tell(p,{t:'n',s,k})}
 // --- сообщения игрока ---
 msg(c,raw){if(typeof raw!=='string'||raw.length>700)return;const T=now();c.rate=Math.max(0,c.rate-(T-c.rt)*.04)+1;c.rt=T;if(c.rate>90)return;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;
  if(m.t==='hi')return void this.hello(c,m).catch(e=>console.error(e.stack));const p=c.p;if(!p)return;const h=p.h;
  if(m.t==='ping')return this.tell(p,{t:'pong',a:m.a});
  if(m.t==='m'){const x=num(m.x,-HALF,HALF),z=num(m.z,-HALF,HALF),r=num(m.r,-10,10);if(x===null||z===null||r===null||p.dead)return;const dt=Math.min(1,(T-p.mt)/1000);p.mt=T;p.jump=Math.min(2.2,p.jump+dt*1.5);const v=SPEED*(p.ride?RIDE:1)*(p.slow>T?.5:1)*(p.stun>T?.1:1),lim=v*dt*1.15+p.jump+(p.dodge>T-600?5.5:0),d=Math.hypot(x-p.x,z-p.z);
   if(d>lim){this.tell(p,{t:'k',x:p.x,z:p.z});return}p.jump-=Math.max(0,d-v*dt*1.05);if(p.jump<0)p.jump=0;if(d>.08)p.rest=0;p.x=x;p.z=z;p.r=wrap(r);p.st=m.s?1:0;return}
  if(m.t==='r'){if(p.dead&&T>p.dead+2500){p.dead=0;p.hp=p.s.hp;p.mp=p.s.mp;this.port(p,rnd(-3,3),9);p.inv=T+3000}return}
  if(m.t==='c'){const s=String(m.s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,160);if(!s||T<p.chatT)return;p.chatT=T+900;this.say(p,s);return}
  if(p.dead)return;
  if(m.t==='h'){if(p.ride)p.ride=0;else if(T-p.fight<4000)return this.note(p,'Конь не подойдёт, пока идёт бой.');else{p.ride=1;p.rest=0}return}
  if(m.t==='rest'){if(p.rest){p.rest=0;return}if(FIRES.some(f=>D(f,p)<5.5)&&T-p.fight>3000){p.rest=T;p.ride=0}return}
  if(m.t==='cut'){if(T<(p.cutT||0)||!CANES.some(f=>D(f,p)<6))return;p.cutT=T+30000;p.fight=0;const ok=num(m.n,0,6)===6;this.fx(p,{e:'cut',i:p.id,ok:ok?1:0});if(ok){const g=6+h.l*2;h.g+=g;p.bf2=T+90000;this.note(p,`Чистый срез! +${g} золота, удары сильнее на полторы минуты`,'gold');this.xp(p,8+need(h.l)*.035)}return}
  if(m.t==='a'){p.ride=0;p.rest=0;return this.cast(p,m,T)}
  if(m.t==='d'){if(T<p.dodge+1000||p.stun>T)return;p.dodge=T;p.inv=Math.max(p.inv,T+420);this.fx(p,{e:'dodge',i:p.id,r:num(m.r,-10,10)||0});return}
  if(m.t==='p'){if(h.hpot<1||T<p.potT||p.hp>=p.s.hp)return;h.hpot--;p.potT=T+6000;this.heal(p,p.s.hp*.42);this.fx(p,{e:'pot',i:p.id});this.upd(p);return}
  if(m.t==='eq'){const i=h.bag.findIndex(q=>q.i===m.i);if(i<0)return;const q=h.bag[i];if(q.s===0&&q.c!==h.c)return this.note(p,'Это оружие не для вашего класса.');if(q.l>h.l+2)return this.note(p,`Нужен уровень ${q.l-2}.`);const old=h.eq[q.s];h.bag.splice(i,1);h.eq[q.s]=q;if(old)h.bag.push(old);this.stat(p);this.looks(p);return}
  const at=k=>{const n=NPC.find(q=>q.k===k);return D(p,n)<7};
  if(m.t==='sell'){if(!at('smith'))return this.note(p,'Подойдите к кузнецу Агате.');let g=0;if(m.i==='junk'){h.bag=h.bag.filter(q=>{if(q.r<2&&!(q.s===0&&q.c!==h.c?false:itemScore(q)>itemScore(h.eq[q.s]))){g+=price(q);return false}return true})}else{const i=h.bag.findIndex(q=>q.i===m.i);if(i<0)return;g=price(h.bag[i]);h.bag.splice(i,1)}if(g){h.g+=g;this.note(p,`Продано: +${g} золота`,'gold')}else this.note(p,'Продавать нечего.');return this.upd(p)}
  if(m.t==='up'){if(!at('smith'))return this.note(p,'Подойдите к кузнецу Агате.');const q=h.eq[num(m.s,0,2)|0];if(!q)return;if((q.u||0)>=10)return this.note(p,'Лучше уже не сделать.');const c=upCost(q);if(h.g<c)return this.note(p,'Не хватает золота.');h.g-=c;q.u=(q.u||0)+1;this.note(p,`Заточено до +${q.u}`,'gold');this.stat(p);return}
  if(m.t==='buy'){if(!at('herb'))return this.note(p,'Подойдите к травнице Юне.');const c=12+h.l*2;if(h.hpot>=20)return this.note(p,'Больше двадцати зелий не унести.');if(h.g<c)return this.note(p,'Не хватает золота.');h.g-=c;h.hpot++;return this.upd(p)}
  if(m.t==='q'){if(!at('elder'))return this.note(p,'Подойдите к старосте Мирону.');const q=h.q,Q=quest(h);if(q.s===0){q.s=1;q.n=0;this.note(p,`Задание: ${Q.n}`,'quest')}else if(q.s===2){h.g+=Q.g;q.i++;q.s=0;q.n=0;const it=this.item(null,Q.it,h.l,h.c);this.give(p,it);this.note(p,`Выполнено: ${Q.n}. +${Q.g} золота`,'quest');this.xp(p,Q.xp)}return this.upd(p)}}
 port(p,x,z){p.x=x;p.z=z;p.mt=now();this.tell(p,{t:'k',x,z})}
 upd(p){p.dirty=true}
 stat(p){const a=p.s.hp;p.s=heroStats(p.h);p.hp=Math.min(p.s.hp,p.hp+Math.max(0,p.s.hp-a));p.mp=Math.min(p.s.mp,p.mp);p.dirty=true}
 looks(p){for(const q of this.pl.values())q.see.delete(p.id)}
 // --- умения ---
 cast(p,m,T){const i=num(m.i,0,4)|0,S=CLASSES[p.h.c].sk[i];if(!S||p.stun>T||T<p.cd[i]-60||(S.lvl||1)>p.h.l||p.mp<S.mp)return;const r=num(m.r,-10,10);if(r===null)return;let x=num(m.x,-HALF,HALF),z=num(m.z,-HALF,HALF);if(x===null||z===null){x=p.x+Math.sin(r)*8;z=p.z+Math.cos(r)*8}
  p.cd[i]=T+S.cd*1000;p.mp-=S.mp;p.r=wrap(r);p.fight=T;const o={e:'cast',i:p.id,k:i,r:p.r};const el=S.el;
  const hit=(q,k,f={})=>this.strike(p,q,k,{...S,...f});
  if(S.t==='arc'){this.fx(p,o);this.do(S.big?260:130,()=>{for(const q of this.foes(p))if(this.arc(p,q,S.r,S.arc,p.r))hit(q,S.dmg)})}
  else if(S.t==='spin'){this.fx(p,o);this.do(160,()=>{for(const q of this.foes(p))if(D(p,q)<S.r+q.rad)hit(q,S.dmg)})}
  else if(S.t==='dash'||S.t==='blink'){const d=clamp(Math.hypot(x-p.x,z-p.z)-1.4,2.5,S.r),a={x:p.x,z:p.z},b=collide({x:p.x+Math.sin(p.r)*d,z:p.z+Math.cos(p.r)*d});o.x=b.x;o.z=b.z;o.x0=a.x;o.z0=a.z;this.fx(p,o);p.inv=Math.max(p.inv,T+300);p.x=b.x;p.z=b.z;p.mt=T;p.jump=2.2;this.tell(p,{t:'k',x:b.x,z:b.z,g:1});this.do(140,()=>{for(const q of this.foes(p)){const L=((b.x-a.x)**2+(b.z-a.z)**2)||1,t=clamp(((q.x-a.x)*(b.x-a.x)+(q.z-a.z)*(b.z-a.z))/L,0,1),e=Math.hypot(q.x-a.x-(b.x-a.x)*t,q.z-a.z-(b.z-a.z)*t);if(S.t==='dash'?e<2.1+q.rad:D(p,q)<3.6+q.rad)hit(q,S.dmg)}})}
  else if(S.t==='shield'){this.fx(p,o);for(const q of this.pl.values())if(!q.dead&&D(p,q)<S.r&&(q===p||!inRift(q)))q.sh=T+S.dur*1000}
  else if(S.t==='heal'){this.fx(p,o);for(const q of this.pl.values())if(!q.dead&&D(p,q)<S.r&&(q===p||!inRift(q)))this.heal(q,p.s.hp*S.heal*.5+p.s.atk*2.2)}
  else if(S.t==='buff'){this.fx(p,o);p.bf=T+S.dur*1000}
  else if(S.t==='bolt'){this.fx(p,o);this.do(120,()=>this.shot(p,p.r,S,S.dmg))}
  else if(S.t==='fan'){this.fx(p,o);this.do(110,()=>{for(let k=0;k<S.cnt;k++)this.shot(p,p.r+(k-(S.cnt-1)/2)*.17,S,S.dmg)})}
  else if(S.t==='rain'){const d=Math.hypot(x-p.x,z-p.z);if(d>S.r){x=p.x+(x-p.x)/d*S.r;z=p.z+(z-p.z)/d*S.r}o.x=x;o.z=z;this.fx(p,o);for(let k=0;k<S.hits;k++)this.do(500+k*330,()=>{for(const q of this.foes(p))if(Math.hypot(q.x-x,q.z-z)<S.aoe+q.rad)hit(q,S.dmg)})}
  else if(S.t==='flurry'){this.fx(p,o);for(let k=0;k<S.hits;k++)this.do(100+k*130,()=>{if(!p.dead)for(const q of this.foes(p))if(this.arc(p,q,S.r,S.arc,p.r))hit(q,S.dmg)})}
  if(i>0)p.dirty=true}
 do(ms,f){this.later.push([now()+ms,f])}
 arc(a,q,r,w,dir){const d=D(a,q);if(d>r+q.rad)return false;return d<1.3+q.rad*.6||Math.abs(wrap(Math.atan2(q.x-a.x,q.z-a.z)-dir))<w}
 *foes(p){for(const m of this.mobs)if(m.hp>0&&Math.abs(m.x-p.x)<40&&Math.abs(m.z-p.z)<40)yield m;if(inRift(p))for(const q of this.pl.values())if(q!==p&&!q.dead&&inRift(q)){q.rad=.5;yield q}}
 shot(o,r,S,dmg){const s={id:this.id++,o,x:o.x+Math.sin(r)*.9,z:o.z+Math.cos(r)*.9,r,sp:S.sp||20,left:S.r,S,dmg,hit:new Set()};this.shots.push(s);this.fx(o,{e:'shot',s:s.id,i:o.id,x:s.x,z:s.z,r,v:s.sp,d:S.r,el:S.el||'dark'})}
 strike(p,q,k,S={}){const T=now();if(q.k==='p'?(q.dead||q.inv>T):q.hp<=0||q.st==='back')return;const crit=Math.random()*100<p.s.crit,buf=p.bf>T?1.4:1,bl=p.bf2>T?1.12:1;let d=p.s.atk*k*rnd(.9,1.1)*(crit?1.8:1)*buf*bl;
  if(q.k==='p'){d*=.42*100/(100+q.s.def);if(q.sh>T)d*=.5;q.fight=T;q.hp-=d;q.last=p}else{const over=q.d.l-p.h.l;d*=over>3?Math.max(.35,1-(over-3)*.12):1;q.hp-=d;q.dmgBy.set(p.id,(q.dmgBy.get(p.id)||0)+d);if(!q.tg)q.tg=p.id;if(S.stun&&!q.d.boss){q.stun=T+S.stun*1000;q.wind=0}if(S.slow)q.slow=T+S.slow*1000}
  if(q.k==='p'){if(S.stun)q.stun=T+S.stun*600;if(S.slow)q.slow=T+S.slow*700}
  if(buf>1&&!S.dot)for(let n=1;n<=3;n++)this.do(n*900,()=>this.strike(p,q,.16,{dot:1}));
  this.fx(q,{e:'hit',i:q.id,b:p.id,d:Math.max(1,Math.round(d)),c:crit?1:0,el:S.el});if(q.hp<=0)q.k==='p'?this.killP(q,p):this.killM(q)}
 heal(p,v){v=Math.min(v,p.s.hp-p.hp);if(v<=0)return;p.hp+=v;this.fx(p,{e:'heal',i:p.id,d:Math.round(v)})}
 hurt(p,d,m){const T=now();if(p.dead||p.inv>T)return;p.rest=0;if(p.ride&&Math.random()<.5)p.ride=0;d*=100/(100+p.s.def*1.6);if(p.sh>T)d*=.5;d=Math.max(1,d*rnd(.88,1.12));p.hp-=d;p.fight=T;this.fx(p,{e:'hit',i:p.id,b:m.id,d:Math.round(d),c:0,m:1});if(p.hp<=0)this.killP(p,null,m)}
 killP(p,by,m){p.hp=0;p.dead=now();p.ride=p.rest=0;p.sh=p.bf=0;for(const q of this.mobs){q.dmgBy.delete(p.id);if(q.tg===p.id)q.tg=0}this.fx(p,{e:'die',i:p.id});if(by){by.h.glory++;const g=Math.min(60,5+p.h.l*3);by.h.g+=g;this.say(null,`${by.h.name} одолел ${p.h.name} в Разломе`,'sys');this.note(by,`+1 слава, +${g} золота`,'gold');this.upd(by)}this.tell(p,{t:'dead',by:by?by.h.name:m?m.d.n:''})}
 killM(m){m.hp=0;m.dieT=now();m.wind=0;this.fx(m,{e:'die',i:m.id});let tot=0;for(const v of m.dmgBy.values())tot+=v;const who=[...m.dmgBy.keys()].map(i=>this.pl.get(i)).filter(p=>p&&D(p,m)<70);
  for(const p of who){const sh=m.d.boss?1:Math.min(1,.45+.55/who.length+(m.dmgBy.get(p.id)/tot)*.3),dl=p.h.l-m.d.l,f=dl>4?Math.max(.1,1-(dl-4)*.18):1;p.h.kills++;if(m.d.boss)p.h.bosses++;p.h.g+=Math.round((3+m.d.l*2)*(m.d.boss?14:1)*rnd(.8,1.3)*sh);
   const Q=quest(p.h),q=p.h.q;if(q.s===1&&Q.k===m.key&&++q.n>=Q.c){q.s=2;this.note(p,'Задание выполнено. Вернитесь к старосте Мирону.','quest')}
   const n=m.d.boss?3:Math.random()<.32?1:0;for(let i=0;i<n;i++){const v=Math.random(),r=m.d.boss?(v<.12?4:v<.5?3:2):v<.03?3:v<.15?2:v<.5?1:0;this.give(p,this.item(null,r,clamp(m.d.l+Math.round(rnd(-1,1.4)),1,MAXLVL),Math.random()<.8?p.h.c:null))}
   if(Math.random()<.16){p.h.hpot=Math.min(20,p.h.hpot+1);this.note(p,'Найдено зелье')}this.xp(p,m.d.xp*sh*f)}
  if(m.d.boss&&who.length)this.say(null,`${m.d.n} повержен! Герои: ${who.map(p=>p.h.name).slice(0,8).join(', ')}`,'boss');
  m.dmgBy.clear();if(m.add)this.mobs.splice(this.mobs.indexOf(m),1,Object.assign(m,{gone:now()+4000}))}
 xp(p,v){const h=p.h;v=Math.round(v*(p.rst>now()?1.2:1));if(h.l>=MAXLVL)return this.upd(p);h.xp+=v;this.tell(p,{t:'xp',v});let up=false;while(h.l<MAXLVL&&h.xp>=need(h.l)){h.xp-=need(h.l);h.l++;up=true}if(up){this.stat(p);p.hp=p.s.hp;p.mp=p.s.mp;this.fx(p,{e:'lvl',i:p.id,l:h.l});this.looks(p);const S=CLASSES[h.c].sk.find(s=>s.lvl===h.l);this.note(p,`Уровень ${h.l}!`+(S?` Новое умение: ${S.n}`:''),'lvl')}this.upd(p)}
 item(s,r,l,c){if(s===null)s=Math.floor(rnd(3));const cs=Object.keys(CLASSES);return{i:(Math.random()*2**40).toString(36)+(this.id++).toString(36),s,r,l,b:Math.floor(rnd(3)),p:Math.floor(rnd(10)),u:0,...(s===0?{c:c||cs[Math.floor(rnd(3))]}:{})}}
 give(p,it){const h=p.h;if(h.bag.length>=30){const g=price(it);h.g+=g;this.note(p,`Сумка полна: вещь продана за ${g}`,'gold');return}h.bag.push(it);this.tell(p,{t:'loot',it});this.upd(p)}
 // --- чудовища ---
 spawnAll(){for(const k in MOBS){const d=MOBS[k],z=ZONES.find(q=>q.k===d.z);for(let i=0;i<d.cnt;i++){let x=z.x,zz=z.z;if(!d.boss)for(let t=0;t<30;t++){const a=rnd(6.283),r=Math.sqrt(Math.random())*z.r*.95;x=z.x+Math.cos(a)*r;zz=z.z+Math.sin(a)*r;if(height(x,zz)>WATER-.6&&!this.mobs.some(m=>Math.hypot(m.x-x,m.z-zz)<7))break}this.mob(k,x,zz)}}}
 mob(k,x,z,add){const d=MOBS[k],o=collide({x,z},.5+d.s*.3),m={id:this.id++,k:'m',key:k,d,x:o.x,z:o.z,hx:o.x,hz:o.z,r:rnd(6.283),hp:d.hp,max:d.hp,rad:.45*d.s+.1,st:'idle',mv:0,tg:0,wind:0,cd:0,stun:0,slow:0,wt:0,wx:x,wz:z,dmgBy:new Map(),dieT:0,add,pat:0};this.mobs.push(m);return m}
 mobTick(m,T,dt){
  if(m.hp<=0){if(m.gone){if(T>m.gone)m.rm=true;return}if(T>m.dieT+(m.d.boss?150000:(m.wtR||=20000+rnd(6000))/(1+this.pl.size/6))){m.hp=m.max;m.x=m.hx;m.z=m.hz;m.tg=0;m.st='idle';m.dieT=0;m.dmgBy.clear();m.half=false;for(const p of this.pl.values())p.see.delete(m.id)}return}
  m.mv=0;if(m.stun>T)return;const go=(x,z,v)=>{const a=Math.atan2(x-m.x,z-m.z);m.r+=clamp(wrap(a-m.r),-dt*9,dt*9);const s=v*(m.slow>T?.5:1)*dt,o={x:m.x+Math.sin(a)*s,z:m.z+Math.cos(a)*s};collide(o,m.rad*.8);if(Math.hypot(o.x,o.z)<48&&!inTown(m))return;m.x=o.x;m.z=o.z;m.mv=1};
  if(m.wind){if(T>=m.wind){m.wind=0;m.act()}return}
  if(m.st==='back'){if(Math.hypot(m.hx-m.x,m.hz-m.z)<1.5){m.st='idle';m.hp=m.max;m.half=false}else go(m.hx,m.hz,m.d.spd*1.6);return}
  let t=m.tg&&this.pl.get(m.tg);if(t&&(t.dead||D(t,m)>55||inTown(t)))t=null;
  if(!t){m.tg=0;let b=m.d.ag;for(const p of this.pl.values()){if(p.dead||p.inv>T+1500||inTown(p))continue;const d=D(p,m)*(p.h.l>m.d.l+5&&!m.d.boss?2.4:1);if(d<b){b=d;t=p}}if(t)m.tg=t.id;
   else if(m.dmgBy.size||m.hp<m.max){m.st='back';m.dmgBy.clear();return}}
  if(!t){if(T>m.wt){m.wt=T+rnd(2500,8000);const a=rnd(6.283),r=rnd(6);m.wx=m.hx+Math.cos(a)*r;m.wz=m.hz+Math.sin(a)*r}if(!m.d.boss&&Math.hypot(m.wx-m.x,m.wz-m.z)>.8&&T<m.wt-1500)go(m.wx,m.wz,m.d.spd*.35);return}
  if(m.dmgBy.size>1&&T>(m.sw||0)){m.sw=T+3000;let b=0;for(const[i,v]of m.dmgBy){const p=this.pl.get(i);if(p&&!p.dead&&v*(p.h.c==='guard'?1.8:1)>b&&D(p,m)<40){b=v*(p.h.c==='guard'?1.8:1);t=p;m.tg=i}}}
  if(Math.hypot(m.x-m.hx,m.z-m.hz)>(m.d.boss?34:42)&&!m.add){m.st='back';m.tg=0;m.dmgBy.clear();return}
  const d=D(t,m),R=m.d.rng+m.rad;if(d>R*.86)go(t.x,t.z,m.d.spd);else m.r+=clamp(wrap(Math.atan2(t.x-m.x,t.z-m.z)-m.r),-dt*8,dt*8);
  if(d<R&&T>m.cd){m.cd=T+m.d.cd*1000*rnd(.9,1.2);if(m.d.boss)return this.boss(m,t,T);const a=Math.atan2(t.x-m.x,t.z-m.z);m.r=a;const w=m.d.shot?500:430;m.wind=T+w;this.fx(m,{e:'wind',i:m.id,r:a,w,k:m.d.shot?1:0});
   m.act=()=>{if(m.d.shot)this.shot(m,Math.atan2(t.x-m.x,t.z-m.z),{sp:15,r:m.d.rng+6,el:m.key==='wisp'?'spark':'dark'},m.d.dmg);else for(const p of this.pl.values())if(!p.dead&&this.arc(m,{x:p.x,z:p.z,rad:.5},m.d.rng,.95,m.r))this.hurt(p,m.d.dmg,m)}}}
 boss(m,t,T){const rage=m.hp<m.max*.4,pat=m.pat++%4;const zone=(x,z,r,w,k,dmg)=>{this.fx(m,{e:'tele',i:m.id,x,z,r,w,k});this.do(w,()=>{if(m.hp<=0)return;this.fx(m,{e:'boom',x,z,r,k});for(const p of this.pl.values())if(!p.dead){const d=Math.hypot(p.x-x,p.z-z);if(k==='ring'?d>r*.45&&d<r:d<r)this.hurt(p,m.d.dmg*dmg,m)}})};
  if(!m.half&&m.hp<m.max*.55){m.half=true;this.fx(m,{e:'roar',i:m.id});this.near(m,{t:'n',s:`${m.d.n} зовёт подмогу!`,k:'boss'});for(let i=0;i<3+Math.min(3,m.dmgBy.size);i++){const a=i*1.7;const q=this.mob(m.d.add,m.x+Math.cos(a)*8,m.z+Math.sin(a)*8,1);q.tg=t.id}return}
  if(pat===1){const w=rage?850:1100;m.wind=T+w;this.fx(m,{e:'wind',i:m.id,r:m.r,w,k:2});zone(t.x,t.z,5.2,w,'slam',1.5);if(rage)for(const p of this.pl.values())if(p!==t&&!p.dead&&D(p,m)<26)zone(p.x,p.z,4.2,w+250,'slam',1.2);m.act=()=>{}}
  else if(pat===3){const w=1300;m.wind=T+w;this.fx(m,{e:'wind',i:m.id,r:m.r,w,k:2});zone(m.x,m.z,rage?16:13,w,rage&&m.pat%8>4?'ring':'nova',1.7);m.act=()=>{}}
  else{const w=rage?420:560,a=Math.atan2(t.x-m.x,t.z-m.z);m.r=a;m.wind=T+w;this.fx(m,{e:'wind',i:m.id,r:a,w,k:0});m.act=()=>{for(const p of this.pl.values())if(!p.dead&&this.arc(m,{x:p.x,z:p.z,rad:.5},m.d.rng,1.1,m.r))this.hurt(p,m.d.dmg,m)}}}
 // --- шаг мира ---
 tick(){const T=now(),dt=Math.min(.25,(T-this.t)/1000);this.t=T;this.n++;
  if(this.later.length){const L=this.later;this.later=[];for(const e of L)if(e[0]<=T)e[1]();else this.later.push(e)}
  for(const m of this.mobs){let act=m.hp<=0||m.st==='back'||m.tg;if(!act)for(const p of this.pl.values())if(Math.abs(p.x-m.x)<60&&Math.abs(p.z-m.z)<60){act=true;break}if(act)this.mobTick(m,T,dt)}
  this.mobs=this.mobs.filter(m=>!m.rm&&!(m.add&&!m.gone&&m.hp>0&&!m.tg&&(m.idle=(m.idle||0)+1)>150));
  for(const s of this.shots){const n=Math.ceil(s.sp*dt/.8),e=s.sp*dt/n;for(let i=0;i<n&&s.left>0;i++){s.x+=Math.sin(s.r)*e;s.z+=Math.cos(s.r)*e;s.left-=e;const o=s.o;
    if(o.k==='m'){for(const p of this.pl.values())if(!p.dead&&Math.hypot(p.x-s.x,p.z-s.z)<1){this.hurt(p,s.dmg,o);s.left=0;break}}
    else for(const q of this.foes(o))if(Math.hypot(q.x-s.x,q.z-s.z)<.65+q.rad){if(s.S.aoe){for(const w of this.foes(o))if(Math.hypot(w.x-s.x,w.z-s.z)<s.S.aoe+w.rad)this.strike(o,w,s.dmg*(w===q?1:.7),s.S)}else this.strike(o,q,s.dmg,s.S);s.left=0;break}}
   if(s.left<=0){s.end=true;this.near(s,{t:'f',e:'pop',s:s.id,x:s.x,z:s.z,a:s.S.aoe||0,el:s.S.el||'dark'})}}
  this.shots=this.shots.filter(s=>!s.end);
  // ларец в Разломе
  if(!this.chest&&T>this.chestT){this.chest={x:rnd(-9,9),z:176+rnd(-9,9),t:0,who:0};this.say(null,'В Разломе появился ларец. Кто откроет, тому и добыча!','boss')}
  if(this.chest){const c=this.chest;let w=null,n=0;for(const p of this.pl.values())if(!p.dead&&D(p,c)<2.6){n++;w=p}if(n===1){if(c.who!==w.id){c.who=w.id;c.t=0}c.t+=dt;if(c.t>=5){this.chest=null;this.chestT=T+rnd(120000,180000);for(let i=0;i<2;i++)this.give(w,this.item(null,Math.random()<.2?4:3,w.h.l,w.h.c));w.h.g+=60+w.h.l*15;this.upd(w);this.say(null,`${w.h.name} открыл ларец Разлома`,'boss')}}else c.t=Math.max(0,c.t-dt*2)}
  const calm=[];for(const p of this.pl.values()){if(!p.dead){const c=T-p.fight>5000;if(p.rest){p.hp=Math.min(p.s.hp,p.hp+p.s.hp*.12*dt);p.mp=Math.min(p.s.mp,p.mp+p.s.mp*.12*dt);if(T-p.rest>6000&&!(p.rst>T+500000)){p.rst=T+600000;this.note(p,'Вы отдохнули: +20% опыта на десять минут','quest')}}p.hp=Math.min(p.s.hp,p.hp+p.s.hp*(c?.05:.006)*dt*(inTown(p)?3:1));p.mp=Math.min(p.s.mp,p.mp+p.s.mp*(c?.07:.032)*dt)}if(T>p.saveT)this.save(p);if(!this.p2p&&(T-p.mt>90000&&!p.dead||T-p.mt>180000))calm.push(p)}
  for(const p of calm){this.tell(p,{t:'no',s:'Вы долго стояли без движения. Герой сохранён.'});try{p.ws.close(1000)}catch{}p.c.p=null;this.leave(p)}
  this.send(T)}
 send(T){const E=[];for(const p of this.pl.values())E.push(p);for(const m of this.mobs)E.push(m);
  const top=this.n%21===0?[...this.pl.values()].map(p=>[p.h.name,p.h.l,p.h.c,Math.round(p.x),Math.round(p.z)]):null;
  for(const p of this.pl.values()){if(p.lite&&this.n%3)continue;const S=[],I=[],O=[];for(const e of E){const d=Math.max(Math.abs(e.x-p.x),Math.abs(e.z-p.z)),v=p.see.get(e.id);if(d>(v?VIEW+8:VIEW)){if(v){p.see.delete(e.id);O.push(e.id)}continue}
    if(!v)I.push(e.k==='p'?[e.id,'p',e.h.name,e.h.c,e.h.l,e.h.look,e.h.eq.map(q=>q?q.r+1:0),e.s.hp]:[e.id,'m',e.key,e.max]);
    const st=e.k==='p'?(e.dead?2:e.stun>T?3:e.st):(e.hp<=0?2:e.stun>T?3:e.mv),fl=(e.sh>T?1:0)|(e.slow>T?2:0)|(e.bf>T?4:0)|(e.wind?8:0)|(e.rest?16:0)|(e.ride?32:0);const a=[e.id,Math.round(e.x*20),Math.round(e.z*20),Math.round(e.r*50),st,Math.ceil(Math.max(0,e.hp)),fl],k=a.join();if(v!==k){p.see.set(e.id,k);S.push(a)}}
   for(const i of p.see.keys())if(!this.pl.has(i)&&!this.mobs.some(m=>m.id===i)){p.see.delete(i);O.push(i)}
   const o={t:'s',s:S,v:[Math.ceil(p.hp),Math.floor(p.mp)]};if(I.length)o.i=I;if(O.length)o.o=O;if(top)o.p=top;if(this.chest&&D(p,this.chest)<VIEW)o.ch=[Math.round(this.chest.x*10)/10,Math.round(this.chest.z*10)/10,Math.round(this.chest.t/5*100)/100];if(p.dirty){p.dirty=false;o.h=this.pub(p);o.cd=p.cd.map(c=>Math.max(0,c-T))}this.tell(p,o)}}
}
// герой приходит из браузера игрока: пропускаем только правильные поля
export function cleanHero(o){if(!o||typeof o!=='object')return null;const n=(v,a,b,d=a)=>typeof v==='number'&&isFinite(v)?clamp(Math.round(v),a,b):d,name=cleanName(o.name);if([...name].length<2||!Object.hasOwn(CLASSES,o.c))return null;const it=q=>{if(!q||typeof q!=='object')return null;const s=n(q.s,0,2);if(s===0&&!Object.hasOwn(CLASSES,q.c))return null;return{i:/^[a-z0-9.]{1,28}$/.test(q.i)?q.i:Math.random().toString(36).slice(2),s,r:n(q.r,0,4),l:n(q.l,1,MAXLVL),b:n(q.b,0,2),p:n(q.p,0,9),u:n(q.u,0,10),...(s===0?{c:q.c}:{})}};
 const l=n(o.l,1,MAXLVL),eq=[0,1,2].map(s=>{const q=it(o.eq?.[s]);return q&&q.s===s&&(s||q.c===o.c)?q:null});if(!eq[0])eq[0]={i:'start',s:0,r:0,l:1,b:0,p:0,u:0,c:o.c};const q=o.q||{};
 return{name,c:o.c,l,xp:n(o.xp,0,need(l)-1),g:n(o.g,0,1e7),hpot:n(o.hpot,0,20),eq,bag:(Array.isArray(o.bag)?o.bag:[]).slice(0,30).map(it).filter(Boolean),q:{i:n(q.i,0,9999),s:n(q.s,0,2),n:n(q.n,0,99)},x:n(o.x,-262,262,0),z:n(o.z,-262,262,9),look:n(o.look,0,5),kills:n(o.kills,0,1e7),glory:n(o.glory,0,1e7),bosses:n(o.bosses,0,1e6)}}
