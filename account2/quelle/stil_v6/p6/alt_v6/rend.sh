# rend.sh <folge> <prozesse>: rendert in Teilen, wiederholt fehlende Teile, prueft die Bildzahl
cd "$(dirname "$0")"; v=$1; n=${2:-4}; E=$(node -p "Math.round(JSON.parse(require('fs').readFileSync('kt_$v.json')).end*${FP:-60})"); m=$((n*4)); q=$(((E+m-1)/m))
[ -z "$WEITER" ] && rm -f teile/${v}_*.mp4
zahl(){ ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$1" 2>/dev/null; }
offen(){ for i in $(seq 0 $((m-1))); do a=$((i*q)); b=$((a+q)); [ $b -gt $E ] && b=$E; [ "$(zahl teile/$(printf '%s_%05d' $v $a).mp4)" = "$((b-a))" ] || echo $a $b; done; }
for r in 1 2 3; do L=$(offen); [ -z "$L" ] && break; echo "Runde $r: $(echo "$L" | wc -l) Teile"; echo "$L" | xargs -P $n -L1 node rk.js $v v; done
[ -n "$(offen)" ] && { echo "FEHLER $v: Teile fehlen: $(offen | tr '\n' ' ')"; exit 1; }
for i in $(seq 0 $((m-1))); do printf "file 'teile/%s_%05d.mp4'\n" $v $((i*q)); done > l_$v.txt
ffmpeg -v error -y -f concat -i l_$v.txt -c:v libx264 -crf 18 -preset fast -pix_fmt yuv420p bild_$v.mp4
for k in ohne musik; do ffmpeg -v error -y -i bild_$v.mp4 -i ak_${v}_$k.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-12.6:TP=-1.5,aresample=44100 -ac 2 -c:a aac -b:a 192k -movflags +faststart -shortest f_${v}_$k.mp4; done; echo "$v FERTIG $E $(zahl f_${v}_ohne.mp4)"
