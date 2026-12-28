import json,subprocess,glob
h=.5
V=dict(Untergrund=('02b59feb',[h,1,1,1,1,1,1,1,0,h,1,1,1,1,1,h]),Schluessel=('2e48f067',[1,1,1,1,1,1,1,h,1,1,1,1,1,1,1,h]),Heuhaufen=('3618bf3c',[1,1,1,1,1,1,1,h,1,1,1,1,1,1,1,1]),Tierpflanzen=('40355e71',[h,0,1,1,h,h,h,1,h,0,1,1,1,1,1,h]),Matratzen=('757b4656',[1,1,h,1,1,1,1,h,1,1,1,1,1,1,1,1]),Mond=('7f84aa15',[h,1,1,1,1,1,1,1,1,1,1,1,1,h,1,1]),Geldberg=('ad5f029f',[1,1,1,1,1,1,1,h,1,1,1,1,1,h,1,1]),Hai=('ad66f0ac',[1,1,h,1,1,1,1,1,1,1,1,1,1,1,1,1]),Ozean=('c8be04ea',[h,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]),Koerpertausch=('e5af83bb',[h,h,1,1,h,h,h,1,0,h,1,1,1,1,1,h]),Kartoffeln=('e85b3033',[1,1,1,1,1,1,1,h,1,1,1,1,1,h,1,1]),Stift=('f12300b2',[h,h,1,1,h,h,h,1,h,0,h,1,h,1,1,h]),Kommentare=('fc081fd4',[1,1,0,1,0,0,h,1,h,0,h,0,0,1,1,1]))
U=dict(katze=('katze',[1,1,1,h,1,1,1,1,h,h,1,1,1,1,h,1],{}),knopf=('knopf',[1,1,1,1,1,1,1,h,1,1,h,1,h,h,h,1],{}),freitag=('freitag',[h,1,h,1,1,1,1,h,h,1,1,1,1,1,1,1],{}),weg=('weg',[1,1,h,1,1,1,1,1,1,1,h,1,1,1,1,1],{}),tor=('tor',[1,1,h,1,1,1,1,h,1,1,1,1,1,1,1,h],{}),zeit=('zeit',[h,h,h,1,h,0,h,1,0,h,h,h,h,1,1,1],{}),amt=('amt',[h,1,1,1,0,0,h,1,1,0,h,1,0,1,1,1],{}),fliegen=('fliegen',[h,h,0,1,h,0,1,0,1,1,1,1,h,1,h,1],{}),gedanken=('gedanken',[1,h,h,h,0,0,h,0,h,1,h,h,0,1,h,1],{}),schlange=('schlange',[0,h,0,1,1,1,h,1,0,1,1,h,1,1,1,1],{}),blase=('blase',[h,1,h,1,1,h,1,0,h,0,1,1,1,0,h,0],{'teil2':1}),riese=('riese',[1,1,h,1,1,h,h,0,0,0,1,1,1,0,h,0],{'teil2':1}),turm=('turmb',[h,1,h,1,1,h,1,1,h,0,1,1,0,0,h,0],{'teil2':1}))
N={}
for k,(i,n) in V.items():N[k]=dict(n=n,m=json.load(open(f'score/r_{i}.json')),vorbild=1)
for k,(i,n,x) in U.items():
    if not glob.glob(f'score/u_{i}.json'):continue
    m=json.load(open(f'score/u_{i}.json'));f=f"buf/{'turm_neu' if i=='turmb' else i}.mp4";m['laenge']=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]));N[k]=dict(n=n,m=m,**x)
json.dump(N,open('score/noten.json','w'))
