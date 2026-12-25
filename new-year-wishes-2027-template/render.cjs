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
if(!out || fs.existsSync(out)) throw Error('Choose a new output file')
if([cfg.ship_to,cfg.sign].some(x=>/[\r\n]/.test(x)))throw Error('Names must be single lines')
if(cfg.greeting.split('\n').length>4)throw Error('Use up to four lines')
const data=[cfg.ship_to,cfg.greeting,cfg.sign]
GlobalFonts.registerFromPath(path.join(__dirname,spec.animation_layer.font),'Caveat')
const cv=createCanvas(720,1280),c=cv.getContext('2d')
async function render(){
 const photo=await loadImage(fs.readFileSync(asset(cfg.photo)))
 const draw=require('./animation/draw.js')(c,photo,data)
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'wishes-'))
 try{
 // Loop only the two-second shimmer. The layer fades in once.
 for(let i=0;i<60;i++){
   draw(i/30)
   fs.writeFileSync(path.join(tmp,i+'.png'),cv.toBuffer('image/png'))
 }
 const audio=cfg.voice?['-i',asset(cfg.voice)]:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo']
 const {at,max}=spec.audio_layer.voice
 const delay=Math.round(at*1000)
 const start=spec.animation_layer.elements[0].appear
 const filters=[
   `[1:v]format=rgba,fade=t=in:st=${start}:d=0.36:alpha=1[card]`,
   '[0:v][card]overlay=shortest=1[film]',
   `[2:a:0]atrim=duration=${max},asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo,afade=t=out:st=${max-.1}:d=0.1,adelay=${delay}|${delay},apad,atrim=duration=18[a]`
 ]
 run(ff,['-loglevel','error','-n','-i',path.join(__dirname,'video/base.mp4'),
   '-stream_loop','-1','-framerate','30','-i',path.join(tmp,'%d.png'),...audio,
   '-filter_complex',filters.join(';'),'-map','[film]','-map','[a]',
   '-c:v','libx264','-crf','20','-preset','fast','-c:a','aac','-ar','48000','-movflags','+faststart','-t','18',out],{stdio:'inherit'})
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
render().catch(e=>{console.error(e);process.exitCode=1})
