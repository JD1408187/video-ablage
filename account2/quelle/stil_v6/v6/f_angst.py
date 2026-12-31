GAP={0:.3,1:.35,2:.35,3:.3,4:.35,5:.35,6:.4,7:.35,8:.35,9:.35,10:.45}
END=1.7
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.15,boom,1.2),(1,'huhn',.1,boom,1.6),(2,'mann',.3,klopf,1.2),(3,'deshalb',.2,plopp,1),(4,0,.35,lambda:bell(1.3),0.4),(4,'und',.1,boom,1.5),(5,'und',.2,klopf,1),(7,0,.1,plopp,1),(9,0,.1,lambda:bell(1.4),0.35),(10,'da',.1,boom,1.3),(10,'da',.75,boom,1.5),(11,0,.05,boom,1.9)]
def S_():
    senk(wo(5,0),wo(7,0),.4,.3);senk(wo(10,'da')-.1,wo(11,0),.35,.2)
