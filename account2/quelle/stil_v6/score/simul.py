# simul.py [laenge ...] : schaetzt, wie viele das GANZE Video sehen. Geeicht an der echten mittleren Sehdauer unserer Videos (Buffer, 31.12.2026).
# Modell: ein Teil wischt in den ersten 3 s weg (w, bei uns unbekannt, angenommen 25-45 %), danach gleichmaessiger Verlust je Sekunde.
# Grenzen: TikTok zeigt den echten Wert "Ganzes Video angesehen" nur in der App. Ohne ihn ist das eine Spanne, kein Messwert.
import sys,math,random
D=[(41.3,20.4),(39.3,11.3),(40.4,14.8),(39.8,15.8),(40.0,22.3),(40.1,10.8),(40.2,17.3),(38.1,12.5),(39.9,12.2),(39.2,16.6),(38.5,20.1),(35.4,10.6),(34.7,15.6),(39.0,18.0),(39.9,13.4),(36.3,15.7),(41.4,12.9),(41.2,16.1),(40.7,14.6),(46.2,15.4),(47.3,13.9),(40.5,12.4),(35.2,10.7)]
def mittel(T,w,l):   # mittlere Sehdauer: 3 s Abfall auf 1-w, dann exp(-l t)
    n=T-3;return 3*(1-w/2)+(1-w)*(n if abs(l)<1e-9 else (1-math.exp(-l*n))/l)
def rate(T,a,w):
    lo,hi=0,2.
    if mittel(T,w,0)<a:return 0
    for _ in range(60):
        m=(lo+hi)/2
        if mittel(T,w,m)>a:lo=m
        else:hi=m
    return lo
random.seed(1);L=[]
for _ in range(4000):
    w=random.uniform(.25,.45);T,a=random.choice(D);L.append((w,rate(T,a,w)))
def ganz(T,S):return [(1-w)*math.exp(-l*(T-3)) for w,l in S]
def q(x,p):x=sorted(x);return x[int(p*(len(x)-1))]
best=sorted(D,key=lambda d:-d[1]/d[0])[:6];B=[(w,rate(*random.choice(best),w)) for w in [random.uniform(.25,.45) for _ in range(4000)]]
print('Laenge | typisches Video von uns | unsere 6 besten | Anteil der Laeufe ab 50 % (typisch / beste)')
for T in map(float,sys.argv[1:] or [14,16,18,20,22,25,30,35,40]):
    a,b=ganz(T,L),ganz(T,B);f=lambda x:sum(y>=.5 for y in x)/len(x)
    print(f'{T:4.0f} s | {100*q(a,.5):3.0f} % ({100*q(a,.1):.0f}-{100*q(a,.9):.0f}) | {100*q(b,.5):3.0f} % ({100*q(b,.1):.0f}-{100*q(b,.9):.0f}) | {100*f(a):.0f} % / {100*f(b):.0f} %')
