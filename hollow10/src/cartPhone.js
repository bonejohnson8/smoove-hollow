// Cart Run uses the whole track as a touch surface in portrait.
import {rect,oval,line,poly,icon} from './painter.js'
import {txt} from './ui.js'
const {min,max,sin,cos,PI}=Math
const plum='#211c36',white='#fff8e6',yellow='#ffcf64',mint='#76e3c2'
function shadow(c,H,depth,color){
 const g=c.createLinearGradient(0,H-depth,0,H)
 g.addColorStop(0,'#1f142f00');g.addColorStop(1,color)
 rect(c,0,H-depth,720,depth,g)
}
function flash(c,x,y,label,col,size){
 c.save();c.shadowColor='#221528de';c.shadowBlur=11;c.shadowOffsetY=4
 txt(c,label,x,y,size,col);c.restore()
}
export function cartPhone(ctx,snapshot){
 let H=1280
 function layout(w,h){H=h}
 function draw(c,tap){
  const {p,t,state,stats,life,notice,col,won,fresh,bursts,sections,quota,end}=snapshot()
  const small=H<1040
  const y=H-(small?91:131),r=small?60:73
  if(state!=='run'){
   const results=state==='results'
   shadow(c,H,results?H*.8:min(H*.52,530),'#160f27fb')
   if(results){
    rect(c,0,0,720,H,'#1c12273d')
    const title=H*.49
    const delta=(y-78-title)/3.7
    flash(c,360,title,won?'Special delivery!':'End of the line',yellow,62)
    flash(c,360,title+delta,p.count+' coal    •    '+p.score+' pts    •    '+p.top+' best streak',white,31)
    flash(c,360,title+2*delta,fresh?'New best!   '+stats.best+' pts':'Best   '+stats.best+' pts',white,30)
    flash(c,360,title+3*delta,p.tracks&(p.tracks-1)?'+'+stats.lastPrize+' scrip     +'+stats.lastCoal+' coal':'Collect on two rails to earn scrip',mint,36)
   }else{
    const lead=small?160:206
    flash(c,360,lead,'Copper Falls',white,51)
    flash(c,360,lead+56,'Best   '+stats.best+' pts',yellow,31)
    flash(c,360,y-(small?146:190),'Collect '+quota+' coal on at least two rails.',white,33)
    flash(c,360,y-(small?100:131),'Tap the sides to steer, center to jump.',mint,30)
   }
   rect(c,147,y-53,426,109,plum+'66',52)
   rect(c,147,y-57,426,106,yellow,52)
   txt(c,results?'Ride again':'Start shift',360,y-4,39,plum)
   tap(108,y-76,504,153,'Space')
   return
  }
  shadow(c,H,small?243:350,'#1b1034bc')
  const top=small?164:185
  rect(c,37,top-44,646,90,plum+'bf',35)
  icon(c,'coal',82,top-8,1.07)
  txt(c,p.count+'/'+quota,119,top-8,30,p.count>=quota?mint:yellow,'left')
  txt(c,sections[p.d<216?0:p.d<456?1:2],360,top-8,26,white)
  txt(c,p.score+' pts',643,top-8,30,white,'right')
  rect(c,78,top+20,564,8,'#ffffff54',4)
  rect(c,78,top+20,max(9,564*p.d/end),8,mint,4)
  for(const b of bursts){
   const v=min(1,b.age/.43)
   c.save();c.globalAlpha=.9*(1-v*v)
   for(let j=0;j<12;j++){
    const a=j*PI/6+.18,z=(j%2?8:14)*(1-v),d=41+115*v*(j%2?.73:1)
    const x=b.x*.5625+cos(a)*d,q=b.y*H/720+sin(a)*d+v*v*49
    poly(c,[x,q-z,x+z*.22,q-z*.25,x+.87*z,q,x+z*.22,q+.25*z,x,q+z,x-z*.22,q+.25*z,x-.88*z,q,x-z*.22,q-z*.25],b.hit?'#ff8758':j%2?white:yellow)
   }
   c.restore()
  }
  const next=p.events.find(e=>e.kind==='gate'&&!e.passed&&e.d>p.d)
  const warning=next?.jump&&next.d-p.d<p.v*.777&&next.d-p.d>p.v*.01
  const q=top+(small?89:116)
  if(warning){
   rect(c,249,q-42,222,84,plum+'c2',41)
   flash(c,360,q+4*sin(t*14),'Jump!',yellow,58)
  }
  else if(life>0)flash(c,360,q-36*(1-life),notice,col,47)
  if(!small&&p.chain>=3)flash(c,360,y-129,p.chain+' in a row!',mint,32)
  // Wide, full-height controls keep the view open for incoming barriers.
  tap(0,115,234,H-115,'KeyA')
  tap(234,115,252,H-115,'Space')
  tap(486,115,234,H-115,'KeyD')
  for(const side of [-1,1]){
   const x=360+side*224,pressed=ctx.held(side===1?'KeyD':'KeyA')
   oval(c,x,y,r,r,pressed?white:plum+'a8',0,white+'cb',3)
   line(c,[x-20*side,y-23,x+10*side,y,x-20*side,y+23],pressed?plum:white,12)
  }
  const down=ctx.held('Space')
  rect(c,258,y-r*.79,204,1.58*r,down?mint:warning?white:yellow,r*.79)
  txt(c,'Jump',360,y,37,plum)
 }
 return {layout,draw}
}
