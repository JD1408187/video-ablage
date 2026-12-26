GAP={0:.08,2:.1,3:.12,4:.12,5:.35,6:.12,7:.18,8:.22,9:.3,10:.25,11:.12,12:.12,13:.12,14:.2,15:.35}
END=2.3
MU=('Quirky_Dog',0)
def E_():
    R=[(0,0,0,boom,2.2),(0,0,.25,bruell,.5),(0,'aufgestanden',.25,boom,2.4),(1,'mama',0,boom,1.2),(1,'baby',0,lambda:bell(1.1),.35),(2,'ich',0,lambda:boing(.6),.7),
    (3,'versteckt',0,plopp,1),(3,'elf',0,lambda:bell(.8),.35),(3,'tischdecke',0,lambda:boing(.8),.8),(5,0,.25,boom,1.3),
    (6,'hundert',0,lambda:bell(1),.35),(6,'gegessen',0,klopf,2.4),(6,'lieferwagen',.42,boom,2.2),(6,'lieferwagen',.42,klopf,2.6),(6,'fast',0,boom,1),
    (7,'abputzen',0,klopf,1.8),(7,'wirklich',0,boom,2),(7,'gemacht',.1,boom,2),(7,'keinen',0,runter,.5),
    (8,'geniest',0,boom,2.6),(8,'geniest',.05,lambda:boing(1),.8),(9,'weg',0,plopp,1.1),(9,'und',0,boom,2),(9,'mich',0,grusel,.3),
    (10,0,0,boom,1.4),(10,'zehn',0,glocke,.5),(11,'abgeleckt',-.4,lambda:boing(.9),1.2),(11,'abgeleckt',.25,plopp,1.4),(11,'baby',0,lambda:bell(1.2),.5),
    (12,'stadt',0,boom,1.6),(12,'gekündigt',.1,runter,.5),(13,0,0,plopp,1),(13,'willst',.1,lambda:bell(1.1),.4),(14,'langsam',0,grusel,.25),(15,'drei',0,boom,2),(16,0,0,boom,1.2),(16,'geblinzelt',.1,klopf,2.6),(16,'geblinzelt',.72,boom,2.6),(16,'geblinzelt',.72,grusel,.4),(16,'geblinzelt',1.05,plopp,1.4)]
    return R
def S_():
    senk(wo(8,0)-.1,wo(8,'geniest'),.3);senk(wo(8,'geniest'),wo(9,0),.1);senk(wo(9,'und'),wo(11,0)-.1,.0);senk(wo(14,0)-.1,end+4,.0)
    spannung(14,0)
