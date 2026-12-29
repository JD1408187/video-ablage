/* HAUPTFIGUR des Nutzers (ab 30.12.2026 in JEDEM Video): braune Stachelhaare, schwarzer Anzug, weisses Hemd, orange Krawatte, freches Grinsen mit Eckzahn.
   held('frech') -> Figur wie man(): .J, .setFace(t), .fk = frech|froh|ok|trocken|angst|wow|zahn|schiel|zu|lieb|fies. hals(g,k): Halslaenge in Einheiten. */
import {T,P,sn,cs,abs,cl,lerp,rnd,rr,seed,man,mesh,rb,cy,sp,M,cloth,tex,horn,ENV,bake} from './e2.js';
const FC={},DK='#1b110d';
const gesicht=(k,mo,big=0)=>FC[k+'_'+mo+'_'+big]??=new T.MeshStandardMaterial({transparent:true,roughness:.5,envMap:ENV,envMapIntensity:.15,polygonOffset:true,polygonOffsetFactor:-2,map:tex(1024,1024,x=>{x.scale(4,4);x.lineCap=x.lineJoin='round';
 const lid=k=='frech'||k=='fies'||k=='trocken',weit=k=='angst'||k=='wow';
 const auge=(ex,s)=>{const re=s>0;x.strokeStyle=DK;
  if(k=='zu'||k=='lieb'){x.lineWidth=8;x.beginPath();k=='lieb'?x.arc(ex,118,21,P*1.1,-P*.1):x.arc(ex,98,21,.15*P,.85*P);x.stroke();return}
  const halb=k=='trocken'||(lid&&re),a=weit?37:34,b=weit?44:40,cy_=104;
  x.save();x.beginPath();x.ellipse(ex,cy_,a,b,0,0,7);x.fillStyle='#fff';x.fill();x.clip();
  const px=ex+(k=='schiel'?-s*10:5+big*7),py=halb?114:109,r=weit?15:21;const g=x.createRadialGradient(px,py+6,2,px,py,r);g.addColorStop(0,'#b5531f');g.addColorStop(1,'#4a1d0c');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.lineWidth=3;x.stroke();x.fillStyle='#120705';x.beginPath();x.arc(px,py,r*.52,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(px+6,py-7,6,0,7);x.fill();x.beginPath();x.arc(px-6,py+8,2.6,0,7);x.fill();
  if(halb){x.fillStyle='#eeb27c';x.fillRect(ex-44,50,88,44)}x.restore();x.lineWidth=5.5;x.beginPath();halb?x.ellipse(ex,cy_,a,b,0,-.25,P+.25):x.ellipse(ex,cy_,a,b,0,0,7);x.stroke();if(halb){x.lineWidth=9;x.beginPath();x.moveTo(ex-a-4,96);x.lineTo(ex+a+4,96);x.stroke();x.lineWidth=5;for(const q of[-1,1]){x.beginPath();x.moveTo(ex+q*(a+1),96);x.lineTo(ex+q*(a+4),88);x.stroke()}}};auge(82,-1);auge(174,1);
 x.fillStyle=DK;const br=(ex,y,dy,b)=>{x.beginPath();x.moveTo(ex-32,y+dy);x.quadraticCurveTo(ex-4,y-b-9,ex+32,y-dy);x.quadraticCurveTo(ex,y-b+7,ex-32,y+dy);x.lineWidth=5;x.strokeStyle=DK;x.stroke();x.fill()};
 if(k=='angst'){br(82,46,8,8);br(174,46,-8,8)}else if(weit){br(82,40,0,10);br(174,40,0,10)}else if(k=='trocken'){br(82,74,0,1);br(174,74,0,1)}else if(lid){br(82,46,3,12);br(174,72,5,0)}else{br(82,50,2,9);br(174,50,-2,9)}
 x.strokeStyle=DK;x.lineWidth=6;
 if(k=='zahn'){x.fillStyle='#fff';x.beginPath();x.roundRect(84,168,92,32,12);x.fill();x.stroke();x.lineWidth=3;for(let i=1;i<5;i++){x.beginPath();x.moveTo(84+i*18.4,168);x.lineTo(84+i*18.4,200);x.stroke()}}
 else if(k=='trocken'&&!mo){x.lineWidth=7;x.beginPath();x.moveTo(104,186);x.quadraticCurveTo(130,188,158,180);x.stroke()}
 else if(mo||weit){const[a,b]=mo==2?[17,9]:weit?[24,23]:mo==3?[27,20]:[29,13];x.fillStyle='#4d1214';x.beginPath();x.ellipse(132,186,a,b,0,0,7);x.fill();if(b>11){x.save();x.clip();x.fillStyle='#fff';x.fillRect(90,186-b,90,8);x.beginPath();x.moveTo(146,190-b);x.lineTo(156,190-b);x.lineTo(151,204-b);x.fill();x.fillStyle='#f0596a';x.beginPath();x.ellipse(132,186+b,a*.72,b*.6,0,0,7);x.fill();x.restore()}x.stroke()}
 else if(k=='zu'||k=='schiel'||k=='ok'){x.lineWidth=7;x.beginPath();x.moveTo(98,182);x.quadraticCurveTo(136,202,168,174);x.stroke()}
 else{const p=new Path2D('M82 164 Q134 178 184 154 Q178 214 140 214 Q104 212 82 164Z');x.fillStyle='#4d1214';x.fill(p);x.save();x.clip(p);x.fillStyle='#fff';x.fill(new Path2D('M78 158 L190 148 L186 172 Q134 194 84 178Z'));x.beginPath();x.moveTo(158,180);x.lineTo(172,176);x.lineTo(166,197);x.fill();x.fillStyle='#ee4f5e';x.beginPath();x.ellipse(138,216,30,15,-.08,0,7);x.fill();x.restore();x.stroke(p);x.beginPath();x.moveTo(178,150);x.quadraticCurveTo(190,148,191,158);x.stroke()}})});
const HA=M('#5a3a22',{roughness:.34,envMapIntensity:.5}),SW=cloth('#232127'),RV=cloth('#3b3a47'),HE=M('#fbfaf6',{roughness:.75,art:1}),OR=M('#f7931a',{roughness:.5,art:1});
const flach=(pts,d)=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1})};
/* Haare: Riesentolle mit oranger Straehne = der Umriss, an dem man ihn erkennt */
const HO=M('#ff8a12',{roughness:.32,envMapIntensity:.5});
let HB;const haar=()=>HB??=(()=>{const g=new T.Group(),S=(a,b,c,d,f=.6,m=HA)=>g.add(mesh(horn(a,b,c,d,f,36,28),m));
 const k=mesh(sp(.8,30,20),HA,0,.92,-.14);k.scale.set(.92,.62,.84);g.add(k);const n=mesh(sp(.78,28,18),HA,0,.62,-.26);n.scale.set(.88,.8,.68);g.add(n);
 const p=(a,r,y)=>[r*sn(a),y,r*.92*cs(a)-.04];
 for(let i=0;i<13;i++){const a=.95+(i/12)*(2*P-1.9),v=abs(a-P);S(p(a,.5,1.25),p(a+.05,.98,1.0),p(a+.12,.9,v<1.3?.12:.38),.27,.5)}
 for(let i=0;i<7;i++){const a=1.5+(i/6)*(2*P-3);S(p(a,.2,1.4),p(a,.8,1.6),p(a+.1,1.12,1.02),.27,.5)}
 /* Tolle: waechst links vorn hoch und schwingt mit einer Spitze nach rechts */
 S([-.5,1.08,.42],[-.78,2.12,.62],[1.3,1.95,.42],.5,.85);S([-.15,1.08,.48],[-.05,1.95,.82],[1.32,1.46,.5],.42,.85);S([-.6,1.1,.1],[-1.0,2.36,.1],[.98,2.36,.05],.45,.85);S([.27,1.1,.44],[.62,1.6,.76],[1.16,1.1,.5],.3,.8);S([-.5,1.1,-.25],[-.9,2.0,-.4],[.72,2.0,-.45],.5,.85);S([.1,1.1,0],[.4,1.9,0],[1.2,1.55,-.1],.45,.85);
 S([-.46,1.2,.74],[-.42,2.08,1.12],[1.4,1.74,.78],.23,.7,HO);
 S([-.62,1.12,.55],[-.95,1.0,.72],[-.8,.62,.66],.15,.6);return g})();
