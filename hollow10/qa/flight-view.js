import * as T from 'three'
import {create} from '../src/flight.js'
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
gl.setSize(1280,720);document.body.appendChild(gl.domElement)
const overlay=document.createElement('canvas')
overlay.style='position:fixed;top:0;left:0;width:1280px;height:720px'
overlay.width=1280;overlay.height=720
document.body.appendChild(overlay)
let key='',hold=[],saves=0,exits=0,buttons=[]
const ctx={state:{money:80,day:1,fire:{flight:{best:0,wins:0,plays:0}}},touch:false,time:0,save(){saves++},exit(){exits++},tone(){},hit:k=>key===k,held:k=>hold.includes(k),pointer:{},button(x,y,w,h,on){buttons.push({x,y,w,h,on});return false}}
const a=create(ctx)
const c=overlay.getContext('2d')
window.trip=(n=1,action='',touch=false,dt=1/60,render=true)=>{
 ctx.touch=touch
 for(let i=0;i<n;i++){
  key='';hold=[];ctx.pointer={}
  if(Array.isArray(action)&&i===0){
   const [x,y]=action,b=buttons.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)
   if(!b)throw Error('no button')
   b.on()
  }else if(action==='steady')hold=['Space','KeyD']
  else if(action==='drag'||action==='keys'){
   const r=a.run,b=r.next
   if(b){
    if(action==='drag')ctx.pointer={x:640+57*b.x,y:360-57*b.y,down:true}
    else for(const [axis,hi,lo] of [['x','KeyD','KeyA'],['y','KeyW','KeyS']]){
     let d=b[axis]-r[axis]-r['v'+axis]*.12
     if(Math.abs(d)>.27)hold.push(d>0?hi:lo)
    }
   }
  }else if(!i)key=action
  ctx.time+=dt;a.update(dt)
 }
 if(render){gl.render(a.scene,a.camera);c.clearRect(0,0,1280,720);buttons=[];a.draw(c)}
 return {state:ctx.state,mode:a.mode,steady:a.run.steady,vx:a.run.vx,saves,exits,calls:gl.info.render.calls,tris:gl.info.render.triangles,time:a.run.time,score:a.run.score,flies:a.run.flies,total:a.run.total}
}
window.swarm=(n)=>{
 const dt=.08
 for(let i=0;i<n;i++){
  const action=i%4===0?'':i%4===1?'drag':'keys',run=a.run,bank=ctx.state.money
  trip(8,'',false,dt,false)
  trip(1,'Space',false,dt,false)
  if(a.run===run||a.mode!=='play')throw Error('Retry '+i)
  const j=trip(570,action,false,dt,false),h=ctx.state.fire.flight
  const expect=action?24:0,prize=action?90:0
  if(j.score!==expect||j.flies!==expect||j.mode!=='results'||ctx.state.money-bank!==prize||h.plays!==i+1||saves!==h.plays||h.wins!==i-Math.floor(i/4)){
   throw Error('Failed '+action+' run '+i+': '+JSON.stringify(j))
  }
 }
 return ctx.state.fire.flight
}

window.phoneScene=(height,steer=false)=>{
 ctx.portrait=true;ctx.touch=true;ctx.phoneH=height
 overlay.width=720;overlay.height=height
 gl.setSize(720,height)
 a.portrait.layout(720,height)
 if(steer){
  const q=a.portrait.project(a.run.next)
  ctx.pointer={hit:true,down:true,x:q.x,y:q.y}
  a.update(1/120)
  if(Math.hypot(a.run.pin.x-a.run.next.x,a.run.pin.y-a.run.next.y)>1e-5)throw Error('Flight projection')
  ctx.pointer={}
 }else{
  trip(1,'',true,1/60,false)
  gl.render(a.scene,a.camera)
  a.portrait.draw(c,()=>{})
 }
}
