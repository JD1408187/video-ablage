# stimme.sh <key...>: Stimme ohne Nebenlaeufer, vor Speichermangel geschuetzt
cd /tmp/claude-0/s/024463949488/scratchpad; echo -900 > /proc/$$/oom_score_adj
HF_HUB_OFFLINE=1 qv/bin/python v6/sprech.py "$@" 2>&1 | grep -aE --line-buffered "Punkte|=>|Error" > sp2.log
