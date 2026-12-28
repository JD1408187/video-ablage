GAP={0:.25,1:.3,2:.35,3:.35,4:.35,5:.4,6:.3,7:.35,8:.6,9:.4,10:.4,11:.35,12:.2}
END=2.4
MU=('Eigen_2account',0)
def E_():
    return [(1,0,.55,boom,2.2),(1,'die',0,lambda:bell(1.4),.4),(2,'gehaltserhöhung',0,lambda:bell(1.2),.4),(2,'zwei',.35,plopp,1.2),(3,'immer',.95,boom,2.2),(5,'ich#3',0,lambda:klopf(110),1.6),(6,'pleite',0,boom,2.2),(7,0,.4,boom,1.4),(7,'millionäre',0,lambda:klopf(100),2),(9,'meine',0,lambda:bell(1),.4),(10,'matratze',0,lambda:bell(1.4),.45),(12,0,-.05,lambda:bell(.7),.35)]
def S_():
    senk(wo(8,0)-.1,wo(9,'meine')-.1,.35,.1)
