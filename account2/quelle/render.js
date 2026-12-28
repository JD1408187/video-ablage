const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');const [,,k,dur,mode]=process.argv;
(async()=>{const seed=JSON.parse(fs.readFileSync('ball.json')).seed;const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log(k,e.message);process.exit(1)});await p.goto('file://'+__dirname+'/page.html');await p.evaluate(s=>{window.SEED=s;return document.fonts.load('50px A')},seed);
const fr=t=>p.evaluate(([k,t])=>R(k,t),[k,t]).then(d=>Buffer.from(d.split(',')[1],'base64'));
if(mode){for(const t of mode.split(','))fs.writeFileSync(`prev/${k}_${(+t).toFixed(1).padStart(4,'0')}.jpg`,await fr(+t))}
else{const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-threads','1',`vid/${k}.mp4`],{stdio:['pipe','inherit','inherit']});for(let i=0;i<dur*30;i++)if(!f.stdin.write(await fr(i/30)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await new Promise(r=>f.on('close',r))}
await b.close()})();
