import sys,os,torch,numpy as np,soundfile as sf
sys.path[:0]=['v4','v5'];from texte import F;from mess import mess
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);H='/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/';m=Qwen3TTSModel.from_pretrained(H+os.listdir(H)[0],device_map='cpu',dtype=torch.float32)
J='Ein etwa zehnjähriger Junge, helle natürliche Kinderstimme, akzentfreies Hochdeutsch, klare Studioaufnahme. '
D={'l':J+'Stolz, frech und ganz selbstverständlich.','k':J+'Ruft begeistert und staunend nach seiner Mutter.','j':J+'Verzweifelt und ängstlich, ruft um Hilfe, fast weinend.','r':'Älterer Mann mit sehr tiefer, warmer, brummiger Stimme, gutmütiger Riese, spricht langsam und freundlich. Akzentfreies Hochdeutsch.','h':'Mann mit tiefer, leiser, unheimlicher Flüsterstimme, langsam und bedrohlich, ganz nah am Mikrofon. Akzentfreies Hochdeutsch.','b':'Älterer Mann um sechzig, Bürgermeister, erschrocken und hektisch, zitternde tiefe Stimme, drängend. Akzentfreies Hochdeutsch.','m':'Frau um vierzig, warme sanfte Mutterstimme, leise nachdenklich mit unheimlichem Unterton, wie ein geheimer Gedanke. Akzentfreies Hochdeutsch.'}
C=[D['m'],D['b'].replace('erschrocken und hektisch, zitternde','ernste, ruhige').replace('drängend','langsam'),D['h']]
def nimm(t,d,o):
    if os.path.exists(o):return
    b=None
    for s in(5,6):
        torch.manual_seed(s);w,sr=m.generate_voice_design(text=t,language='German',instruct=d,max_new_tokens=110);r=mess(w[0],sr);k=r['sprache']+.5*r['gesamt'];print(o,s,round(len(w[0])/sr,1),'s',round(r['hoehe']),'Hz',round(k,2),flush=True)
        if b is None or k>b[0]:b=(k,w[0],sr)
    sf.write(o,b[1],b[2])
for v in('kraft','automat','kopf','geld','knopf','zwoelf'):
    for i,(w,l) in enumerate(F[v]):
        if w=='c':[nimm(l,d,f'v5/c_{v}_{i:02d}_{q}.wav') for q,d in enumerate(C)]
        elif w!='n':nimm(l,D[w],f'v5/c_{v}_{i:02d}.wav')
print('ROLLEN FERTIG')
