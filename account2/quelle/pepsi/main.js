import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=1920,H=1080,P=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),E=v=>1-Math.pow(1-cl(v),3),lerp=(a,b,v)=>a+(b-a)*v,
back=v=>{v=cl(v);return 1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)};
const out=document.getElementById('o'),X=out.getContext('2d');
const R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;
const S=new T.Scene(),C=new T.PerspectiveCamera(30,W/H,.1,100);C.position.set(0,0,12);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.35;
const key=new T.DirectionalLight('#fff3ee',2.6);key.position.set(-3,6,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.radius=4;key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key);
const rim=new T.DirectionalLight('#ff2a5c',3);rim.position.set(6,1,-4);S.add(rim);const r2=new T.DirectionalLight('#ff4d78',1.2);r2.position.set(-6,-4,2);S.add(r2);
const M=(c,r=.38,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const wh=M('#ffe9e4'),pk=M('#ff3d6b'),rd=M('#d4062c'),dk=M('#4a2230',.3),bl=M('#1c0a10',.35),sk=M('#ffc9c0'),gl=M('#2b0f1a',.08,.3);
const m=(g,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o},
G=(...a)=>{const g=new T.Group();a.forEach(o=>g.add(o));return g},cy=(a,b,h,s=48)=>new T.CylinderGeometry(a,b,h,s),bx=(w,h,d,r=.06)=>new RB(w,h,d,4,r),sp=(r)=>new T.SphereGeometry(r,48,32),cap=(r,l)=>new T.CapsuleGeometry(r,l,12,32);
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const wr=(x,s,a,b,sz,c,al='center',mx)=>{x.font=sz+'px B';if(mx){const w=x.measureText(s).width;if(w>mx)x.font=sz*mx/w+'px B'}x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.fillText(s,a,b)};
const plane=(w,h,t,em)=>{const o=m(new T.PlaneGeometry(w,h),em?new T.MeshBasicMaterial({map:t,toneMapped:false}):M('#fff',.7,0,{map:t}));o.castShadow=false;return o};
function ext(pts,d,mat){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});g.translate(0,0,-d/2);return m(g,mat)}
const O={
jet(){ // Nase +x
 const pr=[[0,-2.6],[.22,-2.5],[.34,-1.9],[.44,-1],[.5,0],[.48,.7],[.36,1.5],[.2,2.1],[.07,2.5],[0,2.56]].map(p=>new T.Vector2(p[0],p[1]));
 const f=m(new T.LatheGeometry(pr,48),wh,0,0,0,0,0,-P/2);const g=G(f);
 const ck=m(sp(.42),gl,1.15,.32,0);ck.scale.set(1.5,.72,.68);g.add(ck);
 [-1,1].forEach(s=>{g.add(m(cap(.3,.9),pk,.35,.02,s*.48,0,0,P/2));g.add(m(cy(.27,.27,.08),bl,.98,.02,s*.5,0,0,P/2));
  const w=ext([[.75,0],[-.55,0],[-1.05,2.05],[-.62,2.05]],.07,wh);w.rotation.x=s*P/2+s*.13;w.position.set(-.1,.16,s*.35);g.add(w);
  const w2=ext([[-.62,1.62],[-1.02,1.62],[-1.08,2.08],[-.63,2.08]],.1,rd);w2.rotation.copy(w.rotation);w2.position.copy(w.position);g.add(w2);
  const t=ext([[.35,0],[-.35,0],[-.65,.95],[-.35,.95]],.06,pk);t.rotation.x=s*P/2+s*.16;t.position.set(-2.05,.06,s*.18);g.add(t);
  [.35,-.75].forEach(x=>{g.add(m(cy(.16,.2,.34),dk,x,-.38,s*.44,0,0,-.5))});
  const mi=G(m(cap(.09,.8),rd,0,0,0,0,0,P/2),m(new T.ConeGeometry(.09,.2,24),bl,.55,0,0,0,0,-P/2));mi.position.set(-.45,-.18,s*1.25);g.add(mi)});
 const fin=ext([[.5,0],[-.5,0],[-.85,1.1],[-.4,1.1]],.08,rd);fin.position.set(-1.95,.2,0);g.add(fin);
 g.add(m(cy(.03,.05,.5),bl,2.75,0,0,0,0,P/2));return g},
coin(){const t=tex(512,512,(x)=>{x.fillStyle='#ffe9e4';x.fillRect(0,0,512,512);x.strokeStyle='#d4062c';x.lineWidth=22;x.beginPath();x.arc(256,256,205,0,7);x.stroke();wr(x,'PUNKTE',256,275,150,'#d4062c','center',330)});
 const f=M('#fff',.4,0,{map:t}),c=m(cy(1.55,1.55,.32,96),[pk,f,f],0,0,0,P/2,P/2,0);const g=G(c);g.add(m(new T.TorusGeometry(1.55,.1,24,96),pk,0,0,.16),m(new T.TorusGeometry(1.55,.1,24,96),pk,0,0,-.16));return g},
coins(){const g=G();[[-1.1,5],[0,9],[1.1,7]].forEach(([x,n])=>{for(let i=0;i<n;i++)g.add(m(cy(.5,.5,.17),i%2?pk:wh,x+Math.sin(i*5)*.05,-1.2+i*.185,Math.cos(i*3)*.05))});return g},
tv(txt=['KAMPFJET','7.000.000 PUNKTE']){const t=tex(1024,720,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,50,w/2,h/2,650);g.addColorStop(0,'#ff2b50');g.addColorStop(1,'#7a0018');x.fillStyle=g;x.fillRect(0,0,w,h);wr(x,txt[0],w/2,h*.4,250,'#fff','center',880);wr(x,txt[1],w/2,h*.72,150,'#ffd9d2','center',860)});
 return G(m(bx(3.9,2.9,1.5,.25),dk),m(bx(3.1,2.4,.1,.1),bl,-.25,0,.76),(()=>{const p=plane(2.85,2.1,t,1);p.position.set(-.25,0,.83);return p})(),m(cy(.13,.13,.15),pk,1.6,.7,.78,P/2),m(cy(.13,.13,.15),wh,1.6,.25,.78,P/2),m(cy(.03,.03,1.5),wh,-.45,2,0,0,0,.45),m(cy(.03,.03,1.5),wh,.45,2,0,0,0,-.45),m(cy(.1,.16,.4),bl,-1.3,-1.6,0),m(cy(.1,.16,.4),bl,1.3,-1.6,0))},
