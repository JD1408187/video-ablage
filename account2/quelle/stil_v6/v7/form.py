# Kindlichkeit: Tonhoehe und Formanten (kurzer Vokaltrakt = Kind)
import parselmouth as pm,numpy as np,librosa,sys
def form(x,sr,mx=6500):
    s=pm.Sound(np.asarray(x,float),sr);p=s.to_pitch(0.01,75,600);f=s.to_formant_burg(0.01,5,mx,.025,50);h=[];F=[]
    for t in p.xs():
        q=p.get_value_at_time(t)
        if q==q:
            h.append(q);v=[f.get_value_at_time(i,t) for i in(1,2,3,4)]
            if all(a==a for a in v):F.append(v)
    F=np.median(np.array(F),0);return round(float(np.median(h))),[int(a) for a in F],round(float(np.mean([35000/4/F[i]*(2*i+1) for i in(2,3)])),1)
if __name__=='__main__':
    for a in sys.argv[1:]:
        x,sr=librosa.load(a,sr=24000,duration=40);print(a,*form(x,sr))
