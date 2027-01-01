GAP={0: 0.25, 1: 0.3, 2: 0.3, 3: 0.3, 4: 0.3, 5: 0.3, 6: 0.3, 7: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.05,plopp,1),(0,0,.68,boom,1.6),(0,0,.95,boom,1.2),(0,0,1.25,boom,1.1),(1,'ich',0,plopp,1),(1,'das',.1,klopf,1),(2,'mein',0,plopp,1),(3,0,.1,boom,1.3),(4,0,.4,plopp,1),(4,'ich',0,boom,1.1),(5,0,.35,lambda:bell(1.4),0.5),(6,0,.25,plopp,1.1),(7,'bin',0,plopp,1),(7,'jetzt',.05,boom,1.5),(7,'chef',.3,klopf,1)]
def S_():
    senk(wo(7,'bin'),wo(7,'jetzt'),.35,.2)
