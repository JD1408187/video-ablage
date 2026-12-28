// Ball in rotierenden Ringen mit Lücke; deterministisch
function simBall(seed){
  let s=seed;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  const N=7,rings=[];for(let i=0;i<N;i++)rings.push({r:150+i*52,a:rnd()*6.283,w:(i%2?-1:1)*(1.0+rnd()*.9),gap:.62-.03*i,dead:null});
  let x=0,y=-20,vx=260*(rnd()-.5)*2,vy=100;const dt=1/960,R=24,fr=[],ev=[];let out=null;
  for(let n=0;n<11*960;n++){const t=n*dt;
    if(n%32==0)fr.push({x,y,rings:rings.map(q=>({a:q.a,dead:q.dead}))});
    vy+=900*dt;x+=vx*dt;y+=vy*dt;for(const q of rings)q.a+=q.w*dt;
    const i=rings.findIndex(q=>q.dead===null);
    if(i<0){continue}
    const q=rings[i],d=Math.hypot(x,y);
    if(d+R>q.r-5){let da=Math.atan2(y,x)-q.a;da=Math.atan2(Math.sin(da),Math.cos(da));
      if(Math.abs(da)<q.gap/2){q.dead=t;ev.push({t,k:'break',i});if(i==N-1)out=t;}
      else{const nx=x/d,ny=y/d,vn=vx*nx+vy*ny;if(vn>0){vx-=2*vn*nx;vy-=2*vn*ny;const j=(rnd()-.5)*120;vx+=-ny*j;vy+=nx*j;
        const sp=Math.hypot(vx,vy),T=Math.min(1150,Math.max(720,sp));vx*=T/sp;vy*=T/sp;ev.push({t,k:'hit'});}
        x=nx*(q.r-5-R);y=ny*(q.r-5-R);}}
  }
  return {fr,ev,out,rings};
}
if(typeof module!=='undefined')module.exports=simBall;
