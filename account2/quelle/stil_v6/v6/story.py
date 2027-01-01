# story.py <key> [8 Noten 0-3] : Story-Tor 2 (28.12.). Alte Fassung verlangte Oma und eine feste Reihenfolge, das machte alle Folgen gleich.
import sys,re;sys.path.insert(0,'v4');from texte import F
k=sys.argv[1];w=lambda s:len(s.split());satz=lambda q:[s for z in [t for _,t in F[q]] for s in re.split(r'(?<=[.!?:])\s+',z) if s]
Z=[t for _,t in F[k]];S=satz(k);A=' '.join(Z);n=w(A)
SCH=['Mann da vorne','Die Reichen','Mein Nachbar','Meine Oma','Ich heiße Ben','Nichts.','alle auf einmal']
sch=[x for x in SCH if x.lower() in A.lower()]
BIND=r'^(Also|Denn|Da |Dann|Und|Aber|Nur|Dort|Doch|Um |Jetzt|Heute|Gestern|Seitdem|Beim|Am |Als|Das |Er |Sie |Draußen|Innen|Mit )'
b=sum(bool(re.search(BIND,s)) for s in S)/len(S)
KURZ=n<=75
H=[('Laenge 95-130 Woerter (oder kurz 45-75)',95<=n<=130 or 45<=n<=75,n),('Satz 1 hoechstens 13 Woerter',w(S[0])<=13,w(S[0])),('hoechstens 2 Bausteine der alten Schablone',len(sch)<=2,sch),('Oma ist nicht die Loesung','Oma' not in ' '.join(Z[len(Z)*2//3:]),''),('mindestens 40 % der Saetze haengen am vorigen (Also, Denn, Da, Er ...)',b>=.4,round(b,2)),('kein "Teil 2", kein "ganze Zeit im Bild"',not re.search(r'Teil 2|Teil zwei|ganze Zeit|Hast du (es|sie|ihn|gesehen)',A),''),('kein Satz ueber 16',max(map(w,S))<=16,max(map(w,S))),('letzter Satz hoechstens 10',w(S[-1])<=10,w(S[-1]))]
N=['EINE Regel, in einem Satz nacherzaehlbar, sofort zu sehen','EINE Person will etwas Wichtiges und kann es verlieren','Jede Szene passiert WEGEN der vorigen (mit "deshalb" verbindbar, nicht mit "und dann")','Man fuehlt mit: Liebe, Angst, Reue, Scham, Wut','Wendung stellt die Regel auf den Kopf und ist fair vorbereitet','Man denkt danach an das eigene Leben oder schickt es jemandem','Klingt wie ein Mensch, der etwas erzaehlt, nicht wie eine Liste von Witzen','Schlusssatz trifft, ohne etwas zu erklaeren']
for a,ok,x in H: print('OK  ' if ok else 'FEHL',a,x)
P=list(map(int,sys.argv[2:]));hart=all(o for _,o,_ in H)
for p,t in zip(P,N): print(p,'/3',t)
print(k,'BESTANDEN' if hart and len(P)==8 and sum(P)>=20 and min(P)>=2 else 'VERWORFEN' if P or not hart else 'Noten fehlen',sum(P) if P else '')
