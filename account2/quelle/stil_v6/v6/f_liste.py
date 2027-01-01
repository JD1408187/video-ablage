GAP={0: 0.25, 1: 0.25, 2: 0.3, 3: 0.25, 4: 0.25, 5: 0.3}
END=1.3
MU=('Eigen_2account',0)
def E_():
    return [(0,0,.1,boom,1.3),(1,'er',.1,plopp,1),(3,'da',.1,lambda:bell(1.2),0.5),(3,'da',.45,lambda:bell(.95),0.5),(4,'dann',.1,klopf,1),(4,'dann#2',.35,plopp,1.1),(5,'mit',0,klopf,.7),(5,'keller',0,klopf,.7),(5,'aufräumen',.2,lambda:bell(1.5),0.42)]
def S_():
    senk(wo(4,0),wo(4,'dann#2'),.35,.2)