export const held=(f='frech',o={})=>{const g=man({top:'#fbfaf6',jacke:'#232127',h:'keine',hair:'#6d3421',hose:'#232127',skin:'#f0b27a',schuh:'#17151a',sohle:'#3b3a47',gurt:'#17151a',s:1,ph:.4,...o,f:'ok'}),J=g.J,b=haar().clone();b.position.y=-.95;J.haar.add(b);
 const fl=J.kopf.children[2];fl.position.set(0,.55,.567);g.fk=f;g.setFace=t=>{const z=((t+g.ph)%2.9)<.09&&!['angst','wow','lieb'].includes(g.fk),u=t+g.ph*3.1,bl=g.blick??[0,0,1,0,0,-1,0][Math.floor(u/.9)%7];fl.material=gesicht(z?'zu':g.fk,g.talk?[1,2,3,1,2,0][Math.floor(t*11+g.ph)%6]:0,z?0:bl)};g.setFace(1);
 for(const s of[-1,1]){const r=mesh(flach([[.06,.12],[.17,1.44],[.44,1.5],[.66,1.1],[.5,1.02],[.6,.92],[.12,.02]].map(([a,q])=>[a*s,q]),.05),RV,0,0,.455);J.tor.add(r,mesh(flach([[.02,1.36],[.13,1.16],[.42,1.52],[.2,1.62]].map(([a,q])=>[a*s,q]),.05),HE,0,0,.5))}
 const kn=mesh(flach([[-.19,1.46],[.19,1.46],[.13,1.14],[-.13,1.14]],.16),OR,0,0,.52),kt=g.tie=new T.Group();kt.position.set(0,1.18,.56);kt.add(mesh(flach([[-.13,0],[.13,0],[.3,-1.12],[0,-1.42],[-.3,-1.12]],.07),OR,0,0,0));J.tor.add(kn,kt);
 const sf=g.setFace;g.setFace=t=>{sf(t);const k=g.fk=='wow'?1:g.fk=='angst'?.6:0;kt.rotation.x=-k*.35+.03*sn(t*3+g.ph);kt.rotation.z=k?k*1.75+.16*sn(t*19):.03*sn(t*2.1+g.ph)};g.setFace(1);
 for(const k of['L','R']){const s=k=='L'?-1:1;J['u'+k].add(mesh(rb(.57,.1,.62,.04),HE,0,-.45,0))}
 /* Hals: verlaengerbar */
 const hm=mesh(cy(.27,.29,1,22),M('#f0b27a',{roughness:.5,art:2}),0,1.5,0);J.tor.add(hm);g.hals=k=>{J.kopf.position.y=1.5+k;hm.visible=k>.02;hm.scale.y=Math.max(.02,k);hm.position.y=1.5+k/2};g.hals(0);
 return g};
export {gesicht,HA as heldHaar};
