for q in 0 12 24; do ffmpeg -v error -y -start_number $q -i pv/ei_%02d${1}.jpg -frames:v 1 -vf "scale=440:-1,tile=6x2" pv/sh_$q.jpg & done; wait
