GAP={0:.12,1:.12,2:.25,3:.12,4:.15,5:.15,6:.2,7:.15,8:.3,9:.55,10:.12,11:.3,12:.2}
END=2.4
MU=('Eigen_2account',0)
def E_():
    R=[(0,0,0,boom,1.8),(0,'riesigen',0,knack,1.6),(1,'stein',0,klopf,1.4),(1,'bauen',.42,lambda:klopf(120),2.4),(2,0,.3,knack,1.5),(2,'fallen',0,runter,.4),(3,'niesen',0,plopp,.8),(4,'wäscheleine',0,lambda:bell(1),.35),
    (5,'drillinge',0,plopp,1),(5,'drillinge',.22,plopp,1),(5,'drillinge',.44,plopp,1),(6,0,0,lambda:bell(.9),.35),(6,'drei#2',0,boom,1.2),(7,'leicht',0,klopf,1.4),(7,'wackelt',0,knack,2),
    (8,'langsam',0,grusel,.18),(9,'niesen',.05,boom,2.8),(10,0,0,boom,1.8),(10,0,.1,knack,2),(10,'fest',0,lambda:boing(.6),.6),(11,'nachbarturm',.1,boom,3),(11,'nachbarturm',.1,lambda:klopf(90),3),(11,'stehen',0,lambda:bell(1.1),.4),(12,0,0,plopp,1),(12,'schwanger',.35,lambda:bell(.8),.45),(12,'schwanger',.35,boom,1.4)]
    return R
def S_():
    senk(wo(8,0),wo(9,0),.4);senk(wo(9,0),wo(9,'niesen')-.03,.1,.05)
