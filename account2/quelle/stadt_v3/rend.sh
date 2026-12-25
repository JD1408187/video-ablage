# rend.sh <folge> <prozesse>: rendert in Teilen und setzt Bild und Ton zusammen
cd "$(dirname "$0")"; v=$1; n=${2:-4}; E=$(node -p "Math.round(JSON.parse(require('fs').readFileSync('kt_$v.json')).end*30)"); m=$((n*4)); q=$(((E+m-1)/m))
seq 0 $((m-1)) | xargs -P $n -I{} sh -c 'a=$(({}*'$q')); b=$((a+'$q')); [ $b -gt '$E' ] && b='$E'; node rk.js '$v' v $a $b'
for i in $(seq 0 $((m-1))); do printf "file 'teile/%s_%05d.mp4'\n" $v $((i*q)); done > l_$v.txt
ffmpeg -v error -y -f concat -i l_$v.txt -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p bild_$v.mp4
for k in ohne musik; do ffmpeg -v error -y -i bild_$v.mp4 -i ak_${v}_$k.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-12.6:TP=-1.5,aresample=44100 -ac 2 -c:a aac -b:a 192k -movflags +faststart -shortest f_${v}_$k.mp4; done; echo "$v FERTIG $E $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 f_${v}_ohne.mp4)"
