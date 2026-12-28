GAP={3:.06,4:.1,5:.32,6:.35,7:.18,8:.12,9:.08,10:.12,11:.1,12:.1,13:.5,14:.28}
END=2.3
MU=('Quirky_Dog',0)
def E_():
    R=[(0,'riesiges',0,boom,1),(1,'punkte',0,plopp,.8),(1,'drei',0,lambda:bell(.8),.3),(2,'niemals',0,boom,1.3),(3,'fieber',0,lambda:bell(.7),.35),(4,'schal',0,lambda:bell(1),.35),(4,'fast',0,plopp,.8)]
    R+=[(5,'dreimal',.118+q*.238,klopf,2.2) for q in range(3)]+[(6,'zurückgeklopft',q*.24,lambda:klopf(92),3.6) for q in range(3)]+[(6,'zurückgeklopft',.5,grusel,.2)]
    R+=[(7,'erste',-.03,knack,1.6),(7,'erste',-.03,boom,1.5),(7,'reihe',0,lambda:bell(1),.35),(8,0,0,boom,1.2),(8,'riesiges',-.05,grusel,.22),(9,0,0,boom,2),(9,'baby',0,lambda:bell(1.2),.5),(9,'mama',0,lambda:boing(.6),.8),(10,'abgeleckt',-.35,lambda:boing(.9),1.1),(10,'abgeleckt',.2,plopp,1.3),(10,'geniest',0,boom,1.6),(10,'geniest',.16,boom,2.2),(10,'weg',.28,klopf,2.4),(11,'folg',0,plopp,1),(11,'willst',.1,lambda:bell(1.1),.4),(12,'gefragt',0,runter,.5),(13,'mama',.12,boom,1.5),(14,0,0,boom,1.5),(14,'augen',.12,boom,2.4),(14,'augen',.12,grusel,.4),(15,'ersten',.75,boom,2.2),(15,'ersten',.75,grusel,.34),(15,'ersten',1.22,plopp,1.4)]
    return R
def S_():
    senk(wo(5,'jeden'),wo(6,0),.5);senk(wo(6,0),wo(7,0)-.1,.1);senk(wo(8,0),wo(9,0)-.1,.12);senk(wo(9,'und'),wo(10,0),.6);senk(wo(10,'dann'),wo(10,'geniest'),.35);senk(wo(10,'geniest'),wo(11,0)-.15,.12);senk(wo(13,0)-.1,end+4,.0)
    spannung(13,'wo')
