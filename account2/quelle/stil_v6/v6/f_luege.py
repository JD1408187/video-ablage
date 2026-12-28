GAP={0:.15,1:.15,2:.3,3:.35,4:.2,5:.25,6:.2,7:.25,8:.3,9:.15,10:.3,11:.55}
END=1.8
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.75,plopp,1.3),(0,0,1.4,plopp,1.3),(4,'gerne',.0,plopp,1),(5,'direkt',.3,boom,1.3),(8,0,.5,lambda:klopf(110),1.5),(8,'vor',.5,boom,1.2),(9,'mit',.1,plopp,1),(10,0,0,lambda:bell(.7),.7),(12,0,0,plopp,1.4)]
def S_():
    senk(wo(12,0)-.5,wo(12,0)+.1,.2,.1)
