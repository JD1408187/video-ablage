# g.sh key zeit... : Einzelbilder aus dem fertigen Video -> score/g_<key>.png
cd /tmp/claude-0/s/024463949488/scratchpad; k=$1; shift; a=(); i=0; for t in "$@"; do ffmpeg -v error -y -ss $t -i buf/${k}_c.mp4 -frames:v 1 -vf scale=230:-1 score/g_$k$i.png; a+=(-i score/g_$k$i.png); i=$((i+1)); done; ffmpeg -v error -y "${a[@]}" -filter_complex hstack=$i score/g_$k.png
