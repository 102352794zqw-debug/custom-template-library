module.exports=(c,still,photo,data,seal)=>{
function draw(t){
const C=(x)=>Math.min(1,Math.max(0,x)),ease=x=>C(x)**2*(3-2*C(x)),rise=ease((t-.21)/.86),u=ease(t/.34),dark=ease((t-.23)/.67),tau=Math.PI*2
function path(points,color){c.beginPath();for(let p of points)c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill()}
function grad(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,a){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,249,202,'+a+')');g.addColorStop(1,'rgba(255,175,89,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function star(x,y,r){let p=[];for(let i=0;i<8;i++){let a=i*tau/8,s=i%2?r*.23:r;p.push([x+s*Math.cos(a),y+s*1.35*Math.sin(a)])}path(p,'#ffe4a5')}
c.save();c.drawImage(still,0,0);c.globalAlpha=dark;c.fillStyle=grad(0,1280,'#122042','#97495c');c.fillRect(0,0,720,1280)
for(let j=0;j<5;j++){let x=[80,670,20,610,400][j],y=[84,170,1100,1200,36][j],k=(t*.61+j*.33)%1;c.globalAlpha=dark*Math.sin(Math.PI*k);for(let i=0;i<32;i++){let a=i*tau/32,r=(1-(1-k)**3)*(i%2?165:112);for(let h=0;h<8;h++){let s=r*(1-h*.025);c.fillStyle=i%3?'#ffd88d':'#ffaba9';c.beginPath();c.arc(x+s*Math.cos(a),y+s*Math.sin(a)+k*k*50,2.6-h*.27,0,tau);c.fill()}}}
c.globalAlpha=1
let down=900*ease((t-.49)/.57)
c.save();c.translate(0,down)
c.fillStyle=grad(630,310,'#9c485d','#ffc4b9');c.fillRect(99,632,528,310)
let fold=632+169*Math.cos(Math.PI*u)
function flap(){path([[98,632],[626,632],[360,fold]],grad(470,330,'#ce7783','#ffcdc3'));if(u<.5){c.save();c.translate(360,fold-28);c.scale(1,1-2*u);c.drawImage(still,293,705,134,134,-67,-67,134,134);c.restore()}}
if(u>=.5)flap()
c.restore()
c.save()
if(t<.66){c.beginPath();c.rect(0,0,720,935+down);c.clip()}
let s=.25+.75*rise
c.translate(360,799-159*rise-245*Math.sin(Math.PI*rise));c.rotate(-.095*Math.sin(Math.PI*rise));c.scale(s,s);c.translate(-310,-515)
function box(x,y,w,h,r,b){c.beginPath();c.roundRect(x,y,w,h,r);if(b){c.fillStyle=b;c.fill()}else c.stroke()}
c.shadowColor='#27091c99';c.shadowBlur=32;c.shadowOffsetY=14;box(0,0,620,1030,24,grad(0,1030,'#fff9e9','#ffecd6'));c.shadowColor='transparent'
c.strokeStyle='#c89650';c.lineWidth=2;box(14,14,592,1002,15);c.lineWidth=1;box(20,20,580,990,12)
function label(str,x,y,size,w,align='left',color='#81373b'){c.fillStyle=color;c.textAlign=align;c.font='bold '+size+'px Patrick,serif';if(str)c.fillText(str,x,y,w)}
label('T I M E    P O S T     ·     2 0 2 7',310,65,21,480,'center','#a46a32')
c.save();box(42,92,536,402,8,'#eed1b5');c.clip();let z=Math.max(536/photo.width,402/photo.height);c.drawImage(photo,310-z*photo.width/2,293-z*photo.height/2,z*photo.width,z*photo.height);c.restore()
c.fillStyle='#c99957';c.fillRect(45,540,221,1);c.fillRect(354,540,221,1)
c.fillStyle='#b63c3c';c.beginPath();c.arc(310,540,34,0,tau);c.fill();c.drawImage(seal,272,502,76,76)
label('To  '+data[0],56,625,35,510)
let lines=[];for(let l of data[1].split('\n')){let a=Array.from(l);do{lines.push(a.splice(0,/^[\x00-\x7f’]*$/.test(l)?32:14).join(''))}while(a.length)}
let step=Math.min(60,226/lines.length);lines.forEach((l,i)=>label(l,56,757+(i-(lines.length-1)/2)*step,Math.min(36,step*.76),508,'left','#492f32'))
label(data[2],560,916,32,480,'right');label('SPECIAL DELIVERY   ·   JAN 1',310,982,20,470,'center','#a46a32')
c.restore()
c.save();c.translate(0,down)
path([[98,630],[360,798],[627,630],[631,945],[92,945]],grad(630,320,'#efadae','#cb7f8c'))
path([[92,945],[302,765],[360,798],[418,765],[631,945]],grad(770,180,'#f8b8b6','#dd929b'))
if(u<.5)flap();c.restore()
glow(360,758,410,Math.sin(Math.PI*C(t/.71))*.98)
for(let i=0;i<89;i++){let x=i*391%720,y=(i*751+1360-t*(19+i%37))%1360;if(x>65&&x<655&&y>136&&y<1144)continue;c.globalAlpha=ease(t/.45)*(.55+.45*Math.sin(i+t*5));star(x,y,3+i%8);glow(x,y,21,.38)}
c.restore()
}
return draw}
