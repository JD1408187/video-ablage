GAP={0:.25,1:.3,2:.3,3:.35,4:.25,5:.35,6:.3,7:.3,8:.35,9:.4,10:.4}
END=1.5
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.05,lambda:bell(1.6),0.42),(0,'fremden',0,plopp,1),(1,'fremder',0,plopp,1),(1,'fremde',0,klopf,1.1),(2,'wir',.05,boom,1.5),(3,0,.2,klopf,1),(3,0,.65,klopf,1),(4,'und',.3,lambda:bell(1.4),0.35),(5,'und',.1,boom,1.6),(6,'tausend',0,plopp,1),(7,0,.25,lambda:bell(1.2),0.4),(7,'also',.5,klopf,1.1),(8,'ich',.35,plopp,1),(10,'der',.1,boom,1.7),(11,'und',.1,plopp,1.2)]
def S_():
    senk(wo(9,'wem')-.1,wo(10,'der')+.05,.35,.2)
