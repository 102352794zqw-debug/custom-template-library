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
 const audio=cfg.voice?['-i',asset(cfg.voice)]:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo']
 run(ff,['-loglevel','error','-y','-i',path.join(__dirname,'video/base.mp4'),'-framerate','30','-i',path.join(tmp,'%d.jpg'),...audio,'-filter_complex','[0:v]trim=end_frame=357,setpts=PTS-STARTPTS[v];[1:v]format=yuv420p,setsar=1[e];[v][e]concat=n=2:v=1:a=0[film];[2:a:0]atrim=duration=8,asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo,afade=t=out:st=7.9:d=0.1,adelay=7000|7000,apad,atrim=duration=15[a]','-map','[film]','-map','[a]','-c:v','libx264','-crf','21','-preset','fast','-c:a','aac','-ar','48000','-movflags','+faststart','-t','15',out],{stdio:'inherit'})
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
render().catch(e=>{console.error(e);process.exitCode=1})
