// Porchlight • the first broadcast brings the neighbors out onto the boards.
import * as T from 'three'
import {actor} from './actors.js'
import {shadow} from './geo.js'
import {porchSet} from './porchSet.js'
import {porchTune} from './porchTune.js'
import {prop} from './porchProps.js'
import {book,join,neighbors,endShow} from './porchBook.mjs'
import {rect,oval,line} from './painter.js'
import {mark} from './touchart.js'
import {text,copy,gradient} from './folio.js'
const {min,max,sin,cos,PI}=Math
const cream='#fff8e6',gold='#ffce69',night='#191933',glass='#151738dd',jade='#a0f2ce',slate='#49405a'
export function create(ctx){
 const s=ctx.state,p=book(s),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,16/9,.06,155)
 const village=porchSet(scene),music=porchTune(ctx)
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const band=neighbors.map((n,i)=>{
  const a=actor(n.kind);scene.add(a)
  a.scale.setScalar(i===0?1.54:.93)
  shadow(a,0,.1,1.12,.82,.46)
  return {a,play:prop(a,i)}
 })
 const miner=actor();scene.add(miner);miner.scale.setScalar(.79);shadow(miner,0,0,1.06,.82,.5)
 let W=1280,H=720,t=0,age=0,mode='',side=0,index=0,glow=0,score=0,first=false,pulse=0,exited=false
 const move=vec=>vec.project(camera)
 const heads=band.map(()=>new T.Vector3())
 const beats=new Array(8).fill(0)
 function layout(w,h){
  W=w;H=h;camera.aspect=w/h
  camera.fov=w===720?Math.atan(.403*h/w)*360/PI:39
  camera.updateProjectionMatrix()
 }
 function set(k){mode=k;age=0;side=0}
 function next(){
  index=neighbors.findIndex((n,i)=>!(p.mask&(1<<i)))
  set(index<0?'ready':'ask')
 }
 function leave(){if(exited)return;exited=true;ctx.exit()}
 function clap(){
  const i=Math.round(age/.6)-2
  if(i<0||i>=8||beats[i]||Math.abs(age-(i+2)*.6)>.221)return
  beats[i]=1;score++;pulse=1
  ctx.tone([587,740,880,987,880,740,880,1175][i],.156,'sine',.093)
 }
 function action(which=side){
  if(exited)return
  if(mode==='dance'){clap();return}
  if(mode==='finish'&&age<.45)return
  if(mode==='ask'){
   if(!join(s,index,which))return
   music.join(index,which);ctx.save();set('reply')
  }else if(mode==='reply')next()
  else if(mode==='ready'){
   beats.fill(0);score=0;pulse=0;set('dance')
  }else if(mode==='finish'){
   if(which)leave()
   else set('ready')
  }
 }
 function update(dt){
  if(exited)return
  if(ctx.hit('Escape')){leave();return}
  t+=dt;age+=dt;pulse=max(0,pulse-dt*2.7)
  if((mode==='ask'||mode==='finish')&&(ctx.hit('KeyA')||ctx.hit('KeyD'))){
   side=1-side;ctx.tone(461,.055,'sine',.03,541)
  }
  if(ctx.hit('Space'))action()
  if(mode==='dance'&&age>=6.15){
   first=endShow(s,score);ctx.save();music.finish();set('finish');side=1
  }
  const dance=mode==='dance',party=dance||mode==='finish'
  const beat=(party?age:t)/.6
  glow+=((party?1:.11)-glow)*min(1,dt*3)
  music.tick(dt,p.mask,party)
  const accent=(1-beat%1)**3,energy=still?0:glow
  village(t,min(1,glow*(.81+.19*accent)+pulse*.18),p.mask)
  const focus=index<0?0:(index-1)*.64
  const lean=W===720?0:focus
  const rate=1-Math.exp(-dt*4)
  camera.position.x+=((lean+(still?0:.16*sin(t*.53)))-camera.position.x)*rate
  camera.position.y=4.2+energy*.16*cos(beat*PI/4)
  camera.position.z=12+energy*.35*sin(beat*PI/4)
  camera.lookAt(camera.position.x*.49,W===720?.77:1.12,0)
  camera.updateMatrixWorld()
  band.forEach(({a,play},i)=>{
   const active=!!(p.mask&(1<<i)),present=i===index
   const bob=still?0:(active?.057+energy*.085:present?.036:.012)
   const v=beat*PI+i*.31
   a.position.set((i-1)*2.68,bob*(1-cos(2*v))*.5,(i===1?-.37:.12)+(present?.18:0))
   a.rotation.set(0,(1-i)*.19+.063*energy*sin(v),bob*.67*sin(v))
   a.tick(t+.3*i,energy*.29)
   if(i)a.parts[i===1?"arm1":"arm-1"].rotation.x=-.8
   a.parts.head.rotation.z+=sin(v)*bob
   play(t,beat,active)
   move(heads[i].set(a.position.x,i===0?2.76:3.14,a.position.z))
  })
  miner.position.set(-1.06+energy*.18*sin(beat*PI/2),energy*.21*accent,2.31)
  miner.rotation.y=PI+.29*energy*sin(beat*PI)+(index===0?.33:-.4)
  miner.tick(t,energy*.85,0,0)
  for(let i of [-1,1]){
   const arm=miner.parts['arm'+i]
   arm.rotation.z+=i*energy*(.71+.87*pulse)
   arm.rotation.x-=energy*(.63+.78*pulse)
  }
 }
 function draw(c,tap=ctx.button){
  const tall=W===720,mid=W/2,cy=tall?68:56,rx=tall?65:61,pad=ctx.padActive,hand=ctx.touch&&!pad
  rect(c,0,0,W,168,gradient(c,0,0,0,168,'#080f30e3','#0b163500'))
  for(const [x,id,fn] of [[rx,'back',leave],[W-rx,s.muted?'mute':'sound',ctx.mute]]){
   const hot=tap(x-45,cy-45,90,90,fn)
   oval(c,x,cy,tall?40:31,tall?40:31,hot?gold:glass,0,'#fffad753',1.5)
   mark(c,id,x,cy,tall?44:36,hot?night:cream)
  }
  text(c,'Porchlight',mid,cy-11,tall?43:37,W-220,cream,'center')
  text(c,mode==='dance'?'LIVE FROM THE HOLLOW':'88.7 FM   •   THE PORCH BAND',mid,cy+28,tall?23:19,W-186,gold,'center','Body')
  const dance=mode==='dance',ending=mode==='finish'
  if(ending&&!still&&age<3.4){
   c.save();c.globalAlpha=min(1,(3.4-age)*1.1)
   for(let j=0;j<80;j++){
    const d=age-(j%7)*.067
    if(d<0)continue
    const x=mid+((j*151%311)/311-.5)*W*d*.72
    const y=H*.64-d*H*(.74+(j%13)*.032)+d*d*H*.46
    c.save();c.translate(x,y);c.rotate(d*(5+j%8))
    rect(c,-5,-3,11,6,[gold,jade,'#ff8c90',cream][j%4],2);c.restore()
   }
   c.restore()
  }
  for(let i=0;i<3;i++){
   const a=heads[i],x=(1+a.x)*W*.5,y=(1-a.y)*H*.5,active=p.mask&(1<<i)
   if(i===index||active){
    const color=i===index?gold:jade
    const ofs=still?0:4*sin(t*3+i)
    oval(c,x,y+ofs,21,21,glass,0,color,2)
    text(c,active?'♪':'…',x,y+ofs-(active?0:5),27,33,color,'center','sans-serif')
   }
  }
  const h=tall?min(414,H*.355):188,y=H-h-(tall?27:21)
  const w=tall?662:884,x=mid-w/2
  rect(c,0,y-60,W,H-y+60,gradient(c,0,y-60,0,H,'#18214100','#101735b0'))
  rect(c,x,y,w,h,cream,34,'#ffedbc',2)
  const n=neighbors[index],count=[1,2,4].filter(i=>p.mask&i).length
  const cap=dance?'Clap along':ending?(score===8?'Eight for eight!':'That’s our song.'):n?n.name+'   ·   '+n.part:'All together now'
  const header=mode==='ask'?'Seat '+(index+1)+' of 3':ending?score+' / 8   •   Best '+p.best:dance?score+' / 8':count+' / 3 joined'
  const top=y+h*.166
  text(c,cap,x+30,top,tall?36:31,w*.61,night)
  text(c,header,x+w-30,top,tall?26:22,w*.34,'#26664e','right','Body')
  const body=mode==='ask'?n.ask:mode==='reply'?n.reply[(p.replies>>index)&1]:
    mode==='ready'?(s.mine.bell?.songs===3?'Old Lou starts the tune you played under the mine. Clap when each light fills.':'Clap when each light fills. Eight beats, no pressure. The whole street is listening.') :
    first?'The band passed the hat. +88 scrip! From now on, radio requests pay 80 instead of 60.':'The porch lights will stay on. Tomorrow’s request line opens at the station for 80 scrip.'
  const by=y+h*.778,bh=tall?min(h*.28,94):62
  if(dance){
   const gap=tall?66:69
   for(let i=0;i<8;i++){
    const dist=age/.6-2-i,z=mid+(i-3.5)*gap,yy=y+h*.422
    const on=Math.abs(dist)<.3685
    const r=on?24:17
    oval(c,z,yy,r,r,beats[i]?'#167158':on?gold:dist>0?'#c6bdb9':'#e8ded2',0,on?night:'#ddcfb9',2)
    if(dist<0&&dist> -1)oval(c,z,yy,24-dist*12,24-dist*12,'transparent',0,'#e79635',2.5)
    text(c,beats[i]?'✓':i+1,z,yy+1,20,32,beats[i]?cream:night,'center',beats[i]?'sans-serif':'Fat')
   }
  }else copy(c,body,x+30,y+h*.26,w-60,h*.323,tall?31:25,slate,'left',true)
  const options=mode==='ask'?n.options:ending?['Play again','Head home']:[dance?(age<.95?'Get ready…':pulse>.2?'Right on time!':'Clap'):mode==='ready'?'Start the set':p.mask===7?'Meet the band':'Next neighbor']
  options.forEach((label,i)=>{
   const bw=(w-60-14*(options.length-1))/options.length
   const bx=x+30+i*(bw+14),sel=options.length===1||side===i
   const hot=tap(bx,by-bh/2,bw,bh,()=>action(i))
   rect(c,bx,by-bh/2,bw,bh,hot?gold:sel?night:'#ebe2d4',bh/2)
   const k=pad?ctx.padLabel('A'):'Space'
   const suffix=hand||!sel?'':'   ·   '+k
   text(c,label+suffix,bx+bw/2,by,tall?30:24,bw-29,hot||!sel?night:cream,'center')
  })
  if(!hand&&options.length===2&&!tall){
   for(let dir of [-1,1]){
    const bx=mid+dir*(w/2+43)
    oval(c,bx,by,28,28,glass)
    text(c,pad?dir<0?'‹':'›':dir<0?'A':'D',bx,by,22,37,cream,'center')
    tap(bx-30,by-30,60,60,()=>{side=dir<0?0:1})
   }
  }
 }
 next();layout(ctx.portrait?720:1280,ctx.portrait?ctx.phoneH:720)
 return {scene,camera,update,draw,leave:music.leave,portrait:{layout,draw},get mode(){return mode},get score(){return score},get age(){return age},get index(){return index}}
}
