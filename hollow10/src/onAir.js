// The first broadcast. The booth, audience, lights and sky follow the same
// musical clock, even during a silent encore or when changing records.
import * as T from 'three'
import {concert} from './onAirSet.js'
import {skyline} from './onAirSky.js'
import {showControls} from './onAirUI.js'
import records from './records.json'
const {sin,cos,min,max,abs,round,PI}=Math
const smooth=(t,u=min(1,max(0,t)))=>u*u*(3-2*u)
export function create(ctx){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,16/9,.08,105)
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const stage=concert(scene),sky=skyline(scene,still),b=ctx.state.broadcast
 let W=1280,H=720,t=0,beat=0,track=b.disc||0,wait=2.49,live=false,first=false,done=false
 let cheerAge=10,encoreAge=10,bonus=false,chain=0,last=-1,side=-1
 const view=new T.Vector3()
 function frame(){
  const phone=W===720,ratio=H/W,play=max(0,-wait)
  // Start near the turntables, then lift up over the dance floor.
  const rise=still?1:smooth((play+.74)/3.13)
  const drift=still?0:smooth((play-1)/4)
  const yaw=still?0:-.189*(1-rise)+drift*(phone?.163:.315)*sin(.343*play)
  const pull=drift*(.5-.5*cos(play*.391))
  const crane=drift*(.5-.5*cos(play*.269))**3
  const fov=phone?min(94,50+22*(ratio-1)):42.3
  const width=phone?8.46+2.24*rise+pull*.93:13.86+3.55*rise+pull*1.52
  const back=.5*width*H/W/Math.tan(fov*PI/360)
  const target=1.98+.29*(1-rise)+(phone?.47:0)+.11*drift*sin(play*.504)
  camera.position.set(sin(yaw)*back,3.36+rise*(phone?2.95:1.38)+pull*1.5+crane*2.61,cos(yaw)*back)
  view.set(0,target,0);camera.lookAt(view)
  camera.aspect=W/H;camera.fov=fov;camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
 }
 function layout(w,h){
  if(w===W&&h===H)return
  W=w;H=h;frame()
 }
 function leave(){
  if(done)return
  done=true;ctx.exit()
 }
 function swap(d){
  if(done)return
  track=(track+d+records.length)%records.length
  b.disc=track
  ctx.program(records[track].id)
  beat=0;chain=0;last=-1;ctx.save()
 }
 function cheer(){
  if(done||cheerAge<.178)return
  const clock=round(beat)
  if(clock===last)return
  last=clock
  bonus=abs(clock-beat)<.234
  chain=bonus?min(99,chain+1):0
  cheerAge=0
  side*=-1
  sky.launch(side*(W===720?2.71:4.5),W===720?7.8:5.66,-4.61,bonus?1.04:.76,bonus?1:0)
  if(!ctx.state.muted){
   const f=bonus?659:392
   ctx.tone(f,.14,'triangle',.035,f*1.45)
   if(bonus)ctx.tone(f*1.5,.22,'sine',.034,f*1.77,.074)
  }
 }
 function update(dt){
  if(done)return
  if(ctx.hit('Escape'))return leave()
  if(ctx.hit('KeyA'))swap(-1)
  if(ctx.hit('KeyD'))swap(1)
  t+=dt;wait-=dt;cheerAge+=dt;encoreAge+=dt
  const song=records[track],p=ctx.music.position()
  if(p.playing&&p.id===song.id)beat=p.beat
  else beat=(beat+dt*song.bpm/60)%song.beats
  if(ctx.hit('Space'))cheer()
  if(!live&&wait<=0){
   live=true
   first=ctx.transmit()
   encoreAge=0
   for(let d of [-1,1])sky.launch(d*(W===720?2.83:4.27),W===720?7.34:5.22,-4.2,.94)
  }
  if(live&&encoreAge>=(still?4.8:max(1.46,202/song.bpm))){
   side*=-1
   sky.launch(side*(W===720?3.11:5.46),W===720?8.3:5.72,-5.7,1.12)
   encoreAge=0
  }
  const surge=1-smooth(min(cheerAge,live?-wait:10)/1.35)
  stage(t,beat,surge,smooth(-wait/4))
  frame()
  sky.update(dt,t,camera,(1-beat%1)**2,-wait)
 }
 function draw(c,tap=(x,y,w,h,fn)=>ctx.button(x,y,w,h,fn)){
  showControls(ctx,c,{W,H,t,wait,first,beat,bonus,chain,cheerAge,record:records[track],leave,swap,cheer,tap})
 }
 ctx.program(records[track].id)
 frame()
 return {scene,camera,update,draw,leave:sky.dispose,portrait:{layout,draw},get mode(){return live?'live':'countdown'},get track(){return track},get cheers(){return chain}}
}
