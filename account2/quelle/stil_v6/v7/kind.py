import parselmouth as pm,soundfile as sf,sys;from parselmouth.praat import call
sys.path.insert(0,'v7');from form import form
import librosa
for o,q,fo,h in(('K4','b2',1.14,285),):
    s=pm.Sound(f'v7/d_{q}.wav');r=call(s,'Change gender',100,500,fo,h,1.0,1.0);x=r.values[0];x=x/abs(x).max()*.8;sf.write(f'v7/{o}.wav',x,int(r.sampling_frequency));print(o,form(x,int(r.sampling_frequency)))
