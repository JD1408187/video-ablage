import sys,difflib,re,librosa;sys.path.insert(0,'v4');from texte import F
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8',cpu_threads=2);n=lambda s:re.sub(r'[^\wäöüß ]','',s.lower()).split()
h=' '.join(x.text for x in m.transcribe(librosa.load(sys.argv[2],sr=16000)[0],language='de')[0]);s=' '.join(l for _,l in F[sys.argv[1]])
print(round(difflib.SequenceMatcher(None,n(s),n(h)).ratio(),3));print(h)
