import sys,json,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(2);jobs=[a.split(':') for a in sys.argv[1:]]
m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice',device_map='cpu',dtype=torch.float32)
D={'tw':json.load(open('tw/lines.json')),'qw':[['Aiden',x] for x in json.load(open('qw/lines.json'))]}
for d,i,s in jobs:
    i=int(i);sp,t=D[d][i];torch.manual_seed(int(s));a=time.time();w,sr=m.generate_custom_voice(text=t,language='German',speaker=sp,max_new_tokens=130);sf.write(f'{d}/{"L" if d=="tw" else "Aiden"}_{i:02d}.wav',w[0],sr);print(d,i,round(len(w[0])/sr,2),'s in',round(time.time()-a),flush=True)
