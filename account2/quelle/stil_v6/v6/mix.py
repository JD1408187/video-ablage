import json,re,sys,os,difflib,glob,numpy as np,soundfile as sf
sys.path.insert(0,'v4');from texte import F
from faster_whisper import WhisperModel
SR=44100;V=sys.argv[1];pick=dict(a.split(':') for a in sys.argv[2:]);L=F[V];m=WhisperModel('small',compute_type='int8',cpu_threads=2)
Z=[x.split('|') for x in re.findall(r"^/\*\d+\*/\[(\d+,(?:0|'[^']+'))",open(f'p6/s_{V}.js').read().replace("','","'|'"),re.M)] 
Z=[(int(z[0].split(',')[0]),z[0].split(',')[1].strip("'")) for z in Z]
norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower());PI={'n':1,'l':1.17,'r':.74,'h':.8,'k':1.1};SPEED=1.1
exec(open(f'v6/f_{V}.py').read())
nums=[{'eins':'1','zwei':'2','drei':'3','fünf':'5','zehn':'10','zwölf':'12','dreizehn':'13','hundert':'100','zwanzig':'20'}][0];inv={v:k for k,v in nums.items()}

import subprocess,librosa
KETTE='highpass=f=70,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.1:g=1.5,acompressor=threshold=-18dB:ratio=2:attack=15:release=150'
def klang(f,tempo=1.):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-af',(f'atempo={tempo:.3f},' if abs(tempo-1)>.02 else '')+KETTE,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True);a=np.frombuffer(r.stdout,np.float32).astype(float);return a*.13/np.sqrt((a[abs(a)>.01]**2).mean())
def eben(f):
    # Stimme aus dem Superkraft-Video (v5/d_y2.wav, vom Nutzer gewaehlt): unveraendert lassen
    return f
def putz(a,mx):
    e=np.convolve(abs(a),np.ones(441)/441,'same');nz=np.where(e>.01)[0];a=a[max(0,nz[0]-700):nz[-1]+3000];e=np.convolve(abs(a),np.ones(882)/882,'same')>.007;k=np.ones(len(a));run=0
    for q in range(0,len(a),441):
        run=0 if e[q:q+441].any() else run+441
        if run>mx*SR:k[q:q+441]=0
    c=np.where(np.diff(np.r_[1,k])<0)[0];o=[];p=0;fx_=int(.012*SR);k=k.astype(bool);seg=[];an=0
    for q in np.where(np.diff(k.astype(int))!=0)[0]+1:
        if k[an]:seg.append(a[an:q])
        an=q
    if k[an]:seg.append(a[an:])
    r=seg[0]
    for g in seg[1:]:
        n_=min(fx_,len(r),len(g));w_=np.linspace(0,1,n_);r=np.concatenate([r[:-n_],r[-n_:]*(1-w_)+g[:n_]*w_,g[n_:]])
    return r
def woerter(a,w):
    r=librosa.resample(a.astype(np.float32),orig_sr=SR,target_sr=16000);s,_=m.transcribe(np.pad(r,(0,4000)),language='de',word_timestamps=True);h=[(norm(x.word),x.start) for q in s for x in q.words];h=[(inv.get(x,x),y) for x,y in h if x];n=[norm(x) for x in w];ts=[None]*len(w);sm=difflib.SequenceMatcher(None,n,[x[0] for x in h])
    for tag,a1,a2,b1,b2 in sm.get_opcodes():
        if tag=='equal' or a2-a1==b2-b1:
            for p,q in zip(range(a1,a2),range(b1,b2)):ts[p]=h[q][1]
    ts[0]=0.;kn=[(p,x) for p,x in enumerate(ts) if x is not None]+[(len(w),len(a)/SR)];return list(np.interp(range(len(w)),*zip(*kn))),sm.ratio(),' '.join(x[0] for x in h)