school(){const g=G(m(bx(3.6,1.6,1.2),wh,0,-.6,0),m(bx(1.1,2.3,1.35),pk,0,-.25,0));const r=m(new T.ConeGeometry(.95,.7,4),rd,0,1.25,0,0,P/4);g.add(r,m(bx(.45,.8,.1),bl,0,-1,.7),m(cy(.28,.28,.08),wh,0,.4,.7,P/2),m(bx(.04,.2,.04,.01),bl,0,.48,.77),m(bx(.15,.04,.04,.01),bl,.06,.4,.77));[-1.45,-.9,.9,1.45].forEach(x=>[-.25,-.95].forEach(y=>g.add(m(bx(.32,.42,.08,.03),dk,x,y,.6))));
 const j=O.jet();j.name='jet';j.scale.setScalar(.55);g.add(j);return g},
hook(){const c=new T.CatmullRomCurve3([[0,1.5,0],[0,.4,0],[.05,-.3,0],[.55,-.95,0],[.35,-1.65,0],[-.45,-1.75,0],[-.95,-1.15,0],[-.9,-.6,0]].map(p=>new T.Vector3(...p)));return G(m(new T.TubeGeometry(c,120,.2,24),pk),m(new T.ConeGeometry(.2,.55,32),pk,-.87,-.36,0,0,0,.05),m(new T.TorusGeometry(.33,.12,20,48),wh,0,1.8,0),m(cy(.035,.035,3),wh,0,3.5,0))},
can(){const t=tex(1024,512,(x,w,h)=>{x.fillStyle='#ffe9e4';x.fillRect(0,0,w,h);x.fillStyle='#3a1420';x.fillRect(0,120,w,272);x.fillStyle='#ff3d6b';x.fillRect(0,96,w,24);x.fillRect(0,392,w,24);for(let i=0;i<4;i++)wr(x,'COLA',128+i*256,268,170,'#fff','center',215)});
 return G(m(cy(.72,.72,2.1,64),M('#fff',.25,.2,{map:t}),0,0,0,0,-P/2),m(cy(.6,.72,.2,64),wh,0,1.15,0),m(cy(.72,.6,.2,64),wh,0,-1.15,0),m(new T.TorusGeometry(.59,.045,16,64),wh,0,1.26,0,P/2),m(bx(.22,.04,.42,.02),pk,0,1.29,.08))},
