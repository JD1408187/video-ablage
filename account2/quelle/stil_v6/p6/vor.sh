# vor.sh <key> <anteil> <szene...>: Vorschau, 3 gleichzeitig, Ergebnis pv/x.jpg (6 je Reihe... )
k=$1;f=$2;shift 2;cd "$(dirname "$0")";bash b.sh $k||exit 1;rm -f pv/${k}_*_$f.jpg
printf '%s\n' "$@"|xargs -P 3 -I{} sh -c "timeout 100 node rk.js $k prev {} \$(({}+1)) $f"
n=$#;c=$((n<3?n:3));ffmpeg -v error -y -pattern_type glob -i "pv/${k}_*_$f.jpg" -vf "scale=640:-1,tile=${c}x$(((n+c-1)/c))" -frames:v 1 pv/x.jpg
