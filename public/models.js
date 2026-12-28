// Герои и чудовища: одна сетка со скелетом на существо, движения считаются на ходу
import {vmat,part,merge,box,cyl,cone,blob,V,quads} from './gfx.js';
const T=window.THREE,mat=vmat({ds:1,ch:1});export {mat};
const HB=[['hips',-1,0,.92,0],['spine',0,0,1.05,0],['head',1,0,1.47,0],['aL',1,.29,1.37,0],['fL',3,.34,1.1,0],['aR',1,-.29,1.37,0],['fR',5,-.34,1.1,0],['lL',0,.13,.88,0],['sL',7,.13,.48,0],['lR',0,-.13,.88,0],['sR',9,-.13,.48,0],['wR',6,-.35,.83,.04],['wL',4,.35,.83,.04],['cl',1,0,1.4,-.17]];
const QB=[['body',-1,0,.72,0],['head',0,0,.88,.55],['f1',0,.2,.66,.38],['f2',0,-.2,.66,.38],['b1',0,.2,.66,-.4],['b2',0,-.2,.66,-.4],['tail',0,0,.85,-.58]],BB=[['body',-1,0,0,0],['top',0,0,.45,0]];
const B=n=>HB.findIndex(b=>b[0]===n);
const SKIN=['#f0c09a','#d99a6c','#a86c46','#f5cfae','#8a5638','#e6b088'],HAIR=['#6b3f22','#e0a83e','#2c2430','#b5482a','#d9cbb8','#6a5aa8'];
const cap=(r,l,x,y,z,s=8)=>new T.CapsuleGeometry(r,l,3,s).translate(x,y,z),sph=(r,x,y,z,sx=1,sy=1,sz=1)=>new T.SphereGeometry(r,12,9).scale(sx,sy,sz).translate(x,y,z);
const RC=['#cfc8ba','#8fd06a','#6fb2ff','#c98bff','#ffb14a'];
function weapon(c,r){const g=r>3?1.5:r>2?.8:0,e=RC[Math.max(0,r-1)],o=[],W=B('wR'),L=B('wL');const at=(q,b)=>o.push([q,b]);
 if(c==='guard'){at(part(box(.075,1.02,.02,-.35,.83,.72,Math.PI/2),'#dfe4ea',{glow:g*.25}),W);at(part(cone(.055,.16,4,-.35,.83,1.31,Math.PI/2),'#dfe4ea'),W);at(part(box(.32,.06,.07,-.35,.83,.2),e,{glow:g*.6}),W);at(part(cyl(.026,.026,.24,6,-.35,.83,.06,Math.PI/2),'#6b4328'),W);at(part(sph(.045,-.35,.83,-.08),e,{glow:g}),W);
  at(part(new T.CylinderGeometry(.4,.4,.07,18).rotateZ(Math.PI/2).translate(.47,.92,.08),'#a8653a',{j:.15}),L);at(part(new T.TorusGeometry(.4,.04,6,22).rotateY(Math.PI/2).translate(.5,.92,.08),e,{glow:g*.5}),L);at(part(sph(.11,.52,.92,.08,.6),e,{glow:g*.7}),L);for(let i=0;i<4;i++){const a=i*1.571+.785;at(part(sph(.035,.52,.92+Math.sin(a)*.27,.08+Math.cos(a)*.27),'#ffe0a0'),L)}}
 else if(c==='mage'){at(part(cyl(.028,.035,1.65,7,-.35,1.02,.05),'#7a4e2e',{j:.2}),W);at(part(new T.TorusGeometry(.13,.022,5,14,4.6).rotateZ(-.7).translate(-.35,1.96,.05),e,{glow:g*.4}),W);at(part(new T.OctahedronGeometry(.085,0).translate(-.35,1.97,.05),r>1?e:'#8fd8ff',{glow:2}),W);at(part(new T.TorusGeometry(.045,.014,4,10).rotateX(1.57).translate(-.35,1.5,.05),'#ffce7a'),W)}
 else for(const[x,b]of[[-.35,W],[.35,L]]){at(part(box(.055,.48,.016,x,.83,.38,Math.PI/2),'#dfe4ea',{glow:g*.35}),b);at(part(cone(.04,.13,4,x,.83,.68,Math.PI/2),'#dfe4ea'),b);at(part(box(.17,.045,.05,x,.83,.13),e,{glow:g*.7}),b);at(part(cyl(.022,.022,.17,6,x,.83,.03,Math.PI/2),'#3a2c3c'),b)}
 return o}
function human(o){const h=figure({...o,nohead:1,kl:o.bone?0:3,km:o.bone?0:2}),a=h.a,s=o.skin,w=o.w||1,HD=h.HD;
 a(ring(.15*w,.018,1.0,.8),h.HP,o.trim,{glow:.5,uv:0});if(o.skirt)a(lathe([[.15*w,1.0],[o.skirt*.7,.7],[o.skirt,.42]],12,.9),h.HP,o.main,{c2:o.dark,k:2});
 if(!o.nohead){a(sph(.185,0,1.63,.01,1,1.08,1),HD,s,{k:o.bone?0:4});for(const x of[.07,-.07])a(sph(.03,x,1.645,.172,1,1.3,.6),HD,o.eye||'#2a2230',{glow:o.eg||0,uv:0})}
 return h}
