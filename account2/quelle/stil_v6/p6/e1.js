// Neue Grafik: scharf, warmes Licht, Umgebungsschatten, modellierte Formen
import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import * as BU from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {T};export const W=1080,H=1920,P=Math.PI,sn=Math.sin,cs=Math.cos,abs=Math.abs,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,IO=v=>{v=cl(v);return v*v*(3-2*v)},EO=v=>1-Math.pow(1-cl(v),3),mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
let sd=7;export const seed=v=>sd=v,rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},rr=(a,b)=>a+(b-a)*rnd();
/* ---- Oberflaechen: feine Struktur direkt im Shader (ART 1 Stoff, 2 Haut, 3 Haar, 4 Putz/Stein, 5 Fels, 6 Holz, 7 Blatt) ---- */
{const K=T.ShaderChunk;K.common+=`
varying vec3 vObj;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n31(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;K.begin_vertex+='\nvObj=position;\n';
K.normal_fragment_maps+=`
#ifdef ART
float aPx=length(fwidth(vObj));vec3 aN0=normal;
#if ART==3
 #define AH(p,u) ((n31(vec3(u.x*26.,u.y*1.6,1.))*.7+n31(vec3(u.x*60.,u.y*3.,7.))*.4)*.03)
#elif ART==1
 #define AH(p,u) ((sin(p.x*170.)*sin(p.y*170.+p.z*170.))*.00045*aF+n31(p*vec3(3.2,1.7,3.2))*.05+n31(p*7.)*.012)
#elif ART==2
 #define AH(p,u) (n31(p*40.)*.0004*aF+n31(p*4.)*.0025)
#elif ART==4
 #define AH(p,u) (n31(p*4.)*.03+n31(p*15.)*.014*aF)
#elif ART==5
 #define AH(p,u) (n31(p*.7)*.28+n31(p*2.3)*.11+n31(p*8.)*.035*aF)
#elif ART==8
 #define AH(p,u) (n31(p*6.)*.02)
#elif ART==6
 #define AH(p,u) (n31(p*9.)*.008*aF)
#else
 #define AH(p,u) (n31(p*5.)*.05*aF)
#endif
{float aF=1.-smoothstep(.0045,.0115,aPx);
#if ART==4||ART==5||ART==8||ART==6||ART==7
aF=1.-smoothstep(.04,.2,aPx);
#endif
vec3 px=dFdx(vObj),py=dFdy(vObj);
#ifdef USE_UV
vec2 ux=dFdx(vUv),uy=dFdy(vUv);float a0=AH(vObj,vUv),ax=AH((vObj+px),(vUv+ux)),ay=AH((vObj+py),(vUv+uy));
#else
vec2 qu=vec2(0.);float a0=AH(vObj,qu),ax=AH((vObj+px),qu),ay=AH((vObj+py),qu);
#endif
vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition);float mS=length(sX)/max(length(px),1e-6);vec3 r1=cross(sY,normal),r2=cross(normal,sX);float dt=dot(sX,r1)*faceDirection;vec3 g=sign(dt)*((ax-a0)*r1+(ay-a0)*r2)*mS;normal=normalize(abs(dt)*normal-clamp(g,-abs(dt)*1.2,abs(dt)*1.2));}
#endif
`;K.color_fragment+=`
#ifdef ART
#if ART==5
diffuseColor.rgb*=.78+.44*n31(vObj*1.3)*(.6+.8*n31(vObj*5.));
#elif ART==3
#ifdef USE_UV
diffuseColor.rgb*=1.05+.55*n31(vec3(vUv.x*22.,vUv.y*1.5,3.));
#endif
#elif ART==8
#elif ART==1
diffuseColor.rgb*=.93+.12*n31(vObj*2.4);
#elif ART==2
diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.95,.92),n31(vObj*3.));
#else
diffuseColor.rgb*=.86+.26*n31(vObj*1.1);
#endif
#endif
`;K.opaque_fragment=`
#if defined(STANDARD)
{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
#ifdef ART
#if ART==1
outgoingLight+=reflectedLight.indirectDiffuse*pow(1.-nv,3.)*.8;
#elif ART==2
outgoingLight+=(reflectedLight.indirectDiffuse*.7+reflectedLight.directDiffuse*.35)*vec3(1.,.55,.4)*pow(1.-nv,2.);
#elif ART==8
{vec3 L0=reflectedLight.directDiffuse,I0=reflectedLight.indirectDiffuse;outgoingLight=L0*.8+diffuseColor.rgb*directionalLights[0].color*.10*(.4+.6*dot(normal,directionalLights[0].direction))+I0*.62*(.75+.25*nv)+diffuseColor.rgb*directionalLights[0].color*pow(1.-nv,2.5)*.12+totalEmissiveRadiance;}
#endif
#endif
}
#endif
`+K.opaque_fragment+`
#if defined(OPAQUE) && defined(STANDARD)
{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);gl_FragColor.a=1.-smoothstep(.55,.08,roughnessFactor)*mix(.04+.7*metalnessFactor,1.,pow(1.-nv,4.));}
#endif
`;K.fog_fragment=`
#ifdef USE_FOG
{float ff=smoothstep(fogNear,fogFar,vFogDepth);ff*=.86;vec3 fc=fogColor;
#if defined(STANDARD) && NUM_DIR_LIGHTS>0
float so=max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.);fc+=directionalLights[0].color*(pow(so,6.)*.10+pow(so,40.)*.2);
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);gl_FragColor.a=mix(gl_FragColor.a,1.,ff);}
#endif
{vec4 G=gl_FragColor;gl_FragColor=vec4(G.r>=0.&&G.r<1e4?G.r:0.,G.g>=0.&&G.g<1e4?G.g:0.,G.b>=0.&&G.b<1e4?G.b:0.,G.a>=0.&&G.a<=1.?G.a:1.);}
`}
export const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const pm=new T.PMREMGenerator(R);export const ENV=pm.fromScene(new RoomEnvironment(),.04).texture;
export const tex=(w,h,fn,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const mc={};export const art=(m,a)=>{m.defines={...m.defines,ART:a};if(a==3)m.defines.USE_UV='';return m};
export const M=(c,o={})=>mc[c+JSON.stringify(o)]??=(()=>{const{art:a,...q}=o,m=new T.MeshStandardMaterial({color:c,roughness:.5,envMap:ENV,envMapIntensity:.3,...q});return a?art(m,a):m})();
export const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,typeof m=='string'?M(m):m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o};
const gc={};export const rb=(w,h,d,r=.06,s=3)=>gc[[w,h,d,r,s]]??=new RB(w,h,d,s,r),bx=(w,h,d)=>gc['b'+[w,h,d]]??=new T.BoxGeometry(w,h,d),cy=(a,b,h,s=20)=>gc['c'+[a,b,h,s]]??=new T.CylinderGeometry(a,b,h,s),sp=(r,a=24,b=16)=>gc['s'+[r,a,b]]??=new T.SphereGeometry(r,a,b);
export function bake(g){g.updateMatrixWorld(true);const by=new Map(),inv=g.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh)return;const k=o.material.uuid+o.castShadow;if(!by.has(k))by.set(k,[o.material,[],o.castShadow]);let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const n in q.attributes)if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);q.applyMatrix4(inv.clone().multiply(o.matrixWorld));by.get(k)[1].push(q)});const r=new T.Group();for(const[m,l,s]of by.values()){const o=new T.Mesh(BU.mergeGeometries(l),m);o.castShadow=s;o.receiveShadow=true;r.add(o)}return r}
/* ---- Formen modellieren (weiche Verbindungen) ---- */
export const smin=(a,b,k)=>{const h=Math.max(k-abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},len=Math.hypot;
export const el=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k=len(x/a,y/b,z/c),q=len(x/a/a,y/b/b,z/c/c);return q<1e-6?-Math.min(a,b,c):k*(k-1)/q};
export const kap=(x,y,z,a,b,r,s=r)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=cl(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz));return len(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-lerp(r,s,t)};
export function sculpt(f,lo,hi,st,col,uvs=.2){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/st)+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[id(i,j,k)]=f(lo[0]+i*st,lo[1]+j*st,lo[2]+k*st);
 const ix=new Int32Array(V.length).fill(-1),pos=[],I=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];for(let q=0;q<8;q++)v.push(V[id(i+(q&1),j+(q>>1&1),k+(q>>2))]);let m=0;for(let q=0;q<8;q++)if(v[q]<0)m++;if(!m||m==8)continue;let s=[0,0,0],c=0;for(const[a,b]of E)if(v[a]<0!=v[b]<0){const t=v[a]/(v[a]-v[b]);s[0]+=lerp(a&1,b&1,t);s[1]+=lerp(a>>1&1,b>>1&1,t);s[2]+=lerp(a>>2,b>>2,t);c++}ix[id(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+s[0]/c)*st,lo[1]+(j+s[1]/c)*st,lo[2]+(k+s[2]/c)*st)}
 const Q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=V[id(i,j,k)]<0;if(a!=V[id(i+1,j,k)]<0)Q(ix[id(i,j-1,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i,j-1,k)],a);if(a!=V[id(i,j+1,k)]<0)Q(ix[id(i-1,j,k-1)],ix[id(i-1,j,k)],ix[id(i,j,k)],ix[id(i,j,k-1)],a);if(a!=V[id(i,j,k+1)]<0)Q(ix[id(i-1,j-1,k)],ix[id(i,j-1,k)],ix[id(i,j,k)],ix[id(i-1,j,k)],a)}
 const N=[],C=[],U=[],e=st*.4,cc=new T.Color();for(let i=0;i<pos.length;i+=3){const[x,y,z]=[pos[i],pos[i+1],pos[i+2]];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=len(a,b,c)||1;N.push(a/l,b/l,c/l);cc.set(col(x,y,z,a/l,b/l,c/l));C.push(cc.r,cc.g,cc.b);U.push((x+z*.7)*uvs,(y+z*.5)*uvs)}
 const g=new T.BufferGeometry();g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
/* Horn, Straehne, Zacke */
export function horn(a,b,c,r,flat=1,seg=9,rs=10){const g=new T.BufferGeometry(),A=new T.Vector3(...a),B=new T.Vector3(...b),C=new T.Vector3(...c),cu=new T.QuadraticBezierCurve3(A,B,C),fr=cu.computeFrenetFrames(seg),p=[],I=[],u=[];for(let i=0;i<=seg;i++){const t=i/seg,q=cu.getPoint(t),k=r*Math.pow(1-t,.62)*(t<.12?.85+t:1);for(let j=0;j<=rs;j++){const w=j/rs*2*P;q.clone().addScaledVector(fr.normals[i],cs(w)*k).addScaledVector(fr.binormals[i],sn(w)*k*flat).toArray(p,p.length);u.push(j/rs,t)}}for(let i=0;i<seg;i++)for(let j=0;j<rs;j++){const o=i*(rs+1)+j;I.push(o,o+1,o+rs+1,o+1,o+rs+2,o+rs+1)}g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
 const no=g.attributes.normal,v=cu.getPoint(.4),m=(Math.floor(seg*.4)*(rs+1)),n0=new T.Vector3().fromBufferAttribute(no,m),p0=new T.Vector3().fromArray(p,m*3);if(n0.dot(p0.sub(v))<0){g.index.array.forEach((_,i,z)=>{if(i%3==0){const q=z[i];z[i]=z[i+1];z[i+1]=q}});g.computeVertexNormals()}return g}
/* ---- Gesichter ---- */
const fc={};export function face(k,mo,big=0){return fc[k+mo+big]??=new T.MeshStandardMaterial({transparent:true,roughness:.55,envMap:ENV,envMapIntensity:.15,polygonOffset:true,polygonOffsetFactor:-2,map:tex(1024,1024,x=>{x.scale(4,4);x.lineCap=x.lineJoin='round';const dk='#20130e';
 const eye=(ex,s)=>{const w=k=='angst'||k=='wow';if(k=='zu'||k=='lieb'){x.strokeStyle=dk;x.lineWidth=7;x.beginPath();k=='lieb'?x.arc(ex,126,17,P*1.1,-P*.1):x.arc(ex,104,18,.15*P,.85*P);x.stroke();return}
  const a=w?27:22,b=w?31:26;x.save();x.beginPath();x.ellipse(ex,112,a,b,0,0,7);x.fillStyle='#fff';x.fill();x.clip();const px=ex+(k=='schiel'?-s*9:-s*2+(big||0)*7),py=k=='trocken'?117:113;x.fillStyle='#5a3216';x.beginPath();x.arc(px,py,w?12:16,0,7);x.fill();x.fillStyle='#0e0705';x.beginPath();x.arc(px,py,w?7:10,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(px+5,py-6,w?4:5.5,0,7);x.fill();if(k=='trocken'||k=='fies'){x.fillStyle='rgba(120,70,45,.95)';x.fillRect(ex-34,70,68,k=='fies'?34:33)}x.restore();x.strokeStyle=dk;x.lineWidth=5;x.beginPath();x.ellipse(ex,112,a,b,0,0,7);x.stroke();if(k=='trocken'){x.lineWidth=7;x.beginPath();x.moveTo(ex-22,103);x.lineTo(ex+22,103);x.stroke()}};eye(84,-1);eye(172,1);
 x.strokeStyle=dk;x.lineWidth=10;const br=(a,b,c,d,e,f)=>{for(const m of[0,1]){x.beginPath();x.moveTo(m?256-a:a,b);x.quadraticCurveTo(m?256-c:c,d,m?256-e:e,f);x.stroke()}};if(k=='angst')br(56,74,78,54,104,56);else if(k=='wow')br(58,62,82,44,104,56);else if(k=='trocken')br(58,80,82,74,106,80);else br(56,76,80,60,106,72);
 x.fillStyle='rgba(235,80,60,.16)';for(const q of[50,206]){x.beginPath();x.ellipse(q,158,20,12,0,0,7);x.fill()}
 x.strokeStyle=dk;x.lineWidth=7;if(k=='zahn'){x.fillStyle='#fff';x.beginPath();x.roundRect(84,170,88,30,12);x.fill();x.stroke();x.lineWidth=3;for(let i=1;i<5;i++){x.beginPath();x.moveTo(84+i*17.6,170);x.lineTo(84+i*17.6,200);x.stroke()}}
 else if(mo||k=='angst'||k=='wow'){const[a,b]=mo==2?[15,9]:k=='angst'?[26,24]:k=='wow'?[17,20]:mo==3?[24,20]:[25,13];x.fillStyle='#4a1012';x.beginPath();x.ellipse(128,184,a,b,0,0,7);x.fill();if(b>11){x.save();x.clip();x.fillStyle='#fff';x.fillRect(100,184-b,56,7);x.fillStyle='#ff6b78';x.beginPath();x.ellipse(128,184+b,a*.75,b*.6,0,0,7);x.fill();x.restore()}}
 else if(k=='froh'){x.fillStyle='#4a1012';const p=new Path2D('M88 170 Q128 180 168 170 Q160 212 128 212 Q96 212 88 170Z');x.fill(p);x.save();x.clip(p);x.fillStyle='#fff';x.fillRect(86,168,84,14);x.fillStyle='#ff6b78';x.beginPath();x.ellipse(128,212,22,12,0,0,7);x.fill();x.restore()}
 else if(k=='trocken'){x.beginPath();x.moveTo(106,186);x.lineTo(150,186);x.stroke()}
 else{x.beginPath();x.moveTo(98,180);x.quadraticCurveTo(128,200,158,180);x.stroke()}})})}
/* ---- Figur ---- */
const stoff=tex(256,256,x=>{const d=x.createImageData(256,256);for(let i=0;i<65536;i++){const v=205+((i%256+(i>>8))%4<2?22:0)+rnd()*20;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0)},false);stoff.repeat.set(3,3);
export const cloth=(c,o={})=>M(c,{roughness:.8,art:1,...o});
const logo={};const emb=(k)=>logo[k]??=new T.MeshStandardMaterial({transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2,map:tex(256,256,x=>{if(k=='blitz'){x.fillStyle='#fff3d0';x.beginPath();x.arc(128,128,118,0,7);x.fill();x.fillStyle='#1d3fae';x.beginPath();x.arc(128,128,102,0,7);x.fill();x.fillStyle='#ffd21f';x.fill(new Path2D('M150 36 L78 142 L120 142 L102 222 L184 108 L136 108 Z'))}else{x.font='150px sans-serif';x.fillStyle=k;x.beginPath();for(let i=0;i<10;i++){const r=i%2?46:108,a=-P/2+i*P/5;x.lineTo(128+r*cs(a),134+r*sn(a))}x.fill()}})});
export function man(o){const g=new T.Group(),sk=M(o.skin||'#eeb088',{roughness:.5,art:2}),J={},pel=new T.Group(),tor=new T.Group(),hd=new T.Group();g.J=J;g.o=o;pel.position.y=1.5;J.pel=pel;J.tor=tor;J.kopf=hd;g.add(pel);pel.add(tor);tor.add(hd);hd.position.y=1.5;
 const c=cloth(o.top),ho=cloth(o.hose||'#2c3a66'),hair=M(o.hair||'#5b2f17',{roughness:.38,envMapIntensity:.5,art:3}),A=(...a)=>hd.add(...a);
 tor.add(mesh(rb(1.52,1.5,.86,.11,4),c,0,.74,0));if(!o.rock)tor.add(mesh(rb(1.55,.17,.89,.06),o.gurt||'#20222c',0,.06,0),mesh(rb(.26,.2,.06,.03),'#d9a62c',0,.06,.44));pel.add(mesh(rb(1.48,.34,.82,.12),ho,0,-.06,0));
 tor.add(mesh(new T.TorusGeometry(.42,.09,10,28),c,0,1.47,0,P/2));if(o.emb){const e=mesh(new T.PlaneGeometry(.86,.86),emb(o.emb),0,.84,.437);e.castShadow=false;tor.add(e)}
 A(mesh(cy(.28,.3,.2),sk,0,.02,0),mesh(rb(1.24,1.14,1.12,.32,6),sk,0,.62,0));const f=mesh(new T.PlaneGeometry(1.06,1.06),face(o.f||'ok',0),0,.6,.567);f.castShadow=false;A(f);for(const q of[-1,1])A(mesh(sp(.14,12,10),sk,q*.63,.6,0));
 g.fk=o.f||'ok';g.talk=0;g.ph=o.ph??rnd()*9;g.setFace=t=>{const b=((t+g.ph)%2.7)<.09&&!['angst','wow','lieb'].includes(g.fk);const z=t+g.ph*3.1,bl=g.blick??(g.fk=='schiel'?0:[0,0,1,0,0,-1,0][Math.floor(z/.9)%7]);f.material=face(b?'zu':g.fk,g.talk?[1,2,3,1,2,0][Math.floor(t*11+g.ph)%6]:0,b?0:bl)};
 if(o.jacke){const j=cloth(o.jacke);for(const s of[-1,1])tor.add(mesh(rb(.52,1.54,.93,.13),j,s*.54,.75,0));tor.add(mesh(rb(1.56,1.54,.5,.13),j,0,.75,-.22))}
 if(o.sch){const s=cloth(o.sch);tor.add(mesh(rb(1.06,1.5,.07,.03),s,0,.32,.45),mesh(rb(1.58,.14,.92,.05),s,0,.52,0))}if(o.kr)tor.add(mesh(rb(.2,.86,.07,.03),o.kr,0,.95,.45),mesh(rb(.26,.2,.1,.04),o.kr,0,1.36,.45));if(o.sc)tor.add(mesh(rb(.24,1.72,.98,.06),M(o.sc,{metalness:.5,roughness:.35}),.1,.76,.0,0,0,.5));
 if(o.rock){const r=mesh(cy(.82,1.15,1.25,28),cloth(o.rock),0,-.5,0);r.scale.z=.72;pel.add(r)}
 const hg=new T.Group(),A0=A;J.haar=hg;hg.position.y=.95;hd.add(hg);const HA=(...q)=>{q.forEach(x=>x.position.y-=.95);hg.add(...q)};const kappe=(y0=.72)=>{const s=mesh(new T.SphereGeometry(.76,28,16,0,2*P,0,P*.5),hair,0,y0+.14,-.12);s.scale.set(.96,.72,.92);A(s);const n=mesh(sp(.76,28,18),hair,0,.78,-.2);n.scale.set(.92,.82,.8);A(n)};
 seed(o.hs||5);if(o.h=='kid'){kappe();for(let i=0;i<9;i++){const a=i/8*P*1.0-P/2,x=.52*sn(a);HA(mesh(horn([x,1.16+.12*cs(a),-.1-.2*(i%2)],[x*1.35,1.62+.12*cs(a),-.12],[x*2.0+.16,1.78+.25*cs(a)-abs(x)*.35,.02-.35*(i%2)],.24,.8),hair))}for(let i=0;i<5;i++){const x=-.5+i*.25;HA(mesh(horn([x*.95,1.24,.3],[x*1.05,1.16,.72],[x*1.16+.07,.93-.05*(i%2),.68],.19,.75),hair))}for(const q of[-1,1])HA(mesh(horn([q*.56,1.05,.2],[q*.72,.8,.3],[q*.63,.5,.25],.17,.7),hair))}
 else if(o.h=='glatt'){kappe();for(let i=0;i<7;i++){const x=-.57+i*.19;HA(mesh(horn([x*.8,1.26,.15],[x,1.18,.72],[x*1.12,.92+.03*(i%2),.66],.19,.7),hair))}for(const q of[-1,1])for(let i=0;i<3;i++)HA(mesh(horn([q*.5,1.15,.2-i*.25],[q*.78,.95,.2-i*.28],[q*.67,.42,.22-i*.28],.2,.8),hair))}
 else if(o.h=='lang'){kappe();for(let i=0;i<5;i++){const x=-.5+i*.25;HA(mesh(horn([.15,1.32,.25],[x*.9,1.3,.74],[x*1.25,.95,.66],.19,.7),hair))}for(const q of[-1,1])for(let i=0;i<4;i++)HA(mesh(horn([q*.46,1.1,.2-i*.2],[q*.86,.6,.24-i*.24],[q*.66,-.45,.2-i*.2],.23,.85),hair));for(let i=0;i<4;i++)HA(mesh(horn([-.4+i*.27,1,-.45],[-.5+i*.33,.3,-.75],[-.4+i*.27,-.55,-.5],.27,.8),hair))}
 else if(o.h=='dutt'){kappe();HA(mesh(sp(.4),hair,0,1.52,-.18),mesh(new T.TorusGeometry(.26,.07,10,24),o.top,0,1.27,-.15,P/2));for(const q of[-1,1])for(let i=0;i<3;i++)HA(mesh(horn([q*.06,1.33,.2-i*.1],[q*.5,1.3,.68-i*.2],[q*.68,.78,.45-i*.3],.21,.75),hair));}
 else if(o.h=='glatze'){for(const q of[-1,1])A(mesh(rb(.2,.44,.8,.09),hair,q*.6,.72,-.1));A(mesh(rb(1.15,.5,.24,.11),hair,0,.7,-.52))}
 else if(o.h=='koch'){const w=M('#fffaf2',{roughness:.7});A(mesh(cy(.62,.58,.42,30),w,0,1.3,0));for(let i=0;i<8;i++)A(mesh(sp(.34),w,.42*cs(i*.785),1.68,.42*sn(i*.785)));A(mesh(sp(.5),w,0,1.8,0),mesh(rb(1.2,.4,.3,.12),hair,0,.8,-.5))}
 else if(o.h=='zyl'){const s=M('#17171f',{roughness:.28,envMapIntensity:.7});A(mesh(cy(.98,.98,.08,44),s,0,1.16,0),mesh(cy(.64,.6,1.05,44),s,0,1.68,0),mesh(cy(.625,.625,.2,44),'#d42a3c',0,1.3,0),mesh(rb(1.2,.45,.3,.12),hair,0,.74,-.5))}
 else if(o.h=='kappe'){const s=cloth(o.cap||'#e23b4e'),k=mesh(new T.SphereGeometry(.76,28,14,0,2*P,0,P*.5),s,0,.84,-.03);k.scale.y=.86;A(k,mesh(rb(.95,.08,.62,.04),s,0,.92,.8,.12),mesh(sp(.08),s,0,1.5,-.03),(()=>{const n=mesh(sp(.74,28,18),hair,0,.7,-.2);n.scale.set(.92,.7,.76);return n})())}
 else if(o.h=='strubbel'){kappe();for(let i=0;i<16;i++){const a=i*2.4,r=.2+.36*Math.sqrt(i/16);A(mesh(sp(.26,14,10),hair,r*1.2*cs(a),1.32-.3*r+.05*(i%3),r*1.1*sn(a)-.05))}}
 if(o.brille){const m=M(o.brille,{roughness:.25,metalness:.2});for(const q of[-1,1])A(mesh(new T.TorusGeometry(.205,.032,10,30),m,q*.182,.64,.62));A(mesh(rb(.1,.05,.05,.02),m,0,.66,.63),mesh(rb(.05,.05,.6,.02),m,.6,.68,.36),mesh(rb(.05,.05,.6,.02),m,-.6,.68,.36))}
 if(o.bart){for(let i=0;i<7;i++){const x=-.45+i*.15;A(mesh(horn([x,.36,.46],[x*1.05,.1,.72],[x*.6,-.32-.2*cs(x*3),.62],.18,.8),hair))}for(const q of[-1,1])A(mesh(horn([0,.45,.62],[q*.2,.47,.72],[q*.44,.32,.6],.1,.8),hair),mesh(rb(.14,.5,.5,.06),hair,q*.6,.4,.2))}
 if(o.schnurr)for(const q of[-1,1])A(mesh(horn([0,.42,.62],[q*.26,.46,.76],[q*.52,.36,.6],.12,.8),hair));
 for(const[s,k]of[[-1,'L'],[1,'R']]){const a=new T.Group(),u=new T.Group(),ac=o.jacke?cloth(o.jacke):c,kz=o.kurz!==0&&!o.jacke;a.position.set(s*1.06,1.26,0);a.add(mesh(rb(.62,.86,.7,.12,4),ac,0,-.22,0));if(kz)a.add(mesh(rb(.56,.5,.62,.11,4),sk,0,-.56,0));u.position.y=-.68;u.add(mesh(rb(.55,.7,.6,.11,4),kz?sk:ac,0,-.2,0),mesh(rb(.52,.4,.58,.13,4),sk,0,-.62,.02),mesh(rb(.18,.3,.2,.08),sk,-s*.27,-.56,.16));a.add(u);J['a'+k]=a;J['u'+k]=u;tor.add(a);
  const b=new T.Group(),n=new T.Group();b.position.set(s*.38,-.12,0);b.add(mesh(rb(.7,.82,.76,.09,4),ho,0,-.26,0));n.position.y=-.64;n.add(mesh(rb(.68,.62,.72,.08,4),ho,0,-.16,0),mesh(rb(.7,.28,.98,.12,4),M(o.schuh||'#f4f1ea',{roughness:.4}),0,-.54,.1),mesh(rb(.74,.11,1.03,.05),o.sohle||'#d3261f',0,-.69,.1));b.add(n);J['b'+k]=b;J['k'+k]=n;pel.add(b)}
 g.scale.setScalar(o.s||1);return g}
export function walk(g,t,sp=1,run=0){const p=(t*(run?2.3:1.35)*sp+g.ph)*P*2,J=g.J,A=run?1.0:.5;for(const[k,o]of[['L',0],['R',P]]){const a=p+o;J['b'+k].rotation.x=-A*sn(a)-(run?.2:.05);J['k'+k].rotation.x=(run?1.4:.75)*Math.pow(Math.max(0,cs(a+.35)),1.3)+(run?.2:.06);J['a'+k].rotation.x=A*.95*sn(a);J['a'+k].rotation.z=(k=='L'?-1:1)*.09;J['u'+k].rotation.x=-(run?1.4:.3)-.25*Math.max(0,-sn(a))}
 const c2=cs(p),st=Math.pow(abs(c2),.7),q=1-2*st;J.pel.position.y=1.5-(run?.12:.07)+(run?.2:.09)*st;const z=(run?.05:.022)*q;J.tor.scale.set(1+z*.6,1-z,1+z*.6);J.pel.rotation.z=.055*sn(p);J.pel.rotation.y=.13*sn(p);J.tor.rotation.y=-.24*sn(p-.25);J.tor.rotation.z=-.06*sn(p-.2);J.tor.rotation.x=(run?.26:.05)+.03*q;J.kopf.rotation.y=.11*sn(p-.25);J.kopf.rotation.z=.02*sn(p-.5);J.kopf.rotation.x=(run?-.18:-.02)-.05*q}
export function steh(g,t,e=1){const J=g.J,p=t+g.ph;for(const k of['bL','bR','kL','kR'])J[k].rotation.set(0,0,0);J.pel.position.y=1.5;J.pel.rotation.set(0,0,0);J.tor.scale.set(1,1+.008*sn(p*2.4),1);J.tor.rotation.set(0,0,.03*sn(p*1.3)*e);J.pel.rotation.z=-.02*sn(p*1.3)*e;J.kopf.rotation.set(.04*sn(p*2.1)*e,.14*sn(p*.9)*e,.05*sn(p*1.7)*e);for(const[k,s]of[['L',-1],['R',1]]){J['a'+k].rotation.set(.06*sn(p*1.6+s),0,s*(.07+.02*sn(p*2.4)));J['u'+k].rotation.x=-.2-.05*sn(p*1.9+s)}}
/* gehe: laeuft von a nach b [x,z] mit tempo (Einheiten/s) ab t=0; Schritte passen zum Weg, kein Rutschen. Rueckgabe: Zeit seit Ankunft (>0) */
export function gehe(g,t,a,b,v=2.6,run=v>5.5?1:0,y=0){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(1,Math.max(0,t*v/d)),s=g.scale.x||1;g.position.set(a[0]+(b[0]-a[0])*k,y,a[1]+(b[1]-a[1])*k);if(k<1&&t>0){g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);walk(g,t,v/((run?12.6:3.4)*s),run)}else steh(g,t);return t-d/v}
/* sprung: ab u=0 ausholen, abheben, strecken, landen, federn. h=Hoehe, d=Flugzeit */
export function sprung(g,u,h=2,d=.62,y=0){if(u<0||u>d+.75)return;const J=g.J,A=.2,f=u-A,k=a=>{for(const q of['L','R']){J['b'+q].rotation.x=-a;J['k'+q].rotation.x=a*1.75}J.pel.position.y=1.5-a*.42};let s=0;if(f<0){const w=u/A,q=w*w*(3-2*w);k(.75*q);J.tor.rotation.x=.3*q;arm(g,[.8*q,.15],[.8*q,.15]);s=-.08*q}else if(f<d){const q=f/d;g.position.y=y+4*h*q*(1-q);k(.55*Math.sin(q*Math.PI));J.tor.rotation.x=-.08;arm(g,[-2.7,.35+.1*Math.sin(f*18),-.2],[-2.7,.35-.1*Math.sin(f*18),-.2]);s=.1*Math.abs(Math.cos(q*Math.PI))}else{const q=f-d,e=Math.exp(-q*7)*Math.cos(q*15);g.position.y=y;k(.7*Math.exp(-q*8));J.tor.rotation.x=.25*Math.exp(-q*7);const w=Math.exp(-q*5);arm(g,[-.9*w,.2+.4*w],[-.9*w,.2+.4*w]);s=-.13*e}J.tor.scale.set(1-s*.5,1+s,1-s*.5)}
export const arm=(g,L,R)=>{for(const[k,v]of[['L',L],['R',R]])if(v){g.J['a'+k].rotation.x=v[0];g.J['a'+k].rotation.z=(k=='L'?-1:1)*(v[1]||0);g.J['u'+k].rotation.x=v[2]||0}};
export const griff=(g,k,o,v=[0,-.8,.15])=>{g.updateMatrixWorld(true);const p=new T.Vector3(...v);g.J['u'+k].localToWorld(p);o.parent.worldToLocal(p);o.position.copy(p);o.gr=1};
/* ---- Bild: Umgebungsschatten, Leuchten, Farbe, Schaerfe ---- */
const HF=T.HalfFloatType,A=new T.WebGLRenderTarget(W,H,{type:HF,samples:4});A.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);const AO=new T.WebGLRenderTarget(W/2,H/2,{type:HF}),AB=new T.WebGLRenderTarget(W/2,H/2,{type:HF}),Bt=new T.WebGLRenderTarget(W,H,{type:HF});
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',Q=(u,f)=>new FullScreenQuad(new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,w])=>[k,{value:w}])),vertexShader:VS,fragmentShader:'varying vec2 v;'+f}));
const ao=Q({d:null,c:null,ip:new T.Matrix4(),pr:new T.Matrix4(),ra:1.6},`uniform sampler2D d,c;uniform mat4 ip,pr;uniform float ra;vec3 ok(vec3 x){return vec3(x.r>=0.&&x.r<1e4?x.r:0.,x.g>=0.&&x.g<1e4?x.g:0.,x.b>=0.&&x.b<1e4?x.b:0.);}vec3 vp(vec2 u){vec4 w=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return w.xyz/w.w;}float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec3 p=vp(v);if(-p.z>420.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec2 e=1./vec2(${W}.,${H}.);vec3 a=vp(v+vec2(e.x,0.))-p,a2=p-vp(v-vec2(e.x,0.)),b=vp(v+vec2(0.,e.y))-p,b2=p-vp(v-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2));float j=h(gl_FragCoord.xy),o=0.,R=ra*(1.+(-p.z)*.018);vec3 gi=vec3(0.);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),bt=cross(n,t);
for(int i=0;i<20;i++){float k=(float(i)+j)/20.,an=float(i)*2.39996+j*6.283,z=1.-k;float r=sqrt(max(0.,1.-z*z));vec3 s=vec3(cos(an)*r,sin(an)*r,z);float Rk=(i%2==0?R:R*.28);vec3 q=p+(t*s.x+bt*s.y+n*(s.z+.06))*Rk*mix(.12,1.,k*k);vec4 cc=pr*vec4(q,1.);vec2 u=cc.xy/cc.w*.5+.5;float z2=vp(u).z;float dz=z2-q.z;float w=step(.02*Rk,dz)*smoothstep(1.,.0,dz/(Rk*2.2));o+=w;if(i%2==0)gi+=min(ok(texture2D(c,u).rgb),vec3(3.))*w*(.3+.7*z);}
float O=1.-o/20.;gl_FragColor=vec4(ok(gi/10.),O>=0.&&O<=1.?O:1.);}`);
/* Spiegelung im Bild: Strahl durch die Tiefe, nur wo die Oberflaeche glatt ist (alpha) */
const SR=new T.WebGLRenderTarget(W/2,H/2,{type:HF}),SB=new T.WebGLRenderTarget(W/2,H/2,{type:HF});
const sr=Q({d:null,c:null,ip:new T.Matrix4(),pr:new T.Matrix4()},`uniform sampler2D d,c;uniform mat4 ip,pr;vec3 ok(vec3 x){return vec3(x.r>=0.&&x.r<1e4?x.r:0.,x.g>=0.&&x.g<1e4?x.g:0.,x.b>=0.&&x.b<1e4?x.b:0.);}vec3 vp(vec2 u){vec4 w=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return w.xyz/w.w;}float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float g=1.-texture2D(c,v).a;gl_FragColor=vec4(0.);if(g<.03)return;vec3 p=vp(v);if(-p.z>200.)return;vec2 e=2./vec2(${W}.,${H}.);vec3 a=vp(v+vec2(e.x,0.))-p,a2=p-vp(v-vec2(e.x,0.)),b=vp(v+vec2(0.,e.y))-p,b2=p-vp(v-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2)),V=normalize(p),r=reflect(V,n);if(r.z>.25)return;float L=clamp(-p.z*1.4,4.,60.),j=h(gl_FragCoord.xy),t0=0.,t=0.;vec2 u;bool hit=false;
for(int i=1;i<=30;i++){float k=(float(i)-1.+j)/30.;t=L*k*k+.03*-p.z*.2;vec3 q=p+r*t+n*.02;vec4 w=pr*vec4(q,1.);u=w.xy/w.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float z=vp(u).z,dz=z-q.z;if(dz>.01&&dz<max(.6,(t-t0)*1.6)){hit=true;break;}t0=t;}
if(!hit)return;float lo=t0,hi=t;for(int i=0;i<5;i++){float m=.5*(lo+hi);vec3 q=p+r*m+n*.02;vec4 w=pr*vec4(q,1.);u=w.xy/w.w*.5+.5;if(vp(u).z>q.z)hi=m;else lo=m;}
vec2 f=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.08),1.-u);float w=f.x*f.y*smoothstep(1.,.6,t/L);w=w>=0.&&w<=1.?w:0.;gl_FragColor=vec4(min(ok(texture2D(c,u).rgb),vec3(4.))*w,w);}`);
const bl=Q({t:null,d:null,s:new T.Vector2()},`uniform sampler2D t,d;uniform vec2 s;void main(){float z=texture2D(d,v).r,w=0.;vec4 o=vec4(0.);for(int i=-3;i<=3;i++){vec2 u=v+s*float(i);float g=1.-smoothstep(0.,.0006,abs(texture2D(d,u).r-z)*(1.-z)*60.);g=max(g,.001);o+=texture2D(t,u)*g;w+=g;}gl_FragColor=o/w;}`);
const kom=Q({t:null,a:null,r:null,k:1,gi:1},`uniform sampler2D t,a,r;uniform float k,gi;vec3 ok(vec3 x){return vec3(x.r>=0.&&x.r<1e4?x.r:0.,x.g>=0.&&x.g<1e4?x.g:0.,x.b>=0.&&x.b<1e4?x.b:0.);}void main(){vec4 q=texture2D(t,v);vec3 c=min(ok(q.rgb),vec3(12.));vec4 A=texture2D(a,v),S=texture2D(r,v);float o=mix(1.,smoothstep(.10,.97,A.a),k);float l=dot(c,vec3(.3,.59,.11));vec3 al=mix(vec3(.5),c/(l+.08),.7);vec3 x=c*mix(vec3(.24,.19,.24),vec3(1.),o)+A.rgb*al*gi;float g=clamp(1.-q.a,0.,1.);x=mix(x,S.rgb/max(S.a,1e-3),S.a*g*.85);gl_FragColor=vec4(x,1.);}`);
const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.5,1.6);
const fin=Q({t:null,e:1,fl:0,sa:1.2,tint:new T.Vector3(1,1,1)},`uniform sampler2D t;uniform float e,fl,sa;uniform vec3 tint;vec3 ac(vec3 x){x*=.7;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 g(vec2 u){vec3 x=ac(texture2D(t,u).rgb*e*tint);return pow(x,vec3(1./2.2));}
void main(){vec2 p=1./vec2(${W}.,${H}.);vec3 x=g(v),m=(g(v+vec2(p.x,0.))+g(v-vec2(p.x,0.))+g(v+vec2(0.,p.y))+g(v-vec2(0.,p.y)))*.25;x=clamp(x+(x-m)*.45,0.,1.);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,sa);x=mix(x,x*x*(3.-2.*x),.3);vec2 c=v-.5;x*=1.-dot(c,c)*.2;gl_FragColor=vec4(x+fl,1.);}`);
export function shot(S,C,o){C.updateMatrixWorld();S.traverse(x=>{if(x.bb)x.quaternion.copy(x.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(C.quaternion))});R.setRenderTarget(A);R.render(S,C);let u=ao.material.uniforms;u.c.value=A.texture;u.d.value=A.depthTexture;u.ip.value.copy(C.projectionMatrixInverse);u.pr.value.copy(C.projectionMatrix);u.ra.value=o.ra??1.5;R.setRenderTarget(AO);ao.render(R);
 u=bl.material.uniforms;u.d.value=A.depthTexture;u.t.value=AO.texture;u.s.value.set(2/W,0);R.setRenderTarget(AB);bl.render(R);u.t.value=AB.texture;u.s.value.set(0,2/H);R.setRenderTarget(AO);bl.render(R);u=sr.material.uniforms;u.c.value=A.texture;u.d.value=A.depthTexture;u.ip.value.copy(C.projectionMatrixInverse);u.pr.value.copy(C.projectionMatrix);R.setRenderTarget(SR);sr.render(R);u=bl.material.uniforms;u.t.value=SR.texture;u.s.value.set(1.4/W,0);R.setRenderTarget(SB);bl.render(R);u.t.value=SB.texture;u.s.value.set(0,1.4/H);R.setRenderTarget(SR);bl.render(R);u=kom.material.uniforms;u.t.value=A.texture;u.a.value=AO.texture;u.r.value=SR.texture;u.gi.value=o.gi??.55;u.k.value=o.ao??1;R.setRenderTarget(Bt);kom.render(R);
 bloom.strength=o.bl??.1;bloom.render(R,null,Bt,0,false);u=fin.material.uniforms;u.t.value=Bt.texture;u.e.value=(o.ex??1)*1.16;u.fl.value=o.fl||0;u.sa.value=o.sa??1.22;u.tint.value.set(...(o.tint||[1,1,1]));R.setRenderTarget(null);fin.render(R)}
