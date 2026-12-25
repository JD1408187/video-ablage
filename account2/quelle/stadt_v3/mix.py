import json,re,sys,os,difflib,glob,numpy as np,soundfile as sf
sys.path.insert(0,'v4');from texte import F
from faster_whisper import WhisperModel
SR=44100;V=sys.argv[1];pick=dict(a.split(':') for a in sys.argv[2:]);L=F[V];m=WhisperModel('small',compute_type='int8',cpu_threads=2)
Z=[x.split('|') for x in re.findall(r"^/\*\d+\*/\[(\d+,(?:0|'[^']+'))",open(f'p4/s_{V}.js').read().replace("','","'|'"),re.M)] 
Z=[(int(z[0].split(',')[0]),z[0].split(',')[1].strip("'")) for z in Z]
norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower());PI={'n':1,'l':1.17,'r':.74,'h':.8,'k':1.1};SPEED=1.1
GAP={'kopf':{2:.18,4:.3,7:.3,8:.12,10:.12,11:.25,12:.35,13:.15},'geld':{2:.12,5:.2,7:.25,9:.12,10:.2},'knopf':{3:.12,6:.18,7:.7,8:.12,9:.12,10:.2},'zwoelf':{0:.12,4:.2,6:.25,8:.25,9:.4,10:.2,11:.7}}[V]
END={'kopf':2.3,'geld':1.1,'knopf':1.2,'zwoelf':1.6}[V]
nums=[{'eins':'1','zwei':'2','drei':'3','fünf':'5','zehn':'10','zwölf':'12','zwanzig':'20'}][0];inv={v:k for k,v in nums.items()}
t=.03;A=[];st=[];W=[];bad=[]
for i,(who,l) in enumerate(L):
    a,sr=sf.read(f'v4/{V}_{pick.get(str(i),"21")}_{i:02d}.wav');sp=PI[who]*(SPEED if who=='n' else 1.0/PI[who]*1.0 if 0 else 1.05);f=sr*sp;a=np.interp(np.arange(int(len(a)*SR/f))*f/SR,np.arange(len(a)),a)
    e=np.convolve(abs(a),np.ones(441)/441,'same');nz=np.where(e>.012)[0];a=a[max(0,nz[0]-500):nz[-1]+2400];e=np.convolve(abs(a),np.ones(882)/882,'same')>.008;k=np.ones(len(a),bool);run=0;mx=.34 if who in'h' or (V=='zwoelf' and i==9) else .2
    for q in range(0,len(a),441):
        run=0 if e[q:q+441].any() else run+441
        if run>mx*SR:k[q:q+441]=False
    a=a[k];X=np.fft.rfft(a);fr=np.fft.rfftfreq(len(a),1/SR);a=np.fft.irfft(X*np.clip((fr-50)/40,0,1),len(a));a*=.13/np.sqrt((a[abs(a)>.01]**2).mean());a=np.tanh(a*1.5)/1.5
    r=np.interp(np.arange(int(len(a)*16000/SR))*SR/16000,np.arange(len(a)),a).astype(np.float32);s,_=m.transcribe(np.pad(r,(0,4000)),language='de',word_timestamps=True);h=[(norm(x.word),x.start) for q in s for x in q.words];h=[(inv.get(x,x),y) for x,y in h if x];w=l.split();n=[norm(x) for x in w];d=len(a)/SR;ts=[None]*len(w)
    sm=difflib.SequenceMatcher(None,n,[x[0] for x in h]);ra=sm.ratio()
    for tag,a1,a2,b1,b2 in sm.get_opcodes():
        if tag=='equal' or a2-a1==b2-b1:
            for p,q in zip(range(a1,a2),range(b1,b2)):ts[p]=h[q][1]
    ts[0]=0.;kn=[(p,x) for p,x in enumerate(ts) if x is not None]+[(len(w),d)];ts=list(np.interp(range(len(w)),*zip(*kn)))
    for p,x in enumerate(w):W.append(dict(w=x.strip('.,:'),t=round(t+ts[p],3),e=round(t+(ts[p+1] if p+1<len(w) else d+.04),3)))
    if who in'rk':
        for dl,g in((.09,.28),(.19,.16),(.31,.09)):
            z=np.zeros(len(a)+int(.35*SR));z[:len(a)]=a;y=np.zeros_like(z);D=int(dl*SR);y[D:]=z[:-D];a=(z+g*y)
    st.append((t,n,ts));print(i,round(t,2),round(d,2),round(ra,2),' '.join(x[0] for x in h) if ra<1 else 'ok');A.append((t,a));t+=d+GAP.get(i,.05)