function hair(h,k,c){const a=(g,q={})=>h.a(g,h.HD,c,q);if(k===0){a(sph(.205,0,1.68,-.03,1,1,1));a(sph(.09,.05,1.8,.1,1.5,.6,1))}else if(k===1){a(sph(.205,0,1.69,-.03));a(cap(.1,.28,0,1.5,-.17));a(sph(.08,-.08,1.79,.11,1.4,.6,1))}else if(k===2){a(sph(.2,0,1.7,-.02));for(let i=0;i<5;i++)a(cone(.07,.2,5,(i-2)*.075,1.87-Math.abs(i-2)*.03,-.02,-.25,-(i-2)*.25))}else if(k===3){a(sph(.205,0,1.68,-.03));a(sph(.1,0,1.87,-.1))}else if(k===4){a(sph(.2,0,1.7,-.03));a(cap(.05,.3,.17,1.48,.03));a(cap(.05,.3,-.17,1.48,.03))}else{a(sph(.21,0,1.68,-.03));a(sph(.12,.14,1.6,-.1));a(sph(.12,-.14,1.6,-.1))}}
function skin(P,bones,kd,hs=.82){if(bones===HB&&hs!==1)for(const[q,b]of P){if(b===2)q.translate(0,-1.46,0).scale(hs,hs,hs).translate(0,1.46,0)}const g=merge(P.map(p=>p[0]));const n=g.attributes.position.count,I=new Uint16Array(n*4),W=new Float32Array(n*4);let i=0;for(const[q,b]of P){const c=q.attributes.position.count;for(let k=0;k<c;k++){I[(i+k)*4]=b;W[(i+k)*4]=1}i+=c}g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.userData.bones=bones;g.userData.kd=kd;g.boundingSphere=new T.Sphere(V(0,1,0),2.4);return g}
const GC=new Map(),memo=(k,f)=>GC.get(k)||GC.set(k,f()).get(k);
// --- люди во взрослых пропорциях: слои доспехов и ткани, ряды знаков вокруг каждой детали ---
export const ACC=['#ff5a3a','#ffb14a','#4fe0c4','#6fa8ff','#c98bff','#f4f1ea'];
const lathe=(p,s=14,sz=1,ps=0,pl=6.28319)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),s,ps,pl).scale(1,1,sz);
const ring=(r,t,y,sz=1,x=0,z=0)=>new T.TorusGeometry(r,t,5,20).rotateX(1.5708).scale(1,1,sz).translate(x,y,z);
function figure(o){const P=[],a=(g,b,c,q={})=>P.push([part(g,c,{uv:1,...q}),b]);const[HP,SP,HD,AL,FL,AR,FR,LL,SL,LR,SR,WR,WL,CL]=HB.map((_,i)=>i),w=o.w||1,s=o.skin||'#e8c4a0';
 a(lathe([[.0,.83],[.12*w,.86],[.15*w,.95],[.135*w,1.02]],12,.78),HP,o.dark,{k:o.kl??3});
 a(lathe([[.125*w,.99],[.135*w,1.08],[.172*w,1.24],[.178*w,1.33],[.12*w,1.41],[.055,1.445]],14,.7),SP,o.main,{c2:o.main2,k:o.km??0});
 a(cyl(.045,.055,.1,8,0,1.47,0),SP,s,{k:4});
 if(!o.nohead){a(sph(.105,0,1.59,.005,.9,1.12,1),HD,s,{k:4});for(const x of[.04,-.04])a(sph(.014,x,1.6,.097),HD,o.eye||'#16101c',{uv:0,glow:o.eg||0})}
 for(const[x,A,F,L,S]of[[1,AL,FL,LL,SL],[-1,AR,FR,LR,SR]]){
  a(sph(.074*w,x*.272,1.365,0),SP,o.arm||o.main,{k:o.ka??0});
  a(new T.CylinderGeometry(.058*w,.047*w,.28,9).translate(x*.3,1.235,0),A,o.arm||o.main,{k:o.ka??0});
  a(new T.CylinderGeometry(.046*w,.036*w,.27,9).translate(x*.34,.975,0),F,o.fore||s,{k:o.kf??4});
  a(sph(.042,x*.35,.835,.015,1,1.2,1),F,o.glove||s,{k:4});
  a(new T.CylinderGeometry(.09*w,.062*w,.42,10).translate(x*.13,.68,0),L,o.leg||o.dark,{k:o.kl??3});
  a(new T.CylinderGeometry(.06*w,.042*w,.4,9).translate(x*.13,.28,0),S,o.boot||o.dark,{k:o.kb??2});
  a(box(.09*w,.08,.24,x*.13,.04,.045),S,o.boot||o.dark,{k:2,uv:0})}
 return{P,a,HP,SP,HD,AL,AR,FL,FR,LL,LR,SL,SR,WR,WL,CL,q:(L,b)=>P.push([quads(L),b])}}
