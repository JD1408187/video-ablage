# misst ein Video (nur die ersten 40 s, damit lange Vorbilder vergleichbar sind)
import sys,json,subprocess,re,numpy as np,os,glob
def bild(f):
    W,H=90,160
    r=subprocess.run(['ffmpeg','-v','error','-t','40','-i',f,'-vf',f'fps=10,scale={W}:{H}','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,H,W,3).astype(np.float32);n=len(a)
    d=np.abs(a[1:]-a[:-1]).mean((1,2,3))                      # Aenderung je 0,1 s
    # Schnitt: grosser Sprung gegenueber der Umgebung
    c=[i for i in range(1,n-1) if d[i-1]>22 and d[i-1]>2.2*np.median(d[max(0,i-6):i+6])]
    c=[x for j,x in enumerate(c) if j==0 or x-c[j-1]>3]
    k=np.ones(len(d),bool);k[[x-1 for x in c]]=0
    rg=a[...,0]-a[...,1];yb=.5*(a[...,0]+a[...,1])-a[...,2]
    bunt=float(np.mean(np.sqrt(rg.std((1,2))**2+yb.std((1,2))**2)+.3*np.sqrt(rg.mean((1,2))**2+yb.mean((1,2))**2)))
    g=a.mean(3)
    schn=[x/10 for x in c];gr=np.diff([0]+schn+[n/10])
    return dict(erster_schnitt=schn[0] if schn else 40,schnitte_min=len(schn)/(n/600),laengste_einst=float(max(gr)),start_bewegung=float(d[:10].mean()),start_wandel=float(np.abs(a[0]-a[min(20,n-1)]).mean()),bewegung=float(d[k].mean()),bunt=bunt,kontrast=float(g.std((1,2)).mean()))
def ton(w):
    w=[x for x in w if x[0]<40];T=' '.join(x[2].strip() for x in w);z=[b[0]-a[1] for a,b in zip(w,w[1:])]
    S=[s for s in re.split(r'(?<=[.!?:])\s+',T) if s]
    return dict(erstes_wort=w[0][0],woerter_s=len(w)/(w[-1][1]-w[0][0]),laengste_pause=max(z),satz=len(T.split())/len(S))
def ours(k):
    d=json.load(open(f'p6/kt_{k}.json'));return d
if __name__=='__main__':
    f,w,o=sys.argv[1:4];r=bild(f)
    if w!='-':
        d=json.load(open(w));d=d if isinstance(d,list) else d['w']
        r.update(ton(d))
    json.dump(r,open(o,'w'));print(o,{k:round(v,2) for k,v in r.items()})
