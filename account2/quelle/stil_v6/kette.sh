cd /tmp/claude-0/s/024463949488/scratchpad
for k in "$@"; do qv/bin/python v6/mix.py $k 2>&1 | tail -1; bash warte.sh $k; bash score/abnahme.sh $k; bash cover/anhang.sh $k; echo "KETTE $k"; done
