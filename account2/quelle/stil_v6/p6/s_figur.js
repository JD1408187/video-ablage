import {T,P,C,S,sn,cs,abs,cl,lerp,start,cam,arm,M,mesh,rb,steh,walk} from './e2.js';
import {wer,alle,roh,himmel} from './stadt.js';import {ort} from './orte.js';import {held} from './figur.js';
start(roh([
/*0*/[0,0,c=>{ort(c);const b=mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({color:'#7a12d8'}),0,5,-5);c.add(b);c.a=wer(c,held('frech'),0,0,0,.25)},(c,t,d,o)=>{alle(c,t);c.a.J.kopf.rotation.set(0,.1,.05);c.a.blick=0;c.a.setFace(1);cam([0,3.85,6.1],[0,3.75,0],38);o.sch=12}],
/*1*/[1,0,c=>{ort(c);['froh','wow','trocken'].forEach((f,i)=>wer(c,held(f),(i-1)*2.6,0,0,(i-1)*-.6))},(c,t,d,o)=>{alle(c,t);cam([0,4.4,13],[0,3.4,0],50);o.sch=18}],
/*2*/[2,0,c=>{ort(c);['angst','lieb','schiel'].forEach((f,i)=>{const h=wer(c,held(f),(i-1)*2.6,0,0,[P,1.3,-.3][i]);if(i==2)h.hals(2)})},(c,t,d,o)=>{alle(c,t);cam([0,4.4,13],[0,3.8,0],50);o.sch=18}]
]));