BL=[];i=0
for f in sorted(glob.glob(f'v6/{V}_??.json')):BL.append(json.load(open(f)))
roh={b[0]:sf.info(f'v6/{V}_{b[0]:02d}.wav').duration for b in BL};nw=sum(len(L[i][1].split()) for b in BL for i in b)
TP=1.1;TP=float(os.environ.get('TP',TP));print('Tempo',round(TP,2))
teil={}
for b in BL:
    a=putz(klang(eben(f'v6/{V}_{b[0]:02d}.wav'),TP),.15);w=[x for i in b for x in L[i][1].split()];ts,ra,h=woerter(a,w);print(b,'Text',round(ra,2),h if ra<1 else 'ok');p=0;ab=0
    for j,i in enumerate(b):
        k=len(L[i][1].split());
        if j<len(b)-1:
            z=int(ts[p+k]*SR);lo=max(ab+2000,z-int(.24*SR));e=np.convolve(abs(a[lo:z+800]),np.ones(600)/600,'same');s_=lo+int(np.argmin(e))
        else:s_=len(a)
        x=a[ab:s_].copy();q=min(200,len(x)//4);x[:q]*=np.linspace(0,1,q);x[-q:]*=np.linspace(1,0,q);teil[i]=(x,[max(0,y-ab/SR) for y in ts[p:p+k]]);ab=s_;p+=k
for i,(who,l) in enumerate(L):
    if who=='n':continue
    if who=='c':
        q=[putz(klang(f),.2) for f in sorted(glob.glob(f'v6/c_{V}_{i:02d}_?.wav'))];n_=max(map(len,q));a=sum(np.pad(librosa.effects.time_stretch(x,rate=len(x)/n_)[:n_],(0,max(0,n_-len(librosa.effects.time_stretch(x,rate=len(x)/n_))))) for x in q);a*=.13/np.sqrt((a[abs(a)>.01]**2).mean())
    else:a=putz(klang(f'v6/c_{V}_{i:02d}.wav',1.08 if who in 'ljkb' else 1.),.3)
    ts,ra,h=woerter(a,l.split());print(i,who,'Text',round(ra,2),h if ra<1 else 'ok');teil[i]=(a,ts)
t=.03;A=[];st=[];W=[]
for i,(who,l) in enumerate(L):
    a,ts=teil[i];w=l.split();n=[norm(x) for x in w];d=len(a)/SR
    for p,x in enumerate(w):W.append(dict(w=x.strip('.,:'),t=round(t+ts[p],3),e=round(t+(ts[p+1] if p+1<len(w) else d+.04),3)))
    if who in 'rkcmj':
        for dl,g in((.09,.24),(.19,.14),(.31,.08)):
            z=np.zeros(len(a)+int(.35*SR));z[:len(a)]=a;y=np.zeros_like(z);D=int(dl*SR);y[D:]=z[:-D];a=(z+g*y)
    st.append((t,n,ts));A.append((t,a));g=GAP.get(i,.0);in_b=any(i in b[:-1] for b in BL);t+=d+(g*.7 if in_b else max(g,.07))
end=round(t+END,2)
def wo(i,k):
    t0,n,ts=st[i]
    if k in('0',0):return t0
    k,*o=k.split('#');o=int(o[0]) if o else 1;return t0+ts[[p for p,x in enumerate(n) if x==k][o-1]]
T=[0 if j==0 else round(wo(i,k)-.05,3) for j,(i,k) in enumerate(Z)]
fo=[wo(i,'folg' if 'folg' in [norm(x) for x in l.split()] else 'folgt') for i,(_,l) in enumerate(L) if {'folg','folgt'}&{norm(x) for x in l.split()}]
json.dump(dict(t=T,end=end,words=W,abo=round((fo or [wo(len(L)-1,0)])[-1],3),lw=[[[x,round(t0+y,3)] for x,y in zip(n,ts)] for t0,n,ts in st]),open(f'p6/kt_{V}.json','w'));print('ENDE',end,len(T),[float(round(x,1)) for x in np.diff(T+[end])])
# ---- Musik und Effekte (ohne Rauschen)
rng=np.random.default_rng(2);N=int(end*SR);mu=np.zeros(N+4*SR);fx=mu.copy();vo=mu.copy();tt=lambda d:np.arange(int(d*SR))/SR;hz=lambda q:440*2**((q-69)/12)
def put(b,x,t,g=1):
    i=int(max(0,t)*SR);x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x*g
def pl(f,d=.5,k=9):x=tt(d);return (np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x)*np.exp(-x*6)+.2*np.sin(8*np.pi*f*x)*np.exp(-x*14))*np.exp(-x*k)*np.minimum(1,x*600)
bell=lambda f=1:pl(1318*f,.7,6)+.7*pl(1976*f,.7,7)
def boom():x=tt(1.6);return np.sin(2*np.pi*(38*x+10*(1-np.exp(-x*9))))*np.exp(-x*2.6)
def boing(u=1):x=tt(.7);f=(170+260*u*(1-np.exp(-x*7)))*(1+.13*np.sin(2*np.pi*13*x)*np.exp(-x*4));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*5)*np.minimum(1,x*300)
def runter():x=tt(.55);f=900*np.exp(-x*3.4)+120;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*3)*np.minimum(1,x*300)
def plopp():x=tt(.14);f=300+900*x/.14;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*18)*np.minimum(1,x*500)
def klick():x=tt(.12);return (np.sin(2*np.pi*190*x)+.6*np.sin(2*np.pi*1450*x)*np.exp(-x*60))*np.exp(-x*34)
def glocke():x=tt(3);return sum(g*np.sin(2*np.pi*196*r*x)*np.exp(-x*k) for r,g,k in((1,1,1.1),(2,.6,1.6),(2.4,.45,2),(3,.35,2.6),(4.2,.2,4)))*np.minimum(1,x*300)
def pong():x=tt(.8);return sum(np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,k in((520,6),(1130,8),(1890,11)))*np.minimum(1,x*900)
def grusel():x=tt(1.8);return sum(np.sin(2*np.pi*hz(n)*x*(1+.004*np.sin(35*x))) for n in(56,57,62,63,69,75))*np.exp(-x*1.5)*np.minimum(1,x*80)
def tick(f=1900):x=tt(.05);return np.sin(2*np.pi*f*x)*np.exp(-x*95)
def bruell():x=tt(1.3);f=95+30*np.sin(2*np.pi*1.1*x);p=2*np.pi*np.cumsum(f)/SR;return np.tanh(3*sum(np.sin(p*h)/h for h in range(1,9))*(1+.5*np.sin(2*np.pi*27*x)))*np.sin(np.pi*np.minimum(1,x/1.3))**.6
def miau():x=tt(.8);f=430+330*np.sin(np.pi*np.minimum(1,x/.75))**1.4;p=2*np.pi*np.cumsum(f)/SR;return sum(np.sin(p*h)/h**1.1 for h in range(1,7))*np.sin(np.pi*x/.8)**.7
def flug():x=tt(1.1);f=1500*np.exp(-x*1.1);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/1.1)*.8
def klopf(f=170):x=tt(.22);return (np.sin(2*np.pi*f*x*(1+.5*np.exp(-x*60)))+.5*np.sin(2*np.pi*f*2.7*x)*np.exp(-x*45))*np.exp(-x*26)*np.minimum(1,x*900)
def knack():
    x=np.zeros(int(.7*SR));g=np.random.default_rng(5)
    for q in range(13):put(x,tick(float(g.uniform(500,2100))),float(g.uniform(0,.5))**1.3,float(g.uniform(.4,1)))
    return x
