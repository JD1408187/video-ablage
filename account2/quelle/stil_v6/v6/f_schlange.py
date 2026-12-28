GAP={0:.15,1:.25,2:.22,3:.1,4:.22,5:.22,6:.22,7:.2,8:.35,9:1.6,10:.5,11:.2}
END=2.3
MU=('Eigen_2account',0)
def E_():
    return [(0,'schlange',-.2,boom,1),(1,'umsonst',0,lambda:bell(1.2),.4),(2,'geheiratet',0,lambda:bell(1),.45),(2,'scheiden',.05,boom,1.3),(3,0,.1,lambda:bell(1.4),.35),(4,'kredit',-.1,lambda:klopf(110),2),(4,'vier',.1,plopp,1.2),(5,'kaffee',-.1,lambda:bell(1.5),.4),(5,'stadt',-.3,plopp,1.2),(6,'geerbt',0,lambda:klopf(120),1.4),(7,'zwei',0,lambda:bell(.7),.35),(8,'nachbarn',0,grusel,.12),(9,'wir',.1,grusel,.14),(9,'kreis',0,boom,2.6),(10,'allen',0,lambda:klopf(130),1.2),(11,'frei',.35,lambda:bell(.6),.4)]
def S_():
    senk(wo(10,'keiner')+.55,wo(11,0)-.05,.4,.08)
