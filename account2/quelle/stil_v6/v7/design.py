import sys,os,torch,soundfile as sf,re,difflib,librosa,numpy as np
sys.path[:0]=['v4','v5','v7'];from mess import mess;from form import form
from qwen_tts import Qwen3TTSModel;from faster_whisper import WhisperModel
torch.set_num_threads(4);H='/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/';m=Qwen3TTSModel.from_pretrained(H+os.listdir(H)[0],device_map='cpu',dtype=torch.float32);W=WhisperModel('small',compute_type='int8',cpu_threads=4)
T='In dieser Stadt müssen wir alle zusammen ein riesiges Ei warm halten. Mein Papa misst jede Stunde Fieber. Und meine Oma strickt dem Ei einen Schal. Ich heiße Ben. Und gestern hat es zurückgeklopft.'
D={'a':'Ein achtjähriger Junge erzählt eine Geschichte. Echte, helle, kindliche Stimme eines kleinen Jungen, ganz natürlich, trocken und selbstverständlich, zügiges Tempo. Akzentfreies Hochdeutsch, klare Studioaufnahme, nah am Mikrofon.',
'b':'A real 8-year-old German boy telling a crazy story in a completely matter-of-fact, deadpan way. Bright small child voice, natural kid pronunciation, lively pace, close microphone, clean studio recording. Not an adult imitating a child.',
'c':'Kinderstimme, Junge, sieben Jahre alt, hohe, helle, niedliche Stimme, ein wenig frech, erzählt aufgeregt und schnell. Klingt wie ein echtes Kind in einem Hörspiel. Klare Studioaufnahme.'}
N=lambda q:re.sub(r'[^a-zäöüß]','',q.lower())
for s in(1,2,3):
    for k in D:
        if os.path.exists(f'v7/d_{k}{s}.wav'):continue
        torch.manual_seed(s*7);x,sr=m.generate_voice_design(text=T,language='German',instruct=D[k],max_new_tokens=230);x=x[0];o=f'v7/d_{k}{s}.wav';sf.write(o,x,sr);r=mess(x,sr);y=librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000)
        print(o,round(len(x)/sr,1),'s',r,form(x,sr),round(difflib.SequenceMatcher(None,N(T),N(' '.join(q.text for q in W.transcribe(y,language='de')[0]))).ratio(),2),flush=True)
print('DESIGN FERTIG')
