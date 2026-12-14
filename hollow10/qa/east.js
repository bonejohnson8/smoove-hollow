import * as T from 'three'
import {bake,lights} from '../src/geo.js'
import {eastBuilding} from '../src/eastbuild.js'
const canvas=document.createElement('canvas')
document.body.append(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1536,840)
renderer.setClearColor(0xa2d56a)
const s=new T.Scene()
const c=new T.OrthographicCamera(-14.8,14.8,8.09375,-8.09375,.1,200)
lights(s)
let gs=[]
const list=['diner','cart','hall','union','lodge','market']
for(let j=0;j<6;j++){
 const m=bake(eastBuilding(list[j]))
 let n=0,t=0
 m.traverse(o=>{if(o.isMesh){n++;t+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}})
 let b=new T.Box3().setFromObject(m)
 const span=b.getSize(new T.Vector3())
 if(!Number.isFinite(span.length()) || b.max.y>6.01 || b.max.y<4.8 || span.x>7.01 || span.x<6 || span.z>5.6 || b.min.y<-.01 || n!==2 || t>16000) throw Error('Invalid geometry or excessive detail at '+list[j])
 console.log(list[j],n,Math.floor(t),...b.max.toArray().map(v=>v.toFixed(2)),...b.min.toArray().map(v=>v.toFixed(2)))
 m.position.set(j%3*10-10,0,(Math.floor(j/3)-.48)*13)
 gs.push(m);s.add(m)
 const sh=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshBasicMaterial({color:0x537933,transparent:true,opacity:.32}))
 sh.scale.set(4.7,3.6,1);sh.rotation.x=-Math.PI/2;sh.position.copy(m.position);s.add(sh)
}
window.paint=(a=0)=>{
 c.position.set(0,43,60);c.lookAt(0,2,0)
 gs.forEach(m=>m.rotation.y=a)
 renderer.render(s,c)
 return canvas.toDataURL()
}
