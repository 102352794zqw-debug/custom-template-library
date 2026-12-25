const fs=require('fs'),path=require('path'),run=require('child_process').execFileSync
const [file,out]=process.argv.slice(2),data=JSON.parse(fs.readFileSync(file)),fields=require('./animation/template.json').order_form
for(const k of Object.keys(data))if(!fields.some(f=>f.key===k))throw Error('Fixed or unknown field: '+k)
for(const f of fields)if(f.required){
 const v=data[f.key]
 if(typeof v!=='string'||!v.trim()||v.length>f.max||/[^ -~\r\n’“”‘’—…]/.test(v)||(f.type==='text'&&/[\r\n]/.test(v)))throw Error('Check English text: '+f.key)
}
const args=['-loglevel','error','-y','-i',__dirname+'/video/base.mp4','-f','image2pipe','-vcodec','png','-i','pipe:0']
let graph='[1:v]loop=loop=-1:size=1,setpts=N/(24*TB),format=rgba,fade=t=in:st=4.7:d=0.8:alpha=1[t];[0:v][t]overlay=shortest=1[v]'
if(data.voice){
 const voice=path.resolve(path.dirname(file),data.voice)
 if(!fs.statSync(voice).isFile())throw Error('Check voice file')
 args.push('-i',voice)
 graph+=';[2:a]atrim=duration=8,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=out:st=7.8:d=0.2,adelay=7000|7000[s];[0:a]volume=0.35:enable=between(t\\,7\\,15)[b];[b][s]amix=inputs=2:duration=first:dropout_transition=0,volume=2,alimiter=limit=0.92[a]'
}
run(process.env.FFMPEG||'ffmpeg',[...args,'-filter_complex',graph,'-map','[v]','-map',data.voice?'[a]':'0:a','-c:a',data.voice?'aac':'copy','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',out],{input:require('./animation/draw')(data),stdio:['pipe','inherit','inherit']})
