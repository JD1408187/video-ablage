# story.py <key> [punkte...] : Story-Tor. Harte Regeln misst das Skript, 8 Noten (0-3) gibt man ehrlich dazu. Unter 19/24 oder eine 0 = VERWORFEN.
import sys,re;sys.path.insert(0,'v4');from texte import F
k=sys.argv[1];Z=[t for _,t in F[k]];S=[s for z in Z for s in re.split(r'(?<=[.!?:])\s+',z) if s];w=lambda s:len(s.split());n=sum(map(w,Z));A=' '.join(Z)
H=[('Laenge 95-128 Woerter',95<=n<=128,n),('Satz 1 hoechstens 12 Woerter',w(S[0])<=12,w(S[0])),('Satz 1 nennt die Regel ("In dieser Stadt")',S[0].startswith('In dieser Stadt'),''),('Gefahr/Raetsel in den ersten 3 Zeilen',bool(re.search(r'fallen|sterben|darf|verboten|niemand|keiner|weg',' '.join(Z[:3]),re.I)),''),('Saetze im Schnitt hoechstens 8 Woerter',n/len(S)<=8,round(n/len(S),1)),('kein Satz ueber 14',max(map(w,S))<=14,max(map(w,S))),('fester Held (Ben)','Ben' in A,''),('Oma kommt vor','Oma' in A,''),('Folge-Bitte nur einmal',len(re.findall('Folg mir',A))==1,''),('Kliffhaenger nach der Bitte',bool(re.search('Folg mir.*(Denn|Aber|Und)',Z[-1])),'')]
N=['Ein Riesending zeigt die Regel ohne Ton','Gefahr sofort klar','Loesung steckt schon im ersten Bild','Jede Zeile ist Witz oder Gefahr','Loesung ueberrascht und ist fair','Kinder verstehen es sofort','Eigene Idee, nichts von anderen','Ende macht Lust auf Teil 2 oder Kommentar']
for a,ok,x in H: print('OK  ' if ok else 'FEHL',a,x)
P=list(map(int,sys.argv[2:]));hart=all(o for _,o,_ in H)
if P: [print(p,'/3',t) for p,t in zip(P,N)];print('Punkte',sum(P),'/24')
print(k,'BESTANDEN' if hart and len(P)==8 and sum(P)>=19 and min(P)>0 else 'VERWORFEN')
