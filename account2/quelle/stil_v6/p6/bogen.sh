# bogen.sh <folge> <von> <anzahl> [frac]
cd "$(dirname "$0")"; l=$(ls pv/$1_[0-9][0-9]${4:+_$4}.jpg | tail -n +$(($2+1)) | head -$3); ffmpeg -v error -y -f image2pipe -c:v mjpeg -i <(cat $l) -frames:v 1 -vf "scale=360:-1,tile=6x$((($3+5)/6))" pv/b_$1_$2.jpg
