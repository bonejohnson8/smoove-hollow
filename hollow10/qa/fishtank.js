import * as T from 'three'
import {create} from '../src/aquarium.js'
const renderer=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas')});renderer.setSize(1280,720)
const c=document.querySelector('#overlay').getContext('2d')
const drawText=c.fillText.bind(c)
window.labels=[]
c.fillText=(text,...args)=>{labels.push(text);drawText(text,...args)}
const k={hit:new Set(),held:new Set()}
const state={money:0,rod:0,fish:{book:{}}}
window.run=(ids=[],touch=false)=>{
 for(let id of ids)state.fish.book[id]={cm:188,count:123}
 const ctrl={state,touch,pointer:{},tone(){},exit(){ctrl.quit=true},save(){ctrl.saved=true},hit(code){return k.hit.has(code)},held(code){return k.held.has(code)}}
 let a=create(ctrl);window.ctrl=ctrl;window.a=a;
}
window.draw=()=>{renderer.render(a.scene,a.camera);c.clearRect(0,0,1280,720);labels.length=0;a.draw(c);return renderer.info.render.calls}
window.sim=(n,hit='',p={},render=true)=>{
 for(let j=0;j<n;j++){
  if(hit&&j===0){k.hit.add(hit);ctrl.pointer=p}
  a.update(.03333);k.hit.clear();k.held.clear();ctrl.pointer={}
 }
 if(render)return draw();
}
