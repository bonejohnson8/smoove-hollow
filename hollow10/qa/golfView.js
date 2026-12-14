import * as T from 'three'
import {create} from '../src/golf.js'
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
gl.setSize(1280,720);document.body.appendChild(gl.domElement)
const overlay=document.createElement('canvas')
overlay.style='position:fixed;top:0;left:0;width:1280px;height:720px'
overlay.width=1280;overlay.height=720
document.body.appendChild(overlay)
let key='',hold='',saves=0,exits=0
const ctx={state:{money:80,golf:{}},touch:false,time:0,save(){saves++},exit(){exits++},tone(){},hit:k=>key===k,held:k=>hold===k||key===k,pointer:{}}
const a=create(ctx)
const c=overlay.getContext('2d')
window.trip=(n=1,action='',touch=false,dt=1/60,render=true)=>{
 ctx.touch=touch
 for(let i=0;i<n;i++){
  key='';hold='';ctx.pointer={}
  if(Array.isArray(action)&&i===0){
   const [x,z]=action
   ctx.pointer={hit:true,x:x>20?x:640+x*56.48,y:x>20?z:347.07+z*47.896}
   if(!touch)key='Space'
  }else if(action==='wait'){
   if(a.info.end==='cup'||a.mode!=='aim')break
  }else if(action==='until'){
   if(['aim','results','holed','limit'].includes(a.mode))break
  }else if(!i)key=action
  ctx.time+=dt;a.update(dt)
 }
 if(render){gl.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c)}
 return {...a.info,state:ctx.state,mode:a.mode,saves,exits,calls:gl.info.render.calls,tris:gl.info.render.triangles}
}
