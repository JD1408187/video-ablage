GAP={0:.1,1:.2,2:.15,3:.25,4:.12,5:.25,6:.35,7:.45,8:.12,9:.35,10:.35,11:.15,12:.3,13:.5}
END=2.9
MU=('Quirky_Dog',0)
def E_():
    R=[(0,0,0,boom,1.4),(0,'riesiger',0,boom,1.2),(1,'niemals',0,boom,1.8),(2,'fünfzig',0,lambda:bell(.8),.3),(2,'drauf',0,lambda:boing(.5),.6),(3,'traktor',0,klopf,1.4),(3,'noch',0,plopp,1),(3,'zwei',0,klopf,2.6),(3,'zwei',.05,lambda:boing(.8),.8),
    (4,'regnet',0,lambda:bell(1.1),.3),(4,'erdbeere',0,lambda:bell(1.3),.35),(5,'badekappe',0,lambda:boing(.7),.8),(6,'ball',0,klopf,1.4),(6,'ball',.4,klopf,1.4),(6,'stöpsel',-.25,klopf,2.6),
    (7,'plopp',0,plopp,2.4),(7,'plopp',.05,boom,2.6),(8,0,0,boom,1.6),(8,'kühe',0,lambda:boing(.9),.7),(8,'onkel',0,plopp,1),(11,0,0,plopp,1),(11,'lande',.1,lambda:bell(1.1),.4),
    (12,'weg',0,runter,.5),(12,'glatt',0,lambda:boing(.6),.6),(13,0,0,boom,2),(13,'badewanne',0,lambda:bell(1),.45),(14,0,0,grusel,.25),(14,'licht',0,klick,2.2),(14,'licht',.02,boom,1.6),(14,'licht',1.3,boom,2.6),(14,'licht',1.5,plopp,1.3)]
    return R
def S_():
    senk(wo(6,'direkt'),wo(7,0),.3);senk(wo(7,0)-.05,wo(8,0)-.1,.05,.05);senk(wo(9,0),wo(11,0)-.1,.15);senk(wo(12,'und'),wo(13,0)-.1,.35);senk(wo(14,0)-.1,end+4,.0)
    spannung(14,0)
