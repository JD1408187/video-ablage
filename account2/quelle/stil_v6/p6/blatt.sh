# blatt.sh key frac von bis [von bis] : Szenen parallel als Blatt pv/x_<key>.jpg
cd /tmp/claude-0/s/024463949488/scratchpad/p6; k=$1; f=$2; shift 2
npx esbuild s_$k.js --bundle --outfile=b_$k.js --format=iife --log-level=warning || exit 1
L=(); while [ $# -gt 0 ]; do (timeout 170 node rk.js $k prev $1 $2 $f 2>&1 | grep -iE "error|TypeE|at " | head -5) & for i in $(seq $1 $(($2-1))); do L+=("pv/${k}_$(printf %02d $i)_$f.jpg"); done; shift 2; done; wait
a=(); n=0; s=""; for x in "${L[@]}"; do [ -f $x ] && { a+=(-i $x); s="$s[$n]scale=300:-1,setsar=1[a$n];"; n=$((n+1)); }; done
c=8; r=$(((n+c-1)/c)); p=""; l=""; for i in $(seq 0 $((n-1))); do p="$p[a$i]"; l="$l$((i%c*300))_$((i/c*533))|"; done
ffmpeg -v error -y "${a[@]}" -filter_complex "$s${p}xstack=inputs=$n:layout=${l%|}:fill=black" -frames:v 1 pv/x_$k.jpg; echo $n Bilder
