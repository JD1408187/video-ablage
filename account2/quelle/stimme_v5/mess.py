import sys,numpy as np,soundfile as sf,librosa,parselmouth
from speechmos import dnsmos
def mess(x,sr):
    x=x if x.ndim==1 else x.mean(1);x=x[:sr*30];y=librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000);y=y/max(abs(y).max(),1e-6)*.7
    d=dnsmos.run(np.clip(y,-1,1),16000)
    p=parselmouth.Sound(x.astype(float),sr).to_pitch_ac(time_step=.01,pitch_floor=75,pitch_ceiling=500).selected_array['frequency'];p=p[p>0];st=12*np.log2(p/np.median(p))
    S=abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/sr);b=lambda a,c:10*np.log10(S[(f>=a)&(f<c)].sum()/S.sum()+1e-12)
    return dict(gesamt=d['ovrl_mos'],sprache=d['sig_mos'],hoehe=np.median(p),melodie=np.subtract(*np.percentile(st,[90,10])),praesenz=b(2000,5000),luft=b(7000,14000),tief=b(80,250))
if __name__=='__main__':
    for a in sys.argv[1:]:
        x,sr=sf.read(a);print(f'{a[-24:]:24}',' '.join(f'{k} {v:.2f}' for k,v in mess(x,sr).items()),flush=True)
