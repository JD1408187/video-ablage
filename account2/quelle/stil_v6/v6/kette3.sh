cd /tmp/claude-0/s/024463949488/scratchpad; export HF_HUB_OFFLINE=1; P=$1
# bis Seil komplett: naechste Folge beginnt im Protokoll (oder Prozess endet)
while kill -0 $P 2>/dev/null && ! grep -q "^stoepsel" v6/log_y.txt; do sleep 5; done
kill $P 2>/dev/null; sleep 4; date +%T
qv/bin/python v6/rollen_n.py seil 2>&1 | grep -E " Hz |FERTIG|Error"
for k in ei2 seil; do qv/bin/python v6/mix.py $k 2>&1 | grep -vi "warn" | tail -30 | cut -c1-260; done
date +%T; bash v6/fertig.sh ei2 4 2>&1 | tail -6; bash v6/check.sh ei2; date +%T; echo KETTE3 FERTIG
