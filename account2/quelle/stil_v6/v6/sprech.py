# sprech.py <folge...>: Erzaehlstimme in Absaetzen, mehrere Aufnahmen, die beste gewinnt
import sys,os,re,json,time,difflib,numpy as np,torch,soundfile as sf,librosa
sys.path[:0]=['v4','v5'];from texte import F;from mess import mess
from qwen_tts import Qwen3TTSModel;from faster_whisper import WhisperModel
torch.set_num_threads(4);R=json.load(open('v6/ref.json'))
B='/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/fd4b254389122332181a7c3db7f27e918eec64e3'
m=Qwen3TTSModel.from_pretrained(B,device_map='cpu',dtype=torch.float32);W=WhisperModel('small',compute_type='int8',cpu_threads=4)
p=m.create_voice_clone_prompt(ref_audio=R['wav'],ref_text=R['text'],x_vector_only_mode=False)
norm=lambda s:re.sub(r'[^\wäöüß]','',s.lower());Z={'1':'eins','2':'zwei','3':'drei','5':'fünf','10':'zehn','12':'zwölf','13':'dreizehn','20':'zwanzig','100':'hundert'}
def bloecke(v):
    b=[]
    for i,(w,l) in enumerate(F[v]):
        if w!='n':continue
        if b and b[-1][-1]==i-1 and sum(len(F[v][q][1]) for q in b[-1])+len(l)<190:b[-1].append(i)
        else:b.append([i])
    return b
def pruef(x,sr,t):
    r=mess(x,sr);y=librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000);s,_=W.transcribe(np.pad(y,(0,4000)),language='de')
    h=[Z.get(q,q) for q in map(norm,' '.join(q.text for q in s).split()) if q];n=[norm(q) for q in t.split()];k=difflib.SequenceMatcher(None,''.join(n),''.join(h)).ratio()
    pk=r['sprache']+.5*r['gesamt']-abs(12*np.log2(r['hoehe']/R['hoehe']))*.12+.03*min(r['melodie'],14)-max(0,.97-k)*12
    return pk,k,r,' '.join(h)
if __name__=='__main__':
    for v in sys.argv[1:]:
        for b in bloecke(v):
            t=' '.join(F[v][i][1] for i in b);best=None;o=f'v6/{v}_{b[0]:02d}'
            if os.path.exists(o+'.wav'):continue
            for s in(1,2,3,4,5):
                t0=time.time();torch.manual_seed(s*101+b[0]);w,sr=m.generate_voice_clone(text=t,language='German',voice_clone_prompt=p,max_new_tokens=int(len(t)*1.3)+40);x=w[0];q=pruef(x,sr,t)
                print(v,b,s,f'{len(x)/sr:.1f}s in {time.time()-t0:.0f}s Punkte {q[0]:.2f} Text {q[1]:.2f} Sprache {q[2]["sprache"]:.2f} Hoehe {q[2]["hoehe"]:.0f} Melodie {q[2]["melodie"]:.1f}',q[3] if q[1]<.97 else '',flush=True)
                if best is None or q[0]>best[0]:best=(q[0],x,sr,q)
                if s>=3 and best[3][1]>.96 and best[3][2]['sprache']>3.4 and abs(12*np.log2(best[3][2]['hoehe']/R['hoehe']))<2:break
            sf.write(o+'.wav',best[1],best[2]);json.dump(b,open(o+'.json','w'));print('  =>',o,round(best[0],2),flush=True)
    print('SPRECHER FERTIG')
