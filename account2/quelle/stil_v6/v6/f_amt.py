GAP={0:.2,1:.3,2:.3,3:.3,4:.3,5:.35,6:.35,7:.4,8:.4,9:.35,10:.2}
END=2.4
MU=('Eigen_2account',0)
def E_():
    return [(0,'vom',.2,boom,1.6),(1,0,0,lambda:klopf(110),1.2),(2,'keiner',0,lambda:bell(1.2),.4),(3,'mein',.5,boom,2.2),(3,'außer',0,lambda:klopf(130),1.4),(4,0,0,lambda:bell(1.6),.3),(4,'lotto',0,lambda:bell(1.4),.45),(4,'ihr',.1,plopp,1.2),(5,'gestern',0,lambda:bell(1.2),.45),(6,'monster',-.2,boom,2.6),(6,'monster',0,bruell,.35),(7,'laut',0,bruell,.5),(8,'gemerkt',0,plopp,.8),(9,0,.1,lambda:bell(.9),.35),(10,0,0,lambda:klopf(110),1.8),(10,'40',0,boom,1.3)]
def S_():
    senk(wo(8,0)-.05,wo(8,'gemerkt')+.4,.35,.1)
