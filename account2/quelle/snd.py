import numpy as np,wave,json,subprocess
from concurrent.futures import ThreadPoolExecutor
SR=44100;rng=np.random.default_rng(3)
def T(d):return np.arange(int(d*SR))/SR
def tts(n):
    w=wave.open(f'tts/{n}.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;r=w.getframerate();n2=int(len(a)*SR/r)
    a=np.interp(np.arange(n2)*r/SR,np.arange(len(a)),a);return a/abs(a).max()*.85
def kick():t=T(.28);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*13)
def hat():t=T(.05);return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*90)*.2
def clap():t=T(.16);return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*28)*.32
def note(f,d,dec=7):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*dec)*np.minimum(1,t*300)
def bass(f,d):t=T(d);return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*4)*np.minimum(1,t*300)
def whoosh():t=T(.35);x=np.convolve(rng.normal(size=len(t)),np.ones(12)/12,'same');return x*np.sin(np.pi*t/.35)**2*1.2
def boom():t=T(.8);return np.sin(2*np.pi*(38*t+6*(1-np.exp(-t*10))))*np.exp(-t*4.5)
def ding():return note(1318,.7,5)+note(1976,.7,5)
def motor():t=T(1.1);f=70+140*(t/1.1)**1.5;p=np.cumsum(f)/SR;return np.tanh(3*np.sin(2*np.pi*p)+np.sin(4*np.pi*p))*np.sin(np.pi*t/1.1)*.5
hz=lambda m:440*2**((m-69)/12)
ball=json.load(open('ball.json'))['ev'];out=[e['t'] for e in ball if e['k']=='break'][-1]
C={'gta':(10,128,[33,33,29,31],[(0,.1),(1,2.7),(2,4.4),(3,6.95)],[(whoosh,.0),(ding,1.3),(whoosh,2.6),(whoosh,4.3),(note,4.7),(ding,5.7),(boom,6.9)]),
'auto':(10,120,[36,36,41,43],[(0,.1),(1,3.45),(2,6.25)],[(motor,0),(whoosh,3.35),(motor,6.15),(boom,7.65),(ding,7.65)]),
'licht':(10,84,[33,29,36,31],[(0,.1),(1,3.4),(2,5.6),(3,6.7)],[(whoosh,2.0),(ding,3.28),(boom,5.5)]),
'katze':(10,124,[36,41,43,36],[(0,.1),(1,7.8)],[(ding,7.75),(boom,7.75)]),
'ball':(10.5,0,[],[(0,.1)],[(boom,out),(ding,out)])}
def make(k):
    d,bpm,roots,vo,fx=C[k];n=int(d*SR);m=np.zeros(n+SR*2);v=m.copy();s=m.copy()
    def put(b,x,t,g=1):i=int(t*SR);j=min(len(b),i+len(x));b[i:j]+=x[:j-i]*g
    if bpm:
        q=60/bpm;i=0
        while i*q/2<d:
            t=i*q/2;r=roots[(i//8)%4]
            if k!='licht':
                if i%2==0:put(m,kick(),t,.8)
                put(m,hat(),t,.8)
                if i%4==2:put(m,clap(),t,.6)
                if i%2 or i%8==0:put(m,bass(hz(r),q*.45),t,.35)
            put(m,note(hz(r+36+[0,7,12,15 if k in('gta','licht') else 16][i%4]),.6,4 if k=='licht' else 8),t,.16)
            if k=='licht' and i%8==0:put(m,note(hz(r+12),q*4,.8),t,.3)
            i+=1
    if k=='katze':
        for i in range(5):put(s,note(880 if i<4 else 1175,.15,20),2.7+i,.45)
    if k=='ball':
        sc=[0,2,4,7,9];h=0
        for e in ball:
            if e['t']>out:break
            if e['k']=='hit':put(s,note(hz(60+12*((h//5)%3)+sc[h%5]),.35,9),e['t'],.4);h+=1
            else:put(s,note(hz(84),.4,6)+note(hz(91),.4,6),e['t'],.35);put(s,boom(),e['t'],.35)
    for a,t in vo:put(v,tts(k+str(a)),t)
    for f,t in fx:
        if f is note:continue
        put(s,f(),t,{'ding':.18,'boom':.6,'whoosh':.4,'motor':.45}[f.__name__])
    env=np.convolve(abs(v)>.02,np.ones(6000)/6000,'same');x=v+m*.45*(1-.5*np.clip(env*2,0,1))+s*(1-.35*np.clip(env*2,0,1))
    x=x[:n];x[-2000:]*=np.linspace(1,0,2000);x=x/abs(x).max()*.9
    w=wave.open(f'vid/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
for k in C:make(k)
