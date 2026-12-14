// One live 3D lane. Drag the lane or use the two fine-adjustment tracks.
import {rect,oval,line} from './painter.js'
import {txt} from './ui.js'
const {min,max,sin,cos,abs}=Math
const milk='#fff7dc',gold='#ffcf64',mint='#76e3c2',plum='#211c36',coral='#ff8c89'
const unit=x=>max(-1,min(1,x))
export function bowlPhone(ctx,camera,read,set){
 let h=0,drag='',deck=0
 function layout(w,height){
  if(!ctx.portrait){
   if(h){camera.aspect=16/9;camera.fov=44;camera.updateProjectionMatrix();drag='';h=0}
   return
  }
  if(h!==height){
   h=height;drag='';deck=min(412,h*.292)
   camera.aspect=w/h;camera.fov=min(79,max(69,72+(h-1558)*.023))
   camera.updateProjectionMatrix()
  }
  const {cameraT:t,flash,toss}=read()
  const follow=toss?unit(toss.b.x*.4)*.25*t:0
  const pitch=.454+max(0,min(.092,(1558-h)*.00029))*(1-t)+.046*t
  camera.position.set(follow,5.92-1.62*t+.033*sin(ctx.time*107)*flash,7.51-8.85*t)
  camera.rotation.set(-pitch,0,0)
 }
 function input(){
  const p=ctx.pointer
  if(!p||!h)return
  if(p.hit){
   const y=(p.y-h+deck)/deck
   drag=y>=.48||p.y<177?'':y>=.24?'hook':y>-.018?'aim':'lane'
  }
  if(!p.down&&!p.hit){drag='';return}
  if(!drag)return
  if(drag==='lane')set(2.097*unit((p.x-360)/268),null)
  else{
   const v=unit((p.x-402)/219)
   if(drag==='hook')set(null,abs(v)<.04?0:v*2.5)
   else set(v*2.097,null)
  }
 }
 function draw(c,tap){
  const {phase,who,frame,roll,total,pointsNow,shots,aim,spin,needle,elapsed,caption,pinsDown,prize,stats,toss}=read()
  const score=total.map((v,i)=>v+(who===i&&shots[i].length===frame?pointsNow:0))
  const bottom=h-deck,done=phase==='done',active=phase==='aim'
  c.save();c.lineCap=c.lineJoin='round'
  const shade=c.createLinearGradient(0,0,0,252)
  shade.addColorStop(0,'#19112ff7');shade.addColorStop(.52,'#241332a8');shade.addColorStop(1,'#24133200')
  rect(c,0,0,720,252,shade)
  const barY=h<1000?145:166
  rect(c,68,barY-36,584,72,'#211630da',36)
  for(const i of [0,1]){
   const color=who===i&&!done?(i?coral:mint):milk
   const x=i?547:171
   txt(c,i?'Boss':'You',x-23,barY,30,color)
   txt(c,score[i],x+43,barY,39,color)
  }
  line(c,[260,barY-15,260,barY+15],'#fdfaff45',2)
  line(c,[460,barY-15,460,barY+15],'#fdfaff45',2)
  txt(c,'Frame  '+(frame+1)+' / 3',360,barY,26,gold)
  function action(y,label,height){
   const w=min(516,height*6.3)
   rect(c,360-w/2,y-height/2+6,w,height,'#b85d31',height/2)
   rect(c,360-w/2,y-height/2,w,height,gold,height/2)
   txt(c,label,360,y+1,min(39,height*.51),plum)
   tap(45,y-height*.69,630,height*1.38,'Space')
  }
  if(active){
   const g=c.createLinearGradient(0,bottom-62,0,h)
   g.addColorStop(0,'#1a153100');g.addColorStop(.20,'#221937f5');g.addColorStop(1,'#17142c')
   rect(c,0,bottom-62,720,deck+62,g)
   for(let i=0;i<2;i++){
    const y=bottom+deck*(.122+i*.229),v=i?spin/2.5:aim/2.097,color=i?mint:gold
    txt(c,i?'Spin':'Aim',58,y,31,milk,'left')
    line(c,[183,y,621,y],'#655572',13)
    for(let j=-4;j<=4;j++)oval(c,402+j*54.75,y,j?2:3,j?2:10,'#f7eeee91')
    const x=402+219*v
    line(c,[402,y,x,y],color,12)
    oval(c,x,y,20,20,color);oval(c,x,y,9,9,plum)
   }
   const y=bottom+deck*.566
   rect(c,66,y-12,588,24,'#f57262',12)
   rect(c,213,y-12,294,24,gold)
   rect(c,308,y-13,104,26,'#35cc82')
   rect(c,351+282*needle,y-24,18,48,milk,8,plum,3)
   action(bottom+deck*.805,'Roll on green',min(99,deck*.236))
  }else if(!done){
   const whoText=who?'Boss':'You'
   const label=phase==='stop'?caption:phase==='boss'?'Lining up…':phase==='roll'&&elapsed>.5?pinsDown?pinsDown+' down':toss.b.gutter?'Gutter ball':'Rolling…':caption||'Rolling…'
   const y=h-min(155,h*.14)
   rect(c,79,y-78,562,155,'#211932eb',41)
   txt(c,whoText+'   •   Roll '+(roll+1),360,y-35,27,who?coral:mint)
   txt(c,label,360,y+25,46,milk)
   if(phase==='stop'&&pointsNow===10)for(let i=0;i<30;i++){
    const x=360+sin(i*2.399)*(137+277*elapsed),y=h*.534+cos(i*1.7)*41-(i%8)*77*elapsed+208*elapsed*elapsed
    c.save();c.translate(x,y);c.rotate(elapsed*7+i);rect(c,-6,-8,12,16,[gold,mint,milk,coral][i%4],3);c.restore()
   }
  }else{
   const y=max(389,h*.5)
   rect(c,0,0,720,h,'#100b274a')
   rect(c,52,y-179,616,427,'#201730ef',50)
   txt(c,total[0]>total[1]?'You beat the boss!':total[0]===total[1]?'A dead heat!':'Boss takes it!',360,y-113,47,milk)
   txt(c,total[0]+'   –   '+total[1],360,y-21,76,gold)
   txt(c,'+'+prize+' scrip    •    Best '+stats.best+' / 36',360,y+55,31,mint)
   action(y+157,'Bowl again',96)
  }
  c.restore()
 }
 return {layout,input,draw}
}
