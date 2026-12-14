// Lower Smoove storefront smoke test with both the day and night lighting rigs.
import * as T from 'three'
import {bake,lights} from '../src/geo.js'
import {lowerBuilding} from '../src/lowbuild.js'
const canvas=document.createElement('canvas')
document.body.append(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1776,900)
renderer.setClearColor(0x493959)
const s=new T.Scene()
const c=new T.OrthographicCamera(-17.76,17.76,9,-9,.1,200)
const light=lights(s)
const gs=[],list=['golf','pinball','rescue','freight','clock','foundry','lift','stage']
for(let j=0;j<list.length;j++){
 const m=bake(lowerBuilding(list[j]))
 let n=0,t=0
 m.traverse(o=>{if(o.isMesh){n++;t+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}})
 const b=new T.Box3().setFromObject(m),span=b.getSize(new T.Vector3())
 console.log(list[j],n,Math.floor(t),...b.max.toArray().map(v=>v.toFixed(2)),...b.min.toArray().map(v=>v.toFixed(2)))
 if(!Number.isFinite(span.length()) || b.max.y>6.54 || b.max.y<4 || span.x>7.12 || span.x<6 || span.z>5.8 || b.max.z>3.001 || b.min.y<-.01 || n!==(list[j]==='clock'?6:3) || t>16000) throw Error('Invalid geometry or excessive detail at '+list[j])
 if(list[j]==='clock'){
  const hands=[]
  m.traverse(obj=>{if(obj.userData.dynamic)hands.push(obj)})
  if(hands.length!==2)throw Error('Both clock hands must survive the bake')
  for(const midnight of [false,true,true,false]){
   m.setMidnight(midnight)
   const angles=hands.map(hand=>hand.rotation.z).sort((a,b)=>a-b)
   if(angles[0]!== (midnight?0:Math.PI/360) || angles[1]!== (midnight?0:Math.PI/30))throw Error('Clock hands should point at 11:59 or 12:00')
  }
 }
 m.position.set(j%4*8.8-13.2,0,(Math.floor(j/4)-.48)*14)
 gs.push(m);s.add(m)
 const sh=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshBasicMaterial({color:0x170c28,transparent:true,opacity:.52}))
 sh.scale.set(4.7,3.6,1);sh.rotation.x=-Math.PI/2;sh.position.copy(m.position);s.add(sh)
}
window.paint=([a=0,night=false])=>{
 c.position.set(0,43,60);c.lookAt(0,2,0)
 gs.forEach(m=>m.rotation.y=a)
 const dim=night?1:0,blue=new T.Color(0x46497d)
 light.sky.intensity=2.06-.868*dim;light.sun.intensity=2.09-1.283*dim
 light.sky.groundColor.set(0xebc8d1).lerp(blue,dim*.779)
 light.sky.color.set(0xfff5ee).lerp(blue,.65*dim)
 light.sun.color.set(0xfff1cb).lerp(new T.Color(0x95dded),dim*.724)
 gs[4].setMidnight(night)
 renderer.render(s,c)
 return canvas.toDataURL()
}
