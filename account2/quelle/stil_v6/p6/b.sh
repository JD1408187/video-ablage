# b.sh <key> : bauen
npx esbuild s_$1.js --bundle --outfile=b_$1.js --format=iife --log-level=error
