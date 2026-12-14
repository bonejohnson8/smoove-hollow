import {panel,txt} from './ui.js'

const ink='#40263a',cream='#fff1ce',gold='#ffca4e',sea='#196f73',rust='#ca5142'

// Hand-lettered local place names. The pen follows the baseline from left to right.
const letters={
 ' ':[8,''],
 a:[13,'M10 12 C9 4 -1 11 1 18 Q4 25 10 10 Q7 25 14 17'],
 b:[13,'M1 19 Q2 -3 6 0 Q9 2 2 13 C10 2 15 12 8 19 Q4 22 3 17 Q8 21 14 16'],
 c:[11,'M9 12 C11 3 -2 11 2 19 Q5 22 12 16'],
 d:[14,'M10 11 C7 6 1 10 1 17 Q3 25 9 14 C17 -4 10 -7 10 14 Q10 23 15 17'],
 e:[11,'M0 17 C10 12 10 6 5 9 Q-1 12 2 18 Q5 22 12 16'],
 f:[9,'M0 17 Q12 2 8 0 C3 -3 0 32 4 26 Q8 22 2 16 Q8 18 11 15'],
 g:[13,'M11 10 Q3 5 1 15 C0 23 7 19 10 12 Q10 30 4 27 C0 24 12 20 15 16'],
 h:[13,'M0 20 C2 -6 9 -4 3 8 L0 19 Q11 0 9 16 Q8 23 14 17'],
 i:[6,'M2 10 Q-1 25 7 16 M3 5 L3 4'],
 k:[12,'M1 19 Q2 -4 6 0 Q9 3 2 12 M1 17 Q11 3 10 10 Q9 14 4 15 Q8 24 13 17'],
 l:[7,'M0 16 C12 -4 1 -5 1 12 Q0 25 8 16'],
 m:[20,'M0 19 L2 9 L1 18 Q10 0 7 19 Q17 1 16 15 Q15 24 21 16'],
 n:[13,'M0 19 L2 9 L1 18 Q11 1 10 15 Q9 23 14 17'],
 o:[12,'M8 9 C2 6 -3 20 4 20 C10 20 12 7 7 9 Q7 14 13 12'],
 p:[13,'M2 10 L0 27 M1 16 Q11 2 10 13 Q9 24 3 18 Q9 21 14 16'],
 r:[10,'M0 18 Q5 10 3 8 Q1 11 8 11 Q3 24 11 16'],
 s:[10,'M0 17 Q9 5 7 9 C4 12 13 19 4 20 Q-1 19 3 18 Q8 20 11 16'],
 t:[9,'M5 3 Q-3 28 10 16 M0 10 L9 9'],
 u:[14,'M2 9 Q-1 28 10 12 L11 9 Q8 25 15 16'],
 v:[11,'M1 10 Q0 25 6 18 C10 12 9 6 7 10 Q7 13 12 12'],
 w:[18,'M1 10 Q0 28 8 11 Q8 24 13 18 C18 10 15 7 14 10 Q14 13 19 12'],
 y:[13,'M2 9 Q-1 28 10 11 Q8 30 2 27 C-1 24 12 18 14 16'],
 B:[18,'M2 5 C14 -6 25 5 8 10 C25 9 14 24 2 19 M6 4 L3 18'],
 C:[17,'M14 7 C20 -6 2 0 1 13 C0 23 10 22 17 15'],
 F:[17,'M0 6 Q2 -1 17 2 M7 2 L4 21 M1 12 L13 10'],
 H:[19,'M6 2 Q1 0 1 6 M6 2 L2 20 M17 1 Q11 24 19 17 M0 13 L16 9'],
 J:[15,'M1 3 Q7 0 15 1 M11 2 Q10 27 1 19 Q-1 15 6 14'],
 L:[16,'M0 19 Q10 8 10 3 C8 -5 2 5 5 18 Q13 22 17 17'],
 M:[24,'M0 18 Q4 -6 7 2 L10 18 Q22 -6 21 3 Q17 25 24 16'],
 O:[18,'M14 3 C7 -5 -4 16 4 20 C15 23 22 -4 10 4'],
 P:[17,'M0 6 C8 -4 25 2 13 10 Q8 13 5 12 M6 4 L2 21'],
 R:[18,'M0 6 C8 -4 25 2 13 10 Q8 13 5 12 M6 4 L2 21 M8 12 Q14 23 19 17'],
 S:[17,'M13 6 C23 -4 0 0 4 7 Q6 9 12 12 C22 18 -2 24 1 16'],
 T:[18,'M0 6 Q2 -1 18 2 M9 2 Q3 25 14 16'],
 W:[25,'M1 6 Q3 -2 5 2 L5 19 Q11 11 12 4 Q13 31 21 12 Q26 -2 22 1']
}
const pen=new Map()
function lettering(c,s){
 const glyphs=[...s].map(i=>letters[i])
 if(glyphs.some(g=>!g))return txt(c,s,38,669,34,sea,'left','Body')
 const scale=Math.min(2.1,352/glyphs.reduce((n,g)=>n+g[0],0))
 c.save();c.translate(44,667-10*scale);c.rotate(-.039);c.scale(scale,scale);c.transform(1,0,-.16,1,0,0)
 c.lineWidth=2.04;c.strokeStyle=sea;c.lineCap=c.lineJoin='round'
 for(let [w,d] of glyphs){
  if(!pen.has(d))pen.set(d,new Path2D(d))
  c.stroke(pen.get(d));c.translate(w,0)
 }
 c.restore()
}

