import sys,os,time,re,difflib,torch,numpy as np,soundfile as sf,librosa
sys.path[:0]=['v5'];from mess import mess
from qwen_tts import Qwen3TTSModel;from faster_whisper import WhisperModel
torch.set_num_threads(4);H='/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/';m=Qwen3TTSModel.from_pretrained(H+os.listdir(H)[0],device_map='cpu',dtype=torch.float32);W=WhisperModel('small',compute_type='int8',cpu_threads=4)
D={'a':'Young man, around twenty, native German speaker, natural clear mid-range voice. Deadpan storyteller with dry humour: calm, matter-of-fact, completely serious about absurd things. Short sentences, each ending with a clear falling tone, light stress on the one funny word, quick steady pace. Close studio microphone, clean and full. Not excited, not an announcer.',
'b':'Sympathischer junger Mann Anfang zwanzig, klare, weiche, natürliche Stimme. Erzählt trocken und gelassen eine völlig verrückte Geschichte, als wäre sie ganz normal. Betont in jedem Satz genau ein wichtiges Wort, senkt am Satzende die Stimme, zügig und locker, fast ohne Pausen. Akzentfreies Hochdeutsch, sehr nahe am Mikrofon, volle Studioaufnahme.',
'c':'Late-teen boy, about eighteen, native German, bright but settled voice, friendly and a little cheeky. Narrates a viral animated short: conversational, dry wit, crisp articulation, brisk even tempo, subtle smile, confident falling endings. Clean, warm, close-mic recording. Never theatrical, never shouting.'}
T='In dieser Stadt müssen wir alle zusammen ein riesiges Ei warm halten. Mein Papa misst jede Stunde Fieber. Und meine Oma strickt dem Ei einen Schal. Seit vierzig Jahren. Sie ist fast halb rum. Ich heiße Ben. Und gestern hat es zurückgeklopft.'
N=lambda q:re.sub(r'[^a-zäöüß]','',q.lower().replace('40','vierzig'))
for s in(1,2,3):
  for k in D:
    t=time.time();torch.manual_seed(s*17);w,sr=m.generate_voice_design(text=T,language='German',instruct=D[k],max_new_tokens=260);x=w[0];sf.write(f'v6/d_{k}{s}.wav',x,sr);r=mess(x,sr);h=' '.join(q.text for q in W.transcribe(librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000),language='de')[0]);print(k,s,round(len(x)/sr,1),'s',{a:round(float(b),2) for a,b in r.items()},round(difflib.SequenceMatcher(None,N(T),N(h)).ratio(),2),round(time.time()-t),flush=True)
