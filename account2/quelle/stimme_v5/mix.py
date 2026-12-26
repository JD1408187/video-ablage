import json,re,sys,os,difflib,glob,numpy as np,soundfile as sf
sys.path.insert(0,'v4');from texte import F
from faster_whisper import WhisperModel
SR=44100;V=sys.argv[1];pick=dict(a.split(':') for a in sys.argv[2:]);L=F[V];m=WhisperModel('small',compute_type='int8',cpu_threads=2)
Z=[x.split('|') for x in re.findall(r"^/\*\d+\*/\[(\d+,(?:0|'[^']+'))",open(f'p4/s_{V}.js').read().replace("','","'|'"),re.M)] 
Z=[(int(z[0].split(',')[0]),z[0].split(',')[1].strip("'")) for z in Z]
norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower());PI={'n':1,'l':1.17,'r':.74,'h':.8,'k':1.1};SPEED=1.1
GAP={'kopf':{2:.18,4:.3,7:.3,8:.12,10:.12,11:.25,12:.35,13:.15},'geld':{2:.12,5:.2,7:.25,9:.12,10:.2},'knopf':{3:.12,6:.18,7:.7,8:.12,9:.12,10:.2},'zwoelf':{0:.12,4:.2,6:.25,8:.25,9:.4,10:.2,11:.7},'kraft':{2:.12,4:.35,6:.15,7:.45,8:.15,9:.2,10:.35},'automat':{2:.12,4:.12,5:.5,7:.25,8:.3,9:.4,10:.3,11:.35,12:.35}}[V]
END={'kopf':2.3,'geld':1.1,'knopf':1.2,'zwoelf':1.6,'kraft':3.3,'automat':3.2}[V]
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
for f in sorted(glob.glob(f'v5/{V}_??.json')):BL.append(json.load(open(f)))
roh={b[0]:sf.info(f'v5/{V}_{b[0]:02d}.wav').duration for b in BL};nw=sum(len(L[i][1].split()) for b in BL for i in b)
TP=float(np.clip(3.45/(nw/sum(roh.values())),1,1.28));print('Tempo',round(TP,2))
teil={}
for b in BL:
    a=putz(klang(f'v5/{V}_{b[0]:02d}.wav',TP),.26);w=[x for i in b for x in L[i][1].split()];ts,ra,h=woerter(a,w);print(b,'Text',round(ra,2),h if ra<1 else 'ok');p=0;ab=0
    for j,i in enumerate(b):
        k=len(L[i][1].split());
        if j<len(b)-1:
            z=int(ts[p+k]*SR);lo=max(ab+2000,z-int(.24*SR));e=np.convolve(abs(a[lo:z+800]),np.ones(600)/600,'same');s_=lo+int(np.argmin(e))
        else:s_=len(a)
        x=a[ab:s_].copy();q=min(200,len(x)//4);x[:q]*=np.linspace(0,1,q);x[-q:]*=np.linspace(1,0,q);teil[i]=(x,[max(0,y-ab/SR) for y in ts[p:p+k]]);ab=s_;p+=k
for i,(who,l) in enumerate(L):
    if who=='n':continue
    if who=='c':
        q=[putz(klang(f),.2) for f in sorted(glob.glob(f'v5/c_{V}_{i:02d}_?.wav'))];n_=max(map(len,q));a=sum(np.pad(librosa.effects.time_stretch(x,rate=len(x)/n_)[:n_],(0,max(0,n_-len(librosa.effects.time_stretch(x,rate=len(x)/n_))))) for x in q);a*=.13/np.sqrt((a[abs(a)>.01]**2).mean())
    else:a=putz(klang(f'v5/c_{V}_{i:02d}.wav',1.08 if who in 'ljkb' else 1.),.3)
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
json.dump(dict(t=T,end=end,words=W,abo=round(fo[-1],3),lw=[[[x,round(t0+y,3)] for x,y in zip(n,ts)] for t0,n,ts in st]),open(f'p4/kt_{V}.json','w'));print('ENDE',end,len(T),[float(round(x,1)) for x in np.diff(T+[end])])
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
E_={'kopf':[(0,'wächst',.16,boing,1.6),(1,'er',0,lambda:boing(.6),1),(1,'hai',0,boing,1.6),(2,'goldfisch',0,plopp,1.2),(3,0,.1,boom,1.2),(4,'minuten',0,lambda:boing(1.4),1.8),(4,'minuten',0,boom,1),(5,'leo',0,bell,.5),(6,'dinosaurier',.45,lambda:tick(900),1),(8,'wächst',0,lambda:tick(1200),1),(9,0,0,boom,1.1),(9,0,0,lambda:bell(.8),.5),(11,'folg',0,plopp,1),(12,'da',.35,boom,1.6),(12,'da',.3,bruell,.35),(12,'schleife',0,lambda:bell(1.2),.6),(14,'nur',.2,boom,1.8),(14,'nur',1.05,boom,1.8),(14,'nur',1.05,bruell,.65)],
'geld':[(0,'geld',0,bell,.5),(1,'wirst',0,runter,1.2),(2,'guck',0,plopp,1),(3,'brotdose',0,lambda:bell(1.1),.4),(5,'zwei',0,runter,1),(5,'zwanzig',0,runter,1.4),(6,'komm',.1,lambda:boing(.5),.9),(7,'katze',0,miau,.4),(7,'katze',0,boom,1),(8,'plötzlich',.2,boom,1.4),(9,0,0,boom,1.7),(10,'verschenkt',0,bell,.4),(11,'gewachsen',0,lambda:boing(.6),1.2),(11,'gewachsen#2',0,lambda:boing(.9),1.4),(11,'gewachsen#3',0,lambda:boing(1.3),1.7),(11,'gewachsen#3',.1,boom,1.5),(12,'folg',0,plopp,1)],
'knopf':[(0,'roter',0,boom,1),(1,'nicht',0,boom,1.2),(2,'bratpfanne',.22,pong,1),(3,0,0,flug,.5),(3,'anfassen',0,pong,1.5),(3,'anfassen',.05,flug,.5),(4,'explodiert',0,boom,2.2),(4,'dann#2',0,plopp,1),(4,'pizza',0,bell,.5),(5,'und',0,boom,.7),(6,'taube',.35,plopp,1),(7,0,.08,klick,3.2),(8,'himmel',-.2,boom,2),(8,'himmel',.2,boom,1.6),(9,0,.1,boom,1.9),(9,0,.1,grusel,.22),(11,0,0,lambda:runter()[::-1],.8),(11,'er',.1,lambda:bell(1.1),.6),(12,'folg',0,plopp,1),(12,'zumacht',.7,boom,1.5)],
'zwoelf':[(0,0,0,glocke,.9),(0,'zwölf',0,glocke,1.1),(0,'außer',0,plopp,.9),(2,'eis',0,plopp,1),(3,'taube',0,plopp,1),(4,'eins',0,bell,.6),(6,'da',.2,grusel,.25),(6,'da',.2,boom,1.2),(7,'guckt',.2,boom,1),(8,0,0,boom,1.3),(9,'drei',0,boom,1.2),(9,'zwei',0,boom,1.5),(9,'eins',0,boom,1.9),(11,'geblinzelt',.02,grusel,.32),(11,'geblinzelt',.02,boom,1.9),(12,'folg',0,plopp,1),(12,'wieder',.25,grusel,.35),(12,'wieder',.25,boom,2)],
'kraft':[(0,0,.02,boom,1),(0,'superkraft',-.1,lambda:bell(.8),.7),(0,'superkraft',-.1,boom,.9),(1,'fliegen',0,lambda:runter()[::-1],.7),(1,'hoch',0,pong,.4),(2,'unsichtbar',0,plopp,1),(3,'heute',0,bell,.5),(4,'hand',0,lambda:bell(.7),.5),(4,'nichts',0,runter,1),(5,'fällt',0,flug,.6),(5,'fällt',.85,boom,2),(5,'fällt',.85,lambda:boing(.6),.9),(6,'auto',0,boom,1),(6,'wieder',-.35,plopp,1.5),(7,'keiner#2',0,grusel,.22),(7,'mir',0,boom,1.6),(8,0,0,boom,1.1),(9,'folg',0,plopp,1),(10,'da',0,klick,2.6),(11,0,0,boom,.9),(11,'bin',-.2,boom,1.4),(11,'ich',.95,grusel,.34),(11,'ich',.95,boom,2.1),(11,'ich',1.45,plopp,1)],
'automat':[(0,'superkräfte',-.1,boom,.8),(0,'aus',0,lambda:bell(1),.6),(1,'fliegen',0,lambda:runter()[::-1],.7),(1,'superstärke',.25,boom,1.4),(2,'siehst',0,flug,.4),(2,'extra',-.25,lambda:bell(1.2),.6),(3,'schnell',0,flug,.4),(3,'überholt',0,lambda:boing(1),.8),(4,'dreizehn',-.05,boom,1.3),(5,'gedrückt',-.12,klick,3.2),(5,'gedrückt',-.1,boom,1.7),(6,'was',-.35,plopp,1),(6,'was',-.2,plopp,1),(7,'bäcker',0,plopp,1),(7,'hund',0,plopp,1.1),(9,0,0,grusel,.18),(10,'dreht',.25,boom,1.8),(10,'dreht',.25,grusel,.25),(11,0,0,boom,1.5),(12,'folgt',0,plopp,1),(12,'im',-.3,lambda:pong()[::-1],.3),(13,0,0,boom,1.3),(13,'echte',1.7,grusel,.34),(13,'echte',1.7,boom,2.1),(13,'echte',2.25,plopp,1)]}[V]
for i,k,o,fn,g in E_:put(fx,fn(),wo(i,k)+o,g)
if V=='zwoelf':
    a0,b0=wo(8,0),wo(10,0)
    for x in np.arange(a0,b0,.5):put(fx,tick(),x,.7);put(fx,tick(1400),x+.25,.5)
def piz(f,d=.45,k=11):x=tt(d);return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*k*(.6+.5*h))/h**1.3 for h in range(1,7))*np.minimum(1,x*350)
def cel(f):x=tt(1.5);return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3*x)*np.exp(-x*5))*np.exp(-x*3)*np.minimum(1,x*300)
def pad(f,d):x=tt(d);return sum(np.sin(2*np.pi*f*(1+z)*x+z*900) for z in(-.002,.0017))*np.minimum(1,x/.35)*np.minimum(1,(d-x)/.35)
froh=V in('kopf','geld','kraft','automat');b=60/(112 if froh else 100);AK=[(48,[60,64,67]),(45,[57,60,64]),(41,[57,60,65]),(43,[59,62,67])] if froh else [(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])]
ME=[76,0,79,76,0,72,74,0,72,0,76,72,0,69,72,0,69,0,72,69,77,0,76,0,74,0,71,74,79,0,74,0] if froh else [76,0,72,0,74,72,71,0,72,0,69,0,72,74,77,0,77,0,74,0,72,71,69,0,68,0,71,0,74,0,76,0]
q=0
while q*b/2<end:
    x=q*b/2;ba,ch=AK[(q//8)%4];k=q%8
    if k==0:[put(mu,pad(hz(n),4*b+.3),x,.1) for n in ch]
    if k in(0,4):put(mu,piz(hz(ba),.8,5),x,.75)
    if k in(2,6,3):put(mu,piz(hz(ba+12),.5,8),x,.35)
    if k%2:[put(mu,piz(hz(n)),x,.2) for n in ch]
    if ME[q%32]:put(mu,cel(hz(ME[q%32])),x,.28)
    q+=1
for a0,b0 in {'kopf':lambda:[(wo(7,'warten'),wo(9,0)),(wo(12,0),wo(12,'da'))],'geld':lambda:[(wo(7,0),wo(8,0))],'knopf':lambda:[(wo(7,0)-.1,wo(8,'dann'))],'zwoelf':lambda:[(wo(6,'da'),wo(12,0)),(wo(12,'wieder')+.2,end)],'kraft':lambda:[(wo(4,'nichts'),wo(5,0)),(wo(8,0),end)],'automat':lambda:[(wo(5,'gedrückt'),wo(7,0)),(wo(8,0),end)]}[V]():mu[int(a0*SR):int(b0*SR)]*=.08
for a,s in A:put(vo,s,a)
rms=lambda x:np.sqrt((x[abs(x)>.01]**2).mean());mu=mu/rms(mu[:N])*rms(vo)*10**(-19/20);f=int(.05*SR)
for nm,g in(('ohne',0),('musik',1)):
    o=(vo*1.3+mu*1.3*g+fx*.17)[:N];o[-f:]*=np.linspace(1,0,f);sf.write(f'p4/ak_{V}_{nm}.wav',o/abs(o).max()*.95,SR)
