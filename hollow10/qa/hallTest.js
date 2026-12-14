import * as T from 'three'
import {create} from '../src/hall.js'
const hud=document.querySelector('#overlay'),g=hud.getContext('2d')
const r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true})
r.setSize(1280,720)
const orig=g.fillText.bind(g)
g.fillText=(t,...args)=>{labels.push(t);orig(t,...args)}
let a,key
window.run=(n=0,revisit=false,touch=false,last=0)=>{
 let state={money:20,hall:{last},relics:Object.fromEntries(Array.from({length:n},(_,i)=>[i,i%3+1]))}
 if(revisit)state.hall=window.ctrl.state.hall
 window.ctrl={state,quit:false,saved:0,save(){this.saved++},touch,hit:k=>k===key,held:()=>false,tone(){},exit(){this.quit=true},pointer:{}}
 a=create(ctrl)
}
window.sim=(n=12,hit='',p={},show=true)=>{
 for(let i=0;i<n;i++){
  key=i===0?hit:''
  ctrl.pointer=i?{}:p
  a.update(1/60)
 }
 window.labels=[]
 if(show){r.render(a.scene,a.camera);g.clearRect(0,0,1280,720);a.draw(g)}
 return {title:labels.find((s,i)=>labels[i+1]?.includes('Gallery ')),money:ctrl.state.money,paid:ctrl.state.hall.paid,saved:ctrl.saved,draws:r.info.render.calls,triangles:r.info.render.triangles}
}