pile(){const g=G();let n=0;for(let l=0;l<5;l++)for(let i=0;i<5-l;i++)for(let z=0;z<2;z++){const c=O.can();c.scale.setScalar(.42);c.position.set((i-(4-l)/2)*.68,-1.75+l*1.06,-z*.7);c.rotation.y=.4*Math.sin(n++*3);c.userData.n=n;g.add(c)}return g},
man(o={}){const g=G(m(cy(.62,.86,2.1,48),dk,0,-.7,0),m(sp(.64),dk,0,.38,0),m(sp(.58),dk,0,1.42,0),m(cap(.18,1.15),dk,-.86,-.35,.05,0,0,-.12),m(cap(.18,1.15),dk,.86,-.35,.05,0,0,.12));g.children[1].scale.y=.55;g.children[2].scale.y=1.12;
 if(o.cap){g.add(m(cy(.5,.46,.28),pk,0,1.98,0),m(bx(1.35,.07,1.35,.02),pk,0,2.15,0,0,.5),m(cy(.02,.02,.5),wh,.62,1.95,.25),m(sp(.07),wh,.62,1.68,.25))}else g.add(m(bx(.13,.75,.05,.02),pk,0,-.05,.72,-.12));return g},
men(){const a=O.man(),b=O.man(),c=O.man();a.position.set(-1.35,-.1,-.7);c.position.set(1.35,-.1,-.7);const g=G(a,b,c);[-1.35,0,1.35].forEach((x,i)=>{const n=O.bill();n.scale.setScalar(.42);n.position.set(x,-.75,i==1?1.05:.4);n.rotation.set(-.2,0,.1);g.add(n)});return g},
bill(){const t=tex(1024,460,(x,w,h)=>{x.fillStyle='#ffe9e4';x.fillRect(0,0,w,h);x.strokeStyle='#d4062c';x.lineWidth=22;x.strokeRect(30,30,w-60,h-60);wr(x,'$',w/2,h/2+14,330,'#d4062c');wr(x,'100',170,h/2+8,130,'#1c0a10');wr(x,'100',w-170,h/2+8,130,'#1c0a10')});const p=plane(2.4,1.08,t);p.position.z=.04;return G(m(bx(2.44,1.12,.06,.02),wh),p)},
money(){const g=G();for(let s=0;s<3;s++)for(let i=0;i<5+s*2;i++){const b=O.bill();b.scale.setScalar(.62);b.rotation.set(-P/2+.0,0,Math.sin(i*4+s)*.1);b.position.set((s-1)*1.45,-1.5+i*.19,s==1?.3:-.2);b.children[0].scale.z=2.6;b.children[1].position.z=.09;g.add(b)}return g},
paper(k){const L={klein:[['REGELN',150,'#d4062c'],['BLA BLA BLA BLA BLA',62,'#77505a'],['BLA BLA BLA BLA BLA',62,'#77505a'],['BLA BLA BLA BLA BLA',62,'#77505a'],['PUNKTE KANN MAN KAUFEN',78,'#1c0a10']],best:[['BESTELLUNG',150,'#d4062c'],['1 ×',150,'#1c0a10'],['KAMPFJET',190,'#1c0a10'],['BITTE LIEFERN!',95,'#d4062c']],urt:[['URTEIL',210,'#d4062c'],['EIN KAMPFJET?',110,'#1c0a10'],['DAS WAR EIN',110,'#1c0a10'],['WITZ',230,'#d4062c']]}[k];
 const t=tex(768,960,(x,w,h)=>{x.fillStyle='#fff1ed';x.fillRect(0,0,w,h);const s=(h-120)/L.length;L.forEach((l,i)=>wr(x,l[0],w/2,60+s*(i+.5),l[1],l[2],'center',w-90))});const p=plane(3,3.75,t);p.position.z=.05;const g=G(m(bx(3.06,3.81,.07,.03),wh),p);
 if(k=='klein'){const l=G(m(new T.TorusGeometry(.62,.1,20,64),pk),m(cy(.1,.12,1.2),bl,.85,-.85,0,0,0,P/4));l.name='lupe';l.position.set(-.2,-1.3,.7);g.add(l)}return g},
