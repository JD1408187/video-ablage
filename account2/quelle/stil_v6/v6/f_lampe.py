GAP={0:.3,1:.35,2:.3,3:.35,4:.35,5:.3,6:.35,7:.25,8:.35,9:.35,10:.45}
END=1.7
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,lambda:bell(1.4),0.38),(0,'sobald',.45,plopp,1.2),(2,'sein',.35,klopf,1.2),(3,'seit',.1,boom,1.3),(4,'da',.1,plopp,1),(4,'dann',.15,klopf,1),(5,'wegen',.1,plopp,1.1),(6,'taghell',-.2,boom,1.8),(7,'mein',.1,boom,1.3),(7,'mein',.5,boom,1.3),(9,0,.1,boom,1.3),(10,'jede',0,lambda:bell(1.4),0.38),(11,'toaster',.45,lambda:bell(1.2),0.55)]
def S_():
    senk(wo(6,0),wo(6,'taghell')-.2,.35,.2)
