// The mobile flight uses the long side of the display for the long course axis.
// All rings, the basket, particles and touch targeting share the same plane.
import {txt} from './ui.js'
import {rect,line,oval,poly,icon} from './painter.js'
const {cos,sin,min,max,sqrt,hypot,PI}=Math
const plum='#211c36',ivory='#fff6df',mint='#76e3c2',gold='#ffcf64',tau=PI*2
const cap=n=>min(1,max(0,n))

export function flightPlane(h){
 const unit=min(58,(h-294)/18.6)
 const middle=h*.5+34
 return {unit,middle,project:a=>({x:360+a.y*unit,y:middle-a.x*unit})}
}
// Fit the 3D balloon between the lettering and the buttons, including
// its bell, the passengers' wave and a margin for bobbing.
export function podium(h,ready,best){
 const small=h<1050
 const eyebrow=min(195,max(130,h*.134))
 const size=min(h*.081,ready?128:116)
 const line=h-(small?190:269)
 const stats=h-(small?211:266)
 const bestTag=best>0&&h>1260
 const bottom=ready?line-(bestTag?124:51):stats-(small?79:134)
 const top=eyebrow+size*1.37+20
 return {small,eyebrow,size,line,stats,bestTag,center:(bottom+top)/2,unit:min(151,(bottom-top)/5.52)}
}
function glint(c,x,y,r,col){
 poly(c,[x,y-r,x+.2*r,y-.2*r,x+r*.77,y,x+.2*r,y+.2*r,x,y+r,x-.2*r,y+.2*r,x-r*.77,y,x-.2*r,y-.2*r],col)
}
function firefly(c,x,y,t){
 c.save();c.translate(x,y)
 for(const d of [-1,1]){
  line(c,[d*3,-9,d*8,-17],ivory,2)
  oval(c,d*14,-2,11,6,mint,d*(-.39+.31*sin(t*18)))
 }
 oval(c,0,7,9,10,'#f7ff8f')
 oval(c,0,-6,11,9,'#54456b')
 for(const d of [-1,1])oval(c,d*4,-6,1.9,2.6,ivory)
 c.restore()
}
function ring(c,x,y){
 oval(c,x,y,15,15,'transparent',0,gold,5)
 glint(c,x+13,y-12,9,ivory)
}
function shade(c,y,h,top,bottom){
 const fill=c.createLinearGradient(0,y,0,y+h)
 fill.addColorStop(0,top);fill.addColorStop(1,bottom)
 rect(c,0,y,720,h,fill)
}
function launch(c,tap,h,title,on){
 const y=h-103
 c.save()
 c.shadowColor='#140d2c66';c.shadowBlur=20;c.shadowOffsetY=10
 rect(c,150,y-48,420,101,'#cf8137',51)
 c.restore()
 const grad=c.createLinearGradient(0,y-49,0,y+49)
 grad.addColorStop(0,'#ffe685');grad.addColorStop(1,'#ffbf48')
 rect(c,150,y-51,420,99,grad,51)
 txt(c,title,340,y-1,42,plum)
 line(c,[462,y-11,473,y,462,y+11],plum,6)
 tap(133,y-64,454,128,on)
}
function placard(c,a,b,y,size,t){
 const x=360,r=size*.355,l=a.length*size*.084+18
 for(let sign of [-1,1]){
  const p=x+sign*l
  line(c,[p,y,p+sign*49,y],'#fff0bc9c',2)
  glint(c,p+sign*68,y,10+3*sin(t*3+sign),gold)
 }
 txt(c,a,x,y,r,mint)
 const z=y+size*.807,gradient=c.createLinearGradient(0,z-size*.5,0,z+size*.5)
 gradient.addColorStop(0,'#fffff1');gradient.addColorStop(.6,'#fff0b1');gradient.addColorStop(1,'#ffce53')
 c.save();c.shadowColor='#17112580';c.shadowBlur=20;c.shadowOffsetY=10
 txt(c,b,x,z+6,size,'#df7543','center','Title')
 c.restore()
 txt(c,b,x,z,size,gradient,'center','Title')
}
function title(c,p,h,tap){
 const {ready,record,r,goal,t,best,start}=p,win=r.score>=goal,perfect=r.score===r.targets.length
 const {small,eyebrow,size,line,stats,bestTag}=podium(h,ready,best)
 shade(c,0,h*.32,'#140e31ad','#211c3600')
 shade(c,h*.59,h*.41,'#211c3600','#161233fa')
 placard(c,ready?'L A N T E R N':perfect?'P E R F E C T':win?'F E S T I V A L':'F L I G H T',ready||perfect?'FLIGHT':win?'PILOT':'RESULTS',eyebrow,size,t)
 if(ready){
  const a=line
  c.save();c.shadowColor='#1b1035';c.shadowBlur=9
  txt(c,'Fly through 12 gold hoops',360,a,small?34:42,ivory)
  if(!small)txt(c,'Tap a hoop or drag to steer',360,a+55,31,'#f9ebff','center','Body')
  c.restore()
  if(bestTag){
   const y=a-71
   rect(c,244,y-28,232,55,'#211c368c',28)
   glint(c,278,y,14,gold)
   txt(c,'Best   '+best+' / 24',374,y,25,ivory)
  }
 }else{
  const y=stats
  if(!small){
   const label=record?'New personal best!':win?'The valley lights up!':'Best flight   '+best+' / 24'
   txt(c,label,360,y-85,32,gold)
  }
  rect(c,44,y-54,632,108,'#211c36ac',37)
  ;[[r.score+' / 24','Hoops'],[r.flies,'Fireflies'],['+'+r.prize,'Scrip']].forEach(([n,k],i)=>{
   const x=154+i*206
   txt(c,n,x,y-17,38,[gold,mint,ivory][i])
   txt(c,k,x,y+24,25,ivory,'center','Body')
  })
 }
 launch(c,tap,h,ready?'Take off':'Fly again',start)
}
function meters(c,r,t,goal){
 rect(c,110,121,500,72,'#211c36b9',36)
 ring(c,158,157)
 txt(c,r.score>=goal?r.score+' / 24':r.score+' / '+goal,228,157,31,ivory)
 for(let x of [305,435])line(c,[x,141,x,174],'#fff6df66',2)
 firefly(c,346,157,t)
 txt(c,r.flies,391,157,31,ivory)
 oval(c,477,157,15,15,'transparent',0,ivory,3.5)
 line(c,[477,147,477,157,484,161],mint,3)
 txt(c,Math.ceil(r.total-r.time)+'s',546,157,31,ivory)
}
function sparks(c,q,b){
 const {x,y}=q.project(b),f=cap(b.age/.9)
 c.save();c.globalAlpha=cap((1-f)*2.8)
 if(b.caught){
  const n=b.fly?22:13
  for(let j=0;j<n;j++){
   const a=tau*j/n+.37*f,d=q.unit*(1.76+(sin(j*18.75)+1.61)*sqrt(f))
   glint(c,x+cos(a)*d,y+sin(a)*d+84*f*f,4+9*(1-f),[ivory,mint,gold][j%3])
  }
 }
 c.restore()
}
export function flightPhoneScreen(c,h,tap,p){
 const {r,t,play,goal,burst}=p
 if(!play)return title(c,p,h,tap)
 const q=flightPlane(h)
 shade(c,0,228,'#17112b91','#211c3600')
 shade(c,h-244,244,'#211c3600','#17112bd4')
 if(r.next&&r.time>.69){
  const from=q.project(r),to=q.project(r.next),dx=to.x-from.x,dy=to.y-from.y,d=hypot(dx,dy)
  const a=1.28*q.unit,b=max(41,2.18*q.unit/(1+(r.next.at-r.time)*.721))
  for(let u=0;u<7&&d>a+b+23;u++){
   const f=(u+(t*2.14)%1)/7,dist=a+(d-a-b)*f
   oval(c,from.x+dx*dist/d,from.y+dy*dist/d,3+f*2,3+f*2,'#fff3bada',0,'#50264055',2)
  }
  // A steady gold orbit means the balloon is lined up with the next ring.
  if(d<q.unit*2.14){
   const rr=q.unit*2.33
   c.beginPath();c.arc(to.x,to.y,rr,0,tau);c.strokeStyle='#fff4b535';c.lineWidth=2.5;c.stroke()
   const fraction=1-cap((r.next.at-r.time)/1.6)
   c.beginPath();c.arc(to.x,to.y,rr,-PI/2,-PI/2+tau*fraction)
   c.strokeStyle=d<q.unit*1.04?mint:gold;c.lineWidth=4;c.stroke()
  }
 }
 if(burst)sparks(c,q,burst)
 meters(c,r,t,goal)
 let msg=''
 if(burst&&burst.age<.76){
  msg=burst.earned?'Festival goal reached!':!burst.caught?'Next hoop!':burst.fly?'Firefly   +1':'Through!'
 }else if((!r.travel&&r.time<6.8)||r.time<2.48)msg='Tap a gold hoop or drag to steer'
 else if(r.streak>=2)msg=r.streak+' in a row!'
 if(msg){
  const y=h-99
  c.font='31px Fat';const w=c.measureText(msg).width+70
  rect(c,360-w*.5,y-34,w,68,'#211c369e',34)
  txt(c,msg,360,y,31,burst?.caught?gold:ivory)
 }
}
