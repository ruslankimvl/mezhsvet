// Общие правила мира: этот файл читают и сервер, и клиент.
export const HALF=290, WATER=-1.6, SPEED=6.4, TICK=100, MAXLVL=20;
const P=new Uint8Array(512);{let s=1337;const a=[...Array(256).keys()];for(let i=255;i>0;i--){s=s*16807%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
export const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export function noise(x,y){const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const h=(i,j)=>P[P[i&255]+(j&255)]/255;return mix(mix(h(X,Y),h(X+1,Y),u),mix(h(X,Y+1),h(X+1,Y+1),u),v)}
export const fbm=(x,y,o=4)=>{let a=.5,r=0,n=0;for(let i=0;i<o;i++){r+=a*noise(x,y);n+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return r/n};
// Запад (x<0) — вечный закат, восток — лунная ночь
export const mood=x=>ss(-70,70,x);
export const ZONES=[
 {k:'town',n:'Порубежье',x:0,z:0,r:44,safe:1,h:.6,sub:'Город на границе света'},
 {k:'meadow',n:'Золотые луга',x:-125,z:30,r:62,lvl:'1–4'},
 {k:'grove',n:'Светлая роща',x:-165,z:-135,r:66,lvl:'5–8'},
 {k:'oak',n:'Круг Древня',x:-226,z:-222,r:24,h:3,lvl:'9, хозяин'},
 {k:'mire',n:'Туманные топи',x:125,z:30,r:62,h:-1.1,lvl:'4–7'},
 {k:'grave',n:'Лунные курганы',x:160,z:-135,r:62,lvl:'8–11'},
 {k:'crypt',n:'Трон Костяного Князя',x:226,z:-222,r:24,h:4,lvl:'13, хозяин'},
 {k:'rift',n:'Разлом',x:0,z:176,r:42,h:-1,pvp:1,lvl:'бой между игроками'},
 {k:'edge',n:'Звёздный предел',x:185,z:180,r:56,lvl:'12–16'},
 {k:'maw',n:'Гнездо Затмения',x:236,z:236,r:22,h:2,lvl:'17, хозяин'},
 {k:'ruins',n:'Солнечные руины',x:-180,z:175,r:58,lvl:'9–13'}];
export const zoneAt=(x,z)=>{let b=null,d=1;for(const q of ZONES){const e=Math.hypot(x-q.x,z-q.z)/q.r;if(e<d){d=e;b=q}}return b};
export function height(x,z){
 let h=(fbm(x/90+3,z/90,4)-.5)*22+(fbm(x/26,z/26+7,3)-.5)*3.4+1.5;
 for(const q of ZONES)if(q.h!==undefined){const d=Math.hypot(x-q.x,z-q.z);if(d<q.r+26)h=mix(h,q.h+(q.k==='mire'?(noise(x/9,z/9)-.55)*3.2:q.k==='rift'?ss(q.r-9,q.r+4,d)*6:0),1-ss(q.r-6,q.r+26,d))}
 {let k=1-ss(4,18,roadD(x,z));for(const q of ZONES)if(q.h===undefined)k=Math.max(k,1-ss(q.r*.75,q.r+12,Math.hypot(x-q.x,z-q.z)));if(h<.2){const f=.2-(.2-h)*.12;h=mix(h,f,k)}}
 const lk=Math.hypot(x+70,z-108);h=mix(h,-5,1-ss(12,34,lk));
 const e=Math.max(Math.abs(x),Math.abs(z));if(e>236)h+=ss(236,300,e)**1.5*(46+40*fbm(x/34,z/34,3));
 for(const q of ZONES)if(['oak','crypt','maw'].includes(q.k)){const d=Math.hypot(x-q.x,z-q.z);if(d<q.r+16)h=mix(h,q.h,1-ss(q.r-3,q.r+16,d))}
 return h}
// --- предметы окружения: одинаковы у всех ---
let R=99;const rnd=()=>(R=R*16807%2147483647)/2147483647;
export const PROPS=[],SOLID=[];
function roadD(x,z){let m=99;for(const[a,b]of[[-125,30],[-165,-135],[125,30],[160,-135],[0,176],[185,180],[-180,175]]){const L=a*a+b*b,t=clamp((x*a+z*b)/L,0,1);m=Math.min(m,Math.hypot(x-a*t,z-b*t))}return m}
export {roadD};
{const near=(x,z,d)=>PROPS.some(p=>Math.abs(p.x-x)<d&&Math.abs(p.z-z)<d&&Math.hypot(p.x-x,p.z-z)<d);
 const put=(k,x,z,s,r,c)=>{PROPS.push({k,x,z,s,r});if(c)SOLID.push([x,z,c])};
 for(const[x,z,r,s]of[[-19,-17,.7,1],[-28,6,1.5,1.05],[-17,24,2.5,.95],[18,-20,-.7,1.05],[28,4,-1.5,1],[17,25,-2.4,1.1],[-34,-14,1.2,.85],[35,-13,-1.2,.85]])put('house',x,z,s,r,4.6*s);
 put('spire',0,-30,1,0,4);put('well',0,3,1,0,1.7);put('stall',-9,-9,1,.6,1.6);put('stall',10,-8,1,-.6,1.6);put('anvil',9,11,1,-.8,1);
 put('fire',-7,10,1,0,.7);put('cane',7,1,1,0,.5);
 for(const[a,b,c]of[[-125,30,1],[-165,-135,1],[125,30,1],[160,-135,0],[0,176,0],[185,180,1],[-180,175,0]]){const L=Math.hypot(a,b),d=L-(b===176?56:66);put('fire',a/L*d-b/L*7,b/L*d+a/L*7,1,0,.7);if(c)put('cane',a/L*(d+8)+b/L*7,b/L*(d+8)-a/L*7,1,0,.5)}
 for(const[x,z]of[[-64,84],[72,-86],[-88,-52],[82,96]])put('fall',x,z,1,0,5.2);
 for(let i=0;i<22;i++){const a=i/22*6.283;if([-125/129,125/129].some((c,j)=>Math.hypot(Math.cos(a)-[-.973,.973][j],Math.sin(a)-.233)<.2)||Math.abs(Math.cos(a))<.16&&Math.sin(a)>0||Math.hypot(Math.cos(a)+.774,Math.sin(a)+.633)<.18||Math.hypot(Math.cos(a)-.764,Math.sin(a)+.645)<.18)continue;put('wall',Math.cos(a)*46,Math.sin(a)*46,1,-a,0);for(const o of[-4,-1.4,1.4,4])SOLID.push([Math.cos(a)*46-Math.sin(a)*o,Math.sin(a)*46+Math.cos(a)*o,1.5])}
 const Z=k=>ZONES.find(q=>q.k===k);
 for(const[k,n,p,s0,s1,c]of[['meadow',26,'tree',.7,1.1,.6],['grove',150,'tree',1,1.9,.75],['mire',70,'dead',.8,1.5,.5],['grave',36,'dead',.8,1.3,.5],['grave',95,'tomb',.8,1.2,.55],['edge',60,'shard',.8,2.4,.9],['ruins',34,'pillar',.8,1.3,.8],['ruins',26,'tree',.7,1.2,.6],['mire',30,'shroom',.7,1.8,.4],['grove',24,'shroom',.5,1,0]]){const q=Z(k);for(let i=0,t=0;i<n&&t<n*9;t++){const a=rnd()*6.283,d=Math.sqrt(rnd())*(q.r+12),x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d,s=mix(s0,s1,rnd());if(roadD(x,z)<4.5||near(x,z,p==='tomb'?2.6:4)||Math.hypot(x,z)<56)continue;if(p!=='dead'&&height(x,z)<WATER+.3)continue;put(p,x,z,s,rnd()*6.28,c*s);i++}}
 for(let i=0,t=0;i<330&&t<4000;t++){const x=(rnd()*2-1)*262,z=(rnd()*2-1)*262;if(Math.hypot(x,z)<58||roadD(x,z)<5||near(x,z,5)||height(x,z)<WATER+.4)continue;const q=zoneAt(x,z);if(q&&(q.h!==undefined))continue;const m=mood(x),s=.8+rnd()*1.1,v=rnd();if(v<.62)put(rnd()>m?'tree':'dead',x,z,s,rnd()*6.28,.6*s);else put('rock',x,z,s*1.2,rnd()*6.28,1.1*s);i++}
 for(const k of['oak','crypt','maw']){const q=Z(k);for(let i=0;i<10;i++){const a=i/10*6.283+.3;put(k==='oak'?'pillar':k==='crypt'?'pillar':'shard',q.x+Math.cos(a)*(q.r-2),q.z+Math.sin(a)*(q.r-2),1.3,a,1)}}
 for(let i=0;i<14;i++){const a=i/14*6.283;put('shard',Math.cos(a)*45,176+Math.sin(a)*45,1+rnd(),a,1)}}
const GR=new Map();for(const s of SOLID)for(let i=Math.floor((s[0]-6)/8);i<=Math.floor((s[0]+6)/8);i++)for(let j=Math.floor((s[1]-6)/8);j<=Math.floor((s[1]+6)/8);j++){const k=i*999+j;(GR.get(k)||GR.set(k,[]).get(k)).push(s)}
export function collide(o,r=.45){const l=GR.get(Math.floor(o.x/8)*999+Math.floor(o.z/8));if(l)for(const s of l){const dx=o.x-s[0],dz=o.z-s[1],m=s[2]+r,d=dx*dx+dz*dz;if(d<m*m){const q=Math.sqrt(d)||.01;o.x=s[0]+dx/q*m;o.z=s[1]+dz/q*m}}o.x=clamp(o.x,-262,262);o.z=clamp(o.z,-262,262);return o}
// --- классы и умения ---
export const CLASSES={
 guard:{n:'Страж',d:'Меч и щит. Держит удар и прикрывает друзей.',hp:150,mp:70,hpl:19,mpl:5,def:10,c:'#f0b45a',sk:[
  {n:'Удар мечом',t:'arc',r:3.4,arc:1.15,dmg:1,cd:.55,mp:0},
  {n:'Круговой удар',t:'spin',r:4.8,dmg:1.55,cd:5,mp:14,lvl:1,d:'Бьёт всех вокруг.'},
  {n:'Рывок щитом',t:'dash',r:9,dmg:1.1,cd:8,mp:12,lvl:2,stun:1.4,d:'Рывок вперёд, оглушает на пути.'},
  {n:'Золотой щит',t:'shield',r:9,cd:16,mp:22,lvl:4,dur:6,d:'Вы и союзники рядом получаете вдвое меньше урона.'},
  {n:'Суд рассвета',t:'arc',r:9,arc:.75,dmg:3.6,cd:22,mp:34,lvl:7,stun:1,big:1,d:'Волна света перед вами.'}]},
 mage:{n:'Чародей',d:'Посох и стихии. Бьёт издали и лечит.',hp:95,mp:140,hpl:12,mpl:12,def:3,c:'#8fc3ff',sk:[
  {n:'Искра',t:'bolt',r:26,dmg:.95,cd:.62,mp:0,sp:30,el:'spark'},
  {n:'Огненный шар',t:'bolt',r:28,dmg:2.1,aoe:3.6,cd:4,mp:18,lvl:1,sp:20,el:'fire',d:'Взрывается и задевает соседей.'},
  {n:'Ледяное кольцо',t:'spin',r:6.5,dmg:1.2,slow:3.5,cd:9,mp:20,lvl:2,el:'ice',d:'Ранит и замедляет всех вокруг.'},
  {n:'Исцеляющий свет',t:'heal',r:10,heal:.34,cd:12,mp:30,lvl:4,d:'Лечит вас и союзников рядом.'},
  {n:'Звездопад',t:'rain',r:26,aoe:6,dmg:1.05,hits:6,cd:24,mp:46,lvl:7,el:'star',d:'Звёзды падают в указанное место.'}]},
 blade:{n:'Клинок',d:'Два кинжала и тени. Быстрый и опасный.',hp:112,mp:90,hpl:14,mpl:7,def:5,c:'#c79bff',sk:[
  {n:'Быстрый удар',t:'arc',r:3,arc:1,dmg:.68,cd:.36,mp:0},
  {n:'Теневой шаг',t:'blink',r:10,dmg:1.9,cd:6,mp:14,lvl:1,d:'Шаг сквозь тень и удар в конце.'},
  {n:'Веер ножей',t:'fan',r:16,dmg:.85,cnt:5,cd:7,mp:16,lvl:2,sp:28,el:'knife',d:'Пять ножей веером.'},
  {n:'Лунный яд',t:'buff',dur:7,cd:16,mp:20,lvl:4,d:'Удары сильнее и отравляют.'},
  {n:'Тысяча порезов',t:'flurry',r:4,arc:1.3,dmg:.8,hits:7,cd:22,mp:34,lvl:7,d:'Семь ударов за секунду.'}]}};
export const need=l=>Math.round(55*l**1.55);
// --- вещи: s — место (0 оружие, 1 доспех, 2 кольцо), r — редкость, l — уровень, u — заточка ---
export const RAR=[['Простое','#cfc8ba'],['Доброе','#8fd06a'],['Редкое','#6fb2ff'],['Чудесное','#c98bff'],['Межсветное','#ffb14a']];
const BASE=[{guard:['меч','клеймор','палаш'],mage:['посох','жезл','скипетр'],blade:['клинки','кинжалы','когти']},['доспех','плащ','кираса'],['кольцо','перстень','оберег']];
const OF=['странника','рассвета','полуночи','волчьей тропы','старой рощи','топей','курганов','двух солнц','тихой луны','разлома'];
export const itemName=(i,c)=>{const b=i.s===0?BASE[0][i.c||c||'guard']:BASE[i.s],w=b[i.b%3];return w[0].toUpperCase()+w.slice(1)+' '+OF[i.p%OF.length]+(i.u?' +'+i.u:'')};
export function itemStats(i){const k=(1+i.r*.24)*(1+(i.u||0)*.1);return i.s===0?{atk:Math.round((3+i.l*1.75)*k)}:i.s===1?{hp:Math.round((10+i.l*6.5)*k),def:Math.round((2+i.l*1.15)*k)}:{crit:Math.round((2+i.l*.32)*k),mp:Math.round((6+i.l*3)*k),atk:Math.round((1+i.l*.35)*k)}}
export const price=i=>Math.round((6+i.l*4)*(1+i.r*1.1)*(1+(i.u||0)*.4)),upCost=i=>Math.round((20+i.l*12)*(1+i.r*.5)*(1+(i.u||0)*.9));
export function heroStats(h){const c=CLASSES[h.c],l=h.l-1,o={hp:c.hp+c.hpl*l,mp:c.mp+c.mpl*l,def:c.def+l*1.2,atk:9+l*2.4,crit:6};for(const s of[0,1,2]){const i=h.eq[s];if(i){const q=itemStats(i);for(const k in q)o[k]+=q[k]}}for(const k in o)o[k]=Math.round(o[k]);return o}
// --- чудовища ---
export const MOBS={
 slime:{n:'Росник',l:1,hp:34,dmg:6,spd:3,rng:1.9,cd:1.6,xp:14,m:'slime',s:1,z:'meadow',cnt:12,ag:7},
 boar:{n:'Луговой вепрь',l:3,hp:78,dmg:11,spd:5.2,rng:2.2,cd:1.7,xp:27,m:'boar',s:1,z:'meadow',cnt:9,ag:9},
 bog:{n:'Болотник',l:5,hp:182,dmg:16,spd:3.6,rng:2.6,cd:1.9,xp:44,m:'bog',s:1.1,z:'mire',cnt:12,ag:11},
 wisp:{n:'Блуждающий огонь',l:6,hp:124,dmg:15,spd:4.2,rng:15,cd:2.1,xp:48,m:'wisp',s:1,z:'mire',cnt:7,ag:15,shot:1},
 wolf:{n:'Сумеречный волк',l:6,hp:173,dmg:18,spd:6,rng:2.3,cd:1.4,xp:50,m:'wolf',s:1,z:'grove',cnt:11,ag:13},
 leshy:{n:'Лесовик',l:8,hp:317,dmg:25,spd:3.8,rng:2.9,cd:2,xp:78,m:'leshy',s:1.25,z:'grove',cnt:7,ag:11},
 bones:{n:'Скелет-ратник',l:9,hp:304,dmg:28,spd:4.4,rng:2.6,cd:1.6,xp:88,m:'bones',s:1,z:'grave',cnt:14,ag:12},
 seer:{n:'Скелет-чернокнижник',l:10,hp:243,dmg:31,spd:3.8,rng:17,cd:2.3,xp:98,m:'seer',s:1.05,z:'grave',cnt:7,ag:17,shot:1},
 idol:{n:'Солнечный истукан',l:11,hp:526,dmg:36,spd:3.2,rng:3.2,cd:2.2,xp:125,m:'golem',s:1.3,z:'ruins',cnt:9,ag:10},
 shade:{n:'Лунная тень',l:13,hp:473,dmg:43,spd:5.2,rng:2.7,cd:1.5,xp:150,m:'shade',s:1.15,z:'edge',cnt:11,ag:14},
 brute:{n:'Осколочный голем',l:15,hp:864,dmg:56,spd:3.4,rng:3.6,cd:2.3,xp:215,m:'shardling',s:1.55,z:'edge',cnt:6,ag:11},
 oak:{n:'Древень, хранитель рощи',l:9,hp:5000,dmg:38,spd:3.4,rng:5,cd:2.1,xp:620,m:'leshy',s:3,z:'oak',cnt:1,ag:18,boss:1,add:'leshy'},
 prince:{n:'Костяной Князь',l:13,hp:15000,dmg:58,spd:4,rng:5,cd:1.9,xp:1350,m:'prince',s:2.5,z:'crypt',cnt:1,ag:18,boss:1,add:'bones'},
 maw:{n:'Пожиратель Света',l:17,hp:32000,dmg:84,spd:4.2,rng:6,cd:1.8,xp:2900,m:'eater',s:3.1,z:'maw',cnt:1,ag:20,boss:1,add:'shade'}};
export const FIRES=PROPS.filter(p=>p.k==='fire'),CANES=PROPS.filter(p=>p.k==='cane'),RIDE=1.6;
export const NPC=[{k:'elder',n:'Староста Мирон',x:-3.5,z:-6,r:.4,role:'Задания'},{k:'smith',n:'Кузнец Агата',x:12.5,z:10,r:-2,role:'Заточка и скупка'},{k:'herb',n:'Травница Юна',x:-12,z:-10.5,r:1,role:'Зелья'}];
export const QUESTS=[
 {n:'Липкое утро',k:'slime',c:6,t:'Рад тебя видеть! Росники опять забрались в огороды. Золотые луга сразу за западными воротами, где всегда закат. Прогони шестерых, и к пирогам успеешь.',xp:70,g:25,it:1},
 {n:'Клыки в траве',k:'boar',c:6,t:'Вепри топчут посевы на лугах. Шести хватит, чтобы остальные поумнели.',xp:150,g:45,it:1},
 {n:'На ту сторону',k:'bog',c:7,t:'Пора увидеть ночную сторону. Не бойся, там красиво: луна, светлячки. Вот только болотники в Туманных топях расшалились.',xp:330,g:80,it:2},
 {n:'Огни без хозяина',k:'wisp',c:5,t:'Над топями летают огни и уводят людей в воду. Погаси пять.',xp:380,g:95,it:1},
 {n:'Волчья стая',k:'wolf',c:8,t:'На северо-западе, в Светлой роще, волки перестали бояться солнца.',xp:560,g:130,it:2},
 {n:'Хозяин рощи',k:'oak',c:1,t:'Рощу мутит сам Древень. Он стоит в каменном круге за рощей. Одному тяжело, позови друзей.',xp:1100,g:320,it:3},
 {n:'Те, кто не спит',k:'bones',c:10,t:'На Лунных курганах, на северо-востоке, старым воинам опять не спится. Уложи десятерых и пожелай доброй ночи.',xp:1150,g:260,it:2},
 {n:'Костяной Князь',k:'prince',c:1,t:'Воинов будит их Князь: ему скучно одному на троне. Сними с него корону, и курганы уснут.',xp:2600,g:700,it:3},
 {n:'Солнечные истуканы',k:'idol',c:8,t:'В юго-западных руинах ожили стражи старого солнца. Их сердца нам пригодятся.',xp:2300,g:520,it:3},
 {n:'За край',k:'shade',c:10,t:'На юго-востоке, в Звёздном пределе, тени крадут лунный свет. Верни его.',xp:3600,g:800,it:3},
 {n:'Пожиратель Света',k:'maw',c:1,t:'Он свил гнездо на самом краю и хочет проглотить закат. Собери всех, кого знаешь, такое в одиночку не делают.',xp:8000,g:2500,it:4}];
export const itemScore=i=>{if(!i)return 0;const s=itemStats(i);return(s.atk||0)*2+(s.hp||0)*.3+(s.def||0)*2+(s.crit||0)*2+(s.mp||0)*.2};
export const quest=h=>{if(h.q.i<QUESTS.length)return QUESTS[h.q.i];const K=['idol','shade','brute','seer','leshy','bones'],k=K[h.q.i%6];return{n:'Доска охоты',k,c:12,xp:900+h.l*120,g:250+h.l*30,it:2,t:'Работа для опытных рук.'}};
