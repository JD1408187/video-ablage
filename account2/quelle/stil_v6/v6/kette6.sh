cd /tmp/claude-0/s/024463949488/scratchpad; export HF_HUB_OFFLINE=1
while pgrep -f "v6/kette5.sh" >/dev/null; do sleep 5; done
for a in 00000 00146 00584 00730 01460 01606; do rm -f p6/teile/seil_$a.mp4; done
WEITER=1 bash v6/fertig.sh seil 4 && bash v6/check.sh seil
ffmpeg -v error -y -i buf/seil.mp4 -vf "fps=0.52,scale=216:-1,tile=8x5" -frames:v 1 p6/pv/f_seil.jpg; TZ=Europe/Berlin date +%T
