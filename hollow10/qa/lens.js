import * as T from 'three'
import {create} from '../src/mining.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1280,720);document.body.appendChild(r.domElement)
const overlay=document.createElement('canvas')
overlay.width=1280;overlay.height=720;overlay.style='position:absolute;top:0;left:0';document.body.appendChild(overlay)
let c=overlay.getContext('2d'),a,hit=[],held=[],quit,saves
let ctx={time:0,touch:false,held:k=>held.includes(k),hit:k=>hit.includes(k),tone(){},toast(){},exit(){quit++},descend(){quit++},save(){saves++}}
window.u=(count,keys=[],presses=[],draw=true)=>{
 held=keys;hit=presses
 for(let i=0;i<count;i++){a.update(1/60);hit=[]}
 if(draw){
  r.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c)
 }
 return [a.lensStep,ctx.state.show,a.scene.children[0].position.toArray(),r.info.render.calls,r.info.render.triangles]
}
window.start=(depth=0,draw=true)=>{
 quit=0;saves=0
 ctx.state={flags:{},show:{},money:0,coal:0,gems:0,pick:0,mine:{depth,cut:[],damage:{},bag:{coal:0,gems:0}}}
 a=create(ctx)
 return u(30,[],[],draw)
}
window.tap=(key,n=16)=>u(n,[],[key])
window.test=()=>{
 const guard=(ok,note)=>{if(!ok)throw Error(note+' '+JSON.stringify(ctx.state))}
 let passes=0, misfires=0
 for(let depth=0;depth<12;depth++){
  start(depth,false);ctx.state.show.started=Boolean(depth%2);ctx.state.show.reel=depth%3===2
  const begun=ctx.state.show.started,reel=ctx.state.show.reel
  const press=k=>u(13,[],[k],false)
  u(47,['KeyD'],[],false)
  u(120,['Space'],[],false)
  guard(a.lensStep===-1&&!ctx.state.show.lens,'held interaction')
  press('Space');guard(a.lensStep===0,'did not start')
  for(let i=0;i<11;i++){press('Space');misfires++}
  guard(!ctx.state.show.lens&&a.lensStep===0,'claimed on invalid')
  press('Escape')
  guard(quit===1&&!ctx.state.show.lens,'cannot cancel')
  ctx.state=JSON.parse(JSON.stringify(ctx.state));a=create(ctx)
  u(49,['KeyD'],[],false)
  ;['Space','KeyD','KeyD','Space','KeyA','Space','KeyA','KeyA','KeyA','Space'].forEach(press)
  guard(a.lensStep===3&&ctx.state.show.lens,'not unlocked')
  guard(ctx.state.show.started===begun&&ctx.state.show.reel===reel,'mutated progress')
  const num=saves
  press('Space')
  guard(a.lensStep===-1&&num===saves,'duplicate outcome')
  ctx.state=JSON.parse(JSON.stringify(ctx.state));a=create(ctx)
  u(49,['KeyD'],[],false);press('Space')
  guard(a.lensStep===-1&&ctx.state.show.lens,'respawned')
  passes++
 }
 return {passes,misfires}
}
window.clickTest=()=>{
 const taps=[]
 ctx.touch=true
 ctx.button=(x,y,w,h,on)=>{taps.push({x,y,w,h,on});return false}
 start(1,false);u(48,['KeyD'],[],false);u(20,[],['Space'])
 for(const x of [1072,1072,830,605,830,605,605,605,830]){
  const action=taps.find(a=>x>=a.x&&x<=a.x+a.w&&310>=a.y&&310<=a.y+a.h)
  if(!action)throw Error('Missing button')
  action.on();taps.length=0;u(15)
 }
 if(!ctx.state.show.lens||a.lensStep!==3)throw Error('Pointer interaction did not solve the puzzle')
 ctx.touch=false
 return {lens:ctx.state.show.lens}
}
