GAP={0:.2,1:.3,2:.3,3:.3,4:.3,5:.35,6:.3,7:.3,8:.35,9:.4,10:.45,11:.2}
END=2.3
MU=('Eigen_2account',0)
def E_():
    return [(0,'zehn',0,lambda:klopf(120),1.4),(1,'chef',0,grusel,.12),(1,'jetzt',0,boom,1.3),(2,'unbezahlt',0,lambda:klopf(110),1.8),(3,'30',0,lambda:bell(1.2),.4),(4,'minuten',0,lambda:bell(1.5),.4),(4,'nie',0,plopp,1.2),(5,0,.6,boom,1.2),(6,'20',.3,lambda:bell(1),.4),(7,0,.72,boom,2.4),(7,'fünfzig',.1,lambda:bell(1.3),.45),(9,0,0,grusel,.13),(9,'es',0,boom,1.8),(10,0,.2,boom,1.4),(11,'zeit',.4,lambda:bell(.6),.4)]
def S_():
    senk(wo(7,0)+.72,wo(7,0)+1.1,.25,.05)
    senk(wo(8,0)-.05,wo(8,'nur')-.1,.35,.08)
