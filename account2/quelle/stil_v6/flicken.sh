# flicken.sh key szene... : einzelne Szenen neu rendern und in das fertige Video einsetzen (wenn die Teile schon geloescht sind)
cd /tmp/claude-0/s/024463949488/scratchpad; k=$1; shift; (cd p6; npx esbuild s_$k.js --bundle --outfile=b_$k.js --format=iife --log-level=warning)
[ -f p6/bild_${k}_vor.mp4 ] || cp p6/bild_$k.mp4 p6/bild_${k}_vor.mp4
for i in "$@"; do read a b < <(python3 -c "
import json,math;d=json.load(open('p6/kt_$k.json'));T=d['t']+[d['end']];print(math.ceil((T[$i]-1e-4)*60),min(round(d['end']*60),math.ceil((T[$i+1]-1e-4)*60)))")
 m=$(( (b-a+3)/4 )); cd p6; rm -f l_f.txt; for j in 0 1 2 3; do x=$((a+j*m)); y=$((x+m)); [ $y -gt $b ] && y=$b; [ $x -lt $y ] && { echo $x $y; echo "file 'teile/$(printf %s_%05d $k $x).mp4'" >> l_f.txt; }; done | xargs -P 4 -L1 node rk.js $k v
 ffmpeg -v error -y -f concat -i l_f.txt -c copy fl.mp4; n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 fl.mp4); [ "$n" = $((b-a)) ] || { echo "FEHLER $k $i $n statt $((b-a))"; exit 1; }
 V="[0:v]trim=start_frame=0:end_frame=$a,setpts=PTS-STARTPTS[u];[1:v]setpts=PTS-STARTPTS[v];[0:v]trim=start_frame=$b,setpts=PTS-STARTPTS[w]"
 if [ $b -ge $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 bild_$k.mp4) ]; then V="${V%;*};[u][v]concat=n=2:v=1[x]"; else V="$V;[u][v][w]concat=n=3:v=1[x]"; fi
 ffmpeg -v error -y -i bild_$k.mp4 -i fl.mp4 -filter_complex "$V" -map "[x]" -r 60 -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p neu_$k.mp4 && mv neu_$k.mp4 bild_$k.mp4; cd ..; echo "eingesetzt $k $i $a-$b"; done
ffmpeg -v error -y -i p6/bild_$k.mp4 -i p6/ak_${k}_musik.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-12.6:TP=-1.5,aresample=44100 -ac 2 -c:a aac -b:a 192k -shortest p6/f_${k}_musik.mp4; bash cover/anhang.sh $k; echo "GEFLICKT $k"
