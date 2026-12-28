# kuerz.py <key> <zeile> <wort> <nachlauf> : Video nach diesem Wort beenden, Ton sanft aus
import json,sys,subprocess
k,l,w,n=sys.argv[1],int(sys.argv[2]),sys.argv[3],float(sys.argv[4]);K=json.load(open(f'p6/kt_{k}.json'))
s=[x[1] for x in K['lw'][l] if x[0]==w][0];W=[q for q in K['words'] if abs(q['t']-s)<.01][0]
nx=min([t for t in K['t'] if t>W['t']]+[K['end']]);e=min(W['e']+n,nx-.03);print(k,'Wortende',W['e'],'naechster Schnitt',nx,'Ende',round(e,2))
f=0.12;h=0.6
subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i',f'buf/{k}.mp4','-filter_complex',f'[0:v]trim=end={e:.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={h}[v];[0:a]atrim=end={e:.3f},afade=t=out:st={e-f:.3f}:d={f},apad=pad_dur={h}[a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','18','-maxrate','15M','-bufsize','30M','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',f'buf/{k}_kurz.mp4'],check=True)
