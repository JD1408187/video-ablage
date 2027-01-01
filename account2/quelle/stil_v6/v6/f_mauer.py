GAP={0: 0.25, 1: 0.3, 2: 0.3, 3: 0.25, 4: 0.35, 5: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,boom,1.3),(0,'streit',.05,boom,1),(1,0,.1,klopf,1),(1,'meine',.2,klopf,.8),(2,0,.05,plopp,1.2),(3,0,.3,klopf,1),(4,'fiel',-.05,boom,2),(4,'fiel',.3,boom,1.5),(4,'fiel',.55,klopf,1.3),(5,0,.1,plopp,1),(5,'räumt',0,klopf,1.3),(5,'räumt',.3,klopf,1.3)]
def S_():
    senk(wo(3,'es'),wo(4,'fiel')-.1,.35,.2)
