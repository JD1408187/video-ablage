import sys,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/'+__import__('os').listdir('/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots')[0],device_map='cpu',dtype=torch.float32)
D={'x':'Junger Mann, Anfang zwanzig, warme, klare, männliche Stimme in mittlerer Lage. Erzählt einem Freund aufgeregt eine unglaubliche Geschichte: neugierig, spannend, flüssig und zügig, mit lebendiger Betonung und verschmitztem Unterton. Ganz natürlich wie im echten Gespräch, kein Werbesprecher. Akzentfreies Hochdeutsch, nahe am Mikrofon.',
'y':'Male storyteller in his mid twenties, native German speaker, warm natural baritone with a slight smile in the voice. Tells a mysterious and funny story to a friend, energetic but relaxed, confident quick pace, rich intonation, clear crisp studio microphone sound. Never robotic, never announcer-like.',
'z':'Teenager, etwa 17 Jahre, männlich, natürliche Stimme nach dem Stimmbruch, leicht rau und sympathisch. Erzählt begeistert und atemlos spannend wie ein beliebter YouTuber, echte Gefühle, staunend, frech, zügig. Akzentfreies Hochdeutsch, klare Studioaufnahme.'}
T='In dieser Stadt bekommt jeder an seinem zehnten Geburtstag eine Superkraft! Meine Schwester kann fliegen. Und mein Opa ist unsichtbar. Wir suchen ihn seit Dienstag. Heute werde ich zehn. Und die ganze Stadt guckt zu.'
for s in(1,2,3):
  for k in D:
    t=time.time();torch.manual_seed(s*11);w,sr=m.generate_voice_design(text=T,language='German',instruct=D[k],max_new_tokens=230);sf.write(f'v5/d_{k}{s}.wav',w[0],sr);print(k,s,round(len(w[0])/sr,1),'s in',round(time.time()-t),flush=True)
print('FERTIG')