function stamp(c,day){
 c.save();c.translate(1184,96);c.rotate(.111)
 c.fillStyle=cream;c.fillRect(-45,-53,90,106)
 for(let j of [-1,1]){
  for(let i=-4;i<=4;i++){
   c.beginPath();c.arc(i*10,53*j,4,0,7);c.fill()
  }
  for(let i=-5;i<=5;i++){
   c.beginPath();c.arc(45*j,i*10,4,0,7);c.fill()
  }
 }
 c.fillStyle=sea;c.fillRect(-39,-47,78,94)
 c.fillStyle=gold;c.beginPath();c.arc(12,-21,15,0,7);c.fill()
 c.fillStyle='#83bf9b';c.fill(new Path2D('M-39 9 L-12 -33 L7 -4 L21 -22 L39 8 V27 H-39 Z'))
 c.fillStyle=cream;c.fill(new Path2D('M-23 -16 L-12 -33 L-2 -17 L-9 -20 L-12 -16 L-15 -20 Z'))
 c.fillStyle='#14464e'
 for(let i=-2;i<3;i++){
  let x=i*15,y=i%2?0:-9
  c.beginPath();c.moveTo(x,y);c.lineTo(x-9,25);c.lineTo(x+9,25);c.fill()
 }
 txt(c,'HOLLOW',0,36,17,cream)
 c.restore()
 c.save();c.translate(1102,126);c.rotate(-.218)
 c.lineWidth=3;c.strokeStyle=ink
 for(let i=-1;i<=1;i++){
  c.beginPath();c.moveTo(-136,i*8)
  c.bezierCurveTo(-103,-18+i*8,-86,10+i*8,-50,i*8);c.stroke()
 }
 c.beginPath();c.arc(0,0,48,0,7);c.fillStyle='#ffefcbed';c.fill()
 for(let r of [43,48]){
  c.beginPath();c.arc(0,0,r,0,7);c.stroke()
 }
 txt(c,'DAY',0,-13,19,ink)
 txt(c,String(day),0,12,27,ink)
 c.restore()
}

