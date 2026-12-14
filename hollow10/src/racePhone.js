// Full-bleed chase camera controls. The turbo button doubles as the fuel gauge.
import {txt} from './ui.js'
import {rect,oval,line,poly} from './painter.js'
const {min,max,PI}=Math
const plum='#211c36',ivory='#fff6df',gold='#ffcf64',mint='#76e3c2'
function wash(c,top,h,a,b){
 const g=c.createLinearGradient(0,top,0,top+h)
 g.addColorStop(0,a);g.addColorStop(1,b)
 rect(c,0,top,720,h,g)
}
function action(c,tap,h,text,enabled){
 const y=h-103
 rect(c,151,y-43,418,99,'#a45b36',51)
 rect(c,150,y-50,420,100,enabled?gold:'#d6b07e',51)
 txt(c,text,340,y,39,plum)
 line(c,[464,y-12,476,y,464,y+12],plum,6)
 if(enabled)tap(135,y-62,450,124,'Space')
}
function banner(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let u=0;u<10;u++)for(let v=0;v<2;v++){
  const i=10*u-50,j=v*10-10
  rect(c,i,j,10,10,(u+v)%2?ivory:plum,1)
 }
 c.restore()
}
function inputs(c,ctx,h,tap,p){
 const cy=h-min(153,h*.127)
 for(const d of [-1,1]){
  const x=d<0?121:286,key=d<0?'KeyA':'KeyD',down=ctx.held(key)
  oval(c,x,cy,71,71,down?ivory:'#211c36ab',0,'#fff6df91',3)
  line(c,[x-d*9,cy-24,x+d*14,cy,x-d*9,cy+24],down?plum:ivory,11)
  tap(x-80,cy-91,160,182,key)
 }
 const ready=p.gas>=.999,x=592
 oval(c,x,cy,78,78,ready?gold:'#211c36ce',0,ready?'#ffedaa':'#fff6df50',5)
 if(!ready){
  c.beginPath();c.arc(x,cy,78,-PI/2,-PI/2+2*PI*p.gas);c.lineWidth=8;c.strokeStyle=mint;c.stroke()
 }
 const color=ready?plum:ivory
 poly(c,[x+1,cy-49,x+24,cy-49,x+8,cy-24,x+27,cy-24,x-9,cy+10,x-1,cy-13,x-22,cy-13],color)
 txt(c,'Turbo',x,cy+32,29,color)
 tap(x-95,cy-95,190,190,'Space')
}
export function racePhone(c,ctx,tap,data){
 const {mode,field,clock,place,timer,lap,note,progress,speed,record}=data
 const h=ctx.phoneH,p=field[0],short=h<1080
 const stats=ctx.state.race
 wash(c,0,h*.28,'#211c36a1','#211c3600')
 wash(c,h*.61,h*.39,'#211c3600','#211c36db')
 if(mode==='ready'||mode==='result'){
  const ready=mode==='ready',top=max(149,h*.135),size=min(h*.076,101)
  const main=ready?'MOWDOWN':place.toUpperCase()+' PLACE'
  for(let d of [-1,1])banner(c,360+d*220,top,d)
  txt(c,ready?'MOWER CUP':record?'NEW BEST':'FINISH',360,top,31,ivory)
  c.save();c.shadowColor='#4525388a';c.shadowBlur=17;c.shadowOffsetY=8
  txt(c,main,360,top+size*.95+8,size,'#a3422b','center','Title')
  c.restore();txt(c,main,360,top+size*.95,size,'#fff3c9','center','Title')
  if(!ready){
   rect(c,166,top+size*1.62+6,388,67,'#211c36bd',35)
   txt(c,clock(p.finish)+'    •    +'+stats.lastPrize+' scrip',360,top+size*1.62+39,29,gold)
  }
  c.save();c.shadowColor='#211c36';c.shadowBlur=9
  const subtitle=ready?'Two laps   •   Motor '+(ctx.state.motor+1)+(stats.best?'   •   '+clock(stats.best):''):'Best   '+clock(stats.best)+'    •    '+p.pads+(p.pads===1?' turbo pad':' turbo pads')
  txt(c,subtitle,360,h-(short?207:266),34,ivory)
  if(!short)txt(c,ready?'Hit green arrows for turbo. Dodge the hay!':'Fastest lap   '+clock(stats.bestLap),360,h-213,28,ivory,'center','Body')
  c.restore()
  action(c,tap,h,ready?'Start race':'Race again',ready||timer<=0)
  return
 }
 if(mode==='count'){
  c.save();c.shadowColor='#462d43a8';c.shadowBlur=24;c.shadowOffsetY=6
  txt(c,String(Math.ceil(timer/.85)),360,h*.32,min(169,h*.146),gold,'center','Title',6,plum)
  c.restore()
 }else{
  rect(c,81,122,558,78,'#211c36c8',40)
  txt(c,place,153,161,37,gold)
  txt(c,'Lap '+lap+' / 2',306,161,30,ivory)
  line(c,[416,144,416,178],'#fff6df69',2)
  txt(c,clock(data.time),522,161,31,ivory)
  rect(c,120,216,480,11,'#211c3685',6)
  rect(c,120,216,Math.max(10,480*progress),11,mint,6)
  if(note){
   const width=min(548,114+note.length*15)
   rect(c,360-width/2,251,width,63,'#211c36ba',31)
   txt(c,note,360,283,29,gold)
  }
  if(!short){
   c.save();c.shadowColor='#211c36';c.shadowBlur=8
   txt(c,speed+' mph',360,h-286,32,ivory);c.restore()
  }
 }
 inputs(c,ctx,h,tap,p)
}
