import json,re,sys,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
SR=44100;S=sys.argv[1];pick=dict(a.split(':') for a in sys.argv[2:]);L=json.load(open('v2/lines.json'));Z=json.load(open('p3/kz.json'));m=WhisperModel('small',compute_type='int8')
norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower());GAP={10:.2,11:.45,2:.1,3:.12,5:.22,6:.18,7:.12,8:.15,9:.22};ZA={'zwölf':'12','dreihundert':'300','null':'0'}
SPEED=1.06;t=.03;V=[];st=[];W=[]
for i,l in enumerate(L):
    a,sr=sf.read(f'v2/s{pick.get(str(i),S)}_{i:02d}.wav');f=sr*SPEED;a=np.interp(np.arange(int(len(a)*SR/f))*f/SR,np.arange(len(a)),a)
    e=np.convolve(abs(a),np.ones(441)/441,'same');nz=np.where(e>.012)[0];a=a[max(0,nz[0]-500):nz[-1]+2000];e=np.convolve(abs(a),np.ones(882)/882,'same')>.008;k=np.ones(len(a),bool);run=0
    for q in range(0,len(a),441):
        run=0 if e[q:q+441].any() else run+441
        if run>.2*SR:k[q:q+441]=False
    a=a[k];F=np.fft.rfft(a);fr=np.fft.rfftfreq(len(a),1/SR);a=np.fft.irfft(F*np.clip((fr-50)/40,0,1),len(a));a*=.13/np.sqrt((a[abs(a)>.01]**2).mean());a=np.tanh(a*1.5)/1.5
    r=np.interp(np.arange(int(len(a)*16000/SR))*SR/16000,np.arange(len(a)),a).astype(np.float32);s,_=m.transcribe(r,language='de',word_timestamps=True);h=[(norm(x.word),x.start) for q in s for x in q.words];w=l.split();n=[norm(x) for x in w];d=len(a)/SR;ts=[None]*len(w)
    h=[({v:k for k,v in ZA.items()}.get(x,x),y) for x,y in h]
    for tag,a1,a2,b1,b2 in difflib.SequenceMatcher(None,n,[x[0] for x in h]).get_opcodes():
        if tag=='equal' or a2-a1==b2-b1:
            for p,q in zip(range(a1,a2),range(b1,b2)):ts[p]=h[q][1]
    ts[0]=0.;kn=[(p,x) for p,x in enumerate(ts) if x is not None]+[(len(w),d)];ts=list(np.interp(range(len(w)),*zip(*kn)))
    for p,x in enumerate(w):W.append(dict(w=x.strip('.,:'),t=round(t+ts[p],3),e=round(t+(ts[p+1] if p+1<len(w) else d+.04),3)))
    st.append((t,n,ts));print(i,round(t,2),round(d,2),' '.join(x[0] for x in h));V.append((t,a));t+=d+GAP.get(i,.06)
end=round(t+1.0,2);T=[]
for i,k in Z:
    t0,n,ts=st[i];T.append(0 if i==k==0 else round(t0+(ts[n.index(k)] if k else 0)-.05,3))
