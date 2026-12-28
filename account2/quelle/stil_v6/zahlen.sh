# zahlen.sh name=videoid ... : oeffentliche TikTok-Zahlen eines Videos
cd /tmp/claude-0/s/024463949488/scratchpad
for p in "$@"; do n=${p%%=*}; i=${p#*=}; curl -sL -m 40 -A "Mozilla/5.0" "https://www.tiktok.com/@thisorthat_jd/video/$i" -o tt_$n.html; python3 -I - tt_$n.html $n $i <<'P'
import re,sys
h=open(sys.argv[1],errors='ignore').read()
m=re.search(r'"id":"%s".{0,6000}?"statsV2":(\{.*?\})'%sys.argv[3],h,re.S) or re.search(r'"statsV2":(\{.*?\})',h) or re.search(r'"stats":(\{.*?\})',h)
print(sys.argv[2],m.group(1)[:220] if m else 'keine Daten')
P
done
