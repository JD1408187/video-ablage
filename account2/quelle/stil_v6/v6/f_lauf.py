GAP={0:.25,1:.2,2:.25,3:.35,4:.35,5:.35,6:.2,7:.3,8:.25,9:.35,10:.3}
END=2.2
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.05,lambda:bell(1),.5),(2,0,.9,lambda:bell(1.3),.7),(4,'und',.3,tick,1),(4,'und',.8,tick,1),(5,0,.05,klopf,1.3),(6,0,.1,klick,1),(6,0,.55,klick,1),(7,0,.3,plopp,1),(9,0,.9,glocke,.5),(11,0,0,lambda:bell(1),.5),(11,'sechs',.4,plopp,1),(11,'sechs',.85,plopp,1)]
def S_():
    senk(wo(5,0),wo(6,0),.45,.25);senk(wo(10,0),wo(11,0),.45,.25)
