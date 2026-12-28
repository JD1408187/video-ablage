import subprocess,numpy as np,sys
from multiprocessing import Pool
# Musik/Umgebung in den Sprechpausen gegen Sprache, nur Handy-Lautsprecher-Bereich (400-6000 Hz)
def f(p):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af','highpass=f=400,lowpass=f=6000','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    r=np.array([np.sqrt((a[i:i+480]**2).mean()) for i in range(0,len(a)-480,480)]);db=20*np.log10(r+1e-7)
    return f"{p:28s} Sprache {np.percentile(db,90):6.1f}  leiseste 5/10/20 %: "+' '.join(f'{np.percentile(db,q)-np.percentile(db,90):6.1f}' for q in(5,10,20))
if __name__=='__main__':
    with Pool(3) as p:
        for x in p.imap(f,sys.argv[1:]):print(x)
