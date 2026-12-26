GAP={0:.1,1:.12,2:.35,3:.12,4:.12,5:.12,6:.22,7:.1,8:.4,9:.3,10:.2,11:.15,12:.25,13:.15,14:.45}
END=2.6
MU=('Quirky_Dog',0)
def E_():
    R=[(0,0,0,boom,1.6),(0,'keiner',0,boom,1.2),(1,'straßburg',0,lambda:bell(.8),.35),(2,'einzigen',0,plopp,.9),(3,'tag#2',0,runter,.4),(4,'dreißig',0,lambda:bell(1),.35),(5,'was',0,plopp,1),(5,'gegen',0,plopp,.8),
    (6,0,0,boom,1.8),(7,'bühne',0,klopf,2.2),(7,'bühne',.24,klopf,2.2),(7,'bühne',.48,klopf,2.4),(7,'musiker',0,lambda:bell(1.1),.35),(9,'vierhundert',0,boom,2.8),
    (10,'zusammen',0,boom,1.6),(10,'gestorben',0,glocke,.4),(11,0,0,plopp,1),(11,'tanzen',.1,lambda:bell(1.1),.4),(12,'heiligen',0,glocke,.35),(12,'auf',0,plopp,1.2),(13,'warum',0,grusel,.15),(14,'fuß',.1,plopp,.8),(15,'gerade',.6,lambda:boing(.6),.7)]
    return R
def S_():
    senk(wo(2,'ohne')-.05,wo(3,0),.0,.05);senk(wo(5,0),wo(6,0),.5);senk(wo(8,0),wo(9,0)-.05,.12,.05);senk(wo(10,0),wo(11,0)-.1,.25);senk(wo(12,'auf'),wo(14,0),.0,.05)