scheck(){const t=tex(1200,560,(x,w,h)=>{x.fillStyle='#fff1ed';x.fillRect(0,0,w,h);x.strokeStyle='#d4062c';x.lineWidth=18;x.strokeRect(24,24,w-48,h-48);wr(x,'SCHECK',70,110,120,'#d4062c','left');wr(x,'700.008,50 $',w-80,290,210,'#1c0a10','right',980);x.fillStyle='#77505a';x.fillRect(70,440,560,8);x.strokeStyle='#1c0a10';x.lineWidth=9;x.beginPath();for(let i=0;i<300;i+=4)x.lineTo(780+i,430+Math.sin(i/14)*32*Math.cos(i/60));x.stroke()});const p=plane(3.9,1.82,t);p.position.z=.05;return G(m(bx(3.96,1.88,.07,.03),wh),p)},
calc(){const t=tex(512,160,(x,w,h)=>{x.fillStyle='#ffd3c9';x.fillRect(0,0,w,h);wr(x,'700.000',w-20,h/2+8,150,'#1c0a10','right')});const p=plane(2,.62,t,1);p.position.set(0,1.1,.27);const g=G(m(bx(2.5,3.6,.5,.16),dk),p);for(let r=0;r<4;r++)for(let c=0;c<4;c++)g.add(m(bx(.44,.42,.22,.07),c==3?pk:wh,(c-1.5)*.55,.35-r*.55,.3));return g},
phone(){const g=G(m(cy(1.1,1.6,1.2,4),pk,0,-.6,0,0,P/4),m(cy(.7,.7,.12),wh,0,-.5,.98,P/2-.33),m(cy(.24,.24,.2),pk,0,-.48,1.03,P/2-.33));const hs=G(m(cap(.2,2.1),pk,0,.1,0,0,0,P/2),m(cy(.42,.5,.42),pk,-1.2,-.15,0),m(cy(.42,.5,.42),pk,1.2,-.15,0));hs.position.y=.65;hs.name='hs';g.add(hs);for(let i=0;i<10;i++){const a=i*.56+.3;g.add(m(sp(.085),bl,Math.cos(a)*.47,-.5+Math.sin(a)*.45,1.1-Math.sin(a)*.15))}return g},
gutsch(){const t=tex(900,460,(x,w,h)=>{x.fillStyle='#fff1ed';x.fillRect(0,0,w,h);x.setLineDash([36,22]);x.strokeStyle='#d4062c';x.lineWidth=14;x.strokeRect(30,30,w-60,h-60);wr(x,'GUTSCHEIN',w/2,160,170,'#d4062c');wr(x,'1 × COLA GRATIS',w/2,330,120,'#1c0a10')});const g=G();[[-.45,.95,-.3,.14],[.3,0,0,-.08],[-.3,-1.05,.3,.07]].forEach(q=>{const p=plane(2.7,1.38,t);p.position.z=.05;const k=G(m(bx(2.76,1.44,.06,.02),wh),p);k.position.set(q[0],q[1],q[2]);k.rotation.z=q[3];g.add(k)});return g},
hammer(){const h=G(m(cy(.55,.55,1.5),pk,0,0,0,0,0,P/2),m(cy(.62,.62,.16),wh,-.62,0,0,0,0,P/2),m(cy(.62,.62,.16),wh,.62,0,0,0,0,P/2),m(cy(.12,.15,2.6),dk,0,-1.5,0));const pv=G(h);h.position.set(-1.9,1.2,0);h.rotation.z=-P/2+ -.0;h.rotation.z=-P/2;pv.name='pv';
 const g=G(pv,m(cy(1,1.1,.3),pk,-.6,-1.55,0),m(cy(.8,.9,.15),dk,-.6,-1.33,0));pv.children[0].position.set(-1.9,0,0);pv.children[0].rotation.z=-P/2;pv.position.set(1.4,-.55,0);return g},