// широкополая шляпа кольцами: знаки идут кругами, как плетение
function brim(h,y,r0,r1,drop,c,c2,k=3,n=4){for(let i=0;i<n;i++){const a=r0+(r1-r0)*i/n,b=r0+(r1-r0)*(i+1)/n;h.a(lathe([[a,y-drop*(i/n)**1.5],[b,y-drop*((i+1)/n)**1.5]],22),h.HD,i%2?c:c2,{k,uv:2,R:(a+b)/2})}}
function robe(h,c,c2,R=.34,k=2,top=1.0){h.a(lathe([[.14,top],[.19,.82],[R*.8,.45],[R,.09]],16,.9),h.HP,c,{c2,k})}
const SKN=['#e8c4a0','#d8a67c','#b07c54','#f0d0b4','#8e5e40','#e2b48c'];
export function heroGeo(c,look=0,eq=[1,0,0]){return memo('h'+c+look+eq[0]+'_'+eq[1],()=>{const r=eq[1],A=ACC[look%6],e=r?RC[r-1]:A,gl=r>3?.9:r>1?.45:.2,S=SKN[look%6];let h;
 if(c==='guard'){h=figure({skin:S,main:'#dfe6f2',main2:'#ffffff',dark:'#9aa1b8',arm:'#aeb5ca',fore:'#e6ecf6',glove:'#8a6e5c',leg:'#8f96ad',boot:'#dfe6f2',km:0,ka:3,kf:0,kl:2,kb:0,w:1.07});
  // кираса рядами, шнуры
  for(let i=0;i<4;i++)h.a(ring(.186-i*.013,.011,1.31-i*.075,.72),h.SP,i%2?'#ffffff':A,{glow:i%2?.1:.9,uv:0});
  h.a(ring(.148,.02,1.0,.8),h.HP,A,{glow:1,uv:0});h.a(new T.OctahedronGeometry(.045,0).translate(0,1.3,.135),h.SP,e,{glow:1.2+gl,uv:0});
  // набедренные пластины в два яруса
  for(let t=0;t<2;t++)for(let i=0;i<8;i++){const a=(i+t*.5)/8*6.2832,x=Math.sin(a)*(.175+t*.02),z=Math.cos(a)*(.15+t*.02);h.a(box(.12,.24,.02,0,0,0,-.13,a).translate(x,.86-t*.19,z),h.HP,t?'#c4cbdc':'#eef2fa',{k:0});h.a(box(.12,.016,.03,0,0,0,-.13,a).translate(x,.745-t*.19,z),h.HP,t?e:A,{glow:.7,uv:0})}
  // наплечники в три слоя
  for(const x of[1,-1])for(let i=0;i<3;i++){h.a(new T.SphereGeometry(.135-i*.008,12,5,0,6.2832,0,1.25).scale(1.05,.6,1.15).translate(x*(.275+i*.035),1.4-i*.075,0),i?(x>0?h.AL:h.AR):h.SP,i%2?'#c4cbdc':'#f4f7fb',{k:3});h.a(ring(.128-i*.008,.009,1.375-i*.075,1.15,x*(.275+i*.035)),i?(x>0?h.AL:h.AR):h.SP,i===2?e:A,{glow:.8,uv:0})}
  for(const x of[1,-1]){h.a(new T.CylinderGeometry(.056,.046,.2,9).translate(x*.34,.98,0),x>0?h.FL:h.FR,'#f4f7fb',{k:0});h.a(ring(.056,.008,1.07,1,x*.34),x>0?h.FL:h.FR,A,{glow:.7,uv:0});h.a(new T.CylinderGeometry(.068,.052,.3,9).translate(x*.13,.31,0),x>0?h.SL:h.SR,'#f4f7fb',{k:0});h.a(sph(.062,x*.13,.48,.03,1,1,.8),x>0?h.SL:h.SR,'#c4cbdc',{k:3})}
  // шлем с полями, бармица, султан
  h.a(new T.SphereGeometry(.128,14,7,0,6.2832,0,1.45).scale(1,1.05,1.05).translate(0,1.63,-.005),h.HD,'#f4f7fb',{k:3});brim(h,1.662,.115,.3,.07,'#dfe6f2','#aeb5ca',3,4);h.a(ring(.122,.012,1.668),h.HD,A,{glow:.9,uv:0});
  h.a(lathe([[.125,1.64],[.15,1.52],[.19,1.44]],12,1,2.2,5),h.HD,'#aeb5ca',{k:0});h.a(cone(.022,.12,6,0,1.82,0),h.HD,'#f4f7fb',{uv:0});
  h.q(Array.from({length:7},(_,i)=>[0,1.84+i*.012,-.02-i*.035,.07,.2-i*.012,1.5708,-.5-i*.16,58+i%4,A]),h.HD);
  // плащ
  h.a(new T.CylinderGeometry(.2,.4,1.02,12,1,true,Math.PI*.6,Math.PI*.8).translate(0,.93,-.04),h.CL,A,{c2:'#ffffff',k:2,glow:.1});}
 else if(c==='mage'){h=figure({skin:S,main:'#cfdcff',main2:'#ffffff',dark:'#8c9cd4',arm:'#b9c9f6',fore:'#cfdcff',glove:S,leg:'#7f8fc8',boot:'#9a86c4',km:2,ka:2,kf:2,kl:2,kb:3,w:.96});
  robe(h,'#93a6e6','#eef2ff',.36);h.a(ring(.36,.012,.1,.9),h.HP,A,{glow:.7,uv:0});
  // рукава-колокола, накидка, пояс с лентами
  for(const x of[1,-1]){h.a(new T.CylinderGeometry(.05,.12,.31,10,1,true).translate(x*.34,.965,0),x>0?h.FL:h.FR,'#b9c9f6',{c2:'#ffffff',k:2});h.a(ring(.12,.009,.812,1,x*.34),x>0?h.FL:h.FR,A,{glow:.8,uv:0})}
  h.a(lathe([[.06,1.465],[.2,1.42],[.3,1.3],[.325,1.2]],16,.82),h.SP,'#eef2ff',{c2:'#b9c9f6',k:0});h.a(ring(.325,.011,1.2,.82),h.SP,e,{glow:.7+gl,uv:0});h.a(new T.OctahedronGeometry(.04,0).translate(0,1.36,.19),h.SP,e,{glow:1.6,uv:0});
  h.a(ring(.15,.022,1.0,.82),h.HP,A,{glow:1,uv:0});h.q([[.07,.56,.2,.07,.42,0,0,58,A],[.07,.74,.2,.07,.2,0,0,60,'#fff'],[-.1,.66,.2,.06,.32,0,.08,61,A],[-.1,.52,.2,.06,.14,0,.08,59,'#fff']],h.HP);
  // остроконечная шляпа с широкими полями
  brim(h,1.675,.1,.36,.06,'#b9c9f6','#eef2ff',3,5);h.a(lathe([[.115,1.67],[.1,1.76],[.07,1.87],[.035,1.97]],12),h.HD,'#cfdcff',{c2:'#ffffff',k:2});h.a(cone(.036,.2,7,0,2.02,-.07,-1.0),h.HD,'#eef2ff',{k:2});h.a(ring(.115,.016,1.69),h.HD,A,{glow:1,uv:0});
  h.a(cyl(.004,.004,.14,3,.3,1.56,.12),h.HD,'#fff',{uv:0});h.a(new T.OctahedronGeometry(.03,0).translate(.3,1.47,.12),h.HD,A,{glow:2,uv:0});
  h.a(sph(.11,0,1.56,-.04,.95,1.1,.9),h.HD,'#eef2ff',{k:2});if(look%2)h.a(new T.CylinderGeometry(.07,.03,.34,7).translate(0,1.4,-.12),h.HD,'#eef2ff',{k:2})}
 else{h=figure({skin:S,main:'#d8c8ff',main2:'#ffffff',dark:'#9a88d0',arm:'#b8a6ea',fore:'#ece4ff',glove:'#8a78b8',leg:'#a694dc',boot:'#d8c8ff',km:3,ka:2,kf:0,kl:2,kb:3,w:.95,eye:A,eg:1.6});
  // капюшон и маска
  h.a(new T.SphereGeometry(.132,14,9,2.37,4.68,0,2.3).scale(1,1.12,1.12).translate(0,1.6,-.01),h.HD,'#d8c8ff',{c2:'#ffffff',k:2});h.a(cone(.07,.2,7,0,1.7,-.14,-1.9),h.HD,'#d8c8ff',{k:2});h.a(sph(.1,0,1.555,.02,.92,.62,1),h.HD,'#8a78b8',{k:3});
  // шарф с двумя хвостами
  h.a(ring(.1,.04,1.455,.9),h.SP,A,{glow:.7,k:2});for(const x of[.06,-.05]){h.a(box(.085,.62,.012,x,1.12,-.2,.22,0,x*1.5),h.CL,A,{glow:.5,k:2});h.q([[x*1.6,.62,-.3,.085,.2,0,x,57,A]],h.CL)}
  // короткая накидка на одно плечо, ремни, сумки
  h.a(new T.CylinderGeometry(.19,.3,.62,10,1,true,Math.PI*.3,Math.PI*.95).translate(.03,1.13,-.03),h.CL,'#b8a6ea',{c2:'#ffffff',k:2});
  for(const q of[.72,-.72])h.a(box(.04,.52,.015,0,1.2,.125,0,0,q),h.SP,'#fff',{k:0,glow:.1});h.a(box(.04,.52,.015,0,1.2,-.125,0,0,.72),h.SP,'#fff',{k:0});
  h.a(ring(.148,.022,1.0,.8),h.HP,e,{glow:.6+gl,uv:0});h.a(box(.09,.1,.06,.15,.93,.09),h.HP,'#ece4ff',{k:0});h.a(box(.07,.09,.05,-.16,.93,.06),h.HP,'#ece4ff',{k:0});
  h.a(lathe([[.15,.99],[.2,.78]],12,.82,1.2,3.9),h.HP,'#b8a6ea',{k:2});h.q([[-.13,.6,.13,.07,.36,0,-.06,60,A]],h.HP);
  h.a(new T.SphereGeometry(.105,10,5,0,6.2832,0,1.2).scale(1.05,.6,1.1).translate(.285,1.4,0),h.SP,'#ece4ff',{k:3});h.a(ring(.1,.008,1.378,1.1,.285),h.SP,A,{glow:.8,uv:0});
  for(const x of[1,-1]){h.a(new T.CylinderGeometry(.052,.042,.17,8).translate(x*.34,.96,0),x>0?h.FL:h.FR,'#ece4ff',{k:0});for(let i=0;i<3;i++)h.a(ring(.05-i*.004,.007,.36-i*.09,1,x*.13),x>0?h.SL:h.SR,i===1?A:'#fff',{glow:i===1?.7:.15,uv:0})}}
 for(const[g,b]of weapon(c,eq[0]))h.P.push([g,b]);return skin(h.P,HB,undefined,1)})}
