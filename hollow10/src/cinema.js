import * as T from 'three'
import {palace} from './palace.js'
import {model} from './smith.js'
import {sources} from './screen.js'
import {txt} from './ui.js'
import {rect,line,oval,poly,wrap,ink,green,cream,gold,teal} from './painter.js'
const {sin,cos,PI,abs,max,min,floor}=Math,clamp=(n,a=0,b=1)=>min(b,max(a,n))
const wine='#ad2940',navy='#181127'
const format=t=>!Number.isFinite(t)?'–':floor(t/60)+':'+String(floor(t)%60).padStart(2,'0')
function star(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r)
 poly(c,[0,-1,.21,-.22,1,0,.21,.21,0,1,-.21,.21,-1,0,-.21,-.22],color);c.restore()
}
function ident(c,t,big,prize){
 let grad=c.createRadialGradient(638,419,11,640,340,781)
 grad.addColorStop(0,'#e0783c');grad.addColorStop(.55,'#b63041');grad.addColorStop(1,'#391637')
 rect(c,0,0,1280,720,grad)
 for(let j=0;j<24;j++){
  const a=j*PI/12+t*.03
  poly(c,[640,339,640+920*cos(a),339+920*sin(a),640+920*cos(a+.13),339+920*sin(a+.13)],'#ffb1521c')
 }
 for(let j=0;j<44;j++){
  let x=j*367%1236+23,y=j*267%672+24
  star(c,x,y,5+3.3*sin(t*2+j),cream)
 }
 for(let k of [18,34])rect(c,k,k,1280-k*2,720-k*2,'#0000',24,k===18?gold:'#eb9c57',3)
 if(!big)return
 for(let j of [-1,1])for(let k of [0,1,2]){
  let n=k*11
  line(c,[640+j*(183+k*48),94+n,640+j*(514-k*36),94+n],gold,3)
 }
 txt(c,prize?'A SUNSET SQUARE PREMIERE':'T H E   P I C T U R E   S H O W',640,110,prize?38:30,cream)
 let title=prize?'FIRST LIGHT':'SLOP TV',size=prize?160:203,y=prize?267:305
 for(let [dy,co,w] of [[15,ink,24],[5,wine,21],[-2,gold,13]])txt(c,title,640,y+dy,size,co,'center','Title',w,co)
 txt(c,title,640,y-1,size,'#fff3ca','center','Title')
 if(prize){txt(c,'A Slop Cannon production',640,391,45,cream,'center','Fat',6,ink);return}
 rect(c,247,401,786,75,'#531f37',40,'#ffce6a',4)
 txt(c,'SUNSET SQUARE     •     ADMIT ONE',640,441,39,cream)
 for(let i=0;i<17;i++)oval(c,224+i*52,638,8,8,Math.floor(t*3+i)%3?gold:'#fff9df')
}
export function create(ctx){
 const scene=new T.Scene(),s=ctx.state,q=s.show
 const screenMaterial=new T.MeshBasicMaterial({color:0x06040a,toneMapped:false})
 const hall=palace(scene,screenMaterial),{camera,screen}=hall
 const temp=document.createElement('canvas');temp.width=9;temp.height=5
 const meter=temp.getContext('2d',{willReadFrequently:true}),glow=new T.Color(0xffca89),sample=glow.clone()
 const aim=new T.Vector3()
 let phase=q.built&&!q.premiere?'opening':'lobby',t=0,age=0,seat=q.seat??1,active=0,reaction=0,fade=4,flat=false
 let current,texture=null,notice='',showing=0,done=false,crop=null,drag=null,calibrate=false,projected=null,frameNo=0
 const unit=q.built?model(q.style||0):null
 if(unit){
  scene.add(unit);unit.scale.setScalar(1.29);unit.visible=false
  if(phase==='opening'){
   const poster=document.createElement('canvas')
   poster.width=1280;poster.height=720;ident(poster.getContext('2d'),.77,false,false)
   texture=new T.CanvasTexture(poster);texture.colorSpace=T.SRGBColorSpace
   screenMaterial.map=texture;screenMaterial.color.set(0xffffff);screenMaterial.needsUpdate=true
  }
 }
 const machine=new T.PointLight(0xffc868,0,8);machine.position.set(1.72,5.67,9.65);scene.add(machine)
 let src=sources(ctx,status=>{
  if(done)return
  fade=4;age=0
  if(status==='ended'){fade=30;return}
  if(status==='error'||status==='film-error'){
   release();calibrate=false;crop=drag=null;notice=src.error;showing=6;flat=false
   phase=status==='film-error'?'lobby':'connect';active=phase==='lobby'?2:src.capture?1:0
   ctx.theaterMusic(true);return
  }
  phase=status
  if(status==='connect')active=0
  ctx.theaterMusic(status!=='movie')
 })
 ctx.theaterMusic(true)
 function release(){
  current=null
  if(texture){texture.dispose();texture=null}
  screenMaterial.map=null;screenMaterial.color.set(0x06040a);screenMaterial.needsUpdate=true
 }
 function lobby(){
  release();src.close();phase='lobby';age=0;showing=0;calibrate=false;crop=drag=null;flat=false;fade=4
  ctx.theaterMusic(true)
 }
 function back(){
  if(calibrate){calibrate=false;drag=null;return}
  if(phase==='movie'||phase==='connect'){lobby();return}
  ctx.exit()
 }
 function playItem(i){
  active=i;showing=0
  if(i===0)src.tune()
  else if(i===1)src.short()
  else src.local()
 }
 function setupAction(i){
  active=i;showing=0
  if(i===0){src.tab();active=src.capture?1:0}
  else if(i===1&&src.capture)src.connect()
  else lobby()
 }
 function changeSeat(d){
  seat=(seat+3+d)%3;q.seat=seat;flat=false;fade=3;ctx.save()
  ctx.tone(473+d*67,.103,'sine',.036,589)
 }
 function cheer(){
  if(reaction>.28)return
  reaction=1
  for(let i=0;i<6;i++)ctx.tone([235,411,278,339,380,421][i],.09,'triangle',.026,121,i*.042)
 }
 function premiere(){
  if(q.premiere||!q.built)return
  q.premiere=true;q.premiereDay=s.day;s.money+=125;ctx.save();ctx.jingle();cheer()
  phase='award';age=0
 }
 function fullscreen(){
  if(document.fullscreenElement){document.exitFullscreen?.();return}
  if(!document.documentElement.requestFullscreen){flat=true;return}
  document.documentElement.requestFullscreen().catch(()=>{flat=true})
 }
 function toggleFlat(){flat=!flat;fade=2.3;calibrate=false}
 function press(){if(fade<=0&&phase==='movie')fade=3.25}
 function move(){if(phase==='movie')fade=3}
 function choose(){if(phase==='award'){lobby();src.short()}else if(phase==='lobby')playItem(active);else if(phase==='connect')setupAction(active);else if(phase==='movie')src.toggle()}
 function key(){
  let h=ctx.hit
  if(h('Escape')){back();return}
  if(phase==='opening')return
  if(h('KeyT')&&phase!=='connect'){lobby();playItem(0);return}
  if(phase==='lobby'||phase==='connect'){
   const delta=Number(h('KeyS')||h('KeyD'))-Number(h('KeyW')||h('KeyA'))
   if(delta)active=phase==='connect'&&!src.capture?(active===0?2:0):(active+delta+3)%3
   if(phase==='lobby'&&h('KeyL')){playItem(2);return}
  }
  if(h('Space')&&!ctx.pointer.hit){choose();fade=2.6;return}
  if(phase==='movie'){
   if(h('KeyB'))toggleFlat()
   if(h('KeyA'))changeSeat(-1)
   if(h('KeyD'))changeSeat(1)
   if(h('KeyH'))fade=fade>0?0:4
   if(h('KeyV')){ctx.mute();src.unmute();fade=3}
   if(h('KeyM'))lobby()
   if(h('KeyC'))cheer()
  }
 }
 function sync(){
  let v=src.video
  if(v&&v.readyState<2)return
  if(v!==current){
   release();current=v
   if(v&&src.kind!=='air'){
    texture=new T.VideoTexture(v);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true
    texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
    screenMaterial.map=texture;screenMaterial.color.set(0xffffff);screenMaterial.needsUpdate=true
   }
  }
  if(!v||v.readyState<2||!v.videoWidth)return
  if(++frameNo%5===1){
   try{
    meter.drawImage(v,0,0,9,5)
    let pixels=meter.getImageData(0,0,9,5).data,r=0,g=0,b=0
    for(let j=0;j<pixels.length;j+=4){r+=pixels[j];g+=pixels[j+1];b+=pixels[j+2]}
    sample.setRGB(r/11475,g/11475,b/11475,T.SRGBColorSpace)
    sample.multiplyScalar(1.91).addScalar(.07)
   }catch{
    // A cross-origin CDN may allow presentation without readback.
    if(src.kind==='air')sample.set(0xffce91)
   }
  }
 }
 function update(dt){
  t+=dt;age+=dt;showing-=dt;fade-=dt;reaction=max(0,reaction-dt*1.16)
  key()
  if(phase==='opening'&&age>=4.48)premiere()
  let ceremony=phase==='opening'||phase==='award'
  if(unit){
   unit.visible=ceremony
   unit.position.set(0,4.79+.106*sin(t*3.1),6.7)
   unit.rotation.y=ceremony?-.47+.37*sin(t*1.71)+(phase==='opening'?2*PI*max(0,1-age/2)**3:0):0
   unit.tick?.(t,ceremony?1:0)
   machine.intensity=ceremony?24+4*sin(t*6):0
  }
  if(phase==='movie'){src.update(dt);sync()}
  else sample.set(phase==='opening'?0xffc434:0xffab6a)
  glow.lerp(sample,min(1,dt*4.2));hall.update(t,phase==='movie'?seat:1,glow,reaction)
  if(phase==='opening'&&age>1.4&&age-dt<=1.4){cheer();ctx.jingle()}
  if(phase==='opening'&&age>2.8&&age-dt<=2.8)cheer()
 }
 function bounds(){
  let v=aim.set(-8,4.5,0).applyMatrix4(screen.matrixWorld).project(camera)
  let x=640+640*v.x,y=(1-v.y)*(ctx.portrait?ctx.theaterH||720:720)*.5
  return [x,y,1280-x*2,(1280-x*2)*9/16]
 }
 function draw(c){
  const [x,y,w,h]=bounds()
  const movie=phase==='movie',ceremony=phase==='opening'||phase==='award'
  let v=src.video
  function btn(left,top,width,txtLabel,fn,on=false,fs=21,ht=44){
   let hover=ctx.button(left,top,width,ht,fn),color=on?gold:hover?'#fff5dd':'#29192e'
   rect(c,left,top,width,ht,color,ht/2,on?'#fff0c3':'#ffe4ac',2)
   txt(c,txtLabel,left+width*.5,top+ht/2,fs,on||hover?ink:cream)
  }
  if(movie){
   let box=flat?[0,0,1280,720]:[x,y,w,h]
   let [a,b,W,H]=box
   if(!v||v.readyState<2||!v.videoWidth){
    rect(c,...box,navy);txt(c,'Warming up the projector'+'.'.repeat(1+floor(t*3)%3),640,b+H*.5,27,gold)
   }else{
    let iw=v.videoWidth,ih=v.videoHeight
    let region=!calibrate&&crop?crop:[0,0,1,1]
    let [sx,sy,sw,sh]=[iw*region[0],ih*region[1],iw*region[2],ih*region[3]],scale=min(W/sw,H/sh)
    let dx=a+(W-sw*scale)*.5,dy=b+(H-sh*scale)*.5
    projected=[dx,dy,sw*scale,sh*scale]
    if(flat||src.kind==='air'||crop||abs(iw/ih-16/9)>.002||calibrate){
     rect(c,...box,'#040309')
     c.drawImage(v,sx,sy,sw,sh,...projected)
    }
    if(calibrate){
     const p=ctx.pointer
     const point=()=>[clamp((p.x-dx)/projected[2]),clamp((p.y-dy)/projected[3])]
     if(p.hit&&p.x>=dx&&p.y>=dy&&p.x<dx+projected[2]&&p.y<dy+projected[3])drag=point()
     if(drag){
      let [u,z]=point(),x0=min(u,drag[0]),y0=min(z,drag[1]),rw=abs(u-drag[0]),rh=abs(z-drag[1])
      rect(c,dx+x0*projected[2],dy+y0*projected[3],rw*projected[2],rh*projected[3],'#ffcf361f',0,gold,3)
      if(!p.down){if(rw>.13&&rh>.13){crop=[x0,y0,rw,rh];calibrate=false}drag=null}
     }
    }
   }
   if(calibrate){
    txt(c,'Drag a box around the film to frame it',640,44,26,cream,'center','Fat',6,ink)
    btn(534,649,212,'Cancel',()=>calibrate=false);return
   }
   if(ctx.portrait)return
   if(src.awaiting){btn(502,486,276,'Click to unmute',()=>{if(s.muted)ctx.mute();src.unmute()},true,26)}
   if(fade<=0&&showing<=0)return
   rect(c,0,0,1280,71,'#120d21d9')
   btn(22,14,146,'‹   Program',lobby)
   const title=src.label.length>32?src.label.slice(0,30)+'…':src.label
   txt(c,title,196,36,23,cream,'left')
   const timing=src.live?'ON AIR':format(v?.currentTime)+'   /   '+format(v?.duration)
   txt(c,timing,881,36,20,gold,'right')
   btn(905,14,130,s.muted?'Unmute':'Mute',()=>{ctx.mute();src.unmute()})
   btn(1051,14,207,'F   Fullscreen',fullscreen)
   if(!src.live&&v&&Number.isFinite(v.duration)){
    rect(c,0,649,1280,6,'#281930');rect(c,0,649,1280*clamp(v.currentTime/v.duration),6,gold)
    ctx.button(0,641,1280,20,()=>{v.currentTime=clamp(ctx.pointer.x/1280)*v.duration})
   }
   rect(c,0,655,1280,65,'#120d21de')
   btn(18,665,117,'Exit',ctx.exit)
   btn(157,665,197,flat?'B   Seats':'B   Big screen',toggleFlat,true)
   btn(374,665,62,'‹',()=>changeSeat(-1),false,32)
   txt(c,['Back row','Middle','Front row'][seat],521,687,21,cream)
   btn(606,665,62,'›',()=>changeSeat(1),false,32)
   btn(693,665,167,'C   Cheer',cheer)
   if(src.kind==='tab')btn(883,665,159,crop?'Reset crop':'Crop tab',()=>{if(crop)crop=null;else{calibrate=true;flat=false}})
   else if(!src.live)btn(883,665,159,v?.ended?'Replay':v?.paused?'Play':'Pause',src.toggle)
   btn(1065,665,191,'H   Hide',()=>fade=0)
   if(src.subtitle&&age<16)txt(c,src.subtitle,640,610,20,cream,'center','Body',6,ink)
   if(src.kind==='tab'&&age<6&&!crop)txt(c,'Use Crop tab to frame just the film.',640,574,21,cream,'center','Body',6,ink)
   return
  }
  if(!ceremony){
   c.save();c.translate(x,y);c.scale(w/1280,h/720);ident(c,t,true,false);c.restore()
  }
  if(ctx.portrait)return
  if(phase==='connect'){
   rect(c,x+6,y+6,w-12,h-12,'#231732',5,gold,3)
   txt(c,'SLOP TV',640,153,53,gold,'center','Title')
   txt(c,'Channel 1    •    On air',640,204,24,cream)
   let msg=src.capture?'Open the live show, then come back here. Choose the Slop TV tab and share its audio.':'Open the live show in your browser. To bring it inside the game, try desktop Chrome or Edge.'
   wrap(c,msg,320,263,640,26,cream,33)
   btn(316,366,304,'1    Open Slop TV',()=>setupAction(0),active===0,24,57)
   if(src.capture)btn(640,366,324,'2    Share TV tab',()=>setupAction(1),active===1,24,57)
   btn(521,446,238,'Back to program',lobby,active===2,21)
   txt(c,'Tab video stays on this device. Leaving stops sharing.',640,524,19,teal,'center','Body')
  }
  if(phase==='lobby'){
   let opts=['Slop TV   •   Live','It’s Over   •   1:46','Your video']
   for(let i=0;i<3;i++)btn(283+i*246,y+h*.721,225,opts[i],()=>playItem(i),i===active,22,50)
  }
  if(ceremony){
   txt(c,phase==='award'?'A FULL HOUSE!':'FIRST LIGHT',640,176,76,gold,'center','Title',9,ink)
   txt(c,phase==='award'?'Home cinema unlocked     •     +125 scrip':'A Slop Cannon production',640,235,27,cream,'center','Fat',6,ink)
   if(phase==='award')btn(443,502,394,'Roll the film',choose,true,27,54)
  }
  btn(24,19,142,'Esc   Exit',ctx.exit)
  btn(1035,19,221,'F   Fullscreen',fullscreen)
  if(showing<=0&&phase==='lobby'&&!q.premiere)btn(457,628,366,q.built?'First light':'Visit Gus’s forge   ›',()=>ctx.ride('smith'),false,24,54)
  else if(!ctx.touch&&showing<=0&&!ceremony&&phase!=='connect')txt(c,'A / D    Select     •     Space    Play     •     T    Slop TV',640,671,22,cream,'center','Body',6,ink)
  if(showing>0)txt(c,notice,640,609,22,gold,'center','Fat',6,ink)
 }
 return {scene,camera,update,draw,move,press,fullscreen,playItem,setupAction,choose,
  get deck(){return {title:src.label,share:src.capture,awaiting:src.awaiting,hint:showing>0?notice:'',seconds:format(src.video?.currentTime),length:format(src.video?.duration)}} ,mute(){ctx.mute();src.unmute()},get live(){return phase==='movie'&&src.live},visibility:src.visibility,
  leave(){done=true;release();src.dispose();if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})},
  get mode(){return phase},get source(){return src.kind},get video(){return src.video},get seat(){return seat},get flat(){return flat},get crop(){return crop}}
}
