GAP={0:.25,1:.3,2:.35,3:.3,4:.3,5:.35,6:.35,7:.35,8:.3,9:.4,10:.4,11:.35}
END=1.6
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.15,plopp,1),(1,0,.3,plopp,1),(2,0,.1,boom,1.2),(3,0,.3,klopf,1),(5,'sie',.1,plopp,1.1),(6,0,.2,lambda:bell(1.3),0.35),(7,0,.4,klopf,1.3),(8,0,.2,boom,1.5),(9,'waren',0,plopp,1),(10,'heirate',0,lambda:bell(1.5),0.42),(12,0,.3,plopp,1.3)]
def S_():
    senk(wo(7,'da')-.1,wo(8,0)+.2,.35,.2)
