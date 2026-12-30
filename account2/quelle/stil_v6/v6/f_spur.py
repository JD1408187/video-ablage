GAP={0:.2,1:.3,2:.2,3:.25,4:.3,5:.2,6:.2,7:.3,8:.25,9:.3,10:.3,11:.35}
END=1.5
MU=('Eigen_2account',0)
def E_():
    return [(0,'rot',.1,boom,1.2),(1,0,.3,plopp,1),(3,'mitten',0,plopp,.9),(4,'und',.1,boom,1.5),(5,0,.05,klopf,1.2),(5,0,.5,klopf,1.2),(5,0,.95,klopf,1),(8,0,.4,boom,1.9),(8,'da',0,plopp,1),(11,'meine',.15,boom,1.7),(12,0,.6,lambda:bell(1.2),0.42)]
def S_():
    senk(wo(7,'und'),wo(8,0)+.35,.35,.2)