function frame(c,ctx){
 c.save()
 c.fillStyle=cream
 c.beginPath();c.rect(0,0,1280,720);c.roundRect(19,19,1242,605,15);c.fill('evenodd')
 c.lineWidth=2;c.strokeStyle='#804835'
 c.beginPath();c.roundRect(19,19,1242,605,15);c.stroke()
 for(let j=0;j<2;j++){
  for(let i=0;i<32;i++){
   c.fillStyle=i%2?rust:sea
   let x=i*40+6,y=j?706:5
   c.beginPath();c.moveTo(x,y+8);c.lineTo(x+7,y);c.lineTo(x+30,y);c.lineTo(x+23,y+8);c.fill()
  }
 }
 // Embossed divider, visible only on the finished card.
 c.save();c.translate(655,665);c.strokeStyle=sea;c.lineWidth=3;c.lineJoin='round';c.lineCap='round'
 c.stroke(new Path2D('M-180 0 H-53 M53 0 H180 M-120 6 H-60 M60 6 H120 M-30 12 L-9 -16 L3 0 L12 -11 L30 12 H-30 M-17 -5 L-11 -3 L-7 -7 L-2 -4 M3 0 L12 12'))
 for(let j of [-1,1]){c.beginPath();c.arc(j*42,0,4,0,7);c.fillStyle=rust;c.fill()}
 c.restore()
 lettering(c,ctx.world.zone)
 txt(c,'Smoove Hollow',1238,666,36,rust,'right','Title')
 stamp(c,ctx.state.day)
 c.restore()
}

function vertical(c,ctx){
 const h=ctx.phoneH
 c.save()
 c.strokeStyle=cream;c.lineWidth=27;c.strokeRect(0,0,720,h)
 c.fillStyle=cream;c.fillRect(0,h-101,720,101)
 txt(c,ctx.world.zone,40,h-55,36,sea,'left','Title')
 txt(c,'Day '+ctx.state.day,677,h-55,29,rust,'right')
 c.restore()
}
function capture(ctx,canvas){
 const shot=document.createElement('canvas')
 shot.width=Math.max(1280,canvas.width);shot.height=shot.width*9/16
 if(ctx.portrait){shot.width=canvas.width;shot.height=canvas.height}
 const c=shot.getContext('2d')
 if(ctx.portrait){
  c.drawImage(canvas,0,0)
  c.scale(shot.width/720,shot.height/ctx.phoneH)
  if(ctx.modal.frame)vertical(c,ctx)
 }else{
 c.scale(shot.width/1280,shot.height/720)
 c.drawImage(canvas,0,0,1280,720)
 if(ctx.modal.frame)frame(c,ctx)
 }
 const a=document.createElement('a')
 a.download='Smoove-Hollow-Day-'+ctx.state.day+'.png';a.href=shot.toDataURL('image/png');a.click()
 ctx.tone(892,.04,'triangle',.077,321)
 ctx.tone(1234,.05,'triangle',.063,650,.066)
}

export function photoUI(ctx,c,canvas){
 const u=ctx.modal
 if(ctx.hit('KeyF'))u.frame=!u.frame
 if(u.snap){
  u.snap=false
  try{capture(ctx,canvas)}catch{ctx.toast('Could not export this photo.')}
 }
 if(ctx.portrait){if(u.frame)vertical(c,ctx);return}
 if(u.frame)frame(c,ctx)
 const button=(x,y,w,label,on,fill=cream)=>{
  const over=ctx.button(x,y,w,50,on)
  panel(c,x,y,w,50,over?'#ffe898':fill,ink,19,3)
  txt(c,label,x+w/2,y+27,22,over||fill!==sea?ink:cream)
 }
 button(37,36,145,'Esc   Close',ctx.close)
 button(423,638,125,'Q   Pose',()=>u.pose=(u.pose+1)%4)
 button(558,638,158,'F   Frame '+(u.frame?'on':'off'),()=>u.frame=!u.frame,u.frame?sea:cream)
 button(726,638,171,'Space   Save',()=>u.snap=true,gold)
 button(37,296,100,'A   Left',()=>u.yaw=Math.max(-1.35,u.yaw-.17))
 button(1135,296,108,'D   Right',()=>u.yaw=Math.min(1.35,u.yaw+.17))
 button(528,36,107,'W   In',()=>u.zoom=Math.max(.67,u.zoom-.09))
 button(645,36,107,'S   Out',()=>u.zoom=Math.min(1.75,u.zoom+.09))
}