weg=round(st[11][0]+st[11][2][st[11][1].index('weg')]-T[30],3);jump=round(st[10][0]+st[10][2][st[10][1].index('hochgegangen')]-T[27],3);json.dump(dict(t=T,end=end,words=W,abo=[T[15]+.1,T[16]-.03],jump=jump,weg=weg,teil2=T[32]+.05),open('p3/kt.json','w'));print('ENDE',end,[float(round(x,1)) for x in np.diff(T+[end])],'jump',jump)
rng=np.random.default_rng(2);N=int(end*SR);mu=np.zeros(N+4*SR);fx=mu.copy();vo=mu.copy();tt=lambda d:np.arange(int(d*SR))/SR;hz=lambda q:440*2**((q-69)/12)
def put(b,x,t,g=1):i=int(max(0,t)*SR);x=x[:len(b)-i];b[i:i+len(x)]+=x*g
def pl(f,d=.5,k=9):x=tt(d);return (np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x)*np.exp(-x*6)+.2*np.sin(8*np.pi*f*x)*np.exp(-x*14))*np.exp(-x*k)*np.minimum(1,x*600)
hat=lambda d=.05,k=80:np.diff(rng.normal(size=int(d*SR)+1))*np.exp(-tt(d)*k)
def kick():x=tt(.28);return np.sin(2*np.pi*(48*x+5.5*(1-np.exp(-x*34))))*np.exp(-x*11)
def snap():x=tt(.13);return np.convolve(rng.normal(size=len(x)),np.ones(3)/3,'same')*np.exp(-x*34)
J=T[27]+jump
def piz(f,d=.45,k=11):x=tt(d);return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*k*(.6+.5*h))/h**1.3 for h in range(1,7))*np.minimum(1,x*350)
def cel(f):x=tt(1.5);return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3*x)*np.exp(-x*5))*np.exp(-x*3)*np.minimum(1,x*300)
def pad(f,d):x=tt(d);return sum(np.sin(2*np.pi*f*(1+z)*x+z*900)+.3*np.sin(4*np.pi*f*(1+z)*x) for z in(-.002,.0017))*np.minimum(1,x/.35)*np.minimum(1,(d-x)/.35)
b=60/96;AK=[(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])];ME=[76,0,72,0,74,72,71,0, 72,0,69,0,72,74,77,0, 77,0,74,0,72,71,69,0, 68,0,71,0,74,0,76,0]
q=0
while q*b/2<end:
    x=q*b/2;ba,ch=AK[(q//8)%4];k=q%8
    if k==0:
        for n in ch:put(mu,pad(hz(n),4*b+.3),x,.11)
    if k in(0,4):put(mu,piz(hz(ba),.8,5),x,.75)
    if k in(2,6,3):put(mu,piz(hz(ba+12),.5,8),x,.35)
    if k%2:
        for n in ch:put(mu,piz(hz(n)),x,.2)
    n=ME[q%32]
    if n:put(mu,cel(hz(n)),x,.3);put(mu,cel(hz(n)),x+b*.75,.07)
    q+=1
bell=lambda f=1:pl(1318*f,.7,6)+.7*pl(1976*f,.7,7)
def boom():x=tt(1.7);return np.sin(2*np.pi*(34*x+10*(1-np.exp(-x*9))))*np.exp(-x*2.4)
def wh(d=.34):x=tt(d);n=rng.normal(size=len(x));return np.convolve(n,np.ones(10)/10,'same')*np.sin(np.pi*x/d)**2
put(fx,bell(),T[1]+.4,.16)
for j in range(6):put(fx,pl(hz(76+[0,3,7,12,15,19][j]),.5,8),T[2]+j*.05,.12)
put(fx,bell(),T[4]+.5,.4);put(fx,pl(880,.25,14),T[5]+.35,.3);put(fx,bell(.8),T[6]+.35,.25)
for r in np.arange(0,.7,.045):put(fx,pl(600+1200*r,.05,60),T[8]+r,.24)
put(fx,boom(),T[8]+.65,1);put(fx,bell(1.2),T[8]+.65,.3);put(fx,pl(196,.5,9),T[9]+.1,.4);put(fx,bell(.75),T[11]+.3,.3);put(fx,pl(1400,.08,40),T[14],.3);put(fx,pl(784,.4,8)+pl(988,.4,8)+pl(1175,.4,8),T[15]+.15,.22);put(fx,pl(1568,.3,10),T[15]+1.1,.3)
put(fx,boom(),T[20]+.45,1.1);x=tt(1.3);put(fx,sum(np.sin(2*np.pi*hz(n)*x) for n in(68,69,74,75))*np.exp(-x*2.2)*np.minimum(1,x*60),T[20]+.45,.15);put(fx,boom(),T[21],.8)
put(fx,bell(1.1),J,.5);put(fx,boom(),J,1.1)
Q=T[30]+weg;put(fx,bell(.6),Q,.5);put(fx,boom(),Q,1.3);g=T[31]+.55;x=tt(1.6);put(fx,sum(np.sin(2*np.pi*hz(n)*x*(1+.004*np.sin(35*x))) for n in(56,57,62,63,69,75))*np.exp(-x*1.6)*np.minimum(1,x*90),g,.2);put(fx,boom(),g,1);put(fx,boom(),T[32],1.2)
for a,s in V:put(vo,s,a)
f=int(.05*SR)
rms=lambda x:np.sqrt((x[abs(x)>.01]**2).mean())
mu[int((Q-.25)*SR):int((T[31]+.4)*SR)]*=.12;mu=mu/rms(mu[:N])*rms(vo)*10**(-19/20)
for name,g in(('ak_ohne',0),('ak_musik',1)):
    o=(vo*1.3+mu*1.3*g+fx*.2)[:N];o[-f:]*=np.linspace(1,0,f);sf.write(f'p3/{name}.wav',o/abs(o).max()*.95,SR)
