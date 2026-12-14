import {panel,txt} from './ui.js'
import {arrival} from './arrival.js'
export const ink='#432737',cream='#fff3cf',green='#127662',gold='#ffd258',teal='#46c59e'
export function rect(c,x,y,w,h,color,r=0,b=null,s=2){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
 if(b){c.strokeStyle=b;c.lineWidth=s;c.stroke()}
}
export function oval(c,x,y,w,h,color,angle=0,b=null,s=2){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
 if(b){c.strokeStyle=b;c.lineWidth=s;c.stroke()}
}
export function poly(c,coords,co,outline,width=2){
 c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fillStyle=co;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
}
export function line(c,coords,co,width){
 c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.strokeStyle=co;c.lineWidth=width;c.stroke()
}
export function wrap(c,text,x,y,max,size=26,col=ink,spacing=size*1.2){
 let words=text.split(' '),buf=''
 c.font=size+'px Body'
 for(let word of words){
  if(c.measureText(buf+' '+word).width>max){txt(c,buf,x,y,size,col,'left','Body');buf='';y+=spacing}
  buf=buf?buf+' '+word:word
 }
 txt(c,buf,x,y,size,col,'left','Body');return y
}
function star(c,x,y,s,col=cream){
 c.save();c.translate(x,y);c.scale(s,s)
 poly(c,[0,-1,.28,-.287,.937,0,.28,.27,0,1,-.28,.27,-.938,0,-.28,-.287],col)
 c.restore()
}
export function icon(c,type,x,y,scale=1,col=ink){
 c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin=c.lineCap='round'
 if(type==='scrip'){
  oval(c,0,0,16,16,'#f4a42f',0,'#944834',3)
  oval(c,0,-2,12,11,'#ffe57a')
  star(c,0,-1,9,'#d68025')
 }else if(type==='coal'){
  poly(c,[-16,5,-12,-9,0,-15,11,-9,17,3,10,12,-8,13],'#363249',ink,3)
  poly(c,[-12,-7,-1,-13,7,-8,-1,-3],'#878596');poly(c,[-11,-5,-2,-1,-7,9,-13,3],'#545067')
 }else if(type==='gem'){
  poly(c,[-15,-6,0,-17,15,-6,0,17],'#51cbe4',ink,3);poly(c,[-12,-5,0,-14,-3,-4,1,12],'#c4fbf7')
 }else if(type==='map'){
  poly(c,[-18,-11,-6,-16,6,-11,18,-16,18,11,6,16,-6,11,-18,16],'#fff3c2',col,3)
  poly(c,[-6,-14,6,-9,6,14,-6,9],'#79cfa2')
  line(c,[-14,4,-6,-2,4,2,11,-6],'#c98a4b',2.4)
  oval(c,10,-7,4,4,'#e75b48')
 }else if(type==='journal'){
  rect(c,-6,-18,12,12,'#fbd677',4,col,3)
  rect(c,-15,-13,30,28,'#ce723d',7,col,3)
  rect(c,-11,1,22,13,'#ffbf51',4,col,2.6)
  rect(c,-4,-2,8,6,cream,2,col,2)
 }else if(type==='sound'||type==='mute'){
  poly(c,[-15,-5,-9,-5,1,-13,1,13,-9,5,-15,5],col)
  if(type==='mute'){line(c,[7,5,16,-5],col,3.5);line(c,[7,-5,16,5],col,3.5)}
  else for(let a of [9,15]){c.beginPath();c.arc(0,0,a,-.698,.698);c.lineWidth=3.6;c.strokeStyle=col;c.stroke()}
 }else if(type==='sun'){
  for(let i=0;i<8;i++){c.rotate(Math.PI/4);line(c,[0,-13,0,-17],'#ffac29',3)}
  oval(c,0,0,9,9,'#ffca42')
 }else if(type==='moon'){
  oval(c,0,0,14,14,gold);oval(c,6,-6,11,11,col)
 }else if(type==='x'){line(c,[-8,-8,8,8],col,4);line(c,[-8,8,8,-8],col,4)}
 else if(type==='tick')line(c,[-9,-1,-2,7,11,-8],col,4)
 else if(type==='go')poly(c,[-6,-11,10,0,-6,11],col,col,4)
 else star(c,0,0,14,col)
 c.restore()
}
export function roundButton(ctx,c,kind,x,y,fn,hotkey,small=false){
 let size=small?21:27,hover=ctx.button(x-size-3,y-size-3,size*2+6,size*2+6,fn)
 c.save();c.shadowColor='#19122a33';c.shadowBlur=11;c.shadowOffsetY=4
 oval(c,x,y,size,size,hover&&!ctx.touch?'#ffdd8b':'#fffaf1f5',0,'#ffffff59',1.4);c.restore()
 icon(c,kind,x,y,small?.84:1,'#272336')
 if(hotkey&&!ctx.touch){rect(c,x+10,y+12,22,23,ink,6);txt(c,hotkey,x+21,y+24,17,cream)}
}
export function button(ctx,c,text,x,y,w,h,fn,highlight=false,size=24){
 const hover=ctx.button(x,y,w,h,fn)&&!ctx.touch
 const fill=highlight?(hover?'#16856d':'#116a58'):(hover?'#ffdd8b':'#fffaf0')
 panel(c,x,y,w,h,fill,'#ffffff46',h/2,1.3)
 txt(c,text,x+w/2,y+h/2,size,highlight?'#fffaf0':'#272336')
}
export function splash(ctx,c,mobile){
 arrival(ctx,c,mobile)
}
export function soundButton(ctx,c){
 roundButton(ctx,c,ctx.state.muted?'mute':'sound',1231,48,ctx.mute)
}
