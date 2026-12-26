import sys,json,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/fd4b254389122332181a7c3db7f27e918eec64e3',device_map='cpu',dtype=torch.float32)
RT='In dieser Stadt schwebt über jedem Kopf eine Zahl. Jedes Mal, wenn du lügst, geht sie hoch. Der Bäcker hat zwölf. Meine Lehrerin: dreihundert.'
p=m.create_voice_clone_prompt(ref_audio='v2/t_b1.wav',ref_text=RT,x_vector_only_mode=False)
L=json.load(open('v2/lines.json'));s=int(sys.argv[1])
for i in (map(int,sys.argv[2:]) if len(sys.argv)>2 else range(len(L))):
    t=time.time();torch.manual_seed(s+i);w,sr=m.generate_voice_clone(text=L[i],language='German',voice_clone_prompt=p,max_new_tokens=150);sf.write(f'v2/s{s}_{i:02d}.wav',w[0],sr);print(i,round(len(w[0])/sr,1),'s in',round(time.time()-t),flush=True)
