import sys,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',device_map='cpu',dtype=torch.bfloat16 if len(sys.argv)>1 and sys.argv[1]=='bf' else torch.float32)
D={'a':'Junger Mann, etwa 18 Jahre, helle, leicht hohe Stimme. Erzählt wie ein beliebter YouTube-Shorts-Erzähler: locker, schnell, neugierig, verschmitzt, natürlich wie im echten Gespräch, mit lebendiger Betonung und kleinen Pausen vor Pointen. Akzentfreies Hochdeutsch, nahe am Mikrofon, trocken aufgenommen.',
'b':'Male, late teens, bright slightly high-pitched youthful voice, native German speaker. Casual fast-paced viral short-video storyteller, playful and deadpan funny, very natural and conversational, expressive intonation, close-mic studio recording, no announcer tone.'}
T='In dieser Stadt schwebt über jedem Kopf eine Zahl. Jedes Mal, wenn du lügst, geht sie hoch. Der Bäcker hat zwölf. Meine Lehrerin: dreihundert.'
for k in D:
  for s in(1,2,3):
    t=time.time();torch.manual_seed(s);w,sr=m.generate_voice_design(text=T,language='German',instruct=D[k],max_new_tokens=190);sf.write(f'v2/t_{k}{s}.wav',w[0],sr);print(k,s,round(len(w[0])/sr,1),'s in',round(time.time()-t),flush=True)
