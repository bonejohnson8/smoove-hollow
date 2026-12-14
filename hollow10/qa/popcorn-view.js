import * as T from 'three'
import {create} from '../src/popcorn.js'
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
gl.setSize(1280,720);document.body.appendChild(gl.domElement)
const overlay=document.createElement('canvas')
overlay.style='position:fixed;top:0;left:0;width:1280px;height:720px'
overlay.width=1280;overlay.height=720
document.body.appendChild(overlay)
let key='',hold='',saves=0,exits=0,rides=[],buttons=[]
const ctx={state:{money:80,day:1,show:{}},touch:false,time:0,save(){saves++},exit(){exits++},ride(id){rides.push(id)},tone(){},hit:k=>key===k,held:k=>hold===k||key===k,pointer:{},button(x,y,w,h,on){buttons.push({x,y,w,h,on});return false}}
const a=create(ctx)
const c=overlay.getContext('2d')
window.trip=(n=1,action='',touch=false,dt=1/60,render=true)=>{
 ctx.touch=touch
 for(let i=0;i<n;i++){
  key='';hold='';ctx.pointer={}
  if(Array.isArray(action)&&i===0){
   const [x,y]=action,b=buttons.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)
   if(!b)throw Error('no button')
   b.on()
  }else if(action==='drag'||action==='keys'){
   let b=a.run.pieces.find(p=>!p.bounced&&p.kind)
   if(b){let dx=b.aim-a.run.x-a.run.v*.067
    if(action==='drag')ctx.pointer={x:640+64*b.aim,down:true}
    else if(Math.abs(dx)>.32)hold=dx>0?'KeyD':'KeyA'
   }
  }else if(!i)key=action
  ctx.time+=dt;a.update(dt)
 }
 if(render){gl.render(a.scene,a.camera);c.clearRect(0,0,1280,720);buttons=[];a.draw(c)}
 return {state:ctx.state,mode:a.mode,saves,exits,rides,calls:gl.info.render.calls,tris:gl.info.render.triangles,time:a.run.time,pops:a.run.score}
}
