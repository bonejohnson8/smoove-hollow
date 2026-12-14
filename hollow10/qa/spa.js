import * as T from 'three'
import {create} from '../src/spa.js'
import {newLook} from '../src/fashion.js'
const cv=document.createElement('canvas'),ui=document.createElement('canvas'),c=ui.getContext('2d')
const host=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true})
host.setSize(1280,720);ui.width=1280;ui.height=720
let key='',saves=0,leave=0
let ctx={state:{day:4,bathDay:0},touch:false,tone(){},hit:k=>k===key,save(){saves++},exit(){leave++},pointer:{}}
let view=create(ctx)
window.frame=(n=1,k='',touch=false)=>{
 ctx.touch=touch;key=k
 for(let j=0;j<n;j++){view.update(1/60);key=''}
 host.render(view.scene,view.camera);c.drawImage(cv,0,0);view.draw(c)
 return ui.toDataURL()
}
window.check=()=>{
 if(saves!==1||leave!==1||ctx.state.bathDay!==4)throw Error('soak failed')
 for(let i=1;i<=6;i++){
  newLook(i);view=create(ctx);frame(41,'Space');frame(26,'Space')
  if(saves!==1)throw Error('duplicate')
 }
 ctx.state.day++;frame(42);frame(1,'Space',true)
 if(saves!==2||ctx.state.bathDay!==5)throw Error('new day')
 console.log('PASS',host.info.render.calls,host.info.render.triangles)
}
