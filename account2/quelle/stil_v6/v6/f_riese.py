GAP={0:.12,1:.15,2:.2,3:.2,4:.12,5:.15,6:.12,7:.35,8:.2,9:.2,10:.25,11:.2}
END=2.4
MU=('Eigen_2account',0)
def E_():
    return [(0,'riesen',-.25,boom,1.2),(1,'keiner',.05,lambda:klopf(120),1.4),(2,'hunde',.05,lambda:boing(.4),.35),(3,'gehustet',0,boom,1.6),(3,'bauchnabel',-.1,lambda:boing(.6),.6),(4,'drei',0,lambda:bell(1),.35),(4,'sekunden',.1,lambda:bell(1.4),.45),(5,'gerda',0,plopp,.7),(6,'legt',.28,plopp,2.2),(7,0,.25,boom,2),(7,0,.25,lambda:boing(.7),.8),(8,0,0,grusel,.18),(8,0,.05,boom,2.4),(8,0,.5,boom,2),(8,'mund',0,boom,1.6),(9,'endlich',0,lambda:bell(1.2),.5),(10,'auge',.1,lambda:bell(1),.4),(11,'denn',.05,grusel,.12),(11,'klo',0,boom,2),(11,'klo',.05,lambda:boing(.7),.8)]
def S_():
    senk(wo(6,'legt'),wo(6,'legt')+.26,.2,.03);senk(wo(9,0)-.12,wo(9,'endlich'),.2,.05)
