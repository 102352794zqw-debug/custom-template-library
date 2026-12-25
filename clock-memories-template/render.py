import cv2 as c,numpy as np,subprocess,json,os
from PIL import Image, ImageOps,ImageDraw,ImageFont,ImageFilter
from math import *
W,H=720,1280
import sys,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
order=Path(sys.argv[1]).resolve()
data=json.loads(order.read_text(encoding="utf8"))
music=root/'audio/music.wav'
if hashlib.sha256(music.read_bytes()).hexdigest()!="532495a127e99776e75070188518d03e967317736829015abfb50b19aeec32ca":raise ValueError("固定配乐校验失败")
if set(data)!={'photos','greeting'} or not isinstance(data['photos'],list) or len(data['photos'])!=12:raise ValueError("仅允许12张照片与祝福语")
wish=data['greeting'].strip().splitlines()
if not 1<=len(wish)<=2 or any(not x.strip() or len(x)>32 for x in wish):raise ValueError("祝福语限1至2行，每行1至32字")
cfg=dict(font='/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf',title='little moments',wish=wish+[''])
cn='/System/Library/Fonts/PingFang.ttc'
pics=[np.asarray(ImageOps.fit(ImageOps.exif_transpose(Image.open(order.parent/i)).convert('RGB'),(W,H),Image.Resampling.LANCZOS)) for i in data["photos"]]
small=[c.resize(p,(180,320),interpolation=c.INTER_AREA) for p in pics]
def label(lines):
 m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
 for y,size,s in lines:
  font=ImageFont.truetype(cfg['font'] if s.isascii() else cn,size)
  if font.getlength(s)>640:font=ImageFont.truetype(cfg['font'] if s.isascii() else cn,int(size*640/font.getlength(s)))
  d.text((360,y),s,255,font,anchor='mm')
 return np.array(m)[:,:,None]/np.float32(255),np.array(m.filter(ImageFilter.GaussianBlur(6)))[:,:,None]/np.float32(300)
