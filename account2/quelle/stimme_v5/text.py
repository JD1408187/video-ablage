import sys,librosa,subprocess
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8')
for v in sys.argv[1:]:
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'p4/f_{v}_ohne.mp4','-ac','1','-ar','16000',f'v5/pr_{v}.wav']);y,_=librosa.load(f'v5/pr_{v}.wav',sr=16000);s,_=m.transcribe(y,language='de');print(v,' '.join(x.text.strip() for x in s))
