import sys,subprocess,numpy as np
from PIL import Image
o=[]
for f in sys.argv[2:]:
    d=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    x=np.frombuffer(d,np.uint8).reshape(-1,1920,1080).astype(np.float32)
    z=np.abs(x[:-2]-2*x[1:-1]+x[2:]).mean(0);o+=[x[5],np.clip(z*5,0,255)]
Image.fromarray(np.hstack(o).astype(np.uint8)).resize((1800,int(1920*1800/1080/len(o)))).save(sys.argv[1])
