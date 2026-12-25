const {createCanvas,GlobalFonts}=require('@napi-rs/canvas')
GlobalFonts.registerFromPath(__dirname+'/fonts/patrickhand.ttf','Card')
module.exports=({ship_to,greeting,sign})=>{
 const canvas=createCanvas(720,1280),c=canvas.getContext('2d')
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='white'
 c.shadowColor='black';c.shadowBlur=8;c.shadowOffsetY=2
 function line(s,y,size){
  do{c.font=size--+'px Card'}while(c.measureText(s).width>620&&size>15)
  if(c.measureText(s).width>620)throw Error('Shorten this line: '+s)
  for(let i=0;i<3;i++)c.fillText(s,360,y)
 }
 line('To '+ship_to.trim()+',',566,56)
 const rows=[]
 for(let part of greeting.trim().split(/\r?\n/)){
  while(part.length>38){
   let i=part.lastIndexOf(' ',34);if(i<15)i=34
   rows.push(part.slice(0,i));part=part.slice(i).trim()
  }
  if(part)rows.push(part)
 }
 if(rows.length>3)throw Error('Use up to three lines')
 rows.forEach((s,i)=>line(s,683+49*(i-(rows.length-1)/2),42))
 line('With love, '+sign.trim(),799,49)
 return canvas.toBuffer('image/png')
}
