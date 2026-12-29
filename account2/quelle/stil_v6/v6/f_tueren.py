GAP={0:.25,1:.3,2:.25,3:.3,4:.5,5:.45,6:.4,7:.4,8:.3,9:.35,10:.3,11:.25}
END=1.5
MU=('Eigen_2account',0)
def E_():
    return [(0,'und',.1,lambda:bell(1.2),0.39),(1,0,.2,klopf,1),(1,'mehr',0,lambda:bell(1),0.39),(2,'dann',.4,lambda:bell(1.4),0.33),(5,0,.1,klick,1.2),(5,0,.4,klick,1.2),(7,'klopfte',0,klopf,1.8),(7,'klopfte',.3,klopf,1.8),(7,'klopfte',.6,klopf,1.8),(9,'klinke',0,klick,1.5),(10,0,.1,lambda:bell(.8),0.45),(12,'geklingelt',0,lambda:bell(1.5),0.59),(12,'geklingelt',.28,lambda:bell(1.15),0.59)]
def S_():
    senk(wo(4,'die'),wo(6,0),.3,.2);senk(wo(6,'nur'),wo(8,0),.25,.15)
