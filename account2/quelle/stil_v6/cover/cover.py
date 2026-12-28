# cover.py <bild> <ziel.png> <zeile> [zeile...] : Titelbild 1080x1920, Schlagzeile im Stil des Videos ('*' vorn = gelb). Wichtiges bleibt im 3:4-Ausschnitt des Profils (y 240-1680)
import sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
b=Image.open(sys.argv[1]).convert('RGB').resize((1080,1920),Image.LANCZOS);b=ImageEnhance.Color(b).enhance(1.08);b=ImageEnhance.Contrast(b).enhance(1.06)
Y=int(__import__('os').environ.get('Y','300'));Z=sys.argv[3:]
f=[]
for z in Z:
    s=230
    while ImageFont.truetype('p6/li.ttf',s).getlength(z.strip('*'))>930:s-=4
    f.append(ImageFont.truetype('p6/li.ttf',s))
def mal(d,dx=0,dy=0,schatten=0):
    y=Y
    for z,q in zip(Z,f):
        x0,y0,x1,y1=q.getbbox(z.strip('*'));x=(1080-(x1-x0))/2-x0
        d.text((x+dx,y-y0+dy),z.strip('*'),font=q,fill=(0,0,0,150) if schatten else('#ffd91f' if z[0]=='*' else '#ffffff'),stroke_width=max(12,q.size//11),stroke_fill=(0,0,0,150) if schatten else '#14101c');y+=y1-y0+46
s=Image.new('RGBA',b.size,(0,0,0,0));mal(ImageDraw.Draw(s),0,16,1);s=s.filter(ImageFilter.GaussianBlur(14));b=Image.alpha_composite(b.convert('RGBA'),s);mal(ImageDraw.Draw(b));b.convert('RGB').save(sys.argv[2])
