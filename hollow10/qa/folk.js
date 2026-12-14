import * as T from 'three'
import {lights,shadow} from '../src/geo.js'
import {actor} from '../src/actors.js'
import {newFriend} from '../src/newfolk.js'
const canvas=document.createElement('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1200,436)
renderer.setClearColor(0xa1d975)
const scene=new T.Scene()
const cam=new T.OrthographicCamera(-4.54,4.54,1.65,-1.65,.1,120)
lights(scene)
const old=['bear','cat','boss','pup']
const kinds=['bunny','fox','owl','otter']
const all=[...old,...kinds].map((k,i)=>{
  const body=i<4?actor(k):newFriend(k)
  let count=0,tris=0
  body.traverse(o=>{if(o.isMesh){count++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}})
  body.tick(0)
  const box=new T.Box3().setFromObject(body)
  console.log(k,count,tris,...box.max.toArray().map(x=>x.toFixed(2)),...box.min.toArray().map(x=>x.toFixed(2)))
  if(i>=4&&(box.max.y<2.2||box.max.y>2.82||!Number.isFinite(tris)||count>15||tris>19500))throw Error(k+' has excessive geometry or wrong bounds')
  body.position.x=((i%4)-1.5)*2.23
  shadow(body,0,0,.94,.62)
  scene.add(body)
  return body
})
window.paint=([newRow,angle,pitch,t=0,walk=0])=>{
  cam.position.set(0,1.37+16*Math.sin(pitch),16*Math.cos(pitch))
  cam.lookAt(0,1.37,0)
  for(const [i,b] of all.entries()){
    b.visible=(i>=4)===!!newRow
    b.rotation.y=angle
    b.tick(i>3&&t===1.77?t-[0,1.68,2.13,.7][i-4]:t,walk)
  }
  renderer.render(scene,cam)
  return canvas.toDataURL()
}
