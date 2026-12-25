const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');const [,,mode,a,b,fr]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await br.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});
await p.goto('file://'+__dirname+'/k.html');await p.evaluate(()=>document.fonts.load('50px L'));
if(mode=='profil'){fs.writeFileSync(a,Buffer.from((await p.evaluate(()=>profil())).split(',')[1],'base64'));return br.close()}
let T;try{T=JSON.parse(fs.readFileSync(__dirname+'/kt.json'))}catch{const n=await p.evaluate(()=>Z.length);T={t:[...Array(n)].map((_,i)=>i*2.6),end:n*2.6,words:[]}}
await p.evaluate(T=>{TT=T.t;END=T.end;WORDS=T.words;ABO=T.abo;JUMP=T.jump;WEG=T.weg;TEIL2=T.teil2},T);const f=t=>p.evaluate(t=>draw(t),t).then(d=>Buffer.from(d.split(',')[1],'base64'));
if(mode=='prev'){for(let i=+a;i<+b&&i<T.t.length;i++){const e=T.t[i+1]??T.end;fs.writeFileSync(`${__dirname}/pk/${String(i).padStart(2,'0')}.jpg`,await f(T.t[i]+(e-T.t[i])*(+fr||.7)))}}
else{const A=+a,B=+b,t0=Date.now(),ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-threads','1',`${__dirname}/sk4/${String(A).padStart(5,'0')}.mp4`],{stdio:['pipe','inherit','inherit']});for(let i=A;i<B;i++)if(!ff.stdin.write(await f(i/30)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(A,B,(Date.now()-t0)/1000|0,'s')}
await br.close()})();
