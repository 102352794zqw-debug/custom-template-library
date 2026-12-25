import sys,json,os,tempfile,textwrap
from pathlib import Path
root=Path(__file__).resolve().parent
order,out=map(lambda p:Path(p).resolve(),sys.argv[1:])
data=json.loads(order.read_text())
fields=json.loads((root/'animation/template.json').read_text())['order_form']
if set(data)!={x['key'] for x in fields}: raise ValueError('Expected 12 photos, review and wish only')
photos=[order.parent/data[x['key']] for x in fields[:12]]
for p in photos:
 if not p.is_file() or p.suffix.lower() not in ('.jpg','.jpeg','.png'): raise ValueError(p)
def message(k):
 v=' '.join(data[k].split())
 if not 1<=len(v)<=48 or any(c in v for c in '{}'+chr(92)): raise ValueError(k)
 return (chr(92)+'N').join(textwrap.wrap(v,16 if any(ord(c)>10000 for c in v) else 34))
tmp=tempfile.TemporaryDirectory()
os.chdir(tmp.name)
import math
f=open('end.ass','w')
f.write(open(root/'animation/header.ass').read())
def tm(t):return '0:00:%05.2f'%t
def line(a,b,x,y,size,word,fx=''):
 print(f'Dialogue: 0,{tm(a)},{tm(b)},Default,,0,0,0,,{{\\fnTimes New Roman\\fsp0\\pos({x},{y})\\fs{size}{fx}}}{word}',file=f)
line(5,15,360,640,33,"Memories of 2026",r"\i1\fsp0.7\bord0.6\shad1.5\blur0.45\fad(160,220)")
for i,c in enumerate('202'):line(15,24,264+i*64,350,140,c,r'\fad(450,0)')
line(15,18.5,456,350,140,'6',r'\fad(450,0)')
for k in range(30):
 u=(1-math.cos(math.pi*k/29))/2
 for j,c in enumerate('67'):
  line(18.5+k/30,18.5+(k+1)/30,456,round(350+136*(j-u)),140,c,r'\clip(395,288,520,410)\alpha&H%02X&'%int(abs(j-u)*255))
line(19.5,24,456,350,140,'7',r'\fad(0,0)')
line(15.25,19,360,480,39,message('review'),r'\i1\bord1\shad1\fad(550,450)')
line(19,24,360,480,39,message('wish'),r'\i1\bord1\shad1\fad(550,0)')
f.close()


import subprocess,os
cmd=[os.getenv('FFMPEG','ffmpeg'),'-n','-loglevel','error','-i',str(root/'video/base.mp4')]
g=['[0:v]fps=30,trim=end_frame=150,scale=720:1280,setsar=1,format=yuv420p[v0]']
for i,n in enumerate([30,30,30,15,30,30,30,15,30,30,30,270],1):
 cmd+=['-i',str(photos[i-1])]
 g.append(f"[{i}:v]scale=720:960:force_original_aspect_ratio=increase,crop=720:960,setsar=1,format=yuv420p,loop=loop={n-1}:size=1:start=0,setpts=N/(30*TB),fps=30,tpad=stop_mode=clone:stop_duration=0.1,trim=end_frame={n},pad=720:1280:0:160[v{i}]".replace('setpts=N/(30*TB)','settb=1/30,setpts=N'))
g.append(''.join(f'[v{i}]' for i in range(13))+'concat=n=13:v=1:a=0,ass=end.ass[out]')
subprocess.run(cmd+['-i',str(root/'audio/fixed.m4a'),'-filter_complex',';'.join(g),'-map','[out]','-map','13:a','-c:a','copy','-c:v','libx264','-preset','veryfast','-crf','16','-r','30','-movflags','+faststart',str(out)],check=True)
