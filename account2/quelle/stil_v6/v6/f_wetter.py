GAP={0: 0.25, 1: 0.3, 2: 0.3, 3: 0.3, 4: 0.3, 5: 0.3, 6: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,boom,1.3),(1,0,.1,plopp,1),(1,'ich',.1,plopp,1),(2,0,.1,klopf,1),(3,0,.3,plopp,1),(3,'über',.05,lambda:bell(1.4),0.4),(4,'darf',0,plopp,1.1),(5,0,.05,lambda:bell(1.5),0.45),(6,0,.1,plopp,1),(6,'und',.15,klopf,1),(6,'null',0,lambda:bell(1.8),0.45)]
def S_():
    senk(wo(4,'darf'),wo(5,0),.35,.2)
