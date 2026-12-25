from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import sys, json, math, tempfile, subprocess, os
root = Path(__file__).resolve().parent
order, out = map(Path, sys.argv[1:])
data = json.loads(order.read_text())
spec = json.loads((root/'animation/template.json').read_text())
for field in spec['order_form'][:3]:
    key = field['key']
    val = ' '.join(data[key].split())
    if not 0 < len(val) <= field['max']:
        raise ValueError(key)
    data[key] = val
track = json.loads((root/'animation/track.json').read_text())
def draw(n, pose):
    x,y,k,s = pose
    layer = Image.new('RGBA',(720,400))
    d = ImageDraw.Draw(layer)
    for j,(msg,fy,size,color,width) in enumerate([
        ('To '+data['ship_to'],48,53,'#88233c',310),
        (data['greeting'],105,32,'#51172a',452),
        (data['sign'],164,47,'#197764',440)]):
        for pt in range(size,9,-1):
            try:
                font = ImageFont.truetype('/System/Library/Fonts/Supplemental/'+('Baskerville' if j==1 else 'SnellRoundhand')+'.ttc',pt,2 if j==1 else 1)
            except OSError:
                font = ImageFont.truetype('DejaVuSerif-Italic.ttf',pt)
            a,b,c,e = d.textbbox((0,0),msg,font=font)
            if c-a<=width and e-b<=59:
                break
        else:
            raise ValueError('Shorten line '+str(j+1))
        alpha = int(255*min(1,max(0,(n-252-j*5)/8)))
        d.text((360-(a+c)/2,30+fy-(b+e)/2),msg,font=font,fill=color+('%02x'%alpha))
    layer = layer.resize((720,round(400*s)),3).rotate(-math.degrees(k),3,center=(360,30*s))
    frame = Image.new('RGBA',(720,400))
    frame.paste(layer,(round(x-360),round(y-880-30*s)))
    return frame
with tempfile.TemporaryDirectory() as tmp:
    for n,pose in enumerate(track,253):
        draw(n,pose).save(Path(tmp)/f'{n}.png')
    cmd = [os.getenv('FFMPEG','ffmpeg'),'-nostdin','-n','-loglevel','error','-i',root/'video/base.mp4','-itsoffset','10.541667','-framerate','24','-start_number','253','-i',Path(tmp)/'%d.png']
    graph = '[0:v][1:v]overlay=0:880[v]'
    audio = ['-map','0:a:0','-c:a','copy']
    if data.get('voice'):
        cmd += ['-i',order.resolve().parent/data['voice']]
        graph += ';[2:a:0]atrim=duration=7,asetpts=PTS-STARTPTS,adelay=7000|7000,apad[voice];[0:a:0][voice]amix=inputs=2:duration=first,volume=2,alimiter=limit=0.96:level=0[a]'
        audio = ['-map','[a]','-c:a','aac','-b:a','192k']
    subprocess.run(cmd+['-filter_complex',graph,'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','15']+audio+['-movflags','+faststart',out],check=True)
