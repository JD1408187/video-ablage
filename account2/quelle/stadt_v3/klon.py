import sys,time,torch,soundfile as sf
sys.path.insert(0,'v4');from texte import F
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(2)
m=Qwen3TTSModel.from_pretrained('/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/fd4b254389122332181a7c3db7f27e918eec64e3',device_map='cpu',dtype=torch.float32)
RT='In dieser Stadt schwebt über jedem Kopf eine Zahl. Jedes Mal, wenn du lügst, geht sie hoch. Der Bäcker hat zwölf. Meine Lehrerin: dreihundert.'
p=m.create_voice_clone_prompt(ref_audio='v2/t_b1.wav',ref_text=RT,x_vector_only_mode=False)
s=int(sys.argv[1])
for v in sys.argv[2:]:
    v,*ix=v.split(':');ix=[int(q) for q in ix[0].split(',')] if ix else range(len(F[v]))
    for i in ix:
        torch.manual_seed(s+i);w,sr=m.generate_voice_clone(text=F[v][i][1],language='German',voice_clone_prompt=p,max_new_tokens=150);sf.write(f'v4/{v}_{s}_{i:02d}.wav',w[0],sr);print(v,i,round(len(w[0])/sr,1),flush=True)
print('FERTIG',flush=True)
