GAP={0:.2,1:.25,2:.35,3:.4,4:.45,5:.35,6:.35,7:.35,8:.45,9:.55}
END=2.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,lambda:bell(1),.6),(1,0,.35,plopp,1),(1,'aber',.5,lambda:bell(1.3),.8),(2,0,.7,lambda:bell(1.6),.7),(3,'und',.75,boom,1.1),(4,'das#2',.4,klopf,1.3),(5,'und',.1,plopp,1),(5,'und',.28,plopp,1),(5,'und',.46,plopp,1),(10,0,0,glocke,.5)]
def S_():
    senk(wo(3,0),wo(4,0),.45,.25);senk(wo(7,'dann'),wo(10,0)-.2,.4,.3)
