# nach.sh key frac von bis : ein Prozess, Blatt pv/n_<key>.jpg (sparsam, geht neben der Stimme)
cd /tmp/claude-0/s/024463949488/scratchpad/p6; k=$1; f=$2
timeout 110 node rk.js $k prev $3 $4 $f 2>&1 | grep -iE "error|TypeE| at " | head -5
a=(); s=""; p=""; n=0; for i in $(seq $3 $(($4-1))); do x=pv/${k}_$(printf %02d $i)_$f.jpg; [ -f $x ] || continue; a+=(-i $x); s="$s[$n]scale=340:-1,setsar=1[a$n];"; p="$p[a$n]"; n=$((n+1)); done
ffmpeg -v error -y "${a[@]}" -filter_complex "$s${p}hstack=$n" -frames:v 1 pv/n_${k}_$3.jpg; echo $n Bilder