end=round(t+END,2)
def wo(i,k):
    t0,n,ts=st[i]
    if k in('0',0):return t0
    k,*o=k.split('#');o=int(o[0]) if o else 1;return t0+ts[[p for p,x in enumerate(n) if x==k][o-1]]
T=[0 if j==0 else round(wo(i,k)-.05,3) for j,(i,k) in enumerate(Z)]
fo=[wo(i,'folg') for i,(_,l) in enumerate(L) if 'folg' in [norm(x) for x in l.split()]]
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
'zwoelf':[(0,0,0,glocke,.9),(0,'zwölf',0,glocke,1.1),(0,'außer',0,plopp,.9),(2,'eis',0,plopp,1),(3,'taube',0,plopp,1),(4,'eins',0,bell,.6),(6,'da',.2,grusel,.25),(6,'da',.2,boom,1.2),(7,'guckt',.2,boom,1),(8,0,0,boom,1.3),(9,'drei',0,boom,1.2),(9,'zwei',0,boom,1.5),(9,'eins',0,boom,1.9),(11,'geblinzelt',.02,grusel,.32),(11,'geblinzelt',.02,boom,1.9),(12,'folg',0,plopp,1),(12,'wieder',.25,grusel,.35),(12,'wieder',.25,boom,2)]}[V]
for i,k,o,fn,g in E_:put(fx,fn(),wo(i,k)+o,g)
if V=='zwoelf':
    a0,b0=wo(8,0),wo(10,0)
    for x in np.arange(a0,b0,.5):put(fx,tick(),x,.7);put(fx,tick(1400),x+.25,.5)
def piz(f,d=.45,k=11):x=tt(d);return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*k*(.6+.5*h))/h**1.3 for h in range(1,7))*np.minimum(1,x*350)
def cel(f):x=tt(1.5);return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3*x)*np.exp(-x*5))*np.exp(-x*3)*np.minimum(1,x*300)
def pad(f,d):x=tt(d);return sum(np.sin(2*np.pi*f*(1+z)*x+z*900) for z in(-.002,.0017))*np.minimum(1,x/.35)*np.minimum(1,(d-x)/.35)
froh=V in('kopf','geld');b=60/(112 if froh else 100);AK=[(48,[60,64,67]),(45,[57,60,64]),(41,[57,60,65]),(43,[59,62,67])] if froh else [(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])]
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
for a0,b0 in {'kopf':lambda:[(wo(7,'warten'),wo(9,0)),(wo(12,0),wo(12,'da'))],'geld':lambda:[(wo(7,0),wo(8,0))],'knopf':lambda:[(wo(7,0)-.1,wo(8,'dann'))],'zwoelf':lambda:[(wo(6,'da'),wo(12,0)),(wo(12,'wieder')+.2,end)]}[V]():mu[int(a0*SR):int(b0*SR)]*=.08
for a,s in A:put(vo,s,a)
rms=lambda x:np.sqrt((x[abs(x)>.01]**2).mean());mu=mu/rms(mu[:N])*rms(vo)*10**(-19/20);f=int(.05*SR)
for nm,g in(('ohne',0),('musik',1)):
    o=(vo*1.3+mu*1.3*g+fx*.17)[:N];o[-f:]*=np.linspace(1,0,f);sf.write(f'p4/ak_{V}_{nm}.wav',o/abs(o).max()*.95,SR)
