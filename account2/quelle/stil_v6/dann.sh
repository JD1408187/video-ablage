# dann.sh <vorher> <key>: wartet bis cover/probe_<vorher>.jpg neu ist (= vorheriges Video ganz fertig)
cd /tmp/claude-0/s/024463949488/scratchpad; while [ ! -e cover/probe_$1.jpg ]; do sleep 5; done; sleep 4; bash kette.sh $2
