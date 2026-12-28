# text.py: nur die Story bewerten (ohne Bild und Messwerte), auf 100 hochgerechnet. Erst ab 85 wird gebaut.
from score import P
h=.5
T=dict(knopf=[1,1,1,1,h,1,1,1,1,1,1,1,1],katze=[1,1,1,1,1,1,1,1,1,1,1,1,1],tor=[1,1,1,1,h,1,1,1,1,1,1,1,1],freitag=[1,1,1,1,h,h,1,1,1,1,1,1,1],weg=[h,1,1,1,1,1,1,h,1,1,1,1,1])
Q=[p for p in P if p[0] not in('E1','E2','E3')]
for k,n in T.items():
    s=100*sum(w*x for (_,w,_),x in zip(Q,n))/sum(w for _,w,_ in Q);print(k,round(s),'BAUEN' if s>=85 else 'NEU SCHREIBEN')
