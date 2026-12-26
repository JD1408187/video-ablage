# kurz.py <key> <musik> <ende> <szene,szene,...> : kuerzt ein fertiges Video an Szenengrenzen, Musik laeuft ungeschnitten durch
import json,sys,subprocess,math,numpy as np,soundfile as sf,librosa
from scipy.signal import butter,sosfilt,sosfiltfilt
V,MU,EN,Z=sys.argv[1:5];EN=float(EN);k=json.load(open(f'p6/kt_{V}.json'));T=k['t']+[EN];Z=[int(z) for z in Z.split(',')];SR=44100;import os;FP=int(os.environ.get('FP',60))
S=[]
for z in Z:
    a,b=math.ceil(T[z]*FP-1e-3),math.ceil(T[z+1]*FP-1e-3)
    if S and S[-1][1]==a:S[-1][1]=b
    else:S.append([a,b])
# AB='431:442' verschiebt einen Schnittanfang (wenn dort noch ein Wort aus der gestrichenen Szene haengt)
for x in os.environ.get('AB','').split():
    a,b=map(int,x.split(':'));[s_.__setitem__(0,b) for s_ in S if s_[0]==a]
o,_=sf.read(f'p6/ak_{V}_ohne.wav');o=o if o.ndim==1 else o.mean(1);f=int(.012*SR);t=[]
for a,b in S:
    x=o[round(a*SR/FP):round(b*SR/FP)].copy();x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);t.append(x)
vo=np.concatenate(t);N=len(vo);print('Laenge',round(N/SR,2),S)
if len(sys.argv)>5:sys.exit()
mu,_=librosa.load(f'v7/km/{MU}.mp3',sr=SR,duration=N/SR+4);mu,_=librosa.effects.trim(mu,top_db=45);mu=mu[:N].astype(float)
rms=lambda x:np.sqrt((x[abs(x)>.004]**2).mean());sb=butter(3,[400,6000],'band',fs=SR,output='sos');hb=lambda x:rms(sosfilt(sb,x))
mu=sosfiltfilt(butter(2,110,'high',fs=SR,output='sos'),mu);mu*=hb(vo)/hb(mu)*10**(-11/20)
hu=np.sqrt(np.convolve(vo**2,np.ones(4410)/4410,'same'));w=np.hanning(8820);hu=np.convolve((hu>.02).astype(float),w/w.sum(),'same');mu*=1.45-.45*hu
y=vo+mu;q=int(.4*SR);y[-q:]*=np.linspace(1,0,q);sf.write(f'v9/{V}_k.wav',y/abs(y).max()*.95,SR)
sel='+'.join(f'between(n,{a},{b-1})' for a,b in S)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'p6/bild_{V}.mp4','-i',f'v9/{V}_k.wav','-vf',f"select='{sel}',setpts=N/{FP}/TB",'-r',str(FP),'-c:v','libx264','-crf','19','-maxrate','14M','-bufsize','28M','-preset','medium','-pix_fmt','yuv420p','-af','loudnorm=I=-13.6:TP=-1.5,aresample=44100','-ac','2','-c:a','aac','-b:a','192k','-movflags','+faststart',f'buf/{V}_kurz.mp4'],check=True);print('FERTIG')

# Pruefung: an jedem Schnitt muss Stille sein
for a,b in S:
    for q,n in((a,'Anfang'),(b,'Ende')):
        i=round(q*SR/FP);r=np.sqrt((o[max(0,i-900):i+900]**2).mean());
        if r>.02:print('ACHTUNG Ton am Schnitt',n,q,round(r,3))