export function npcGeo(k){return memo('n'+k,()=>{let h;
 if(k==='elder'){h=figure({skin:'#e8c4a0',main:'#e6d2a8',main2:'#fff4dc',dark:'#a08458',arm:'#d9c092',fore:'#e6d2a8',leg:'#8f744c',boot:'#8f744c',km:2,ka:2,kf:2,kl:2,w:1.02});robe(h,'#c9a86c','#fff0cc',.33);h.a(ring(.15,.02,1.0,.82),h.HP,'#ff8a4a',{glow:.8,uv:0});h.a(ring(.33,.012,.1,.9),h.HP,'#ffb14a',{glow:.6,uv:0});
  for(const x of[1,-1])h.a(new T.CylinderGeometry(.05,.1,.3,9,1,true).translate(x*.34,.965,0),x>0?h.FL:h.FR,'#d9c092',{k:2});
  brim(h,1.7,.03,.4,.2,'#f4e2b4','#c9a86c',3,6);h.a(sph(.03,0,1.72,0),h.HD,'#ff8a4a',{glow:.8,uv:0});h.a(cone(.075,.26,7,0,1.44,.08,3.3),h.HD,'#ffffff',{k:2});h.a(sph(.08,0,1.545,.045,1,.6,.8),h.HD,'#ffffff',{k:2});
  h.a(cyl(.022,.028,1.6,7,-.35,1.0,.05),h.WR,'#c9925a',{k:2});h.a(cyl(.004,.004,.2,3,-.35,1.7,.17),h.WR,'#fff',{uv:0});h.a(box(.26,.016,.016,-.35,1.8,.11,0,1.5708),h.WR,'#c9925a',{uv:0});h.a(new T.SphereGeometry(.075,10,8).scale(1,1.3,1).translate(-.35,1.56,.2),h.WR,'#ffab45',{glow:2.2,uv:0})}
 else if(k==='smith'){h=figure({skin:'#d8a67c',main:'#f0c4a0',main2:'#ffd9b8',dark:'#a8846c',arm:'#d8a67c',fore:'#d8a67c',leg:'#b89a84',boot:'#8a6e5c',km:4,ka:4,kf:4,kl:2,w:1.12});
  h.a(box(.3,.46,.02,0,1.2,.135),h.SP,'#e2b07c',{k:3});h.a(lathe([[.15,1.0],[.2,.62]],12,.82,-1.1,2.2),h.HP,'#e2b07c',{k:3});h.a(ring(.152,.02,1.0,.8),h.HP,'#ff6a3a',{glow:.9,uv:0});for(const q of[.5,-.5])h.a(box(.03,.3,.012,q*.2,1.37,.09,-.3,0,q*.5),h.SP,'#fff',{k:0});
  h.a(ring(.106,.022,1.64),h.HD,'#ff6a3a',{glow:.8,uv:0});h.a(sph(.108,0,1.62,-.02,.95,1,1),h.HD,'#c8683a',{k:2});h.a(sph(.06,0,1.72,-.09),h.HD,'#c8683a',{k:2});for(const x of[1,-1])h.a(new T.CylinderGeometry(.05,.044,.12,8).translate(x*.34,.91,0),x>0?h.FL:h.FR,'#8a6e5c',{k:0});
  h.a(cyl(.02,.02,.5,6,-.35,.83,.2,1.57),h.WR,'#c9925a',{k:2});h.a(box(.1,.12,.22,-.35,.83,.47),h.WR,'#e6ecf6',{k:0})}
 else{h=figure({skin:'#f0d0b4',main:'#c4ecb0',main2:'#f0ffe0',dark:'#7fb078',arm:'#b0dc9c',fore:'#f0ffe0',leg:'#7fb078',boot:'#a08458',km:2,ka:2,kf:2,kl:2,w:.93});robe(h,'#8fc880','#f0ffe0',.31);h.a(ring(.15,.02,1.0,.82),h.HP,'#ff9fb0',{glow:.8,uv:0});
  for(const x of[1,-1])h.a(new T.CylinderGeometry(.048,.09,.28,9,1,true).translate(x*.34,.97,0),x>0?h.FL:h.FR,'#b0dc9c',{k:2});h.a(lathe([[.06,1.46],[.19,1.42],[.26,1.32]],14,.82),h.SP,'#f0ffe0',{k:0});
  brim(h,1.68,.09,.27,.05,'#f4e2b4','#d9c092',3,3);h.a(new T.SphereGeometry(.11,12,6,0,6.2832,0,1.3).translate(0,1.66,0),h.HD,'#f4e2b4',{k:3});h.a(ring(.1,.014,1.69),h.HD,'#ff9fb0',{glow:.8,uv:0});h.a(new T.CylinderGeometry(.045,.02,.4,7).translate(0,1.36,-.12),h.HD,'#e8a05a',{k:2});
  h.q([[.2,1.68,.12,.1,.1,0,0,56,'#ff9fb0'],[-.16,1.68,.17,.09,.09,0,0,56,'#fff0b8']],h.HD);
  h.a(new T.CylinderGeometry(.12,.09,.13,10,1,true).translate(.35,.76,.1),h.WL,'#e2b07c',{k:3});h.a(new T.TorusGeometry(.1,.008,4,12,3.14).translate(.35,.82,.1),h.WL,'#e2b07c',{uv:0});h.q([[.33,.8,.1,.1,.14,.4,.2,10,'#8fe08a'],[.38,.8,.08,.1,.13,2,-.3,12,'#c4ecb0']],h.WL)}
 return skin(h.P,HB,undefined,1)})}
