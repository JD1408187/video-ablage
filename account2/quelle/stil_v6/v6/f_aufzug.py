GAP={0: 0.25, 1: 0.25, 2: 0.3, 3: 0.3, 4: 0.35, 5: 0.3, 6: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,boom,1.4),(1,0,.1,plopp,1),(1,'und',.05,lambda:bell(1.5),0.38),(2,0,.1,plopp,1),(3,0,.1,klopf,1),(3,0,.35,klopf,1),(3,0,.6,klopf,1),(3,'neun',.1,boom,1.1),(4,0,.05,boom,1.2),(4,'bin',-.1,plopp,1.1),(5,0,.1,klopf,1.2),(6,'aufzug',-.05,lambda:bell(1.5),0.55)]
def S_():
    senk(wo(4,'bin')-.1,wo(5,0),.35,.2)
