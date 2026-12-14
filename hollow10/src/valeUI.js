import {txt} from './ui.js'
import {rect,oval,line,poly} from './painter.js'
import {mark,shade,face} from './touchart.js'
import {rooms,pulseTime,recharge} from './valeRun.mjs'
const {min,max,sin,PI}=Math
const ink='#252138',glass='#19182edb',edge='#fffdec44',paper='#fff9ec',honey='#ffce6b',mint='#8ff6d6',coral='#ff8069'
function pane(c,x,y,w,h,fill=glass,r=h/2){
 face(c,x,y,w,h,fill,r,5)
 rect(c,x+1,y+1,w-2,h-2,'transparent',r-1,edge,1.5)
}
function glyph(c,x,y,dodge,k=1,color=ink){
 c.save();c.translate(x,y);c.scale(k,k)
 if(dodge){
  for(let i of [-1,1])line(c,[i*10-10,-15,i*10+4,0,i*10-10,15],color,6)
 }else{
  oval(c,0,0,20,20,'transparent',0,color,4)
  poly(c,[0,-14,4,-4,14,0,4,4,0,14,-4,4,-14,0,-4,-4],color)
 }
 c.restore()
}
function crest(c,x,y,r,won){
 c.save();c.translate(x,y);c.scale(r/40,r/40)
 if(won){
  poly(c,[-34,-15,-15,-3,0,-26,15,-3,34,-15,27,15,-27,15],'#e89939')
  poly(c,[-34,-21,-15,-9,0,-30,15,-9,34,-21,27,10,-27,10],honey)
  rect(c,-28,17,56,8,honey,4)
  poly(c,[0,-12,7,-3,0,6,-7,-3],'#fb7665')
 }else{
  for(let d of [-1,1]){oval(c,d*13,-24,8,16,d===1?'#83e2c0':'#59bb8b',d*.78);oval(c,d*24,-10,9,9,ink)}
  oval(c,0,4,31,26,ink)
  for(let d of [-1,1]){oval(c,d*12,2,6,8,paper);oval(c,d*12,4,3,4,ink);oval(c,d*19,12,5,2.3,coral)}
  oval(c,0,13,3,3,coral)
 }
 c.restore()
}
export function valeUI(ctx,c,{W,H,tap,thumb,run,paused,pause,start,toggle,leave,prize,notice,ttl,winDelay,project,t}){
 const s=ctx.state,p=run.p,hand=ctx.portrait,touch=ctx.touch,ready=run.phase==='ready',won=run.phase==='won',lost=run.phase==='lost',result=won||lost,base=run.base
 const narrow=hand&&H<1050
 const title=rooms[run.room]
 const top=hand?66:49,k=hand?1.23:1
 const action=(cx,cy,id,fn)=>{
  const r=hand?38:touch?34:27
  pane(c,cx-r,cy-r,2*r,2*r);mark(c,id,cx,cy,1.12*r,paper)
  tap(cx-r-8,cy-r-8,2*r+16,2*r+16,fn)
 }
 shade(c,0,hand?230:144,'#100f2d99','#100f2d00',W)
 shade(c,H-(hand?386:140),hand?386:140,'#100f2d00','#100f2da6',W)
 if(p.hurt>0){
  const glow=c.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.hypot(W,H)/2)
  glow.addColorStop(.38,'#ff535000');glow.addColorStop(1,'rgba(255,74,54,'+p.hurt*1.38+')')
  rect(c,0,0,W,H,glow)
 }
 if(!paused&&!result){
  action(hand?65:56,top,ready?'back':'pause',ready?leave:pause)
  action(W-(hand?65:56),top,s.muted?'mute':'sound',ctx.mute)
 }
 if(!result){
  c.save();c.translate(W/2,top);c.scale(k,k)
  pane(c,-152,-27,304,54)
  for(let i=0;i<3;i++)oval(c,-123+17*i,0,5.3,5.3,i<run.room?mint:i===run.room?honey:'#ffffff44')
  txt(c,title,29,1,23,paper)
  c.restore()
  const x=hand?W/2:203,y=hand?top+100:top
  c.save();c.translate(x,y);c.scale(k,k)
  pane(c,-101,-27,202,54)
  for(let j=0;j<5;j++){
   c.save();c.globalAlpha=j<p.hp?1:.25
   mark(c,'heart',36*(j-2),1,j===p.hp-1&&p.hurt?47:37)
   c.restore()
  }
  c.restore()
  if(run.room===2){
   const a=run.mobs[0],w=hand?400:260,x=hand?W/2:W-252,y=hand?top+(narrow?164:202):top
   pane(c,x-w/2-14,y-30,w+28,60)
   txt(c,'King Kiln',x-w/2,y-9,hand?25:21,paper,'left')
   txt(c,a.hp+' / '+a.max,x+w/2,y-9,hand?22:18,honey,'right','Body')
   rect(c,x-w/2,y+9,w,9,'#ffffff33',5)
   if(a.hp)rect(c,x-w/2,y+9,w*a.hp/a.max,9,a.hp<=11?coral:honey,5)
  }
 }
 for(let m of run.mobs){
  if(!m.hp||m.kind===2||m.hp===m.max&&!m.wind)continue
  const [x,y]=project(m.x,m.hop+(m.kind?2.25:1.9),m.z)
  const w=14*m.max
  rect(c,x-w/2-4,y-7,w+8,14,glass,7)
  for(let j=0;j<m.max;j++)rect(c,x-w/2+j*14+1,y-3.5,12,7,j<m.hp?coral:'#ffffff42',4)
 }
 if(run.cleared&&run.room<2){
  const [x,py]=project(0,1,Math.min(base-5.65,p.z-2.7)),y=max(hand?310:189,py)
  for(let j=0;j<2&&p.z>base-5.04;j++){
   const yy=y-j*14+4*sin(t*5)
   line(c,[x-16,yy+9,x,yy-2,x+16,yy+9],ink,10)
   line(c,[x-16,yy+9,x,yy-2,x+16,yy+9],honey,6)
  }
 }
 if(ttl>0&&!result&&!paused){
  const y=hand?top+(run.room===2?(narrow?227:284):197):126
  c.save();c.globalAlpha=min(1,ttl*5);c.font=(hand?28:22)+'px Fat'
  const width=c.measureText(notice).width+57
  pane(c,(W-width)/2,y-25,width,50,glass)
  txt(c,notice,W/2,y,hand?28:22,mint)
  c.restore()
 }
 if(paused||result){
  if(result&&winDelay>.28)return
  const scale=hand?min(1.24,(H-44)/427):1
  const a=min(1,1-winDelay/.28)
  c.save();c.globalAlpha=a
  rect(c,0,0,W,H,'#130e2b89')
  c.translate(W/2,H/2);c.scale(scale,scale)
  pane(c,-252,-208,504,416,paper,46)
  function button(x,y,w,h,label,fn,fill,fg=ink){
   const left=W/2+x*scale,ty=H/2+y*scale
   const hot=!touch&&ctx.pointer.x>=left&&ctx.pointer.x<left+w*scale&&ctx.pointer.y>=ty&&ctx.pointer.y<ty+h*scale
   rect(c,x,y,w,h,hot?honey:fill,h/2)
   const key=y===1?'X':y===75?'A':won?'Y':'B'
   txt(c,(ctx.padActive?ctx.padLabel(key)+'   ':'')+label,x+w/2,y+h/2,24,hot?ink:fg)
   if(!winDelay)tap(left,ty,w*scale,h*scale,fn)
  }
  if(paused)mark(c,'pause',0,-149,54,ink)
  else crest(c,0,-149,46,won)
  txt(c,paused?'Taking a breather':won?'King Kiln bows!':'Out of steam',0,-79,43,ink)
  txt(c,paused?title+'   ·   '+(run.room+1)+' of 3':won?'+'+prize+' scrip   ·   '+run.perfect+' perfect dodges':"You kept everything in your bag.",0,-28,23,'#655872','center','Body')
  if(won)button(-178,1,356,55,s.vale.crown?'Ember crown   ·   On':'Ember crown   ·   Off',toggle,'#fce7c3')
  else txt(c,paused?'Dodge as the red circle fills.':'Dodge just before a stomp to charge Pulse.',0,23,22,'#715f69','center','Body')
  button(-211,75,422,66,paused?'Resume':won?'Back to town':'Try again',paused?pause:won?leave:start,'#116a58',paper)
  button(-211,146,422,54,won?'Play again':'Back to town',won?start:leave,paper)
  c.restore();return
 }
 if(touch&&(!ctx.padActive||hand)){
  const center=H-(hand?151:114),r=hand?75:61
  thumb?.(hand?134:124,center,hand?88:72,false)
  for(let i=0;i<2;i++){
   const dodge=i===0,x=dodge?W-(hand?275:238):W-(hand?108:94),y=center+(dodge?21:-20),radius=r*(dodge?.79:1)
   const key=dodge?'ShiftLeft':'Space',cooldown=dodge?p.dash/recharge:p.swing/pulseTime,fill=dodge?paper:p.boost?honey:mint
   pane(c,x-radius,y-radius,2*radius,2*radius,fill)
   if(cooldown){
    c.beginPath();c.arc(x,y,radius-4,-PI/2,PI*(1.5-2*cooldown));c.strokeStyle='#25403d66';c.lineWidth=7;c.stroke()
   }
   glyph(c,x+2,y-radius*.14,dodge,radius/80)
   txt(c,dodge?'Dodge':p.boost?'Surge':'Pulse',x,y+radius*.43,radius*.36,ink)
   tap(x-radius-8,y-radius-8,2*radius+16,2*radius+16,key)
  }
  if(ready){
   const y=H-(hand?342:238)
   if(hand&&!narrow){
    pane(c,97,y-45,526,90)
    txt(c,'Drag to move. Hold Pulse to fight.',360,y-14,27,paper)
    txt(c,'Dodge as the red ring fills.',360,y+19,25,mint,'center','Body')
   }else if(!hand){
    pane(c,W/2-201,H-135,402,70)
    txt(c,'Drag to move. Hold Pulse to fight.',W/2,H-113,23,paper)
    txt(c,'Dodge as the red ring fills.',W/2,H-85,21,mint,'center','Body')
   }else{
    pane(c,120,205,480,53);txt(c,'Drag to move. Hold Pulse to fight.',360,231,26,paper)
   }
  }
 }else{
  const y=H-49
  pane(c,W/2-248,y-28,496,56)
  for(const [left,key,label,cool] of [[411,'WASD','Move',0],[561,'Space',p.boost?'Surge':'Pulse',p.swing/pulseTime],[720,'Shift','Dodge',p.dash/recharge]]){
   const bg=left===561?p.boost?honey:mint:paper
   rect(c,left,y-16,73,32,bg,10)
   txt(c,ctx.padActive?ctx.padLabel(left===411?'LS':left===561?'A':'B'):key,left+36.5,y,17,ink)
   if(cool)rect(c,left+7,y+11,59*cool,3,'#1c234d66',1.5)
   txt(c,label,left+84,y,20,paper,'left')
  }
  if(ready){
   pane(c,W/2-243,y-84,486,43)
   txt(c,(ctx.padActive?'Hold '+ctx.padLabel('A'):'Hold Space')+' to pulse. Dodge as the red ring fills.',W/2,y-62,21,paper,'center','Body')
  }
 }
}
