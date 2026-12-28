cd /tmp/claude-0/s/024463949488/scratchpad; export HF_HUB_OFFLINE=1
while [ ! -f v6/seil.fertig ]; do sleep 5; done
qv/bin/python v6/sprech.py stoepsel tanz 2>&1 | grep -E "Punkte|=>|FERTIG|Error" | cut -c1-160
for k in stoepsel tanz; do echo "== $k"; qv/bin/python v6/mix.py $k 2>&1 | grep -E "Text|ENDE|Error" | cut -c1-260; bash v6/fertig.sh $k 4 2>&1 | tail -7 && bash v6/check.sh $k; TZ=Europe/Berlin date +%T; done