end=label([(521,101,'2027'),(625,46,cfg['wish'][0]),(685,46,cfg['wish'][1])])
def ease(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
def card(out,k,q,light=1):
 q=np.float32(q)
 x,y,w,h=c.boundingRect(q)
 X,Y=max(x,0),max(y,0);w=min(W,x+w)-X;h=min(H,y+h)-Y
 if min(w,h)<3:return
 p=(small if h<360 else pics)[k];b,a=p.shape[:2]
 if light<1:p=c.convertScaleAbs(p,alpha=light)
 if light!=1:c.polylines(out,[np.int32(q)],True,(0,0,0),8)
 mat=c.getPerspectiveTransform(np.float32([[0,0],[a-1,0],[a-1,b-1],[0,b-1]]),q-np.float32([X,Y]))
 c.warpPerspective(p,mat,(w,h),dst=out[Y:Y+h,X:X+w],borderMode=c.BORDER_TRANSPARENT)
corn=np.array([[-1,-1],[1,-1],[1,1],[-1,1]])
ctr=np.array([360,640])
def clockmark(t):
 m=Image.new('L',(1440,320));d=ImageDraw.Draw(m)
 font=ImageFont.truetype(cfg['font'],176)
 for x,s in [(262,'2'),(393,'2'),(453,'6')]:
  d.text((x*2,121),s,255,font,anchor='mm')
 d.ellipse((594,72,700,178),outline=255,width=6)
 for j in range(12):
  a=j*pi/6
  d.line([(647+r*sin(a),125-r*cos(a)) for r in (41,46)],255,3)
 for r,a in [(39,2*pi*t/1.9),(27,2*pi*t/22.8+1)]:
  d.line((647,125,647+r*sin(a),125-r*cos(a)),255,6)
 d.ellipse((641,119,653,131),fill=255)
 d.text((720,243),cfg['title'],255,ImageFont.truetype(cfg["font"],68),anchor='mm')
 m=m.resize((720,160),Image.Resampling.LANCZOS)
 return np.array(m)[:,:,None]/np.float32(255),np.array(m.filter(ImageFilter.GaussianBlur(5)))[:,:,None]/np.float32(300)
def frame(t):
 out=np.zeros_like(pics[0])
 if t<2.45:
  f=ease(t/1.96)
  zoom=ease((t-1.94)/.48)
  for ring in range(4):
   for i in range(8):
    k=ring*8+i
    a=i*pi/4+ring*.39+.91*(1-f)+.09*sin(k*7)
    rad=(.32+ring*.35+.06*cos(k*4))*(1.42-.42*f)*(1+zoom*3)
    x,y=365*rad*cos(a),646*rad*sin(a)
    s=(.101+.064*ring)*(.94+.19*sin(k*13))*(1+zoom*2)
    u=.52*sin(5*k+2*f)+.35*cos(a)
    q=corn*[316*s*(.67+.32*sin(k*3+f)),480*s]
    q=q/(1+corn[:,1:]*.22*cos(k)+corn[:,:1]*.13*sin(k))
    q=ctr+[x,y]+q@np.array([[cos(u),sin(u)],[-sin(u),cos(u)]])
    card(out,(k*5+2)%12,q)
  if t>1.94:
   a=.35*(1-zoom)
   q=corn*[368,654]*(.083+.94*zoom)/(1+.34*(1-zoom)*corn[:,1:])
   card(out,0,ctr+[-112*(1-zoom),814*(1-zoom)]+q@np.array([[cos(a),sin(a)],[-sin(a),cos(a)]]))
 elif t<7.1:
  f=(1-(1-min(1,(t-2.45)/2.45))**2)*(1-ease((t-6.2)/.82))
  spin=6*pi/5*ease((t-4.65)/2.24)
  layers=[]
  for j in [-1,0,1]:
   for i in range(5):
    a=i*2*pi/5+spin+j*.35;b=j*1.07
    n=np.array([sin(a)*cos(b),sin(b),cos(a)*cos(b)])
    w,h=(.19,.29) if j else (.414,.665)
    p=n+corn[:,:1]*w*np.array([cos(a),0,-sin(a)])+corn[:,1:]*h*np.array([-sin(a)*sin(b),cos(b),-cos(a)*sin(b)])
    p[:,1]*=1.12 if not j else 1.53
    dist=1.55+1.02*f
    q=ctr+485*p[:,:2]/(dist-p[:,2:])
    k=[5,7,3,8,6][i] if not j else (2*i+(j+1)//2)%12
    layers.append((n[2],k,q))
  for z,k,q in sorted(layers,key=lambda l:l[0]):
   card(out,k,q,0.35+0.649*ease((z+.15)/.6))
 else:
  k=[1,7,2,6,4,0,5,8,10,9,11][sum(t>=v for v in [7.7,8.27,8.93,9.53,10.2,10.8,11.4,12,12.6,13.3])]
  out=pics[k].copy()
  if k==11:
   out=c.convertScaleAbs(out,alpha=.81)
 m,shadow=clockmark(t) if t<13.3 else end
 alpha=1-ease((t-13)/.3) if t<13.3 else ease((t-13.3)/.48)
 sl=slice(563,723) if t<13.3 else slice(425,770);a=(m if t<13.3 else m[sl])*alpha
 out[sl]=out[sl]*(1-(shadow if t<13.3 else shadow[sl])*alpha)*(1-a)+a*255
 return out
if __name__=='__main__':
 cmd=[os.getenv('FF','ffmpeg'),'-n','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','720x1280','-r','30','-i','-']
 cmd+=['-i',str(music),'-map','0:v','-map','1:a','-c:a','aac','-b:a','192k','-t','16.5']
 proc=subprocess.Popen(cmd+['-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','faststart',sys.argv[2]],stdin=subprocess.PIPE)
 for i in range(495):proc.stdin.write(frame(i/30).tobytes())
 proc.stdin.close();assert proc.wait()==0
