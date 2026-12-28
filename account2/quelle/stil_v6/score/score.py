# score.py [name ...] : strenger Punktestand 0-100, geeicht an 13 viralen Vorbildern. Unter 80 wird NICHT gepostet.
# Noten in noten.json: 1 = klar ja, 0.5 = halb, 0 = nein. Im Zweifel die KLEINERE Note. Messwerte kommen aus messen.py.
import json,sys,os
D=os.path.dirname(os.path.abspath(__file__))
P=[('E1',6,'Erstes Bild zeigt das Absurde, ohne Ton und Schrift verstaendlich'),('E2',5,'Bis Sekunde 3 sieht man EIN riesiges Ding ganz, Menschen winzig daneben'),('E3',4,'Im ersten Bild TUT jemand etwas (nicht nur stehen und schauen)'),('E4',5,'Satz 1-2 nennt etwas, das man filmen kann'),('E5',8,'In 10 Sekunden: Schatz, Raetsel oder Todesgefahr, die man aufgeloest haben will'),
('S1',8,'Diese EINE Frage bleibt offen bis ins letzte Viertel'),('S2',6,'Alle in der Stadt koennen etwas Grosses gewinnen oder verlieren'),('S3',6,'Ben will etwas und bringt selbst die Wende'),('S4',5,'Alle auf einmal ODER der Preis fuer den Helden steigt sichtbar'),('S5',5,'Tiefpunkt: alles scheint verloren oder umsonst'),('S6',4,'Ab der Mitte folgt jede Szene aus der vorigen'),
('A1',6,'Der Hinweis lag vor der Mitte offen da und wirkte wie ein Witz'),('A2',7,'Die Aufloesung gibt dem Anfang eine neue Bedeutung'),('A3',5,'Letzter Satz ist ein frischer trockener Witz, keine Erklaerung'),
('W1',4,'Mindestens 4 genaue Zahlen oder absurde Einzelheiten'),('W2',4,'Erwachsene erkennen ihr Leben wieder')]
M=[('schnitte_min',27,47,'Schnitte je Minute'),('woerter_s',2.8,3.7,'Woerter je Sekunde'),('laengste_pause',0,1.15,'laengste Sprechpause'),('bewegung',6.4,16,'Bewegung im Bild'),('start_bewegung',4.5,45,'Bewegung in Sekunde 1'),('laenge',28,45,'Laenge in Sekunden')]
def rechne(n,k):
    v=[(i,w,t,n['n'][j]) for j,(i,w,t) in enumerate(P)];s=sum(w*x for _,w,_,x in v);f=[f'{i} {x}/1 (-{w*(1-x):g}) {t}' for i,w,t,x in v if x<1]
    for m,a,b,t in M:
        x=n['m'].get(m);ok=x is None or a<=x<=b;s+=2*ok
        if not ok:f.append(f'Messwert {t}: {x:.1f}, soll {a}-{b} (-2)')
    g=dict((i,x) for i,_,_,x in v);D_=[]
    if n.get('teil2'):D_.append((60,'"Teil 2"-Ende'))
    if n.get('schablone'):D_.append((70,'alte Schablone (Mann da vorne, Reiche, Nachbar, Oma, Nichts)'))
    if n.get('fehler'):D_.append((70,'Bildfehler: '+n['fehler']))
    if n['m'].get('laenge',0)>45 and not n.get('vorbild'):D_.append((70,'laenger als 45 s'))
    if g['E1']==0:D_.append((75,'erstes Bild zeigt nichts Besonderes'))
    if g['E5']==0:D_.append((75,'keine offene Frage am Anfang'))
    if g['S1']==0:D_.append((75,'nichts, worauf man bis zum Ende wartet'))
    r=min([s]+[d for d,_ in D_]);return r,s,f,[t for d,t in D_ if d<s]
if __name__=='__main__':
    N=json.load(open(f'{D}/noten.json'));w=sys.argv[1:]
    for k in w or N:
        r,s,f,d=rechne(N[k],k);print(f"{k:12} {r:5.1f}  {'POSTEN' if r>=80 else 'NICHT POSTEN'}{'  Deckel: '+', '.join(d) if d else ''}")
        if w:print('   '+'\n   '.join(f))