stamp(s){const t=tex(1100,420,(x,w,h)=>{x.strokeStyle='#e0002b';x.lineWidth=24;x.fillStyle='#fff1ed';x.fillRect(0,0,w,h);x.strokeRect(28,28,w-56,h-56);x.lineWidth=8;x.strokeRect(58,58,w-116,h-116);wr(x,s,w/2,h/2+16,290,'#e0002b','center',w-170)});const p=plane(4.1,1.565,t);p.position.z=.05;return G(m(bx(4.16,1.62,.08,.03),wh),p)},
frage(){const c=new T.CatmullRomCurve3([[-.85,.75,0],[-.7,1.45,0],[0,1.8,0],[.75,1.45,0],[.85,.8,0],[.45,.25,0],[.05,-.15,0],[0,-.75,0]].map(p=>new T.Vector3(...p)));return G(m(new T.TubeGeometry(c,120,.27,28),wh),m(sp(.27),wh,-.85,.75,0),m(sp(.27),wh,0,-.75,0),m(sp(.34),wh,0,-1.55,0))},
mj(){const a=O.man({cap:1}),j=O.jet();a.position.set(-1.2,-.2,.6);a.scale.setScalar(.85);j.scale.setScalar(.62);j.position.set(.75,.7,-.8);j.rotation.set(.25,.5,.2);j.name='j';return G(a,j)},
};
// Szene: Zeile, Stichwort, Hintergrund, Layout, oben, groß, Objekt, Anim, Skala, Frage, extra
const Q1='SCHAFFT DAS JEMAND?',Q2='BEKOMMT ER DEN JET?',Q3='WAS SAGT PEPSI DAZU?',Q4='GEWINNT ER?',Q5='UND DIE WERBUNG?';
const Z=[[0,0,'r','T','PEPSI VERSPRICHT EINEN','KAMPFJET!',()=>O.jet(),'fly',1.15,''],
[0,'du','k','L','DU BRAUCHST NUR','7 MIO. PUNKTE',()=>O.coin(),'spin',1,Q1],
[1,0,'r','L','AMERIKA','1996',()=>O.tv(),'sway',.92,Q1],
[1,'landet','k','L','EIN JUNGE LANDET VOR DER','SCHULE',()=>O.school(),'land',1.05,Q1],
[2,0,'r','L','WO IST DER','HAKEN?',()=>O.hook(),'swing',.95,Q1],
[2,'dafür','k','L','DU MÜSSTEST','MILLIONEN DOSEN',()=>O.pile(),'pile',.95,Q1,'TRINKEN'],
[2,'schafft','r','C','','UNMÖGLICH!',null,'',1,Q1],
[3,0,'k','L','ABER EIN','STUDENT',()=>O.man({cap:1}),'sway',1.1,Q2],
[3,'liest','r','L','LIEST DAS','KLEINGEDRUCKTE',()=>O.paper('klein'),'lupe',1.05,Q2],
[3,'punkte','k','L','PUNKTE KANN MAN','KAUFEN!',()=>O.coins(),'sway',1.2,Q2],
[3,'zehn','r','C','NUR','10 CENT',null,'',1,Q2,'PRO PUNKT'],
[4,0,'k','L','ER','RECHNET',()=>O.calc(),'sway',1.05,Q2],
[4,'sieben','r','C','DAS MACHT','700.000 $',null,'count',1,Q2],
[4,'jet','k','L','ABER DER JET KOSTET','23 MIO. $',()=>O.jet(),'turn',.78,Q2],
[5,0,'r','L','DAS GELD HAT ER','NICHT',()=>O.man({cap:1}),'no',1.1,Q2],
[5,'also','k','L','ER HOLT SICH','INVESTOREN',()=>O.men(),'sway',.95,Q2],
[6,0,'r','L','ER SCHICKT EINEN','SCHECK',()=>O.scheck(),'sway',1.02,Q3],
[6,'bestellt','k','L','UND BESTELLT','1 KAMPFJET',()=>O.paper('best'),'sway',1.05,Q3],
[7,0,'r','L','PEPSI SAGT:','NUR EIN WITZ!',()=>O.phone(),'ring',1.1,Q3],
[7,'schickt','k','L','STATT JET GIBT ES','GUTSCHEINE',()=>O.gutsch(),'sway',1.1,Q3],
[8,0,'r','L','ER WILL ABER KEINE','COLA',()=>O.can(),'spin2',1.25,Q3],
[8,'seinen','k','L','ER WILL','SEINEN JET',()=>O.mj(),'mj',1.1,Q3],
[8,'also','r','L','ES GEHT VOR','GERICHT!',()=>O.hammer(),'hammer',1.05,Q4],
[9,0,'k','L','PEPSI SOLL IHM','GELD BIETEN',()=>O.money(),'sway',1,Q4],
[9,'lehnt','r','L','ER LEHNT','AB!',()=>O.stamp('ABGELEHNT'),'stamp',.95,Q4],
[9,'hättest','k','L','HÄTTEST DU ES','GENOMMEN?',()=>O.frage(),'sway',1.05,Q4,0,'JA ODER NEIN?'],
[10,0,'r','L','DAS','URTEIL',()=>O.hammer(),'hammer',1.05,Q4],
[10,'verliert','k','L','ER','VERLIERT!',()=>O.stamp('VERLOREN'),'stamp',.95,Q5],
[10,'richterin','r','L','DIE RICHTERIN SAGT:','EIN WITZ',()=>O.paper('urt'),'sway',1.05,Q5],
[11,0,'k','L','DIE WERBUNG','LÄUFT WEITER',()=>O.tv(),'sway',.92,Q5],
[11,'kostet','r','C','DER JET KOSTET JETZT','700 MIO.',null,'count2',1,Q5,'PUNKTE'],
[12,0,'k','L','UND DARUNTER STEHT:','NUR SPASS!',()=>O.tv(['KAMPFJET','(NUR SPASS!)']),'sway',.92,Q5],
[13,0,'r','T','FOLG FÜR DIE NÄCHSTE','VERRÜCKTE STORY!',()=>O.jet(),'fly2',1.05,'']];
window.Z=Z.map(z=>[z[0],z[1]]);let cache={};
function anim(g,k,t,d){const s=Math.sin;switch(k){
 case'fly':g.rotation.set(.32+.05*s(t*2),-.65+t*.16,.16+.04*s(t*2.3));g.position.y+=.08*s(t*3);break;
 case'fly2':g.position.x+=lerp(-1,1,t/d);g.rotation.set(.3+.1*s(t*2),-.4,.2);g.position.y+=.1*s(t*3);break;
 case'spin':g.rotation.set(.12,-.7+E(t/.6)*.7+t*.3-.3,.05);break;case'spin2':g.rotation.set(.18,-.5+t*.5,.12);break;
 case'sway':g.rotation.set(.1,-.42+t*.13,0);break;case'turn':g.rotation.set(.3,-.8+t*.35,.12);break;
 case'swing':g.rotation.set(0,-.3+t*.1,.22*s(t*4.5)*Math.exp(-t*.5));break;
 case'land':g.rotation.set(.16,-.35+t*.08,0);{const j=g.getObjectByName('jet'),e=E(t/1.5);j.position.set(lerp(1.6,-.1,e),lerp(3.4,-1.15,e),1.7);j.rotation.set(.1,P-.4,-.1+.05*s(t*6))}break;
 case'pile':g.rotation.set(.12,-.3+t*.1,0);g.children.forEach(c=>{const e=back((t-c.userData.n*.022)/.25);c.visible=t>c.userData.n*.022;c.scale.setScalar(.42*Math.max(.01,e))});break;
 case'lupe':g.rotation.set(.05,-.3+t*.1,.04);{const l=g.getObjectByName('lupe');l.position.x=-1.1+cl(t/1.3)*1.7}break;
 case'no':g.rotation.set(.05,.25*s(t*11)*Math.exp(-t*.6),0);break;
 case'ring':g.rotation.set(.25,-.35+t*.1,0);{const h=g.getObjectByName('hs');h.rotation.z=.07*s(t*45)*(t%1<.6?1:0);h.position.y=.65+(t%1<.6?.09:0)}break;
 case'mj':g.rotation.set(.05,-.15+t*.08,0);g.getObjectByName('j').position.y=.7+.12*s(t*4);break;
 case'hammer':g.rotation.set(.22,-.35+t*.06,0);{const p=g.getObjectByName('pv'),c=t<.35?lerp(-.75,0,Math.pow(t/.35,2)):-.3*Math.abs(s((t-.35)*9))*Math.exp(-(t-.35)*4);p.rotation.z=c}break;
 case'stamp':{const e=cl(t/.16);g.scale.multiplyScalar(lerp(2.4,1,e*e));g.rotation.set(.06,-.18+t*.05,-.12)}break}}
