GAP={0: 0.25, 1: 0.25, 2: 0.3, 3: 0.3, 4: 0.3, 5: 0.3, 6: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,boom,1.3),(1,0,.1,klopf,1),(1,'für',.05,lambda:bell(1.6),0.35),(2,0,.3,plopp,1),(2,'er',0,plopp,1.1),(3,0,.05,klopf,.9),(3,0,1.1,boom,2),(4,0,.1,plopp,1),(4,0,.45,plopp,1),(4,0,.7,plopp,1),(4,'die',.1,klopf,1.3),(5,0,.05,boom,1.1),(5,'und',.1,lambda:bell(1.4),0.4),(6,0,.05,lambda:bell(1.2),0.45),(6,'er',0,boom,1.2)]
def S_():
    senk(wo(4,0),wo(4,'die'),.3,.2)