for i,k,o,fn,g in E_():put(fx,fn(),wo(i,k)+o,g)
def piz(f,d=.45,k=11):x=tt(d);return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*k*(.6+.5*h))/h**1.3 for h in range(1,7))*np.minimum(1,x*350)
def cel(f):x=tt(1.5);return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3*x)*np.exp(-x*5))*np.exp(-x*3)*np.minimum(1,x*300)
def pad(f,d):x=tt(d);return sum(np.sin(2*np.pi*f*(1+z)*x+z*900) for z in(-.002,.0017))*np.minimum(1,x/.35)*np.minimum(1,(d-x)/.35)
# Echte Musik (Kevin MacLeod, CC BY 4.0), Stueck und Startsekunde je Folge
nm_,ab_=MU;y_,_=librosa.load(f'v7/km/{nm_}.mp3',sr=SR,offset=ab_,duration=end+4);y_=librosa.effects.trim(y_,top_db=45)[0] if ab_==0 else y_;put(mu,y_.astype(float),0,1)
def spannung(i,k,o=0):
    a0=wo(i,k)+o;x=tt(end-a0);dr=sum(np.sin(2*np.pi*f*x+.6*np.sin(2*np.pi*.7*x+q)) for q,f in enumerate((hz(45),hz(52),hz(57),hz(60))))*np.minimum(1,x/1.5)*.12*(1+.25*np.sin(2*np.pi*3.7*x));put(mu,dr,a0,1)
def senk(a,b_,g,r=.18):
    e=np.interp(np.arange(len(mu))/SR,[a-r,a,b_,b_+r],[1,g,g,1]);mu[:]*=np.maximum(e,.0 if g==0 else .45)
S_()
for a,s in A:put(vo,s,a)
from scipy.signal import butter,sosfilt,sosfiltfilt
# Musik nach Handy-Lautsprecher (400-6000 Hz) einpegeln, in Sprechpausen anheben
sosb=butter(3,[400,6000],'band',fs=SR,output='sos');rms=lambda x:np.sqrt((x[abs(x)>.004]**2).mean());hb=lambda x:rms(sosfilt(sosb,x))
mu=sosfiltfilt(butter(2,110,'high',fs=SR,output='sos'),mu)
mu=mu/hb(mu[:N])*hb(vo[:N])*10**(float(os.environ.get('MUDB','-11'))/20)
hu=np.sqrt(np.convolve(vo**2,np.ones(4410)/4410,'same'));hu=np.convolve((hu>.02).astype(float),np.hanning(8820)/np.hanning(8820).sum(),'same');mu*=1.45-.45*hu
f=int(.05*SR)
for nm,g in(('ohne',0),('musik',1)):
    o=(vo*1.3+mu*1.3*g+fx*.2)[:N];o[-f:]*=np.linspace(1,0,f);sf.write(f'p6/ak_{V}_{nm}.wav',o/abs(o).max()*.95,SR)
