GAP={0:.25,1:.35,2:.25,3:.3,4:.3,5:.35,6:.25,7:.35,8:.35,9:.35,10:.35,11:.25}
END=1.5
MU=('Eigen_2account',0)
def E_():
    return [(0,'und',.6,plopp,1),(1,'eilen',0,boom,1.4),(3,0,.3,klopf,1.2),(4,'zur',.2,plopp,1),(5,0,.35,plopp,1),(6,'nur',.05,klopf,1),(7,'t',0,lambda:bell(1.2),0.45),(8,'und',.15,lambda:bell(1),0.39),(9,'teilen',.1,boom,1.9),(11,0,.1,lambda:bell(1.3),0.39)]
def S_():
    senk(wo(8,'und'),wo(9,'teilen'),.35,.2)
