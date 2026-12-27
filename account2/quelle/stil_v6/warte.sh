# warte.sh <key>: wartet bis kein anderes Rendern laeuft, dann fertig.sh
cd /tmp/claude-0/s/024463949488/scratchpad
while ls p6/lauf_* >/dev/null 2>&1; do sleep 5; done; touch p6/lauf_$1; bash v6/fertig.sh $1 4 2>&1 | tail -15; rm -f p6/lauf_$1; TZ=Europe/Berlin date +%T
