import sys,os,torch,numpy as np,soundfile as sf
sys.path[:0]=['v4','v5'];from texte import F;from mess import mess
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);H='/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/';m=Qwen3TTSModel.from_pretrained(H+os.listdir(H)[0],device_map='cpu',dtype=torch.float32)
J='Ein etwa zehnjähriger Junge, helle natürliche Kinderstimme, akzentfreies Hochdeutsch, klare Studioaufnahme. '
D={'o':'Älterer Mann um siebzig, raue, warme, tiefe Stimme. Sagt es ganz trocken, müde und ernst. Akzentfreies Hochdeutsch, klare Studioaufnahme, nah am Mikrofon.','v':'Mann um fünfundvierzig, tiefe, trockene, etwas müde Stimme. Fragt ganz ruhig und sachlich, nachdenklich, völlig ernst. Akzentfreies Hochdeutsch, klare Studioaufnahme, nah am Mikrofon.','l':J+'Stolz, frech und ganz selbstverständlich.','k':J+'Ruft begeistert und staunend nach seiner Mutter.','j':J+'Verzweifelt und ängstlich, ruft um Hilfe, fast weinend.','r':'Älterer Mann mit sehr tiefer, warmer, brummiger Stimme, gutmütiger Riese, spricht langsam und freundlich. Akzentfreies Hochdeutsch.','h':'Mann mit tiefer, leiser, unheimlicher Flüsterstimme, langsam und bedrohlich, ganz nah am Mikrofon. Akzentfreies Hochdeutsch.','b':'Älterer Mann um sechzig mit tiefer rauer Bassstimme, Bürgermeister. Ruft stolz und begeistert eine verrückte Idee aus, laut und überzeugt. Akzentfreies Hochdeutsch, klare Studioaufnahme.','m':'Frau um vierzig, klare warme weibliche Stimme, spricht deutlich, besorgt und geheimnisvoll. Akzentfreies Hochdeutsch, klare Studioaufnahme.'}
C=[D['m'],D['b'].replace('erschrocken und hektisch, zitternde','ernste, ruhige').replace('drängend','langsam'),D['h']]
import re,difflib,librosa;from faster_whisper import WhisperModel
W=WhisperModel('small',compute_type='int8',cpu_threads=4);N=lambda q:re.sub(r'[^a-zäöüß]','',q.lower())
Z={'o':(85,150),'v':(95,140),'b':(95,170),'m':(165,260),'r':(70,135),'h':(60,130),'l':(190,320),'j':(190,330),'k':(200,360)}
def nimm(t,d,o,w='h'):
    if os.path.exists(o):return
    b=None;lo,hi=Z[w]
    for s in range(11,17):
        torch.manual_seed(s);x,sr=m.generate_voice_design(text=t,language='German',instruct=d,max_new_tokens=110);x=x[0];r=mess(x,sr);y=librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000);h=' '.join(q.text for q in W.transcribe(np.pad(y,(0,6000)),language='de')[0]);k=difflib.SequenceMatcher(None,N(t),N(h)).ratio();f=r['hoehe'];ab=max(0,12*np.log2(lo/f),12*np.log2(f/hi));p=r['sprache']+.5*r['gesamt']-.25*ab-8*max(0,.97-k);print(o,s,round(len(x)/sr,1),'s',round(f),'Hz',round(p,2),h,flush=True)
        if b is None or p>b[0]:b=(p,x,sr,ab,k)
        if s>=12 and b[3]<.5 and b[4]>.96 and b[0]>4.8:break
    sf.write(o,b[1],b[2])
for v in sys.argv[1:]:
    for i,(w,l) in enumerate(F[v]):
        if w=='c':[nimm(l,d,f'v6/c_{v}_{i:02d}_{q}.wav','mbh'[q]) for q,d in enumerate(C)]
        elif w!='n':nimm(l,D[w],f'v6/c_{v}_{i:02d}.wav',w)
print('ROLLEN FERTIG')