function txt(s,x,y,sz,c,mx,o={}){X.save();X.font=sz+'px B';const w=X.measureText(s).width;if(w>mx)sz*=mx/w;X.font=sz+'px B';X.textAlign='center';X.textBaseline='alphabetic';X.globalAlpha=o.a??1;if(o.bl>.4)X.filter=`blur(${o.bl}px)`;if(o.sh){X.shadowColor='rgba(60,0,10,.55)';X.shadowBlur=22;X.shadowOffsetY=6}X.translate(x,y);X.scale(o.s||1,o.s||1);X.fillStyle=c;X.fillText(s,0,0);X.restore();return sz}
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=((i*7919+(i>>5)*104729)%255);d.data[i+3]=13}x.putImageData(d,0,0);return c})();
window.setT=T0=>{window.TT=T0};
window.draw=time=>{const TT=window.TT;let i=0;while(i<Z.length-1&&time>=TT[i+1]-1e-4)i++;const z=Z[i],t=time-TT[i],d=(TT[i+1]??window.END)-TT[i],[, ,bgk,lay,top,big,ob,an,sc,q,sub,pill]=z,r=bgk=='r';
 const zo=1+.03*cl(t/3);X.setTransform(1,0,0,1,0,0);X.filter='none';
 const g=X.createRadialGradient(W/2,H/2,100,W/2,H/2,1180);if(r){g.addColorStop(0,'#f0142f');g.addColorStop(.55,'#d90a26');g.addColorStop(1,'#7e0214')}else{g.addColorStop(0,'#1d0209');g.addColorStop(1,'#050001')}X.fillStyle=g;X.fillRect(0,0,W,H);
 X.setTransform(zo,0,0,zo,W/2*(1-zo),H/2*(1-zo));const en=i==0?1:E(t/.28);
 if(ob){if(!cache[i]){Object.values(cache).forEach(o=>S.remove(o));cache={};cache[i]=ob();S.add(cache[i])}const o=cache[i];o.position.set(lay=='T'?0:2.85,lay=='T'?-1.15:0,0);o.scale.setScalar(sc*(an=='stamp'?1:lerp(1.25,1,en)));if(an!='stamp')o.position.x+=(1-en)*2.2;anim(o,an,t,d);R.render(S,C);X.save();const b=(1-en)*16;if(b>.5)X.filter=`blur(${b}px)`;X.drawImage(R.domElement,0,0);X.restore()}
 const c1=r?'#14040a':'#fff',c2=r?'#fff':'#ee1c46',sh=r,a1=i==0?1:cl((t-.05)/.1),kt=i==0?1:cl((t-Math.min(.42,d*.25))/.16),ke=E(kt);
 if(lay=='L'){const cx=515;txt(top,cx,475,118,c1,870,{a:a1,bl:(1-a1)*8});if(kt>0)txt(big,cx-(1-ke)*160,680,215,c2,900,{a:ke,bl:(1-ke)*18,sh});if(sub&&kt>0)txt(sub,cx,800,110,c1,800,{a:ke});
  if(pill&&t>.9){const k=back((t-.9)/.25);X.save();X.translate(cx,810);X.scale(k,k);X.rotate(-.03);X.fillStyle='#fff';X.beginPath();X.roundRect(-215,-52,430,104,16);X.fill();txt(pill,0,30,84,'#d4062c',390);X.restore()}}
 else if(lay=='T'){txt(top,960,150,125,c1,1500,{a:a1});if(kt>0)txt(big,960,365,245,c2,1500,{a:ke,s:lerp(1.4,1,ke),sh})}
 else{let s=big;const f=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');if(an=='count')s=f(700000*E(t/1.0))+' $';if(an=='count2')s=f(lerp(7,700,E(t/1.1)))+' MIO.';const hs=top||sub;if(top)txt(top,960,250,135,c1,1500,{a:a1});const k=an?1:E(t/.18);txt(s,960,hs?690:700,hs?470:520,c2,1720,{s:lerp(1.35,1,k),a:k,bl:(1-k)*14,sh});if(sub)txt(sub,960,880,150,c1,1400,{a:cl((t-.3)/.12)})}
 X.setTransform(1,0,0,1,0,0);
 if(q){X.save();X.font='74px B';const w=X.measureText(q).width+60,first=Z[i-1]&&Z[i-1][9]!=q,k=first?back(t/.25):1;X.translate(44+w/2,1008);X.scale(k,k);X.beginPath();X.roundRect(-w/2,-45,w,90,12);X.fillStyle='rgba(22,2,8,.93)';X.fill();X.strokeStyle='#ee2c50';X.lineWidth=5;X.stroke();X.fillStyle='#f6e6e6';X.textAlign='center';X.textBaseline='middle';X.fillText(q,0,5);X.restore()}
 if(i>0&&t<.07){X.fillStyle=`rgba(255,255,255,${.28*(1-t/.07)})`;X.fillRect(0,0,W,H)}
 X.save();X.globalAlpha=.55;X.fillStyle=X.createPattern(grain,'repeat');const o=(Math.round(time*30)*97)%256;X.translate(-o,-((o*3)%256));X.fillRect(0,0,W+256,H+256);X.restore();
 return out.toDataURL('image/jpeg',.95)};
