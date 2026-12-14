import {rect,oval,icon} from './painter.js'
import {mark,shade} from './touchart.js'
import {txt} from './ui.js'
const {PI,min,max,ceil}=Math
const ink='#291c39',glass='#231932ea',pearl='#fff8e5',gold='#ffda7e',mint='#97f2d5'
const border='#fff6cd49'
function fitted(c,str,x,y,size,color,room,font='Fat'){
 c.font=size+'px '+font
 txt(c,str,x,y,min(size,size*room/max(1,c.measureText(str).width)),color,'left',font)
}
function disc(c,x,y,r,beat){
 c.save();c.translate(x,y);c.scale(r/37,r/37);c.rotate(beat*1.028)
 oval(c,0,0,37,37,'#100d22',0,'#625578',2)
 for(let i=0;i<5;i++)oval(c,0,0,15+i*4,15+i*4,'transparent',0,'#393451',1.7)
 c.fillStyle='#ccdbfd31'
 for(let i=0;i<2;i++){
  c.rotate(PI);c.beginPath();c.moveTo(0,0);c.arc(0,0,35,.06,.57);c.fill()
 }
 oval(c,0,0,15,15,'#f57c6d')
 oval(c,0,0,11,11,gold)
 oval(c,0,0,4,4,ink);c.restore()
}
function heart(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-33,-3,-11,-23,0,-11)
 c.bezierCurveTo(11,-23,33,-3,0,17);c.fillStyle='#c7335d';c.fill()
 oval(c,-8,-8,4,2,'#fff2cf',-.58)
 c.restore()
}
export function showControls(ctx,c,u){
 const {W,H,t,wait,first,beat,bonus,chain,cheerAge,record,leave,swap,cheer,tap}=u
 const phone=W===720,tall=phone&&H>1040,touch=ctx.touch&&!ctx.padActive
 const beatRise=(1-beat%1)**2,r=phone?41:31,edge=phone?28:29,cy=edge+r-4
 c.save()
 c.lineCap=c.lineJoin='round'
 shade(c,0,phone?202:136,'#100d2f8b','#14112a00',W)
 shade(c,H-(tall?420:195),tall?420:195,'#27142c00','#140d2ea1',W)
 function round(x,y,r,symbol,fn){
  const over=tap(x-r-5,y-r-5,r*2+10,r*2+10,fn)
  oval(c,x,y,r,r,over&&!ctx.touch?'#504468':glass,0,border,2)
  if(symbol==='back')mark(c,symbol,x,y,1.21*r,pearl)
  else icon(c,symbol,x,y,r/30,pearl)
 }
 round(edge+r,cy,r,'back',leave)
 round(W-edge-r,cy,r,ctx.state.muted?'mute':'sound',()=>ctx.mute())
 const x=phone?125:109
 txt(c,'Hollow Radio',x,cy-(phone?16:12),phone?34:29,pearl,'left','Fat',4,'#23193388')
 const small=phone?22:18
 txt(c,'88.7 FM   ·   Signal Ridge',x,cy+(phone?18:14),small,'#ffdfb3','left','Body',4,'#23193388')
 const live=wait<0,lit=live?'ON AIR':'STANDBY'
 const w=phone?149:132,bx=W-edge-r*2-w-16
 rect(c,bx,cy-r*.71,w,r*1.42,glass,r,border,1.6)
 if(live)oval(c,bx+24,cy,10+beatRise*4,10+beatRise*4,'#ff4f6654')
 oval(c,bx+24,cy,7,7,live?'#ff6570':gold)
 txt(c,lit,bx+w*.58,cy,phone?23:19,pearl)
 // Keep the premiere and prize legible over the sky, above the DJ.
 if(wait> -3.6){
  c.save()
  const alpha=min(1,t*6,(3.6+wait)*2.6)
  c.globalAlpha=max(0,alpha)
  const x=W*.5,y=phone?(tall?H*.214:166):145
  if(wait>0){
   const n=ceil(wait/.83)
   rect(c,x-112,y-33,224,66,glass,33,border,2)
   txt(c,'Live in',x-30,y,32,pearl)
   oval(c,x+73,y,25,25,gold)
   txt(c,''+n,x+73,y,34,ink)
  }else{
   const w=first?372:252
   rect(c,x-w*.5,y-32,w,64,'#ffedb2',32,'#fff5dd',2)
   if(first){
    txt(c,'First show',x-90,y,27,ink)
    icon(c,'scrip',x+5,y,1)
    txt(c,'+250 scrip',x+101,y,27,ink)
   }else txt(c,'Encore!',x,y,31,ink)
  }
  c.restore()
 }
 const h=tall?112:86,y=tall?H-219:H-68,left=phone?24:32,width=tall?672:phone?451:529
 const radius=tall?39:30
 rect(c,left,y-h*.5,width,h,glass,h*.45,border,1.7)
 for(let d of [-1,1]){
  const inset=h*.5+(touch?3:14),cx=d<0?left+inset:left+width-inset
  const over=tap(cx-h*.5,y-h*.5,h,h,()=>swap(d))
  oval(c,cx,y,radius,radius,over&&!ctx.touch?'#766489':'#fff9ea1e')
  if(!touch){
   const key=ctx.padActive?ctx.padLabel(d<0?'LB':'RB'):d<0?'A':'D'
   txt(c,key,cx,y,20,pearl)
   mark(c,d<0?'back':'next',cx+d*(radius+11),y,26,pearl)
  }else mark(c,d<0?'back':'next',cx,y,radius*1.24,pearl)
 }
 const dx=left+h+9
 const sx=phone&&!tall?dx:dx+(tall?93:81)
 if(!phone||tall)disc(c,dx+(tall?38:34),y,tall?39:32,beat)
 const space=left+width-h-sx-10
 fitted(c,record.title,sx,y-(tall?17:12),tall?33:26,pearl,space)
 fitted(c,record.artist,sx,y+(tall?18:15),tall?24:19,mint,space,'Body')
 // A heart on the downbeat gives the audience its cue, even while muted.
 const cw=tall?360:phone?199:249,ch=tall?94:77
 const cx=tall?W*.5:W-left-cw*.5,by=tall?H-85:y
 const over=tap(cx-cw*.5,by-ch*.5,cw,ch,cheer)
 const bright=over&&!ctx.touch||cheerAge<.195
 oval(c,cx,by+4,cw*.48,ch*.42,'#22182f5b')
 rect(c,cx-cw*.5,by-ch*.5,cw,ch,bright?'#fff7c9':gold,ch*.5,'#ffefb1',2)
 heart(c,cx-cw*.5+ch*.58,by,1+.24*beatRise)
 const pad=ctx.padActive?ctx.padLabel('A'):'Space'
 if(!touch){
  rect(c,cx+25,by-20,83,40,'#41273b',13)
  txt(c,pad,cx+66,by,21,pearl)
 }
 txt(c,touch&&tall?'Cheer on beat':'Cheer',cx+(touch?25:-23),by,tall?34:28,ink)
 if(cheerAge<.927){
  const y=(tall?H-315:by-ch*.5-41)-min(1,cheerAge)*14
  c.globalAlpha=min(1,(.927-cheerAge)*4)
  txt(c,bonus?(chain>1?'On beat ×'+chain:'On beat!'):'Woo!',cx,y,tall?40:30,bonus?mint:pearl,'center','Fat',7,ink)
 }
 c.restore()
}
