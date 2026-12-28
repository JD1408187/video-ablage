# hoch.py <ein.wav> <aus.wav> [zielhoehe] : wie bei den Vorbildern schneller abspielen, dadurch hoeher; Tempo auf ~16 Zeichen/s begrenzt
import sys,subprocess,numpy as np,parselmouth,soundfile as sf
def hoehe(f):
    p=parselmouth.Sound(f).to_pitch_ac(None,70,voicing_threshold=.55,pitch_ceiling=420).selected_array['frequency'];return float(np.median(p[p>0]))
def hoch(a,b,ziel=172,tempo=.83):
    h=hoehe(a);k=float(np.clip(ziel/h,1.2,1.5));sr=sf.info(a).samplerate
    subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-af',f'asetrate={int(sr*k)},aresample=48000:resampler=soxr,atempo={tempo},highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120','-ar','24000',b],check=True);return h,k,hoehe(b)
if __name__=='__main__':
    r=hoch(sys.argv[1],sys.argv[2],float(sys.argv[3]) if len(sys.argv)>3 else 172);d=sf.info(sys.argv[2]).duration;print(sys.argv[2],'Hoehe %.0f x%.2f -> %.0f'%r,round(d,1),'s',round(196/d,1),'Zeichen/s')
