import {field} from '../src/field.js'
import {bugs} from '../src/insects.js'
const {world:w,s,ctx,renderer:r}=game
// Test the current source module independently in the release world's scene.
// collect.py covers the bundled instance, user controls, awards and saves.
w.net.update(0,0,false,false)
w.net.update=()=>null
ctx.start()
for(let j=0;j<150;j++)game.step(1/60,false)
const f=field(w.scene,w.player,s,w.can)
r.setSize(940,529,false)
const tr=(k=1,b=false,enable=true)=>{
 let found=null
 for(let j=0;j<k;j++){
  game.step(1/60,false)
  let id=f.update(w.time,1/60,enable,b&&j===0)
  if(id!==null)found=id
 }
 return [found,f.target,f.busy]
}
const snap=()=>{r.render(w.scene,w.camera);return r.domElement.toDataURL('image/jpeg',.933)}
const warp=(i,h=12)=>{
 let a=bugs[i]
 s.hour=h;w.warp(a.site)
 tr(2,false,false);tr(3)
 return [s.x,s.z]
}
function route(i){
 const target=f.spots.find(p=>p.id===i)
 let steps=0
 for(;steps<180;steps++){
  if(f.target?.id===i)break
  const dx=target.x-s.x,dz=target.z-s.z
  game.reset()
  if(Math.abs(dx)>.25)game.hold(dx>0?'KeyD':'KeyA')
  if(Math.abs(dz)>.25)game.hold(dz>0?'KeyS':'KeyW')
  tr()
 }
 game.reset()
 return [steps,f.target?.id??-1,s.x,s.z]
}
window.probe={f,tr,snap,warp,route,bugs}