export function mobGeo(k){return memo('m'+k,()=>{const P=[],a=(g,b,c,q)=>P.push([part(g,c,q),b]);let h;
 if(k==='slime'){a(new T.SphereGeometry(.55,16,10,0,6.3,0,1.9).scale(1,.85,1).translate(0,.2,0),0,'#4fb489',{c2:'#a8f0b4',glow:.22});a(sph(.09,.17,.5,.42),0,'#fff');a(sph(.09,-.17,.5,.42),0,'#fff');a(sph(.05,.17,.5,.5),0,'#2a3a40');a(sph(.05,-.17,.5,.5),0,'#2a3a40');a(sph(.06,0,.35,.5,1.5,.5,.5),0,'#d9627a');a(cyl(.012,.02,.24,4,0,.76,0),1,'#6a9a4a');a(sph(.11,.07,.9,0,1.3,.25,.8),1,'#8fd06a');a(sph(.07,.25,.68,.12),0,'#e8fff0',{glow:.6});return skin(P,BB)}
 if(k==='wisp'){a(sph(.24,0,1.35,0),0,'#ffe9a8',{glow:2});for(let i=0;i<3;i++)a(new T.TorusGeometry(.38+i*.06,.018,4,20).rotateX(i*1.05).translate(0,1.35,0),1,'#7fe0e8',{glow:1.4});for(let i=0;i<5;i++)a(cone(.09-.012*i,.3,6,0,1.02-i*.17,0,3.14),0,'#ffc56b',{glow:1.3-i*.2});return skin(P,[['body',-1,0,0,0],['top',0,0,1.35,0]])}
 if(k==='wolf'||k==='boar'){const w=k==='wolf',c=w?'#6d7196':'#8a5a3a',c2=w?'#a3a8cc':'#b98052',d=w?'#4a4d70':'#5e3c28';a(new T.CapsuleGeometry(w?.23:.33,w?.62:.5,4,10).rotateX(1.57).translate(0,w?.76:.72,0),0,c,{c2,j:.2});a(sph(w?.24:.33,0,w?.82:.8,.34),0,c2);a(sph(w?.19:.25,0,w?1:.8,w?.72:.74,1,.95,1.1),1,c2);a(new T.CylinderGeometry(w?.06:.12,w?.11:.16,.28,8).rotateX(1.57).translate(0,w?.95:.74,w?.94:.98),1,w?c2:'#d79a80');a(sph(.04,0,w?.97:.76,w?1.08:1.12),1,'#2a2230');for(const x of[1,-1]){a(cone(.075,w?.2:.15,4,x*.12,w?1.2:1.04,w?.66:.64,0,-x*.2),1,d);a(sph(.03,x*.1,w?1.04:.86,w?.87:.94),1,w?'#ffe07a':'#2a2230',{glow:w?1.4:0});if(!w)a(cone(.03,.2,5,x*.14,.72,1.08,-.4,-x*.4),1,'#fff2d8')}
  [[.2,.38,2],[-.2,.38,3],[.2,-.4,4],[-.2,-.4,5]].forEach(([x,z,b])=>{a(cap(.07,.42,x,.35,z),b,d);a(sph(.085,x,.06,z+.03,1,.6,1.2),b,d)});a(w?new T.CapsuleGeometry(.08,.42,3,7).rotateX(-.9).translate(0,.78,-.85):cyl(.02,.03,.25,5,0,.88,-.72,-.8),6,w?c2:d);return skin(P,QB)}
 if(k==='bones'||k==='seer'||k==='prince'){const b='#f1e6cf';h=human({skin:b,bone:1,main:k==='seer'?'#5a4a8a':k==='prince'?'#7a3f5c':'#7d6a58',main2:k==='seer'?'#8270ba':k==='prince'?'#a8587c':'#9a846c',dark:'#544a5a',trim:'#ffce7a',arm:b,fore:b,leg:b,boot:b,glove:b,eye:k==='seer'?'#8fe8ff':'#ffc04a',eg:2,w:.82,skirt:k!=='bones'?.33:0});h.a(sph(.05,0,1.57,.17,1,.7,.6),h.HD,'#5a4a4a');h.a(box(.17,.05,.12,0,1.47,.08),h.HD,b);
  if(k==='bones'){h.a(new T.SphereGeometry(.21,10,6,0,6.3,0,1.5).translate(0,1.68,0),h.HD,'#8c8f9c',{j:.2});h.a(box(.06,.8,.02,-.35,.83,.55,1.57),h.WR,'#b9b3a4');h.a(box(.25,.05,.05,-.35,.83,.14),h.WR,'#7a5a3a');h.a(new T.CylinderGeometry(.28,.28,.05,8).rotateZ(1.57).translate(.45,.92,.06),h.WL,'#8a5e3c',{j:.3})}
  if(k==='seer'){h.a(new T.ConeGeometry(.27,.5,9).rotateX(-.25).translate(0,1.84,-.06),h.HD,'#5a4a8a',{c2:'#9a86d6'});h.a(cyl(.025,.03,1.5,6,-.35,1,.05),h.WR,'#5a4a4a');h.a(sph(.1,-.35,1.82,.05),h.WR,'#8fe8ff',{glow:2})}
  if(k==='prince'){for(let i=0;i<7;i++){const q=i/7*6.28;h.a(cone(.045,.2,4,Math.cos(q)*.17,1.9,Math.sin(q)*.17),h.HD,'#ffc85a',{glow:.8})}h.a(new T.TorusGeometry(.18,.035,5,14).rotateX(1.57).translate(0,1.8,0),h.HD,'#ffc85a',{glow:.6});h.a(box(.13,1.3,.035,-.35,.83,.85,1.57),h.WR,'#cfe0ff',{glow:.5});h.a(box(.42,.08,.08,-.35,.83,.2),h.WR,'#ffc85a',{glow:.5});h.a(new T.CylinderGeometry(.22,.46,1.15,10,1,true,Math.PI*.56,Math.PI*.88).translate(0,.86,-.02),h.CL,'#5c2c48',{c2:'#a8587c'});h.a(sph(.15,.28,1.42,0),h.SP,'#ffc85a');h.a(sph(.15,-.28,1.42,0),h.SP,'#ffc85a')}return skin(h.P,HB)}
 if(k==='leshy'){h=human({skin:'#8a6240',bone:1,main:'#6e4c30',main2:'#946c44',dark:'#553a26',trim:'#a8d060',boot:'#553a26',leg:'#6e4c30',eye:'#d8ff8a',eg:2.2,w:1.25});h.a(blob(.34,0,1.45,-.06,1.25,.7,1,.4,1,2),h.SP,'#7f9a3c',{c2:'#c8d060',j:.3});h.a(sph(.2,0,1.54,.1,.9,1.3,.6),h.HD,'#8fae4c');for(const x of[1,-1]){h.a(cyl(.02,.045,.5,5,x*.2,1.98,0,0,-x*.5),h.HD,'#6e4c30');h.a(cyl(.015,.025,.26,5,x*.36,2.1,0,0,-x*1.1),h.HD,'#6e4c30');h.a(blob(.11,x*.34,2.22,0,1,1,1,.3,0,x),h.HD,'#e0a83e')}h.a(blob(.12,.3,1.42,.1,1,1,1,.4,0,4),h.SP,'#ff8f6b');h.a(blob(.15,-.35,.84,.05,1.1,1.2,1.1,.4,1,7),h.FR,'#6e4c30');h.a(blob(.15,.35,.84,.05,1.1,1.2,1.1,.4,1,8),h.FL,'#6e4c30');return skin(h.P,HB)}
 if(k==='bog'){h=human({skin:'#5f9a7c',bone:1,main:'#4c8068',main2:'#79b48c',dark:'#3a6656',trim:'#d8e08a',boot:'#3a6656',leg:'#4c8068',eye:'#ffe07a',eg:1.3,w:1.35});h.a(sph(.27,0,1.15,.08,1,1,.9),h.SP,'#a8cf9a');h.a(sph(.12,.1,1.8,.06),h.HD,'#5f9a7c');h.a(sph(.12,-.1,1.8,.06),h.HD,'#5f9a7c');h.a(sph(.06,.1,1.82,.16),h.HD,'#ffe07a',{glow:1.2});h.a(sph(.06,-.1,1.82,.16),h.HD,'#ffe07a',{glow:1.2});h.a(sph(.13,0,1.54,.12,1.4,.35,.7),h.HD,'#3a5a4c');h.a(new T.SphereGeometry(.24,10,5,0,6.3,0,1.5).scale(1,.5,1).translate(0,1.93,-.06),h.HD,'#e0705a',{glow:.2});h.a(cyl(.05,.09,.8,6,-.35,.83,.35,1.57),h.WR,'#6e4c30',{j:.3});return skin(h.P,HB)}
 if(k==='golem'||k==='shardling'){const s=k==='golem',c=s?'#c8a05c':'#5a5688',c2=s?'#ecca86':'#8a86c0',e=s?'#ffb04a':'#9fd0ff';h=human({skin:c2,bone:1,main:c,main2:c2,dark:c,trim:e,leg:c,boot:c,arm:c2,fore:c,glove:c2,eye:e,eg:2.4,w:1.55,belt:c});h.a(box(.62,.42,.42,0,1.28,0),h.SP,c,{c2,j:.25});h.a(new T.OctahedronGeometry(.13,0).translate(0,1.26,.25),h.SP,e,{glow:2});h.a(box(.34,.34,.32,0,1.62,0),h.HD,c2,{j:.2});for(const x of[1,-1]){h.a(box(.3,.26,.3,x*.42,1.42,0,0,0,x*.2),h.SP,c2,{j:.25});h.a(box(.24,.26,.26,x*.36,.86,.02),x>0?h.FL:h.FR,c2,{j:.25});if(!s){h.a(cone(.09,.4,4,x*.42,1.68,-.05,-.2,-x*.3),h.SP,e,{glow:1});}}return skin(h.P,HB)}
 // тень и Пожиратель
 const E=k==='eater';h=human({skin:'#4a3f86',bone:1,main:'#4b4090',main2:E?'#d0704a':'#7a6cc8',dark:'#332c66',trim:'#b8a8ff',boot:'#332c66',leg:'#332c66',arm:'#4b4090',fore:'#5a4da6',glove:'#8a7ae0',eye:E?'#ffd070':'#c8f0ff',eg:3,w:E?1.3:1,skirt:.36});h.a(new T.ConeGeometry(.24,.55,8).rotateX(-.5).translate(0,1.85,-.12),h.HD,'#4b4090',{c2:'#8a7ae0'});for(const x of[1,-1]){h.a(cone(.05,.34,5,x*.36,.68,.14,2.6),x>0?h.FL:h.FR,'#c8b8ff',{glow:.9});if(E){h.a(cone(.08,.6,6,x*.24,2.05,-.05,-.2,-x*.6),h.HD,'#ffb65e',{glow:1.2});h.a(new T.CircleGeometry(.7,5,0,2).rotateY(x>0?.5:Math.PI-.5).translate(x*.2,1.3,-.25),h.CL,'#5a4da6',{c2:'#ff9a5a',glow:.4})}}h.a(new T.CylinderGeometry(.2,.44,1.1,9,1,true,Math.PI*.55,Math.PI*.9).translate(0,.88,-.02),h.CL,'#3a3278',{c2:'#7a6cc8',glow:.15});if(E)h.a(sph(.16,0,1.24,.14),h.SP,'#ffb04a',{glow:2.4});return skin(h.P,HB)})}
