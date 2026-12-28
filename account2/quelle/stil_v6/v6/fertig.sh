# fertig.sh <folge> [prozesse] : rendern + Endton (-14 LUFS) + Upload-Groesse
cd /tmp/claude-0/s/024463949488/scratchpad; k=$1; bash p6/rend.sh $k ${2:-3} || exit 1
ffmpeg -v error -y -i p6/f_${k}_musik.mp4 -c:v libx264 -crf 18 -maxrate 15M -bufsize 30M -preset medium -pix_fmt yuv420p -af "volume=1.6dB,alimiter=limit=0.84:attack=3:release=60:level=0" -ar 44100 -c:a aac -b:a 192k -movflags +faststart buf/$k.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=width,height,nb_read_packets,duration -of csv=p=0 buf/$k.mp4; ls -la buf/$k.mp4 | awk '{print $5}'
ffmpeg -hide_banner -i buf/$k.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:"
echo FERTIG $k
