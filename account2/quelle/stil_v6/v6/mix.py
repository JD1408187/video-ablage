import json,re,sys,os,difflib,glob,numpy as np,soundfile as sf
sys.path.insert(0,'v4');from texte import F
from faster_whisper import WhisperModel
SR=44100;V=sys.argv[1];pick=dict(a.split(':') for a in sys.argv[2:]);L=F[V];m=WhisperModel('small',compute_type='int8',cpu_threads=2)
Z=[x.split('|') for x in re.findall(r"^/\*\d+\*/\[(\d+,(?:0|'[^']+'))",open(f'p6/s_{V}.js').read().replace("','","'|'"),re.M)] 
Z=[(int(z[0].split(',')[0]),z[0].split(',')[1].strip("'")) for z in Z]
norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower());PI={'n':1,'l':1.17,'r':.74,'h':.8,'k':1.1};SPEED=1.1
GAP={3:.06,4:.1,5:.1,6:.32,7:.35,8:.18,9:.12,10:.08,11:.12,12:.1,13:.1,14:.5,15:.28}
END=2.3
nums=[{'eins':'1','zwei':'2','drei':'3','fünf':'5','zehn':'10','zwölf':'12','dreizehn':'13','hundert':'100','zwanzig':'20'}][0];inv={v:k for k,v in nums.items()}

