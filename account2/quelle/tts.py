import wave,json,numpy as np
from piper import PiperVoice, SynthesisConfig
v=PiperVoice.load('voice/t.onnx')
L={'gta':["Er hackt G T A sechs. Mit einem Fernseh-Stick!","Seinen Laptop hat die Polizei.","Also nimmt er den Hotelfernseher und sein Handy.","Neunzig geheime Videos landen im Netz!"],
'auto':["Ein Traktorbauer beschwert sich bei Ferrari: Deine Kupplung ist Schrott!","Ferrari soll gesagt haben: Bleib bei deinen Traktoren.","Also baut er selbst ein Auto. Sein Name: Lamborghini!"],
'licht':["So schnell ist Licht. In echt!","Zum Mond: eins Komma drei Sekunden.","Und bis zur Sonne?","Da müsstest du noch acht Minuten zuschauen!"],
'katze':["Eine Katze ist anders. Du hast fünf Sekunden!","Da ist sie! Hast du sie gefunden?"],
'ball':["Schafft er es in zehn Sekunden raus?"]}
D={}
for k,ls in L.items():
  D[k]=[]
  for i,t in enumerate(ls):
    f=f'tts/{k}{i}.wav'
    with wave.open(f,'wb') as w: v.synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=.88))
    with wave.open(f) as w: sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16)
    nz=np.where(abs(a)>400)[0];a=a[max(0,nz[0]-400):nz[-1]+1500]
    with wave.open(f,'wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(a.tobytes())
    D[k].append(round(len(a)/sr,2))
  print(k,D[k],round(sum(D[k]),2))
