// One world-space scene in portrait. The board, fossil and glass on the
// workbench are the same models that the wide camera sees.
import {rect,oval,poly,icon,line} from './painter.js'
const {min,PI,cos,sin}=Math
const plum='#211c36',ivory='#fff5dc',gold='#ffcf64',mint='#76e3c2',berry='#ff8a7f',shade='#20182fea'
function type(c,text,x,y,size,limit,col=ivory,align='center',font='Fat'){
 c.save()
 c.font=size+'px '+font+',sans-serif'
 c.fillStyle=col;c.textBaseline='middle';c.textAlign=align
 c.fillText(String(text),x,y,limit);c.restore()
}
function fade(c,y0,y1,color=plum){
 const g=c.createLinearGradient(0,y0,0,y1)
 g.addColorStop(0,color+'f5');g.addColorStop(.48,color+'b7');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(0,y0,720,y1-y0)
}
function glass(c,x,y,w,h,fill=shade){
 c.save();c.shadowColor='#120b3159';c.shadowOffsetY=5;c.shadowBlur=14
 rect(c,x,y,w,h,fill,h/2)
 c.restore()
}
function keycap(c,tap,x,y,w,h,title,key,fill=gold,size=34){
 const x0=x-w*.5,y0=y-h*.5
 glass(c,x0,y0,w,h,fill)
 type(c,title,x,y,size,w-36,plum)
 tap(x0-3,y0-5,w+6,h+10,key)
}
function glint(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r)
 c.fillStyle=col
 c.beginPath();c.moveTo(0,-1)
 for(let i=0;i<4;i++){c.quadraticCurveTo(.13,-.14,1,0);c.rotate(PI*.5)}
 c.fill();c.restore()
}
function amberGem(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 poly(c,[-.91,.06,-.59,-.68,.16,-1,.86,-.54,.94,.26,.27,.97,-.62,.72],'#e46b28')
 poly(c,[-.91,.06,-.59,-.68,.16,-1,.86,-.54,.41,-.1,-.19,.48],'#ffbf34')
 poly(c,[-.59,-.68,.16,-1,.86,-.54,.21,-.28,-.4,-.3],'#ffed91')
 poly(c,[.41,-.1,.86,-.54,.94,.26,.27,.97],'#ff982d')
 glint(c,-.28,-.43,.39,'#fff7ca');c.restore()
}
function bag(c,n,capacity){
 rect(c,-18,-11,36,33,'#af735d',8)
 rect(c,-14,-20,28,17,'#f1a851',5)
 rect(c,-9,-16,18,12,shade,3)
 rect(c,-18,-14,36,29,'#ffbb52',7)
 rect(c,-14,0,28,15,'#c66c3b',3)
 rect(c,-5,-6,10,12,ivory,3)
 type(c,n+' / '+capacity,34,1,30,97,n>=capacity?berry:ivory,'left')
}
function meter(c,info,y,center=360,w=428){
 const marker=info.gold?'#fff6c5':ivory
 const x=center-w/2,half=w*.154,thumb=x+w*info.beat
 rect(c,x-5,y-15,w+10,30,'#130e25',15)
 rect(c,x,y-10,w,20,'#766381',11)
 rect(c,center-half,y-10,half*2,20,info.gold?'#ffe495':'#ffb656',10)
 c.save();c.shadowColor=info.gold?'#ffd552':'#1b132d';c.shadowBlur=info.gold?17:7
 rect(c,thumb-8,y-22,16,44,marker,8,'#35233f',2)
 c.restore()
}
function inventory(c,ctx,d,tap){
 const m=ctx.state.mine,used=m.depth<=ctx.state.fire.amber.lastDepth
 const y=161
 glass(c,26,y-34,416,68)
 c.save();c.translate(66,y)
 bag(c,m.bag.coal+m.bag.gems,d.capacity)
 line(c,[145,-13,145,13],'#ffffff44',2)
 oval(c,186,0,23,23,'#efdefa48')
 icon(c,'coal',186,0,1.12)
 type(c,m.bag.coal,215,1,29,50,ivory,'left')
 icon(c,'gem',282,0,1.17)
 type(c,m.bag.gems,311,1,29,50,mint,'left')
 c.restore()
 glass(c,477,y-34,217,68,used?shade:'#ffdf93')
 amberGem(c,518,y,21)
 type(c,used?'Fossil':'Amber',550,y,32,126,used?ivory:plum,'left')
 tap(464,y-42,239,84,'KeyR')
}
function feedback(c,H,tap,d){
 const text=d.note||''
 const y=H-332,shallow=H<1030
 if(H<910){
  glass(c,37,y-30,646,76)
  if(d.active){
   type(c,d.special||d.heading,69,y+7,28,165,ivory,'left')
   type(c,d.hp+(d.geode?' left':' HP'),287,y+7,25,90,gold)
   meter(c,d,y+8,486,300)
   tap(38,y-30,646,76,'Space')
  }else type(c,d.route,360,y+8,27,590)
  return
 }
 const width=shallow?470:546
 const x=360-width/2
 if(d.active){
  const ty=y-(shallow?44:58)
  glass(c,x,ty-32,width,y-ty+68,'#211933ed')
  type(c,d.special||d.heading,x+35,ty,31,width-218,ivory,'left')
  type(c,d.hp+(d.geode?' left':' HP'),x+width-147,ty,27,111,gold,'right')
  for(let i=0;i<3;i++)glint(c,x+width-112+i*34,ty,16,i<d.progress?gold:'#766483')
  meter(c,d,y)
  tap(x,ty-32,width,y-ty+74,'Space')
 }else{
  const title=d.heading||'Mine No. 1'
  glass(c,56,y-69,608,106,'#211933ed')
  type(c,title,360,y-34,32,540,gold)
  type(c,d.route,360,y+4,27,561,ivory,'center','Body')
 }
 const intro=d.active&&d.tutorial
 const message=text||intro&&'Hold Dig or tap the bar on gold'
 if(message&&H>1110){
  const yy=y-149
  c.font='27px Body'
  const w=min(640,c.measureText(message).width+56)
  glass(c,360-w/2,yy-26,w,52,'#231b37d9')
  type(c,message,360,yy,27,w-34,text?mint:ivory,'center','Body')
 }
}
function lens(c,H,tap,l,point){
 const win=l.step===3
 fade(c,0,min(399,H*.35))
 fade(c,H,H-min(562,H*.4))
 const msg=win?'Cinema lens recovered':l.miss?'A little further':l.ok?'Perfect focus':'Turn the jewel to the star'
 type(c,msg,360,186,42,652,win||l.ok?mint:ivory)
 if(win){
  type(c,'Take the lens to Gus in Sunset Square.',360,H-266,30,637)
  keycap(c,tap,360,H-134,402,97,'Continue','Space')
  return
 }
 for(let j=0;j<3;j++){
  const x=292+68*j
  oval(c,x,252,20,20,j===l.step||j<l.step?l.dyes[j]:shade,0,l.dyes[j],2)
  if(j<l.step)icon(c,'tick',x,252,1.07,plum)
  else type(c,j+1,x,252,25,33,j===l.step?plum:l.dyes[j])
 }
 const y=H-134
 const col=l.dyes[l.step]
 const [x,cy]=point(5.33,1.59,4.58)
 tap(x-131,cy-135,262,270,'Space')
 for(let sign of [-1,1]){
  const x=360+sign*235
  glass(c,x-54,y-54,108,108,'#fff6e6')
  c.save();c.translate(x,y);c.scale(sign,1)
  line(c,[-9,-17,9,0,-9,17],plum,8);c.restore()
  tap(x-63,y-63,126,126,sign<0?'KeyA':'KeyD')
 }
 keycap(c,tap,360,y,285,105,'Lock ring','Space',l.ok?mint:col)
}
export function mineHud(ctx,c,tap,d,point,field){
 const H=ctx.phoneH
 c.save();c.lineJoin=c.lineCap='round'
 if(d.lens)lens(c,H,tap,d.lens,point)
 else{
  fade(c,0,min(370,H*.32))
  fade(c,H,H-min(621,H*.48))
  field(c,point,H)
  inventory(c,ctx,d,tap)
  feedback(c,H,tap,d)
 }
 c.restore()
}
// The same transformation places both the WebGL objects and their tap regions.
export function slabLayout(H){
 const compact=H<1180
 const footer=H<940?150:compact?157:min(205,168+(H-1180)*.1)
 const board=min(638,H-footer-(compact?278:H*.407))
 const foot=H-footer,top=foot-board
 const x=compact?154:360,y=compact?(top+114)/2:(top+13)/2
 const diameter=compact?min(191,top-137):min(372,top-265)
 const scale=board/539
 return {top,board,foot,x,y,diameter,scale,compact,
  cell(i){return [360+(i%5-2)*95*scale,top+(board*.5)+(Math.floor(i/5)-2)*95*scale]}}
}
export function slabHud(ctx,c,tap,a){
 const H=ctx.phoneH
 const {top,foot,x,y,diameter,scale,compact,cell}=slabLayout(H)
 const play=a.mode==='play',lost=a.mode==='lost',win=a.mode==='won'
 c.save();c.lineJoin=c.lineCap='round'
 fade(c,0,compact?135:190)
 fade(c,H,foot-24)
 for(let j=0;j<10;j++){
  const phase=j*2.4+ctx.time*.22
  const r=diameter*(.57+.125*sin(.94*j)**2)
  glint(c,x+r*cos(phase),y+r*sin(phase),5+3*sin(ctx.time*3+j),j%2?gold:ivory)
 }
 const cx=compact?463:360,cy=compact?y:top-92
 const title=play?'Shards   '+a.pieces+' / 5':lost?'Slab cracked':a.name
 const sub=play?'One in each row and column':lost?'The fossil is still inside':win?'Fossil saved    +'+a.prize+' scrip':'Next find one floor down'
 type(c,title,cx,cy-(compact?23:4),compact?39:46,compact?403:627,play?ivory:gold)
 type(c,sub,cx,cy+(compact?22:45),compact?27:31,compact?419:623,win?mint:ivory,'center','Body')
 const size=95*scale
 for(let i=0;i<25;i++){
  const [cx,cy]=cell(i)
  if(a.tile(i)==='broken')icon(c,'x',cx,cy,1.53*scale,berry)
  if(a.selected===i&&play&&a.tile(i)==='vein'){
   const inset=.48*size
   c.beginPath();c.roundRect(cx-inset,cy-inset,2*inset,2*inset,14*scale)
   c.strokeStyle=ivory;c.lineWidth=5;c.stroke()
  }
  if(play)tap(cx-size/2,cy-size/2,size,size,()=>a.tap(i))
 }
 const by=H-84
 if(play){
  const lineY=foot+(by-foot)*.36
  if(H>=1180)type(c,a.advice?'Tap the highlighted tile':'Tap a golden crack',360,lineY-8,28,577,a.advice?mint:ivory,'center','Body')
  for(let j=0;j<3;j++){
   const bx=133+49*j
   c.save();c.translate(bx,by)
   c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-46,-12,-12,-26,0,-10)
   c.bezierCurveTo(12,-26,46,-12,0,17);c.fillStyle=j<3-a.mistakes?berry:'#5c435b';c.fill()
   c.restore()
  }
  keycap(c,tap,450,by,316,84,'Show clue','KeyR','#ffdf93',32)
 }else keycap(c,tap,360,by,378,82,lost?'Try again':'Back to mine','Space')
 c.restore()
}
