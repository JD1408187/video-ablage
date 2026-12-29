GAP={0:.25,1:.3,2:.3,3:.3,4:.3,5:.35,6:.4,7:.4,8:.3,9:.3,10:.4,11:.3}
END=1.5
MU=('Eigen_2account',0)
def E_():
    return [(0,'und',.2,lambda:bell(1.4),0.39),(1,0,.65,klopf,1.2),(2,'und',.15,plopp,1),(3,'krone',0,lambda:bell(1),0.39),(5,'geh',.1,klick,1.2),(5,'geh',.5,klick,1.2),(6,'kein',0,boom,1),(8,'aus',0,plopp,1.5),(9,0,.05,klopf,.9),(9,0,.35,klopf,.9),(9,0,.68,klopf,.9),(10,'gewonnen',0,lambda:bell(1.5),0.45),(10,'aber',.5,plopp,1.3),(11,'krone',.05,boom,1.1),(12,0,.1,lambda:bell(1.2),0.39)]
def S_():
    senk(wo(7,'aber'),wo(8,'aus'),.3,.2)
