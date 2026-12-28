# flimmer.py a.mp4 b.mp4 : Zittern von Bild zu Bild (zweite Ableitung), kleiner = ruhiger; dazu Detailmenge
import sys,subprocess,numpy as np
for f in sys.argv[1:]:
    d=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','crop=1080:1200:0:0','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    x=np.frombuffer(d,np.uint8).reshape(-1,1200,1080).astype(np.float32)
    z=np.abs(x[:-2]-2*x[1:-1]+x[2:]);g=np.abs(np.diff(x[3],axis=1)).mean()
    print(f,'Zittern %.2f  Anteil>12: %.2f%%  Detail %.2f  Zittern/Detail %.2f'%(z.mean(),(z>12).mean()*100,g,z.mean()/g))
