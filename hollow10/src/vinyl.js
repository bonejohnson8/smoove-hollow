// Needle Drop. A local timing clock keeps the cues playable on silent phones
// and independent of Web Audio's output latency. Each master has three cues.
import * as T from 'three'
import {txt} from './ui.js'
import {rect,oval,line,poly} from './painter.js'
import {surface,gradient,text,ink,pine,paper,gold,white} from './folio.js'
import {mark} from './touchart.js'
import {platter,sleeve,colors} from './airArt.js'
import records from './records.json'
const {min,max,round,abs,sin,cos,PI}=Math
const mint='#6df8bb',foam='#fff2d7',TAU=PI*2
function circle(c,x,y,r,col){oval(c,x,y,r,r,col)}
function arc(c,r,a,d,w,col){
 c.beginPath();c.arc(0,0,r,a-d,a+d);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function turntable(c,x,y,r,id,angle,target,width,hits,time,flash,good){
 c.save();c.translate(x,y);c.scale(r/255,r/255)
 const wood=gradient(c,-330,-290,655,575,'#ffc276','#b35f49')
 surface(c,-323,-280,646,562,51,'#4c2632',3)
 rect(c,-323,-292,646,561,wood,51, '#ffd299',3)
 c.save();c.clip()
 for(let j=0;j<40;j++){
  const yy=j*16-308
  line(c,[-326,yy,-92,yy-4,133,yy+4,328,yy],'#712a3723',1.9)
 }
 c.restore()
 rect(c,-310,-278,620,533,gradient(c,-270,-247,553,504,'#576071','#2e2c42'),43,'#613642',4)
 for(let x of [-287,287])for(let y of [-251,228]){
  circle(c,x,y,7,'#292334');circle(c,x,y-1,5.3,'#bbaba2');line(c,[x-2,y-3,x+2,y+1],ink,1.4)
 }
 c.save();c.translate(-37,-10)
 for(let [r,co] of [[251,'#171427'],[246,'#a4a1ac'],[243,'#4b435a'],[230,'#201c2d']])circle(c,0,0,r,co)
 for(let i=0;i<112;i++){
  let a=TAU*i/112
  line(c,[233*cos(a),233*sin(a),239*cos(a),239*sin(a)],'#ddd8d7',i%7?1.6:3.7)
 }
 platter(c,0,0,224,id,angle*.74)
 circle(c,0,0,13,'#bfb6af');circle(c,1,-2,11,white);circle(c,0,-2,6,'#948688')
 if(hits<3){
  arc(c,191,target,width,35,'#0b0b21b0')
  c.save();c.shadowBlur=18;c.shadowColor='#00eb95';arc(c,191,target,width,25,mint);c.restore()
  arc(c,191,target,width*.24,26,'#fffabe')
  for(let d of [-1,1]){
   let a=target+d*width
   line(c,[170*cos(a),170*sin(a),214*cos(a),214*sin(a)],mint,4)
  }
  c.save();c.rotate(angle)
  const color=flash>.47&&!good?'#fc8766':gold
  poly(c,[147,0,178,-13,222,-10,222,10,178,13],color,'#171320',4)
  circle(c,198,0,10,white);circle(c,198,0,5,ink)
  c.restore()
 }
 if(flash>0){
  const t=1-flash/.68
  c.save();c.globalAlpha=min(1,flash*3)
  for(let j=0;j<22;j++){
   let a=j*.935+id,rr=107+t*(125+27*cos(j*7))
   circle(c,rr*cos(a),rr*sin(a),4.3,good?j%2?mint:gold:'#ff9070')
  }
  c.restore()
 }
 c.restore()
 // Hinged chrome tonearm. The needle moves in one groove after each clean pass.
 circle(c,236,-176,58,'#1f1f31');circle(c,236,-180,53,'#cbc3b5');circle(c,236,-180,44,'#322e3f')
 c.save();c.translate(236,-180);c.rotate(.085*hits+(flash>0?.052*sin(PI*flash/.68):0))
 rect(c,-21,-69,42,71,'#222031',10);rect(c,-24,-76,48,46,'#beb1af',7)
 for(let j=0;j<5;j++)rect(c,-24,-70+j*8,48,3,'#847782',2)
 for(let [offset,size,co] of [[5,24,'#090a185c'],[0,22,'#1d1b2e'],[0,17,'#a2989c'],[-3,6,white]]){
  line(c,[offset,0,offset-8,148,offset-83,243],co,size)
 }
 circle(c,0,0,24,'#cabdc0');circle(c,0,-2,17,'#666173')
 c.translate(-86,248);c.rotate(.62)
 rect(c,-19,-28,38,58,'#1b192c',8);rect(c,-17,-19,34,44,gold,6)
 for(let j=-1;j<=1;j++)rect(c,j*8-2,-11,4,18,ink,2)
 c.restore()
 rect(c,223,65,58,127,'#1d192b',21)
 for(let i=0;i<3;i++)circle(c,252,93+36*i,11,i<hits?mint:'#665b6f')
 c.restore()
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
 scene.background=new T.Color(0x23162c)
 const s=ctx.state,b=s.broadcast,stats=b.vinyl
 let id=b.disc,W=1280,H=720,t=0,age=0,angle=0,target=0,width=.48,hits=0,score=0,flash=0,good=false,feedback='',reward=0,tries=0
 function cue(){
  width=[.54,.438,.36][hits] || 0
  target=(angle+2.04+((id*3+hits*5)%7)*.39)%TAU
 }
 function reset(i){
  id=(i+8)%8;angle=-PI*.5;age=hits=score=flash=reward=tries=0;cue()
  b.disc=id;ctx.program('disc'+id)
 }
 reset(id)
 function drop(){
  if(hits>=3){
   if(age>.42)reset(id+1)
   return
  }
  if(flash>.4)return
  const delta=abs(Math.atan2(sin(angle-target),cos(angle-target)))
  good=delta<=width
  flash=.68;tries++
  if(!good){
   feedback='Try again';ctx.tone(230,.15,'triangle',.045,170)
   return
  }
  const exact=delta<width*.28
  feedback=exact?'Perfect!':'In the groove!'
  score+=round(100+100*(1-delta/width))
  const n=[392,523,784][hits++]
  ctx.tone(n,.23,'sine',.09,n*1.02)
  if(hits<3){cue();return}
  age=0
  const bit=1<<id,newMaster=!(stats.mask&bit)
  stats.mask=(stats.mask||0)|bit
  stats.wins=(stats.wins||0)+1
  stats.best=max(stats.best||0,score)
  if(newMaster){reward=20+(stats.mask===255?125:0);s.money+=reward}
  ctx.beacon(1);ctx.save();ctx.jingle()
 }
 function update(dt){
  if(ctx.hit('Escape')){ctx.exit();return}
  t+=dt;age+=dt;flash=max(0,flash-dt)
  if(ctx.hit('KeyA'))reset(id-1)
  else if(ctx.hit('KeyD'))reset(id+1)
  else if(ctx.hit('Space'))drop()
  angle=(angle+dt*(hits===3?.83:min(3.15,max(1.67,records[id].bpm*TAU/300)+hits*.18)))%TAU
 }
 function layout(w,h){W=w;H=h}
 function draw(c,tap=ctx.button){
  const tall=W===720,complete=hits>=3,rec=records[id],pal=colors[id],count=records.filter((_,i)=>stats.mask&(1<<i)).length
  rect(c,0,0,W,H,gradient(c,0,0,W*.8,H,pal[4],'#19172b'),0)
  c.save();c.globalAlpha=.42
  for(let y=-220;y<H+400;y+=240){
   c.save();c.translate(-86,y);c.rotate(-.16)
   for(let i=0;i<9;i++)sleeve(c,(i+round(y/240)+8)%8,i*210,0,197,12)
   rect(c,-100,176,1840,31,'#251d32',6)
   c.restore()
  }
  c.restore()
  rect(c,0,0,W,H,'#150e22aa',0)
  const head=tall?65:54
  for(const [x,g,fn] of [[tall?67:61,'back',ctx.exit],[W-(tall?67:61),s.muted?'mute':'sound',ctx.mute]]){
   const hot=tap(x-48,head-48,96,96,fn)
   circle(c,x,head,tall?42:32,hot?gold:paper);mark(c,g,x,head,tall?46:36,ink)
  }
  text(c,'Needle Drop',W*.5,head+1,tall?42:39,W-244,foam,'center')
  const R=tall?min(260,(H-300)*.277):248,X=tall?360:391,Y=tall?127+R*1.15+(H>1250?(H-1250)*.14:0):412
  turntable(c,X,Y,R,id,angle,target,width,hits,t,flash,good)
  const right=tall?360:981,ww=tall?648:481,xx=right-ww/2
  const top=tall?Y+R*1.074+18:133,hh=tall?min(H-top-21,573):523
  const compact=hh<465
  const base=tall?top+(H-top-21-hh)*.53:top
  surface(c,xx,base,ww,hh,36,'#272238',2,'#ffffff30')
  const keyName=ctx.padActive?ctx.padLabel('A'):ctx.touch?'Tap':'Space'
  const up=base+min(78,hh*.185)
  for(let d of [-1,1]){
   const x=right+(ww*.5-54)*d
   const hot=tap(x-46,up-43,92,86,()=>reset(id+d))
   circle(c,x,up,tall?32:29,hot?gold:'#fff6dc1a')
   mark(c,d<0?'back':'next',x,up,36,hot?ink:white)
  }
  text(c,rec.title,right,up-(compact?0:16),tall?39:32,ww-196,foam,'center')
  if(!compact)text(c,rec.artist,right,up+20,23,ww-190,'#e3ced4','center','Body')
  if(!compact){
   const size=min((ww-78)/8,hh*.106),row=base+hh*.313
   for(let j=0;j<8;j++){
    const x=right+(j-3.5)*size*1.05,span=size*.9
    if(id===j)rect(c,x-span/2-3,row-span/2-3,span+6,span+6,gold,10)
    sleeve(c,j,x-span/2,row-span/2,span,7)
    if(stats.mask&(1<<j)){circle(c,x+span*.34,row+span*.34,9,mint);line(c,[x+span*.34-4,row+span*.34-1,x+span*.34-1,row+span*.34+3,x+span*.34+5,row+span*.34-4],ink,2)}
    tap(x-size*.5,row-size*.5,size,size,()=>{if(id!==j)reset(j)})
   }
  }
  const y=base+hh*(compact?.394:.489)
  text(c,complete?'Mastered   •   '+score+' pts':flash>0?feedback:hits+' of 3 cues',right,y,min(tall?42:36,hh*.115),ww-48,complete||flash&&good?mint:gold,'center')
  const sub=complete?(reward?'+'+reward+' scrip   •   ':'')+count+' of 8 records':compact?'Tap when gold meets green':'Drop when the gold marker hits green.'
  text(c,sub,right,y+min(45,hh*.131),tall?28:23,ww-38,foam,'center','Body')
  const btnH=min(tall?104:83,hh*.26),dy=base+hh*(compact?.78:.75)
  const hot=tap(xx+25,dy-btnH/2,ww-50,btnH,drop)
  rect(c,xx+25,dy-btnH/2,ww-50,btnH,hot?white:complete?mint:gold,btnH/2)
  text(c,(complete?'Next record':'Drop needle')+(ctx.touch&&!ctx.padActive?'':'   ·   '+keyName),right,dy+1,tall?36:29,ww-85,ink,'center')
  if(!compact)text(c,count===8?'Gold record on your cabin wall':complete?'Back to the ridge or keep spinning.':count+' / 8 mastered    •    Best  '+(stats.best||0),right,base+hh*.916,22,ww-45,'#dac8da','center','Body')
  tap(X-1.21*R,Y-1.12*R,2.42*R,2.15*R,drop)
 }
 return {scene,camera,draw,update,portrait:{draw,layout},get track(){return id},get mode(){return hits===3?'results':'play'},get dial(){return {angle,target,width,hits,tries,score}}}
}
