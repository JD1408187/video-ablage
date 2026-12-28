GAP={0:.12,1:.2,2:.25,3:.15,4:.35,5:.55,6:.2,7:.15,8:.35,9:.2,10:.2,11:.3}
END=2.2
MU=('Eigen_2account',0)
def E_():
    return [(1,'und',.35,plopp,1),(2,0,.9,lambda:bell(1),.6),(5,'bremsen',.35,boom,1.6),(6,0,.3,lambda:bell(.6),1),(7,'und',.35,plopp,1),(12,0,0,lambda:bell(.8),.4)]
def S_():
    senk(wo(5,'bremsen')+.3,wo(6,0)+.3,.25,.12);senk(wo(12,0),wo(12,0)+2.4,.5,.3)
