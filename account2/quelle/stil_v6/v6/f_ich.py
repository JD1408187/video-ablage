GAP={0:.3,1:.35,2:.3,3:.35,4:.25,5:.3,6:.35,7:.35,8:.25,9:.4,10:.35}
END=1.6
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.05,lambda:bell(1.6),0.42),(1,0,.3,klopf,1.1),(1,'er',.2,plopp,1.1),(2,0,.3,plopp,1),(2,'und',.1,klopf,1.1),(3,0,.1,lambda:bell(1.3),0.3),(4,'und',.3,plopp,1),(5,'aber',.1,boom,1.6),(7,0,.1,boom,1.2),(8,'also',.35,lambda:bell(1.3),0.35),(9,0,.2,plopp,1.1),(10,'klingelte',0,lambda:bell(1.6),0.5),(11,0,.1,boom,1.6),(11,'seiner',.05,lambda:bell(1.4),0.45)]
def S_():
    senk(wo(5,'aber')+.8,wo(6,0)+.4,.35,.2)
