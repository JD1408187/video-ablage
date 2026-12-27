# abnahme.sh <key> : Laenge, Bilder, schwarze Stellen, Bogen, Messwerte
cd /tmp/claude-0/s/024463949488/scratchpad; k=$1; v=buf/$k.mp4
python3 - $k <<'P'
import json,sys;k=sys.argv[1];d=json.load(open(f'p6/kt_{k}.json'));L=d.get('w') or d.get('worte') or next(v for v in d.values() if isinstance(v,list) and v and isinstance(v[0],list) and len(v[0])==3 and isinstance(v[0][2],str));json.dump(L,open(f'score/w_{k}.json','w'))
P
(ffmpeg -hide_banner -i $v -vf "scale=180:-1,blackdetect=d=0.05:pix_th=0.06" -an -f null - 2>&1 | grep -c black_start) &
qv/bin/python score/messen.py $v score/w_$k.json score/u_$k.json &
ffmpeg -v error -y -i $v -vf "fps=1,scale=216:-1,tile=10x4" -frames:v 1 score/bogen_$k.jpg & wait; cat score/u_$k.json
