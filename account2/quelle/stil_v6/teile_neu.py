import json,sys,os
k=sys.argv[1];d=json.load(open(f'p6/kt_{k}.json'));T=d['t']+[d['end']];E=round(d['end']*60);q=(E+15)//16
for i in map(int,sys.argv[2:]):
    for p in range(0,E,q):
        f=f'p6/teile/{k}_{p:05d}.mp4'
        if p<T[i+1]*60+1 and p+q>T[i]*60-1 and os.path.exists(f):os.remove(f);print('neu',f)