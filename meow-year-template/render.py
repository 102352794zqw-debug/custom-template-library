import json,os,sys,subprocess as sp,tempfile
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parent
cfg=json.loads((root/'animation/template.json').read_text())
order=json.loads(Path(sys.argv[1]).read_text())
ff=os.getenv('FFMPEG','ffmpeg')
for field in cfg['order_form'][:2]:
 t=order[field['key']].strip()
 if not t or len(t)>field['max']:raise ValueError(field['key'])
with tempfile.TemporaryDirectory() as tmp:
 for i,(x,y,s) in enumerate(cfg['animation_layer']['track']):
  im=Image.new('RGBA',(720,1280))
  d=ImageDraw.Draw(im)
  for el in cfg['animation_layer']['elements']:
   sign=el['field']=='sign'
   txt=('— ' if sign else '')+' '.join(order[el['field']].split())
   for size in range(68 if sign else 62,13,-1):
    font=ImageFont.truetype(str(root/'animation/fonts/Caveat.ttf'),round(size*s))
    font.set_variation_by_axes([650])
    lines=['']
    for word in txt.split():
     test=(lines[-1]+' '+word).strip()
     if d.textlength(test,font=font)>548*s:lines.append(word)
     else:lines[-1]=test
    if len(lines)*size<= (72 if sign else 157) and all(d.textlength(l,font=font)<=548*s for l in lines):break
   else:raise ValueError('Please shorten the longest word')
   alpha=max(0,min(255,round((i+269-24*el['appear'])*22)))
   for j,line in enumerate(lines):
    d.text((x,y+s*((j-(len(lines)-1)/2)*size*1.08-(124 if sign else 260))),line,font=font,anchor='mm',fill=el['color']+format(alpha,'02x'))
  im.save(f'{tmp}/{i:03}.png',compress_level=1)
 args=[ff,'-loglevel','error','-y','-i',str(root/'video/base.mp4'),'-itsoffset',str(269/24),'-framerate','24','-i',tmp+'/%03d.png']
 vf='[0:v][1:v]overlay=eof_action=repeat'
 args+=['-i',str(root/'audio/original.m4a')]
 if order.get('voice'):
  args+=['-i',order['voice'],'-filter_complex',vf+',tpad=stop_mode=clone:stop_duration=5[v];[3:a]atrim=duration=8,asetpts=PTS-STARTPTS,adelay=11400:all=1,apad=whole_dur=15.1,asplit=2[key][voice];[2:a]apad=whole_dur=15.1[bed];[bed][key]sidechaincompress=threshold=0.04:ratio=5:attack=10:release=250[bg];[bg][voice]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.96:level=false:latency=1[a]','-map','[v]','-map','[a]','-shortest','-c:a','aac']
 else:args+=['-filter_complex',vf+'[v]','-map','[v]','-map','2:a:0','-c:a','copy']
 sp.run(args+['-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[2]],check=True)
