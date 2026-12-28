GAP={0:.2,1:.2,2:.25,3:.2,4:.3,5:.25,6:.3,7:.45,8:.35,9:.35,10:.35,11:.4,12:.35,13:.3,14:.35,15:.25,16:.35,17:.3,18:.35,19:.25}
END=2.6
MU=('Sneaky_Adventure',0)
def E_():
    R=[(0,0,0,boom,1.6),(0,'reißt',0,lambda:boing(.5),.5),(0,'weltall',-.1,runter,.4),(1,'niemand',0,boom,1.4),(1,'anfassen',0,klopf,2.4),(2,'nagt',0,knack,1.1),(2,'alles',.35,klopf,1.8),(3,'zählt',0,lambda:bell(.8),.25),(3,'fäden',.1,lambda:bell(1),.25),(3,'drei',0,boom,1.6),
    (4,'durch',0,klick,2.6),(4,'durch',.05,lambda:boing(.7),.6),(4,'keiner',0,grusel,.16),(5,0,0,plopp,1),(6,0,0,glocke,.5),(6,'mit',0,klopf,1.4),(6,'mit',.4,klopf,1.4),(6,'riesigen',0,klick,2.2),(7,0,-.05,boom,2.4),(8,0,0,klick,3),(8,0,.05,lambda:boing(.6),.7),(8,'ich',.3,klopf,2),
    (9,0,0,runter,.35),(11,'eiskalt',0,grusel,.22),(11,'jemand',0,boom,2.6),(12,0,0,boom,1.8),(12,'tag',0,boom,1.8),(12,'hunger',0,bruell,.45),(13,'nur',0,tick,1),(14,0,0,boom,1.2),(14,'schreien',0,bruell,.55),(15,0,0,boom,2.6),(15,0,.2,knack,1.6),(15,'noch',0,klick,2.8),(15,'dann',.25,klopf,2),(15,'weg',0,runter,.45),
    (16,'und',0,boom,2),(16,'mund',-.1,bruell,.6),(17,'wer',0,lambda:bell(1),.35),(17,'annagt',0,knack,1.2),(18,0,0,knack,2),(18,0,.12,klick,3),(18,'wir',0,lambda:bell(1.2),.4),(18,'frei',0,lambda:bell(1.6),.4),(19,0,0,runter,.3),(19,'hand',0,plopp,1.4),(20,'wohin',0,grusel,.12),(20,'folg',0,lambda:bell(1.3),.35)]
    return R
def S_():
    senk(wo(7,0)-.35,wo(8,0)-.1,.05,.05);senk(wo(9,'und'),wo(11,'das'),.25);senk(wo(11,'das'),wo(12,0),.1);senk(wo(17,0)-.1,wo(18,0),.15);senk(wo(18,0)-.02,wo(18,'wir')-.1,.0,.03)
