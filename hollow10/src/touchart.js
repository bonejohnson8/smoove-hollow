// Pocket-sized, resolution-independent marks. The large hit areas are separate
// from the painted shapes, so the world stays readable beneath the controls.
import {icon,line,rect,oval,poly,cream} from './painter.js'
import {txt} from './ui.js'
export const dusk='#282139',paper='#fff7df',mint='#76e3c2',honey='#ffcf64',pine='#176959',coral='#ed7957'
export function shade(c,y,h,a,b,w=720){
 const g=c.createLinearGradient(0,y,0,y+h)
 g.addColorStop(0,a);g.addColorStop(1,b)
 rect(c,0,y,w,h,g)
}
export function face(c,x,y,w,h,fill,r=h/2,depth=4){
 c.save();c.shadowColor='#180f302f';c.shadowOffsetY=depth;c.shadowBlur=depth*2.7
 rect(c,x,y,w,h,fill,r);c.restore()
}
export function mark(c,id,x,y,size=42,col=dusk){
 c.save();c.translate(x,y);c.scale(size/48,size/48)
 c.lineCap='round';c.lineJoin='round'
 const pen=(coords,w=4,k=col)=>line(c,coords,k,w)
 const dot=(x,y,r,k=col)=>oval(c,x,y,r,r,k)
 const ring=(x,y,r,w=4,k=col)=>oval(c,x,y,r,r,'transparent',0,k,w)
 if(id==='back')pen([6,-12,-6,0,6,12],5)
 else if(id==='next')pen([-6,-12,6,0,-6,12],5)
 else if(id==='close'){pen([-11,-11,11,11],5);pen([11,-11,-11,11],5)}
 else if(id==='grid')for(let a of [-1,1])for(let b of [-1,1])rect(c,a*10-8,b*10-8,16,16,col,5)
 else if(id==='play')poly(c,[-9,-14,14,0,-9,14],col,col,5)
 else if(id==='pause'){rect(c,-12,-15,9,30,col,4);rect(c,3,-15,9,30,col,4)}
 else if(id==='load'){
  rect(c,-21,-13,42,29,'transparent',5,col,3.6)
  pen([-17,-13,-17,-17,-5,-17,1,-13],3.6)
  pen([-20,12,-15,-3,23,-3,18,14,-16,14],3.6)
 }else if(id==='camera'){
  rect(c,-21,-13,42,31,col,8)
  rect(c,-10,-19,20,14,col,4)
  dot(0,2,11,paper);dot(0,2,7,'#55758a');dot(3,-1,2,paper);dot(15,-7,1.9,honey)
 }else if(id==='photo'){
  rect(c,-21,-13,42,31,'transparent',8,col,4)
  pen([-10,-13,-8,-18,8,-18,10,-13]);ring(0,2,8)
 }else if(id==='net'){
  c.rotate(.68)
  pen([0,6,0,24],8,col);pen([0,6,0,23],3.6,'#e99754')
  c.save();c.beginPath();c.arc(0,-8,15.5,0,Math.PI*2);c.clip();rect(c,-16,-24,32,32,'#b7fff0')
  for(let a=-15;a<=15;a+=7){pen([a,-24,a,10],1.5,'#63cabb');pen([-16,a-9,16,a-9],1.5,'#63cabb')}
  c.restore();ring(0,-8,15.5,3.6)
 }else if(id==='butterfly'){
  for(let a of [-1,1]){
   pen([0,-6,4*a,-16],2.6);dot(a*5,-17,2)
   oval(c,a*10,9,8.4,10,'#e9674a',a*-.53,col,2.2)
   oval(c,a*13,-5,10.3,14.9,'#ffaf43',a*.71,col,2.4)
   dot(a*15,-8,3.7,paper);dot(a*10,10,2.6,paper)
  }
  rect(c,-3.6,-10,7.2,26,col,3.6)
 }else if(id==='flight'){
  pen([-11,6,-6,16,6,16,11,6],2.4)
  oval(c,0,-6,18,16,'#f9b32c',0,col,2.25)
  oval(c,0,-6,9.3,16,'#ffe695')
  dot(-6,-6,1.9);dot(6,-6,1.9);dot(-10.5,-3,1.7,'#f6805e');dot(10.5,-3,1.7,'#f6805e')
  pen([-2,-3,0,-2,2,-3],1.6);rect(c,-7,14,14,8,'#bf6734',2,col,2)
 }else if(id==='cinema'){
  rect(c,-20,-7,40,28,'#463353',5,col,2.5)
  poly(c,[-4,0,7,6,-4,13],paper)
  c.translate(-20,-7);c.rotate(-.25)
  rect(c,0,-9,40,9,'#ec7558',2,col,2.6)
  for(let i=0;i<3;i++)pen([7+i*11,-7,4+i*11,-2],3,paper)
 }else if(id==='friends'){
  for(let d of [1,-1]){
   c.save();c.translate(d*9,3*d);c.scale(.72,.72)
   for(let j of [-1,1])dot(j*12,-12,8,col)
   oval(c,0,1,18,17,d>0?'#c08657':'#fff5d0',0,col,3)
   for(let j of [-1,1])dot(j*6,0,2.2)
   dot(0,5,2);c.restore()
  }
 }else if(id==='chat'){
  rect(c,-21,-15,42,28,col,13);poly(c,[-8,11,-10,19,1,11],col,col,2)
  for(let i of [-9,0,9])dot(i,-1,2.4,paper)
 }else if(id==='door'){
  rect(c,-12,-18,26,36,'transparent',4,col,4);pen([-19,0,4,0]);pen([-2,-6,4,0,-2,6])
 }else if(id==='pin'){
  dot(0,-4,14);poly(c,[-11,4,0,19,11,4],col);dot(0,-5,5,paper)
 }else if(id==='frame'){
  rect(c,-19,-16,38,32,'transparent',4,col,3.8);dot(-7,-6,3)
  pen([-18,9,-6,2,0,6,8,-2,19,8],3.7)
 }else if(id==='sun'){
  dot(0,0,10,'#ffb232')
  for(let j=0;j<8;j++){c.rotate(Math.PI*.25);pen([0,-15,0,-20],3.8,'#ffb232')}
 }else if(id==='rain'){
  dot(-9,-3,8,'#64899f');dot(1,-9,10,'#64899f');dot(11,-3,8,'#64899f');rect(c,-10,-5,20,10,'#64899f')
  for(let i of [-9,0,9])pen([i,10,i-3,16],3.3,'#60b9dd')
 }else if(id==='moon'){
  c.fillStyle=honey;c.beginPath();c.arc(-2,0,16,.07,4.8);c.arc(13,-12,13,3.44,1.33,true);c.fill()
  dot(11,-10,2.8);dot(21,-3,1.4)
 }else if(id==='check')pen([-14,0,-4,10,14,-10],5)
 else if(id==='heart'){
  c.fillStyle='#ee7865';c.beginPath();c.moveTo(0,18);c.bezierCurveTo(-38,-4,-13,-27,0,-12);c.bezierCurveTo(13,-27,38,-4,0,18);c.fill()
 }else if(id==='expand'){
  for(let i=0;i<4;i++){c.rotate(Math.PI*.5);pen([5,-17,17,-17,17,-5])}
 }else icon(c,id,0,0,1.07,col)
 c.restore()
}
export function disk(c,x,y,r,id,fill=paper,fg=dusk){
 face(c,x-r,y-r,r*2,r*2,fill,r,5)
 mark(c,id,x,y,1.065*r,fg)
}
export function chip(c,x,y,w,h,label,color=paper,fs=29,fg=dusk,glyph=''){
 face(c,x,y,w,h,color,h/2,4)
 const mid=y+h/2
 if(glyph){
  c.font=fs+'px Fat';const m=c.measureText(label).width
  mark(c,glyph,x+(w-m)/2-16,mid,fs*1.11,fg)
 }
 txt(c,label,x+w*.5+(glyph?fs*.75:0),mid+1,fs,fg)
}
