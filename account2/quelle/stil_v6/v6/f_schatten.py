GAP={0: 0.25, 1: 0.3, 2: 0.3, 3: 0.3, 4: 0.3, 5: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,boom,1.2),(0,'was',.1,klopf,1.1),(0,'was',.5,klopf,1.1),(1,0,.1,plopp,.9),(1,'wirft',.1,boom,1.4),(1,'fenster',.1,lambda:bell(1.7),0.4),(2,'guten',0,plopp,1.1),(3,0,.15,lambda:bell(1.4),0.42),(4,0,.05,boom,1.2),(5,0,.1,klopf,1.2),(5,0,.3,klopf,1.2),(5,'da',.05,plopp,1),(5,'streiten',0,boom,1.2)]
def S_():
    senk(wo(4,'er'),wo(5,0),.35,.2)
