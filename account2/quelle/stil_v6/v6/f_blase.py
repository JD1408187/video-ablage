GAP={0:.12,1:.2,2:.12,3:.12,4:.2,5:.1,6:.3,7:.12,8:.12,9:.45,10:.3,11:.3,12:.2}
END=2.6
MU=('Eigen_2account',0)
def E_():
    return [(0,'kaugummiblase',-.25,lambda:boing(.7),.8),(1,'platzt',0,grusel,.15),(2,'gabel',.03,lambda:klopf(140),1.8),(2,'nadel',.03,lambda:klopf(150),1.8),(2,'kaktus',.03,lambda:klopf(120),2),(3,'spitze',0,lambda:bell(1.2),.35),(3,'tennisball',-.2,plopp,1.4),(4,0,.35,plopp,.8),(4,'keiner',.5,plopp,1),(5,'hund',.05,lambda:boing(.5),.6),(6,'aua',0,boom,2),(6,'aua',.02,lambda:boing(.6),.7),(7,'igel',0,plopp,1.4),(7,'igel',.03,lambda:bell(.8),.45),(8,'rollt',0,lambda:klopf(80),2),(8,'rollt',.3,lambda:klopf(85),2),(8,'genau',0,grusel,.18),(9,0,.1,boom,3.2),(9,0,.1,plopp,2.2),(9,'fallen',0,runter,.45),(10,'holt',0,runter,.0),(10,'macht',0,lambda:boing(.8),.8),(10,'neue',.1,lambda:bell(1.1),.5),(11,'hast',.1,lambda:bell(1),.4),(12,'schluckauf',0,boom,1.6),(12,'schluckauf',.0,plopp,1.6)]
def S_():
    senk(wo(8,'genau'),wo(9,0),.35);senk(wo(9,0),wo(9,0)+.09,.05,.03);senk(wo(10,'holt'),wo(10,'macht')-.05,.35,.05)
