import json,re,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
SR=44100;L=json.load(open('tw/lines.json'));Z=json.load(open('p3/zt.json'));m=WhisperModel('small',compute_type='int8')
RATE={'Aiden':1.07,'Uncle_Fu':.86,'Serena':1.0};norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower())
GAP={0:.12,1:.2,3:.25,5:.3,7:.3,8:.35,9:.45,10:.3,11:.35};KEY={'zahl','gelogen','zwölf','dreihundert','zwei','millionen','null','abonnier','nichts','menschen','monster','sprang','keine'}
t=.05;V=[];st=[];W=[]
for i,(sp,l) in enumerate(L):
    a,sr=sf.read(f'tw/L_{i:02d}.wav');f=sr*RATE[sp];a=np.interp(np.arange(int(len(a)*SR/f))*f/SR,np.arange(len(a)),a)
    e=np.convolve(abs(a),np.ones(441)/441,'same');nz=np.where(e>.012)[0];a=a[max(0,nz[0]-700):nz[-1]+2600];e=np.convolve(abs(a),np.ones(882)/882,'same')>.008;k=np.ones(len(a),bool);run=0
    for q in range(0,len(a),441):
        run=0 if e[q:q+441].any() else run+441
        if run>.32*SR:k[q:q+441]=False
    a=a[k];a*=.13/np.sqrt((a[abs(a)>.01]**2).mean());r=np.interp(np.arange(int(len(a)*16000/SR))*SR/16000,np.arange(len(a)),a).astype(np.float32)
    s,_=m.transcribe(r,language='de',word_timestamps=True);h=[(norm(x.word),x.start,x.end) for q in s for x in q.words];w=l.split();n=[norm(x) for x in w];d=len(a)/SR;ts=[None]*len(w)
    for tag,a1,a2,b1,b2 in difflib.SequenceMatcher(None,n,[x[0] for x in h]).get_opcodes():
        if tag=='equal' or a2-a1==b2-b1:
            for p,q in zip(range(a1,a2),range(b1,b2)):ts[p]=h[q][1]
    ts[0]=0.;known=[(p,x) for p,x in enumerate(ts) if x is not None]+[(len(w),d)];ts=list(np.interp(range(len(w)),*zip(*known)))
    for p,x in enumerate(w):W.append(dict(w=x.strip('.,:'),t=round(t+ts[p],3),e=round(t+(ts[p+1] if p+1<len(w) else d+.05),3),c='#ffe62e' if n[p] in KEY else '#fff'))
    st.append((t,n,ts));print(i,round(t,2),round(d,2),' '.join(x[0] for x in h));V.append((t,a));t+=d+GAP.get(i,.15)
end=round(t+1.5,2);T=[]
for i,k in Z:
    t0,n,ts=st[i];T.append(0 if i==k==0 else round(t0+(ts[n.index(k)] if k else 0)-.04,3))
jump=round(st[12][0]+st[12][2][st[12][1].index('sprang')]-T[-1],3)
json.dump(dict(t=T,end=end,words=W,abo=[T[6]+.2,T[7]-.05],jump=jump),open('p3/tt.json','w'));print('ENDE',end,[round(x,1) for x in np.diff(T+[end])],'jump',jump)
rng=np.random.default_rng(2);N=int(end*SR);mu=np.zeros(N+4*SR);fx=mu.copy();vo=mu.copy();tt=lambda d:np.arange(int(d*SR))/SR;hz=lambda q:440*2**((q-69)/12)
def put(b,x,t,g=1):i=int(max(0,t)*SR);x=x[:len(b)-i];b[i:i+len(x)]+=x*g
def pl(f,d=.5,k=9):x=tt(d);return (np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)+.2*np.sin(6*np.pi*f*x))*np.exp(-x*k)*np.minimum(1,x*500)
b=60/112;q=0;C=[[60,64,67],[57,60,64],[65,69,72],[67,71,74]]
while q*b/2<T[7]:
    x=q*b/2;c=C[(q//8)%4];put(mu,pl(hz(c[[0,1,2,1,0,2,1,2][q%8]]+12)),x,.3)
    if q%4==0:put(mu,pl(hz(c[0]-24),.6,5),x,.75)
    if q%4==2:put(mu,np.diff(rng.normal(size=len(tt(.05))+1))*np.exp(-tt(.05)*80),x,.13)
    q+=1
x=tt(end-T[7]);dr=sum(np.sin(2*np.pi*hz(n)*x*(1+.002*j)+.6*np.sin(2*np.pi*.13*x+j)) for j,n in enumerate([33,40,45,48]))*np.minimum(1,x/1.5);put(mu,dr,T[7],.2)
y=T[7]
while y<T[14]-.3:put(mu,pl(hz([81,80,76,72][int((y-T[7])/.95)%4]),1.6,2.6),y,.2);y+=.95
y=T[11]
while y<T[12]:put(mu,pl(45,.25,14),y,1.3);put(mu,pl(45,.25,14),y+.17,.9);y+=.42
mu[int((T[14]+jump-.45)*SR):int((T[14]+jump)*SR)]*=.05
ding=lambda f=1:pl(1318*f,.6,6)+pl(1760*f,.6,6)
def boom():x=tt(1.6);return np.sin(2*np.pi*(36*x+9*(1-np.exp(-x*9))))*np.exp(-x*2.6)
def wh():x=tt(.3);return np.convolve(rng.normal(size=len(x)),np.ones(14)/14,'same')*np.sin(np.pi*x/.3)**2
for c in T[1:]:put(fx,wh(),c-.15,.9)
put(fx,ding(),T[1]+.8,.3);put(fx,pl(880,.2,14),T[2]+.3,.35);put(fx,ding(.8),T[3]+.4,.25)
for r in np.arange(0,.8,.05):put(fx,pl(700+900*r,.05,60),T[4]+1.15+r,.3)
put(fx,ding(1.2),T[4]+1.97,.3);put(fx,pl(784,.4,8)+pl(988,.4,8),T[5]+.4,.25);put(fx,ding(1.1),T[6]+.2,.3)
put(fx,boom(),T[10]+.5,1.2);x=tt(1.3);put(fx,sum(np.sin(2*np.pi*hz(n)*x) for n in(68,69,74,75))*np.exp(-x*2.2)*np.minimum(1,x*60),T[10]+.5,.2)
J=T[14]+jump;put(fx,ding(1.1),J,.45);put(fx,boom(),J,1.2);put(fx,boom(),J+.75,1.5);x=tt(1.8);put(fx,sum(np.sin(2*np.pi*hz(n)*x) for n in(56,57,62,63,69,75))*np.exp(-x*1.6)*np.minimum(1,x*80),J+.75,.22)
for a,s in V:put(vo,s,a)
en=np.convolve(abs(vo)>.01,np.ones(5000)/5000,'same');o=(vo*1.25+mu*.13*(1-.45*en)+fx*.3*(1-.3*en))[:N];f=int(.12*SR);o[-f:]*=np.linspace(1,0,f);sf.write('p3/at.wav',o/abs(o).max()*.95,SR)
