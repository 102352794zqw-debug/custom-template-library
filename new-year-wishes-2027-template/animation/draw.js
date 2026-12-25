module.exports = (g,photo,[recipient,message,signature]) => {
const red='#982938',gold='#c68b40',green='#244c41',cream='#fff4db'
const X=360,Y=469,R=158
function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function box(x,y,w,h,r,col,l=0){g.beginPath();g.roundRect(x,y,w,h,r);g.lineWidth=l;if(l){g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
function star(x,y,r){g.save();g.translate(x,y);g.fillStyle=gold;g.beginPath();for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.lineTo(0,i%2?r:r*.24)}g.closePath();g.fill();g.restore()}
function holly(x,y,s,t){g.save();g.translate(x,y);g.scale(s,t);for(let a of [.15,.78,1.42]){g.save();g.rotate(a);g.fillStyle=a===.78?'#41705b':green;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(13,-17,37,-17,59,0);g.bezierCurveTo(37,17,13,17,0,0);g.fill();g.fillStyle='#bda051';g.fillRect(0,-1,47,2);g.restore()}for(let [i,j] of [[0,0],[17,0],[7,15]]){circle(i,j,10,red);circle(i-3,j-4,3,'#ea9171')}g.restore()}
function words(str,y,size,w,col,style='',h=70){let rows;do{g.font=size+'px Caveat';rows=[];for(let para of str.split('\n')){let row='';for(let word of para.trim().split(/\s+/)){if(row&&g.measureText(row+' '+word).width>w){rows.push(row);row=''}row+=(row?' ':'')+word}rows.push(row)}if(rows.length*size*1.12<=h&&rows.every(a=>g.measureText(a).width<=w))break;size--}while(size>12);g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;rows.forEach((a,i)=>g.fillText(a,360,y+(i-(rows.length-1)/2)*size*1.12,w))}
function sky(t){
g.clearRect(0,0,720,220);g.save();
g.font='bold 82px Caveat';g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
let label='Happy New Year',args=[label,360,131,540];
g.shadowColor='#632804';g.shadowBlur=11;g.shadowOffsetY=3;g.strokeStyle='#894410';g.lineWidth=5;g.strokeText(...args);
g.shadowOffsetY=0;g.shadowColor='#ffae18';g.shadowBlur=18;g.strokeStyle='#ffcf51';g.lineWidth=2.3;g.strokeText(...args);
let fill=g.createLinearGradient(0,66,0,159);['#fff7ad','#ffc53a','#fffbd3','#ffbb25','#fff6a2'].forEach((col,i)=>fill.addColorStop(i/4,col));g.fillStyle=fill;g.shadowBlur=6;g.fillText(...args);
let seed=728;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<175;i++){
let x=54+rand()*612,phase=rand()*6.283185,a=t*Math.PI*2+phase,y=108+(rand()-.5)*128+6*Math.sin(a),f=(1+Math.sin(phase+t*Math.PI*(i%3+1)))/2;
g.globalAlpha=.15+.85*f;g.shadowBlur=7;g.shadowColor='#ff9c00';
if(i%13===0){g.save();g.translate(x,y);g.scale(.7,1);g.fillStyle='#fffbe1';g.beginPath();for(let j=0;j<8;j++){g.lineTo(0,j%2?1.5:3+10*f);g.rotate(Math.PI/4)}g.fill();g.restore()}else circle(x,y,.5+1.65*f,i%2?'#fffac6':'#ffd24c')
}g.restore()}


return t=>{
g.clearRect(0,0,720,1280)
sky(t)
for(let x of [119,601]){holly(x,289,x===119?1:-1,1);holly(x,1006,x===119?1:-1,-1)}
for(let x of [149,571]){star(x,Y,18);star(x,Y-55,7);star(x,Y+55,7)}
for(let [r,col] of [[R+12,cream],[R+8,gold],[R+6,cream],[R,'#f4dfbc']])box(X-r,Y-r,2*r,2*r,0,col);

const side=Math.min(photo.width,photo.height)
g.drawImage(photo,(photo.width-side)/2,(photo.height-side)/2,side,side,X-R,Y-R,2*R,2*R)
words('To '+recipient.trim()+',',707,53,470,red,'',73)
words(message.trim(),827,46,508,green,'',159)
words(signature.trim(),954,46,448,red,'',80)
star(360,1022,14)
}
}
