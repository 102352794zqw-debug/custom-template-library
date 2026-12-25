const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const fs=require('fs'),path=require('path'),{execFileSync:run}=require('child_process')
const [file,out]=process.argv.slice(2),cfg=JSON.parse(fs.readFileSync(file,'utf8')),spec=require('./animation/template.json')
const asset=p=>path.resolve(path.dirname(file),p)
const ff=process.env.FFMPEG||'ffmpeg'
for(const f of spec.order_form){
 const v=cfg[f.key]
 if(f.required&&(!v||typeof v!=='string'||!v.trim()))throw Error(f.key+' is required')
 if(f.max&&Array.from(v).length>f.max)throw Error(f.key+' is too long')
}
if(cfg.greeting.split('\n').length>4)throw Error('Use up to four lines')
const data=[cfg.ship_to,cfg.greeting,cfg.sign]
GlobalFonts.registerFromPath(path.join(__dirname,spec.animation_layer.font),'Patrick')
const cv=createCanvas(720,1280),c=cv.getContext('2d')
async function render(){
 const still=await loadImage(path.join(__dirname,'animation/still.jpg')),photo=await loadImage(fs.readFileSync(asset(cfg.photo)))
 const draw=require('./animation/draw.js')(c,still,photo,data,await loadImage(path.join(__dirname,'animation/seal.png')))
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'handoff-'))
 try{
 for(let i=0;i<93;i++){draw(i/30);fs.writeFileSync(path.join(tmp,i+'.jpg'),cv.toBuffer('image/jpeg',96))}
 const music=path.join(__dirname,'audio/background.m4a')
 const inputs=['-i',music]
 let audioMap=['-map','2:a:0','-c:a','copy']
 let filters='[0:v]trim=end_frame=357,setpts=PTS-STARTPTS[v];[1:v]format=yuv420p,setsar=1[e];[v][e]concat=n=2:v=1:a=0[film]'
 if(cfg.voice){
  const raw=path.join(tmp,'voice.pcm')
  run(ff,['-loglevel','error','-i',asset(cfg.voice),'-map','0:a:0','-t','8','-ar','48000','-ac','1','-f','s16le',raw])
  const dur=fs.statSync(raw).size/96000
  if(!dur)throw Error('Empty voice recording')
  inputs.push('-f','s16le','-ar','48000','-ac','1','-i',raw)
  const end=7+dur
  filters+=`;[2:a]aresample=48000,volume='1-0.683772*max(0,min(1,min((t-6.85)/0.15,(${end+0.25}-t)/0.25)))':eval=frame[bed];[3:a]afade=t=out:st=${Math.max(0,dur-0.06)}:d=0.06,pan=stereo|c0=c0|c1=c0,adelay=7000|7000,apad[voc];[bed][voc]amix=inputs=2:duration=first,volume=2,alimiter=limit=0.96:level=false[mix]`
  audioMap=['-map','[mix]','-c:a','aac','-b:a','192k']
 }
 run(ff,['-loglevel','error','-y','-i',path.join(__dirname,'video/base.mp4'),'-framerate','30','-i',path.join(tmp,'%d.jpg'),...inputs,'-filter_complex',filters,'-map','[film]',...audioMap,'-c:v','libx264','-crf','21','-preset','fast','-movflags','+faststart','-t','15',out],{stdio:'inherit'})
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
render().catch(e=>{console.error(e);process.exitCode=1})
