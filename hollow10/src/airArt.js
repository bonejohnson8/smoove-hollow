// Screen-printed record sleeves at hand and console scales.
import {rect,oval,line,poly} from './painter.js'
import {txt} from './ui.js'
const {sin,cos,PI}=Math
const cache=new Map()
export const colors=[
 ['#146773','#49bb9f','#ffdf8d','#ff5e3f','#102c44'],
 ['#47358a','#a58aff','#fff2b3','#fd927b','#251b4c'],
 ['#ec4a25','#fe9043','#ffeb99','#ffd859','#721e36'],
 ['#0c7696','#33cfba','#faebbb','#fa877e','#123e58'],
 ['#242750','#8644a6','#ffbf72','#ff568d','#171738'],
 ['#1c445c','#2d918b','#ffc58e','#ed656a','#192046'],
 ['#843136','#e96535','#fff394','#fecf59','#452340'],
 ['#39554b','#69a479','#fef49a','#ffaf37','#172f3c']
]
export function radioMark(c,x,y,k=1,fg='#282139',bg='#ffcd66'){
 c.save();c.translate(x,y);c.scale(k,k)
 line(c,[-13,-8,12,-19],fg,3.1)
 rect(c,-21,-12,42,29,bg,7,fg,2.7)
 oval(c,-8,2.5,7.6,7.6,fg);oval(c,-9,1,3,3,'#fff8d574')
 line(c,[5,-3,14,-3],fg,2.5);line(c,[5,2,14,2],fg,2.5)
 oval(c,7,9,2,2,fg);oval(c,13,9,2,2,fg)
 c.restore()
}
function print(index){
 const cv=document.createElement('canvas');cv.width=cv.height=660
 const c=cv.getContext('2d');c.scale(2,2);c.lineJoin='round';c.lineCap='round'
 const [bg,sky,light,pop,dark]=colors[index]
 const disk=(x,y,r,fill)=>oval(c,x,y,r,r,fill)
 const star=(x,y,r,fill)=>poly(c,[x,y-r,x+r*.21,y-r*.26,x+r,y,x+r*.21,y+r*.26,x,y+r,x-r*.21,y+r*.26,x-r,y,x-r*.21,y-r*.26],fill)
 const g=c.createLinearGradient(0,0,10,330)
 g.addColorStop(0,bg);g.addColorStop(.72,sky);g.addColorStop(1,light)
 rect(c,0,0,330,330,g)
 let seed=1133+index*221
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const sun=(x=218,y=105,r=65,co=light)=>{
  disk(x,y,r,co)
  for(let i=0;i<3;i++)oval(c,x,y,r+i*8+12,r+i*8+12,'transparent',0,co+'61',1.35)
 }
 function stars(){
  for(let i=0;i<70;i++)disk(rnd()*330,rnd()*205,.5+rnd()*1.2,light+'a0')
  for(let i=0;i<9;i++)star(rnd()*330,10+rnd()*160,rnd()*5+3,light)
 }
 function pine(x,y,h,co=dark){
  for(let i=0;i<3;i++)poly(c,[x-h*(.16+i*.04),y-h*(.56-i*.28),x,y-h*(1-i*.24),x+h*(.16+i*.04),y-h*(.56-i*.28)],co)
 }
 function ridge(col,h,offset){
  const pts=[-10,340]
  for(let i=-1;i<25;i++)pts.push(17*i,h+17*sin(i*.46+offset)+9*sin(i*.8+2*offset)+rnd()*9)
  poly(c,[...pts,350,340],col)
 }
 if(index===0){
  sun(222,106,76)
  for(let i=0;i<9;i++){const x=rnd()*300,y=25+rnd()*150;rect(c,x-34,y,67,5,light+'9f',3)}
  ridge(bg,162,2);ridge(dark,222,3)
  c.save();c.translate(141,201);c.rotate(-.18)
  for(let i=-4;i<9;i++)rect(c,-92+i*34,36,12,140,dark)
  rect(c,-180,27,390,12,dark)
  for(let x of [-70,-162]){rect(c,x,-26,84,43,pop,6);rect(c,x-2,-32,88,9,dark,3);for(let i=0;i<4;i++)rect(c,x+7+i*19,-17,13,17,light,2)}
  rect(c,21,-54,52,71,pop,5);rect(c,18,-61,58,10,dark,4)
  rect(c,32,-43,29,22,light,3);rect(c,68,-27,76,44,dark,6)
  rect(c,103,-57,18,46,dark);rect(c,96,-60,32,11,dark,4);disk(144,-13,8,light)
  for(let i=-4;i<5;i++){disk(i*32+3,18,12,dark);disk(i*32+3,18,5,sky)}
  c.restore()
  for(let j=0;j<8;j++)disk(235-29*j,100-j*6+sin(j*.8)*8,10+3*j,'#fff7beec')
  for(let i=0;i<22;i++)pine(i*17,342,32+rnd()*65)
 }else if(index===1){
  stars();sun(164,145,79)
  disk(191,121,66,bg)
  c.save();c.translate(165,162);c.rotate(-.44)
  for(let i=0;i<3;i++)oval(c,0,0,157-i*10,33-i*5,'transparent',0,light,2.4)
  for(let j=0;j<7;j++)disk(cos(j*PI*2/7)*159,sin(j*PI*2/7)*34,9,pop)
  c.restore();ridge(dark,281,1)
  txt(c,'7',162,148,107,light,'center','Title')
 }else if(index===2){
  for(let j=0;j<22;j++){
   let a=j*2*PI/22,b=a+.117
   poly(c,[165,166,165+277*cos(a),166+277*sin(a),165+277*cos(b),166+277*sin(b)],'#fff08948')
  }
  sun(165,170,120)
  for(let i=-4;i<=4;i++){
   c.save();c.translate(165+i*14,190);c.rotate(i*.102)
   rect(c,-10,-109-rnd()*42,23,142,pop,5,dark,3);c.restore()
  }
  poly(c,[68,136,165,173,262,136,232,277,98,277],bg,dark,6)
  for(let i of [-1,1]){oval(c,165+i*33,216,7,13,dark);disk(167+i*33,211,3,light)}
  c.beginPath();c.arc(165,222,17,.2,PI-.2);c.strokeStyle=dark;c.lineWidth=6;c.stroke()
 }else if(index===3){
  sun(225,106,60)
  for(let j=0;j<5;j++){
   const xo=80+j*42,yo=84+j*9
   line(c,[xo-11,yo-3,xo,yo+3,xo+11,yo-3],dark,2.8)
  }
  ridge(bg,152,1)
  for(let j=0;j<5;j++){
   let y=221+j*34
   c.beginPath();c.moveTo(-10,y);c.bezierCurveTo(100,y+30,112,y-96,238,y-59)
   c.bezierCurveTo(172,y-52,188,y+36,350,y+6);c.lineTo(345,365);c.lineTo(-10,365);c.fillStyle=[light,sky,bg,dark,pop][j];c.fill()
  }
 }else if(index===4){
  stars();sun(165,134,87,pop)
  for(let j=0;j<8;j++)rect(c,70,133+j*10,190,1.8+j*.79,bg)
  for(let j=-1;j<22;j++){
   const y=184-rnd()*47-Math.abs(11-j)*3.6
   rect(c,j*17,y,18,210,dark)
   for(let a=0;a<6;a++)if(rnd()>.45)rect(c,j*17+4,y+6+a*8,6,3,light)
  }
  poly(c,[-40,330,158,193,174,193,390,330],sky)
  poly(c,[-16,330,162,193,169,193,360,330],bg)
  for(let i=0;i<4;i++)rect(c,163-i,202+i*i*7,4+i*2,5+i*5,light)
  rect(c,79,244,172,48,pop,13);poly(c,[85,248,118,213,212,213,242,248],pop)
  poly(c,[109,241,126,220,204,220,222,241],dark)
  for(let i of [-1,1]){rect(c,151+i*57,256,30,11,light,4);rect(c,148+i*56,287,34,16,dark,4)}
 }else if(index===5){
  stars();sun(165,135,91)
  for(let j=0;j<4;j++){
   let x=[20,305,162,238][j],h=[183,173,97,201][j]
   poly(c,[x-158,330,x,h,x+177,330],j<2?sky:bg)
   poly(c,[x, h,x+177,330,x+52,330,x+14,h+74],dark)
   poly(c,[x-44,h+(330-h)*.29,x,h,x+56,h+(330-h)*.32,x+7,h+34,x,h+57,x-13,h+34],light)
  }
  ridge(dark,265,6)
  for(let i=0;i<36;i++)pine(i*10,320,36+rnd()*47)
 }else if(index===6){
  for(let j=0;j<13;j++)oval(c,164,174,j*16+22,j*16+22,'transparent',0,sky,3)
  ridge(dark,254,8)
  const bolt=[178,38,76,188,138,183,105,297,251,132,188,141,231,38]
  poly(c,bolt.map((v,i)=>v+(i%2?10:6)),dark,dark,11);poly(c,bolt,light,pop,5)
  for(let j=0;j<11;j++)star(rnd()*330,rnd()*330,5+rnd()*10,light)
 }else{
  sun(156,150,118);ridge(bg,163,4);ridge(dark,223,8)
  for(let i=0;i<30;i++)pine(i*12,286,40+rnd()*72)
  for(let x of [74,221])rect(c,x,115,31,172,'#9e4835',7,dark,6)
  rect(c,54,96,218,41,'#b87039',7,dark,6);rect(c,106,142,116,148,dark,6)
  for(let i=0;i<4;i++)rect(c,144-i*13,181+i*29,39+i*26,10,sky,6)
  for(let i of [-1,1])line(c,[166+i*8,180,166+i*65,317],light,7)
  disk(165,104,25,pop);disk(165,104,17,light)
 }
 // Fine print grain is generated once and cached.
 for(let i=0;i<7800;i++){
  c.fillStyle=i%2?'#fff9df18':'#120d2313';c.fillRect(rnd()*330,rnd()*330,.9,.96)
 }
 cache.set(index,cv);return cv
}
export function sleeve(c,id,x,y,size,r=size*.119){
 c.save();c.beginPath();c.roundRect(x,y,size,size,r);c.clip();c.drawImage(cache.get(id)||print(id),x,y,size,size);c.restore()
}
export function platter(c,x,y,r,id,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 const disk=(radius,col)=>oval(c,0,0,radius,radius,col)
 disk(r,'#12101d');disk(r*.988,'#292537');disk(r*.962,'#191824')
 for(let j=0;j<17;j++)oval(c,0,0,r*(.427+.031*j),r*(.427+.031*j),'transparent',0,j%3?'#302c3a':'#393543',r*.007)
 for(let dir of [0,PI]){
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r*.96,dir-.29,dir+.29);c.fillStyle='#ffffff10';c.fill()
 }
 disk(r*.395,colors[id][1]);sleeve(c,id,-.356*r,-.356*r,.712*r,.357*r);disk(.063*r,'#fff8e9');disk(.032*r,'#20192d')
 c.restore()
}