export function horseGeo(c){return memo('horse'+c,()=>{const P=[],a=(g,b,c,q)=>P.push([part(g,c,q),b]);const m=['#d9d4e6','#c98f5c','#8f86b8'][c%3],d=['#a9a2bd','#9a6238','#6a6296'][c%3],mn=['#ffffff','#f3dcae','#cfc4ff'][c%3];
 a(new T.CapsuleGeometry(.36,.95,4,12).rotateX(1.57).translate(0,1.12,-.05),0,m,{k:0});a(sph(.4,0,1.14,-.5),0,m,{k:0});a(sph(.36,0,1.14,.42),0,m,{k:0});a(new T.CylinderGeometry(.15,.27,.85,9).rotateX(.75).translate(0,1.56,.78),1,m,{k:0});a(new T.CapsuleGeometry(.13,.36,4,9).rotateX(1.95).translate(0,1.86,1.16),1,m,{k:0});a(sph(.03,.11,1.93,1.1),1,'#ffce7a',{glow:1.2});a(sph(.03,-.11,1.93,1.1),1,'#ffce7a',{glow:1.2});
 for(const x of[1,-1])a(cone(.05,.18,4,x*.08,2.1,.98),1,d);for(let i=0;i<9;i++)a(box(.05,.34,.09,(i%2?1:-1)*.07,1.98-i*.075,.92-i*.075,.5,0,(i%2?-1:1)*.35),1,mn,{k:2,glow:.15});
 a(new T.CylinderGeometry(.3,.36,.5,10,1,true,-1.9,3.8).rotateX(1.57).translate(0,1.2,-.05),0,'#a83a34',{k:3,glow:.12});a(box(.4,.12,.5,0,1.52,-.08),0,'#6e4328',{k:2});a(box(.36,.16,.1,0,1.62,-.32),0,'#8a5a34',{k:2});a(new T.TorusGeometry(.17,.02,4,14).rotateX(-.4).translate(0,1.82,1.3),1,'#ff8a4a',{glow:.6});
 [[.18,.42,2],[-.18,.42,3],[.18,-.5,4],[-.18,-.5,5]].forEach(([x,z,b])=>{a(new T.CylinderGeometry(.11,.065,.55,7).translate(x,.78,z),b,m,{k:0});a(new T.CylinderGeometry(.055,.07,.5,7).translate(x,.3,z),b,d,{k:0});a(new T.CylinderGeometry(.075,.095,.12,7).translate(x,.06,z),b,'#3a3040')});for(let i=0;i<6;i++)a(box(.05,.85,.05,(i-2.5)*.035,.82,-1-Math.abs(i-2.5)*.03,.28,0,(i-2.5)*.09),6,mn,{k:2,glow:.15});return skin(P,[['body',-1,0,1.1,0],['head',0,0,1.3,.55],['f1',0,.18,1.02,.42],['f2',0,-.18,1.02,.42],['b1',0,.18,1.02,-.5],['b2',0,-.18,1.02,-.5],['tail',0,0,1.25,-.9]],'q')})}
