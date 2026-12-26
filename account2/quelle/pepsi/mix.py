import sys,json,re,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
sp=sys.argv[1];SR=44100;L=json.load(open('qw/lines.json'));Z=json.load(open('p3/z.json'));B=60/145
m=WhisperModel('small',compute_type='int8');t=0.05;V=[];st=[]
for i,l in enumerate(L):
    a,sr=sf.read(f'qw/{sp}_{i:02d}.wav');a=np.interp(np.arange(int(len(a)*SR/sr))*sr/SR,np.arange(len(a)),a)
    e=np.convolve(abs(a),np.ones(441)/441,'same');nz=np.where(e>.012)[0];a=a[max(0,nz[0]-900):nz[-1]+2500]
    # lange Pausen kuerzen
    e=np.convolve(abs(a),np.ones(882)/882,'same')>.008;keep=np.ones(len(a),bool);run=0
    for k in range(0,len(a),441):
        run=0 if e[k:k+441].any() else run+441
        if run>.30*SR:keep[k:k+441]=False
    a=a[keep];a*=.13/np.sqrt((a[abs(a)>.01]**2).mean())
    r=np.interp(np.arange(int(len(a)*16000/SR))*SR/16000,np.arange(len(a)),a).astype(np.float32)
    s,_=m.transcribe(r,language='de',word_timestamps=True,initial_prompt=l);w=[(x.word.strip().lower(),x.start) for q in s for x in q.words]
    st.append((t,w));print(i,round(t,2),round(len(a)/SR,2),' '.join(x[0] for x in w));V.append((t,a));t+=len(a)/SR+.10;t=np.ceil(t/(B/2))*(B/2)
end=round(t+1.6,2);T=[]
for i,k in Z:
    t0,w=st[i]
    if k==0:T.append(0 if i==0 else round(t0-.04,3));continue
    c=[x for x in w if x[0].strip('.,:!?').startswith(k)]
    if not c:print('FEHLT',i,k,w)
    T.append(round(t0+(c[0][1] if c else 1)-.05,3))
json.dump({'t':T,'end':end},open('p3/t.json','w'));print('ENDE',end,'min Szene',round(min(np.diff(T+[end])),2),'max',round(max(np.diff(T+[end])),2))
rng=np.random.default_rng(1);n=int(end*SR);mu=np.zeros(n+SR*3);fx=mu.copy();vo=mu.copy()
tt=lambda d:np.arange(int(d*SR))/SR
def put(b,x,t,g=1):
    i=int(max(0,t)*SR);b[i:i+len(x)]+=x*g if i+len(x)<=len(b) else x[:len(b)-i]*g
x=tt(.3);K=np.tanh(2.2*np.sin(2*np.pi*(47*x+10*(1-np.exp(-x*32)))))*np.exp(-x*11)
x=tt(.06);HH=np.diff(rng.normal(size=len(x)+1))*np.exp(-x*70);x=tt(.18);CL=np.diff(rng.normal(size=len(x)+1))*np.exp(-x*24)
def saw(f,d,c,dec):
    x=tt(d);s=sum(np.sin(2*np.pi*f*h*x)/h*np.exp(-x*dec*h**.6)*(h*f<c) for h in range(1,24));return s*np.minimum(1,x*400)
hz=lambda q:440*2**((q-69)/12);root=[33,33,36,31];q=0;tV=T[26]
while q*B/4<end:
    tm=q*B/4;bar=q//16;rt=root[(bar//2)%4];p=q%16;br=tV-1.6<tm<tV+.0
    if p%4==0 and not br:put(mu,K,tm,.95)
    if p%4==2:put(mu,HH,tm,.28)
    if bar>=2 and p%2==1:put(mu,HH,tm,.1)
    if bar>=2 and p in(4,12) and not br:put(mu,CL,tm,.28)
    if p%4!=0:put(mu,saw(hz(rt),.16,500,9),tm,.5)
    if bar>=4 and p in(0,3,6,10,13):put(mu,saw(hz(rt+24+[0,3,7,10,12][(p+bar)%5]),.22,900+1500*(.5+.5*np.sin(bar*.7)),12),tm,.16)
    q+=1
for i,c in enumerate(T):
    x=tt(.3);w=np.convolve(rng.normal(size=len(x)),np.ones(9)/9,'same')*(x/.3)**3
    if i:put(fx,w,c-.27,.5)
    x=tt(.55);put(fx,np.sin(2*np.pi*(40*x+8*(1-np.exp(-x*20))))*np.exp(-x*7),c,.5)
def knock(c,g=1):
    x=tt(.35);put(fx,(np.sin(2*np.pi*170*x)+.6*np.sin(2*np.pi*410*x)+.5*rng.normal(size=len(x))*np.exp(-x*60))*np.exp(-x*22),c,g)
knock(T[22]+.35,.6);knock(T[26]+.35,.7);knock(T[24]+.14,.7);knock(T[27]+.14,.8)
for r in(0,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55):x=tt(.05);put(fx,np.sin(2*np.pi*1450*x)*np.exp(-x*30),T[18]+r,.14)
for j in(0,3):x=tt(1.6);put(fx,np.convolve(rng.normal(size=len(x)),np.ones(40)/40,'same')*np.sin(np.pi*x/1.6)**2,T[j],1.1)
x=tt(1.6);put(fx,np.convolve(rng.normal(size=len(x)),np.ones(40)/40,'same')*np.sin(np.pi*x/1.6)**2,T[32],1.1)
for j in(12,30):
    for r in np.arange(0,.95,.06):x=tt(.03);put(fx,np.sin(2*np.pi*(1100+500*r)*x)*np.exp(-x*60),T[j]+r,.16)
for a,b in V:put(vo,b,a)
env=np.convolve(abs(vo)>.01,np.ones(5000)/5000,'same');out=vo*1.25+np.tanh(mu*.8)*.17*(1-.38*env)+fx*.22*(1-.25*env)
out=out[:n];f=int(.25*SR);out[-f:]*=np.linspace(1,0,f);sf.write('p3/a.wav',out/abs(out).max()*.95,SR);sf.write('p3/vo.wav',vo[:n]/abs(vo).max()*.9,SR)
