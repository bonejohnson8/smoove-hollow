import * as T from 'three'
import {create} from '../src/cart.js'
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
gl.setSize(960,540);document.body.appendChild(gl.domElement)
const overlay=document.createElement('canvas')
overlay.style='position:fixed;top:0;left:0;width:960px;height:540px'
overlay.width=1280;overlay.height=720
document.body.appendChild(overlay)
let key='',hold='',saves=0,exits=0
const ctx={state:{money:80,coal:0,cart:{}},touch:false,time:0,save(){saves++},exit(){exits++},tone(){},hit:k=>key===k,held:k=>hold===k||key===k,pointer:{}}
const a=create(ctx)
const c=overlay.getContext('2d')
window.trip=(n=0,hit='',auto=true,dt=1/60)=>{
 for(let i=0;i<n;i++){
  key=i?'':hit;hold=''
  let p=a.run
  if(auto&&a.mode==='run'){
   const next=p.events.find(e=>e.kind==='coal'&&!e.passed)
   const gate=p.events.find(e=>e.kind==='gate'&&!e.passed&&e.jump)
   if(next&&next.d-p.d<14)hold=next.lane>p.goal?'KeyD':next.lane<p.goal?'KeyA':''
   if(gate&&gate.d-p.d<p.v*.39&&!p.jump)key='Space'
  }
  ctx.time+=dt;a.update(dt)
 }
 gl.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c)
 let {d,count,score,hits}=a.run
 return {d,count,score,hits,state:ctx.state,mode:a.mode,saves,exits,calls:gl.info.render.calls,tris:gl.info.render.triangles}
}