export const koiGeo=()=>merge([part(new T.SphereGeometry(.13,9,7).scale(.75,.6,2.4),'#f6efe4',{k:4,glow:.35}),part(sph(.1,.02,.035,.12,.8,.6,1.3),'#ff5a34',{k:4,glow:.8}),part(sph(.09,-.02,.04,-.12,.8,.5,1.1),'#ff5a34',{k:4,glow:.8}),part(cone(.1,.24,3,0,0,-.4,1.57).scale(1,.2,1),'#ffd9c8',{glow:.5}),part(box(.34,.01,.1,0,0,.08),'#ffd9c8',{glow:.4})]);
export function make(g){const L=g.userData.bones,bs=L.map(([n,p,x,y,z])=>{const b=new T.Bone();b.name=n;const q=p>=0?L[p]:null;b.position.set(x-(q?q[2]:0),y-(q?q[3]:0),z-(q?q[4]:0));return b});L.forEach(([,p],i)=>{if(p>=0)bs[p].add(bs[i])});const m=new T.SkinnedMesh(g,mat);m.add(bs[0]);m.bind(new T.Skeleton(bs));m.castShadow=true;m.receiveShadow=true;m.boundingSphere=new T.Sphere(V(0,1,0),2.8);const B={};bs.forEach(b=>B[b.name]=b);B.y0=bs[0].position.y;return{m,B,kind:g.userData.kd||(L===HB?'h':L===QB?'q':'b')}}
export function regear(o,g){o.m.geometry=g}
// --- движения. a: v скорость 0..1, ph фаза шага, act {k,t,d}, st: 2 мёртв, 3 оглушён ---
const E=(t)=>t*t*(3-2*t),hump=t=>Math.sin(Math.min(1,Math.max(0,t))*Math.PI);
export function pose(o,a,dt,t){const B=o.B,l=(b,x=0,y=0,z=0,k=16)=>{const f=1-Math.exp(-dt*k),r=b.rotation;r.x+=(x-r.x)*f;r.y+=(y-r.y)*f;r.z+=(z-r.z)*f};const v=a.v,s=Math.sin(a.ph),c=Math.cos(a.ph),br=Math.sin(t*2+a.seed)*.03;
 if(o.kind==='b'){const b=B.body;if(a.st===2){a.dt=Math.min(.38,(a.dt||0)+dt);b.scale.set(1+a.dt,1-a.dt*2.3,1+a.dt);return}a.dt=0;const h=Math.abs(Math.sin(a.ph*.7))*v,w=a.act&&a.act.k==='wind'?E(Math.min(1,a.act.t/a.act.d)):0;b.position.y=h*.35+w*.1;b.scale.set(1-h*.12+w*.22+br,1+h*.2-w*.25-br*2,1-h*.12+w*.22+br);if(a.act&&a.act.k==='hit')b.scale.multiplyScalar(1-.12*hump(a.act.t/a.act.d));B.top.rotation.set(t*1.3,t*1.7,Math.sin(t*3)*.15);if(a.wisp)b.position.y+=Math.sin(t*2.2+a.seed)*.14;return}
 if(o.kind==='q'){B.body.position.y=B.y0+Math.abs(c)*.05*v+br*.3;if(a.st===2){l(B.body,0,0,1.5,6);B.body.position.y=B.y0-.42;return}const w=a.act&&a.act.k==='wind'?E(Math.min(1,a.act.t/a.act.d)):0;l(B.body,s*.05*v-w*.25,0,a.st===3?Math.sin(t*9)*.1:0);l(B.f1,s*.8*v+w*.5);l(B.f2,-s*.8*v+w*.5);l(B.b1,-s*.8*v);l(B.b2,s*.8*v);l(B.head,br*2+w*.4,Math.sin(t*.7+a.seed)*.2*(1-v),0);l(B.tail,.1,Math.sin(t*3+a.seed)*.4,0);return}
 const H=B.hips;H.position.y=B.y0+(Math.abs(c)*.055-.03)*v;H.position.z=0;
 if(a.st===2){l(H,-1.45,0,0,5);H.position.y=B.y0-.72*Math.min(1,(a.dt=(a.dt||0)+dt)*2.6);for(const b of['aL','aR'])l(B[b],-.4,0,b==='aL'?1:-1);return}a.dt=0;
 let sp=[.12*v+br,-s*.12*v,0],aR=[-s*.75*v+br-.08,0,-.14],fR=[-.35-.35*v,0,0],aL=[s*.75*v+br-.08,0,.14],fL=[-.35-.35*v,0,0],hd=[-.08*v,s*.08*v,0],hp=[0,s*.1*v,0],k=16,lL=[-s*.85*v,0,0],lR=[s*.85*v,0,0],sL=[Math.max(0,c)*1.05*v,0,0],sR=[Math.max(0,-c)*1.05*v,0,0],wR=[0,0,0];
 if(a.cls==='mage'){aR=[-.55-s*.2*v,0,-.1];fR=[-.75,0,0];wR=[1.3,0,0]}else if(a.cls==='guard'){aL=[-.25+s*.3*v,0,.25];fL=[-.75,0,0]}
 if(a.st===3){hd=[.3,Math.sin(t*7)*.5,0];sp=[.25,0,Math.sin(t*6)*.12]}
 if(a.ride){H.position.y=B.y0+.62+Math.abs(c)*.07*v;lL=[-1.25,0,.55];lR=[-1.25,0,-.55];sL=sR=[1.35,0,0];sp=[.1+.12*v,0,0];aL=aR=[-.75,0,0];fL=fR=[-.7,0,0];hd=[-.1,0,0];wR=[0,0,0]}else if(a.rest){H.position.y=B.y0-.66;lL=[-1.5,.3,.35];lR=[-1.5,-.3,-.35];sL=sR=[1.75,0,0];sp=[.18+br,0,0];aL=aR=[-.75,0,0];fL=fR=[-.9,0,0];hd=[.16+br*2,0,0];wR=[1.2,0,0]}
 const A=a.act;if(A){const p=Math.min(1,A.t/A.d),e=E(p);k=34;
  if(A.k==='s1'||A.k==='s2'){const q=A.k==='s1'?1:-1,w=p<.3?p/.3:1-(p-.3)/.7,sw=p<.3?-1.1*E(p/.3):mix2(-1.1,1.35,E(Math.min(1,(p-.3)/.35)));sp=[.15,q*-sw*.75,0];aR=[-1.45,q*sw*-.9,-.3*q];fR=[-.25,0,0];wR=[.2,0,0];if(a.cls==='blade'&&q<0){aL=[-1.45,sw*.9,.3];fL=[-.2,0,0];aR=[-.4,0,-.4]}lR=[.3,0,0];lL=[-.35,0,0]}
  else if(A.k==='over'){const sw=p<.4?-2.7*E(p/.4):mix2(-2.7,-.4,E(Math.min(1,(p-.4)/.25)));sp=[p<.4?-.25:.45,0,0];aR=[sw,0,-.1];aL=[sw,0,.1];fR=fL=[-.2,0,0]}
  else if(A.k==='spin'){H.rotation.y=p<1?e*Math.PI*4:0;aR=[-1.5,0,-.9];aL=[-1.2,0,.9];fR=[-.1,0,0];hp=[0,H.rotation.y,0]}
  else if(A.k==='cast'){const h=hump(p);aR=[-1.7*h-.3,0,-.15];fR=[-.35,0,0];aL=[-1.3*h,0,.35];fL=[-.35,0,0];sp=[-.12*h,0,0];wR=[.9,0,0]}
  else if(A.k==='raise'){const h=hump(p);aR=[-2.7*h,0,-.25];aL=[-2.5*h,0,.3];fR=fL=[-.15,0,0];hd=[-.35*h,0,0];sp=[-.18*h,0,0]}
  else if(A.k==='wind'){const h=e;aR=[-2.5*h,0,-.35];aL=[-2.1*h,0,.35];fR=fL=[-.5,0,0];sp=[-.3*h,0,0];k=12}
  else if(A.k==='roll'){H.rotation.x=e*Math.PI*2;H.position.y=B.y0-.38*hump(p);lL=lR=[-1.7,0,0];sL=sR=[1.9,0,0];aL=aR=[-1.4,0,0];sp=[.7,0,0];hp=[H.rotation.x,0,0]}
  else if(A.k==='dash'){sp=[.55,0,0];aL=[-1.5,-.3,.1];aR=[.7,0,-.3];lL=[-.9,0,0];lR=[.8,0,0]}
  else if(A.k==='hit'){const h=hump(p);sp=[-.35*h,0,0];hd=[-.3*h,0,0]}
  else if(A.k==='flurry'){const q=Math.sin(A.t*26);sp=[.25,q*.5,0];aR=[-1.4-q*.6,0,-.2];aL=[-1.4+q*.6,0,.2];fR=[-.5+q*.4,0,0];fL=[-.5-q*.4,0,0]}
  if(p>=1){if(A.k==='spin'||A.k==='roll')H.rotation.set(0,0,0);a.act=null}}
 if(!(A&&(A.k==='spin'||A.k==='roll')))l(H,hp[0],hp[1],hp[2],k);l(B.spine,...sp,k);l(B.head,...hd);l(B.aR,...aR,k);l(B.fR,...fR,k);l(B.aL,...aL,k);l(B.fL,...fL,k);l(B.lL,...lL,k);l(B.lR,...lR,k);l(B.sL,...sL,k);l(B.sR,...sR,k);l(B.wR,...wR,k);l(B.cl,.12+v*.75+Math.sin(t*3+a.seed)*.05*(1+v*2),0,0,7)}
const mix2=(a,b,t)=>a+(b-a)*t;
