GAP={0:.1,1:.12,2:.12,3:.12,4:.25,5:.15,6:.3,7:.12,8:.35,9:.15,10:.15,11:.15,12:.25,13:.2}
END=2.2
MU=('Eigen_2account',0)
def E_():
    R=[(0,0,0,boom,1.6),(0,'tank',0,boom,1),(1,'boston',0,lambda:bell(.8),.35),(2,0,0,boom,1),(2,'undicht',.1,plopp,.9),(3,'eimern',0,plopp,.9),(4,'warnt',0,lambda:bell(1),.35),(4,'die',.25,plopp,1),(5,'braun',0,klopf,1.4),
    (6,'knallt',0,boom,3),(7,0,0,boom,1.6),(7,'schneller',0,plopp,.8),(8,0,0,glocke,.45),(9,'bombe',0,plopp,1),(10,'sechs',0,klopf,1.8),(10,'gericht',0,klopf,1.8),(10,'zahlen',0,lambda:bell(1.1),.45),
    (11,0,0,plopp,1),(12,'tropft',.1,plopp,1),(13,'überstreichen',.7,lambda:boing(.6),.7)]
    return R
def S_():
    senk(wo(4,'und'),wo(5,0),.5);senk(wo(6,0),wo(6,'knallt')-.05,.3,.05);senk(wo(8,0),wo(9,0)-.1,.25)