import subprocess,librosa
KETTE='highpass=f=70,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.1:g=1.5,acompressor=threshold=-18dB:ratio=2:attack=15:release=150'
def klang(f,tempo=1.):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-af',(f'atempo={tempo:.3f},' if abs(tempo-1)>.02 else '')+KETTE,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True);a=np.frombuffer(r.stdout,np.float32).astype(float);return a*.13/np.sqrt((a[abs(a)>.01]**2).mean())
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
TP=float(np.clip(3.3/(nw/sum(roh.values())),1,1.22));TP=float(os.environ.get('TP',TP));print('Tempo',round(TP,2))
teil={}
for b in BL:
    a=putz(klang(f'v6/{V}_{b[0]:02d}.wav',TP),.15);w=[x for i in b for x in L[i][1].split()];ts,ra,h=woerter(a,w);print(b,'Text',round(ra,2),h if ra<1 else 'ok');p=0;ab=0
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
json.dump(dict(t=T,end=end,words=W,abo=round(fo[-1],3),lw=[[[x,round(t0+y,3)] for x,y in zip(n,ts)] for t0,n,ts in st]),open(f'p6/kt_{V}.json','w'));print('ENDE',end,len(T),[float(round(x,1)) for x in np.diff(T+[end])])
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
E_=[(0,'riesiges',0,boom,1),(1,'punkte',0,plopp,.8),(1,'drei',0,lambda:bell(.8),.3),(2,'niemals',0,boom,1.3),(3,'fieber',0,lambda:bell(.7),.35),(4,'hundert',0,plopp,1),(4,'keinen',0,runter,1),(4,'keinen',.05,boom,1.4),(5,'schal',0,lambda:bell(1),.35),(5,'fast',0,plopp,.8)]
E_+=[(6,'dreimal',.118+q*.238,klopf,2.2) for q in range(3)]+[(7,'zurückgeklopft',q*.24,lambda:klopf(92),3.6) for q in range(3)]+[(7,'zurückgeklopft',.5,grusel,.2)]
E_+=[(8,'erste',-.03,knack,1.6),(8,'erste',-.03,boom,1.5),(8,'reihe',0,lambda:bell(1),.35),(9,0,0,boom,1.2),(9,'riesiges',-.05,grusel,.22),(10,0,0,boom,2),(10,'baby',0,lambda:bell(1.2),.5),(10,'mama',0,lambda:boing(.6),.8),(11,'abgeleckt',-.35,lambda:boing(.9),1.1),(11,'abgeleckt',.2,plopp,1.3),(11,'geniest',0,boom,1.6),(11,'geniest',.16,boom,2.2),(11,'weg',.28,klopf,2.4),(12,'folg',0,plopp,1),(12,'willst',.1,lambda:bell(1.1),.4),(13,'gefragt',0,runter,.5),(14,'mama',.12,boom,1.5),(15,0,0,boom,1.5),(15,'augen',.12,boom,2.4),(15,'augen',.12,grusel,.4),(16,'ersten',.75,boom,2.2),(16,'ersten',.75,grusel,.34),(16,'ersten',1.22,plopp,1.4)]
for i,k,o,fn,g in E_:put(fx,fn(),wo(i,k)+o,g)
def piz(f,d=.45,k=11):x=tt(d);return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*k*(.6+.5*h))/h**1.3 for h in range(1,7))*np.minimum(1,x*350)
def cel(f):x=tt(1.5);return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3*x)*np.exp(-x*5))*np.exp(-x*3)*np.minimum(1,x*300)
def pad(f,d):x=tt(d);return sum(np.sin(2*np.pi*f*(1+z)*x+z*900) for z in(-.002,.0017))*np.minimum(1,x/.35)*np.minimum(1,(d-x)/.35)
# Musik: 112 Schlaege, geschwungene Achtel (Triolen-Gefuehl), warme Mitten
b=60/112;sw=.64
def mar(f,d=.55):x=tt(d);return (np.sin(2*np.pi*f*x)+.38*np.sin(2*np.pi*3.93*f*x)*np.exp(-x*26)+.18*np.sin(2*np.pi*2*f*x)*np.exp(-x*9))*np.exp(-x*8.5)*np.minimum(1,x*500)
def ep(f,d=.5):x=tt(d);return np.sin(2*np.pi*f*x+1.1*np.exp(-x*7)*np.sin(2*np.pi*f*x))*np.exp(-x*5)*np.minimum(1,x*250)*np.minimum(1,(d-x)/.05)
def bas(f,d=.42):x=tt(d);return np.tanh(1.5*(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)))*np.exp(-x*4.2)*np.minimum(1,x*200)*np.minimum(1,(d-x)/.05)
def kick():x=tt(.2);return np.sin(2*np.pi*(52*x+3.2*(1-np.exp(-x*38))))*np.exp(-x*17)
def schnips():x=tt(.07);return (np.sin(2*np.pi*1750*x)+.6*np.sin(2*np.pi*2630*x))*np.exp(-x*85)
AK=[(36,[55,60,64,69]),(33,[55,60,64,67]),(38,[53,57,60,65]),(31,[53,59,62,65])]
ME=[[(0,72),(1,76),(2,79),(3,76),(5,74),(6,72)],[(1,69),(2,72),(3,76),(6,74),(7,72)],[(0,77),(1,74),(2,69),(4,72),(5,74),(6,77)],[(1,74),(2,71),(3,67),(5,71),(6,74),(7,79)],[(0,79),(2,76),(3,72),(5,76),(6,79),(7,81)],[(0,76),(2,72),(3,69),(6,72)],[(0,74),(1,77),(3,81),(4,77),(6,74)],[(0,71),(1,74),(2,79),(4,74),(5,71),(6,67)]]
z8=lambda q:(q//2)*b+(sw*b if q%2 else 0)
ta=0
while ta*4*b<end:
    x0=ta*4*b;ba,ch=AK[ta%4]
    for k,n in((0,ba+12),(3,ba+12),(4,ba+19),(6,ba+16 if ta%4!=1 else ba+15)):put(mu,bas(hz(n)),x0+z8(k),.55)
    for k in(1,3,5,7):[put(mu,ep(hz(n),.26),x0+z8(k),.17) for n in ch]
    for k,n in ME[ta%8]:put(mu,mar(hz(n-12)),x0+z8(k),.5);put(mu,mar(hz(n)),x0+z8(k),.2)
    for k in(0,4):put(mu,kick(),x0+z8(k),.8)
    for k in(2,6):put(mu,schnips(),x0+z8(k),.16)
    ta+=1
def senk(a,b_,g,r=.18):
    e=np.interp(np.arange(len(mu))/SR,[a-r,a,b_,b_+r],[1,g,g,1]);mu[:]*=e
senk(wo(6,'jeden'),wo(7,0),.5);senk(wo(7,0),wo(8,0)-.1,.1);senk(wo(9,0),wo(10,0)-.1,.12);senk(wo(10,'und'),wo(11,0),.6);senk(wo(11,'dann'),wo(11,'geniest'),.35);senk(wo(11,'geniest'),wo(12,0)-.15,.12);senk(wo(14,0)-.1,end+4,.0)
# ab der Frage: tiefer, leiser Spannungston statt Musik
a0=wo(14,'wo');x=tt(end-a0);dr=sum(np.sin(2*np.pi*f*x+.6*np.sin(2*np.pi*.7*x+i)) for i,f in enumerate((hz(45),hz(52),hz(57),hz(60))))*np.minimum(1,x/1.5)*.12*(1+.25*np.sin(2*np.pi*3.7*x));put(mu,dr,a0,1)
for a,s in A:put(vo,s,a)
rms=lambda x:np.sqrt((x[abs(x)>.01]**2).mean());mu=mu/rms(mu[:N])*rms(vo)*10**(-16.5/20);f=int(.05*SR)
for nm,g in(('ohne',0),('musik',1)):
    o=(vo*1.3+mu*1.3*g+fx*.15)[:N];o[-f:]*=np.linspace(1,0,f);sf.write(f'p6/ak_{V}_{nm}.wav',o/abs(o).max()*.95,SR)
