// Cloudline • fly the radio relay over Signal Ridge
import * as T from 'three'
import {mountains} from './glideLand.js'
import {pilot,soundtrack} from './glideCraft.js'
import {airfoil,limit,path,level,direction,smooth,soar,settle,bridges} from './glideRun.mjs'
import {overlay} from './glideUI.js'
const {sin,cos,min,max,abs,atan}=Math
export function create(ctx){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,16/9,.13,1400)
 const valley=mountains(scene),wing=pilot(scene),signals=soundtrack(scene)
 const stats=ctx.state.broadcast.glide
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let W=1280,H=720,mode='ready',r=airfoil(),age=0,t=0,news=null,record=false,done=false,launchHeld=false
 let drag=null,controlX=0,controlZ=0
 const aim=new T.Vector3(),projected=new T.Vector3()
 function release(){
  drag=null;controlX=controlZ=0
 }
 function start(){
  if(done||mode==='play'||mode==='results'&&age<.45)return
  if(mode!=='pause'){
   r=airfoil();news=null;record=false;age=0
   ctx.tone(392,.18,'triangle',.058,659)
   ctx.tone(784,.24,'sine',.07,988,.12)
  }
  mode='play';release();launchHeld=true
 }
 function pause(){
  if(mode==='play'){
   mode='pause';release();ctx.tone(418,.094,'sine',.04,317)
  }
 }
 function quit(){
  if(done)return
  if(mode==='play'){pause();return}
  done=true;ctx.exit()
 }
 function finish(){
  if(mode!=='play')return
  record=settle(r,ctx.state)
  mode='results';age=0
  if(r.medal)ctx.beacon(2)
  ctx.save()
  ;(r.medal?[523,659,784,1046,1318]:[494,392,330]).forEach((note,i)=>ctx.tone(note,.303,'triangle',.062,note+.01,i*.107))
 }
 function cue(result){
  if(result.type==='miss'){
   news=null;return
  }
  const n=[392,494,587,659,784,880,988,1175,1318][min(r.chain,8)]
  if(result.type==='skim'){
   ctx.tone(491,.153,'triangle',.032,659)
  }else{
   ctx.tone(n,.212,'triangle',.067,n)
   if(result.type!=='wake'||result.unlock||result.centered)ctx.tone(n*1.5,.246,'sine',.053,n*1.5,.064)
   if(result.unlock)ctx.tone(n*2,.311,'sine',.041,n*2,.138)
  }
  news={...result,age:0}
 }
 function readPilot(){
  const p=ctx.pointer
  if(!p.down)drag=null
  if((p.hit||p.down)&&!drag){
   drag={startX:p.x,startY:p.y,dx:0,dz:0}
  }
  if(!ctx.held('Space'))launchHeld=false
  const axis=ctx.axis
  let x=axis?.x??(+ctx.held('KeyD')-ctx.held('KeyA')),z=axis?.z??(+ctx.held('KeyS')-ctx.held('KeyW'))
  if(drag){
   const radius=W===720?96:116
   let dx=p.x-drag.startX,dz=p.y-drag.startY
   drag.dx=limit(dx/radius,-1,1)
   drag.dz=limit(dz/radius,-1,1)
   drag.startX=p.x-radius*drag.dx;drag.startY=p.y-radius*drag.dz
   x=abs(drag.dx)<.06?0:drag.dx;z=abs(drag.dz)<.17?0:drag.dz
  }
  if(!launchHeld&&ctx.held('Space'))z=1
  controlX=x;controlZ=z
 }
 function frame(){
  const tall=W===720,s=r.s,bank=r.bank,turn=atan(direction(s)),breeze=sin(t*1.8)*.078
  const x=path(s)+r.x,y=level(s)+r.y
  const moving=mode==='play'||mode==='pause'
  const pose=mode==='ready'?1:moving?1-smooth(age/1.2):0
  const finale=mode==='results'?smooth(age*.77):0
  const boost=smooth(r.boost/1.45),dive=r.dive
  const xShift=tall?0:pose*5.14
  const back=tall?14.8+max(0,H/W-1.92)*3:12.4
  const pitch=limit((level(s+16)-level(s-6))/22,-.3,.08)
  wing.root.position.set(x,y+breeze,-s)
  wing.root.scale.setScalar((tall?.746:.682)+pose*.075)
  wing.root.rotation.order='YXZ'
  wing.root.rotation.set(pitch*.68+r.vy*.014,-turn-r.vx*.013,-bank*.57+sin(t*1.31)*.028+(reduced?0:.113*sin(t*1.7))*pose)
  // Match the chase angle to the next bend to keep both wingtips in
  // frame on a narrow screen. The lens follows a dive below each bridge.
  const ahead=tall?30:37
  const yaw=tall?-atan((path(s+ahead)-path(s))/ahead):-turn
  let lower=0
  for(const b of bridges)lower=max(lower,smooth((48+s-b.s)/36)*smooth((b.s+52-s)/32))
  const diveCam=lower*smooth((-r.y-1)/4.2)
  const height=tall?7.24:4.02
  const tx=x+sin(yaw)*back-r.vx*(tall?.018:.049)-xShift,ty=y+height-diveCam*(height-2.75)+pose*.22+finale*1.4,z=-s+cos(yaw)*back
  camera.position.set(tx,ty,z)
  aim.set(path(s+ahead)+r.x*(tall?.88:.63)-xShift*.94,0,-s-ahead)
  const down=atan((ty-y)/Math.hypot(z+s,tx-x))-(tall?.243:.153)+pose*(tall?.105:.076)
  aim.y=ty-Math.hypot(aim.x-tx,z-aim.z)*Math.tan(down)
  if(r.s<.1&&mode==='ready')aim.y+=sin(t*.77)*.43
  camera.lookAt(aim)
  if(!reduced)camera.rotateZ(-.072*bank+.012*sin(t*.77)*pose)
  const fov=tall?max(61,min(82,40*(H/W))):52
  camera.fov=fov+(reduced?0:boost*4+dive*2.3)
  camera.aspect=W/H;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  wing.animate(t,r,moving);signals(s,t);valley(s,t,camera)
 }
 function update(dt){
  if(done)return
  if(ctx.hit('Escape'))return quit()
  if(mode!=='play'&&ctx.hit('Space'))start()
  if(mode==='pause')return
  age+=dt;t+=dt
  if(news&&(news.age+=dt)>1.14)news=null
  if(mode==='play'){
   readPilot()
   soar(r,dt,controlX,controlZ,cue)
   if(r.done)finish()
  }
  frame()
 }
 function layout(w,h){
  if(W===w&&H===h)return
  W=w;H=h;release();frame()
 }
 function draw(c,tap=(x,y,w,h,fn)=>ctx.button(x,y,w,h,fn)){
  const focus=projected.copy(wing.root.position).project(camera)
  overlay(ctx,c,{W,H,tap,mode,r,news,stats,drag,controlZ,start,quit,reduced,record,focus})
 }
 return {scene,camera,update,draw,portrait:{layout,draw},get run(){return r},get mode(){return mode},visibility(hidden){if(hidden)pause()}}
}
