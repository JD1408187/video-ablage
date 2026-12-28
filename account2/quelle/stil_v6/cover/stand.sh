# stand.sh <key> <szene> <anteil> : Standbild ohne Untertitel fuer das Titelbild -> p6/pv/<key>cov_NN_f.jpg
cd /tmp/claude-0/s/024463949488/scratchpad/p6; cp b_$1.js b_$1cov.js
python3 - $1 <<'P'
import json,sys
k=sys.argv[1];d=json.load(open(f'kt_{k}.json'))
d['words']=[]
if 'lw' in d:d['lw']=[[] for _ in d['lw']] if isinstance(d['lw'],list) else d['lw']
d['abo']=999;json.dump(d,open(f'kt_{k}cov.json','w'))
P
timeout 90 node rk.js $1cov prev $2 $(($2+1)) $3 2>&1 | grep -iE "error" ; ls pv/$1cov_*
