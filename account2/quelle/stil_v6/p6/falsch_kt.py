import sys,re,json;sys.path.insert(0,'../v4');from texte import F
V=sys.argv[1];n=lambda s:re.sub(r'[^\wäöüß]','',s.lower());t=.05;lw=[];W=[]
for _,l in F[V]:
    q=[]
    for x in l.split():q.append([n(x),round(t,3)]);d=.14+.032*len(x);W.append(dict(w=x.strip('.,:'),t=t,e=t+d));t+=d
    lw.append(q);t+=.15
Z=[(int(a),b) for a,b in re.findall(r"^/\*\d+\*/\[(\d+),(0|'[^']+')",open(f's_{V}.js').read(),re.M)];T=[]
for i,k in Z:
    if k=='0':T.append(lw[i][0][1]);continue
    k,*o=k.strip("'").split('#');T.append([y for x,y in lw[i] if x==k][int(o[0])-1 if o else 0]-.05)
T[0]=0;assert T==sorted(T),T;json.dump(dict(t=T,end=t+2.3,words=W,abo=next((q[0][1] for q in lw if q[0][0]=='folg'),0),lw=lw),open(f'kt_{V}.json','w'));print(len(T),t)
