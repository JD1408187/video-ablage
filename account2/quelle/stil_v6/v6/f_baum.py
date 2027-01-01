GAP={0: 0.25, 1: 0.3, 2: 0.3, 3: 0.3, 4: 0.35, 5: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.15,boom,1.3),(0,0,.55,plopp,1.1),(0,0,.9,plopp,1.1),(1,0,.6,lambda:bell(1.7),0.35),(1,'jetzt',.1,plopp,1),(2,0,.8,boom,1),(2,'mit',.2,plopp,1),(3,0,.05,lambda:bell(1.2),0.5),(3,0,.3,lambda:bell(1.35),0.5),(3,0,.55,lambda:bell(1.2),0.5),(3,'auf',.05,boom,1.2),(4,'drei',.05,klopf,1.2),(5,0,.05,boom,1.3),(5,'ok',-.05,plopp,1.3)]
def S_():
    senk(wo(4,'drei'),wo(5,0),.35,.2);senk(wo(5,'auf'),wo(5,'ok')+.3,.4,.2)
