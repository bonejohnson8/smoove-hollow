import * as T from 'three'
import {group,bake,ball,cyl,gem,box,ring,shadow} from './geo.js'
import data from './shapes.json'
import {dress,currentLook} from './fashion.js'
const cache={}
function pivot(k,part){
 let dir=part.endsWith('-1')?-1:1
 if(part==='head')return [0,k==='theo'?1.868:k==='rat'?.73:1.812,0]
 if(part.startsWith('leg'))return [dir*.211,.673,0]
 if(part.startsWith('arm'))return [dir*.38,1.264,0]
 if(part.startsWith('cheek'))return [dir*.373,.74,-.29]
 return [0,0,0]
}
function segment(k,part){
 const name=k+'-'+part
 if(cache[name])return cache[name].clone()
 const r=group(null),pos=pivot(k,part)
 for(const [kind,col,a] of data[k][part]){
  const mc=new T.Matrix4().fromArray([...a.slice(0,3),0,...a.slice(3,6),0,...a.slice(6,9),0,...a.slice(9,12),1])
  let m=kind==='box'?box(r,0,0,0,1,1,1,col):kind==='gem'?gem(r,0,0,0,1,1,1,col):kind[0]==='rod'?cyl(r,0,.5,0,kind[2],1,1,col,kind[1]):kind[0]==='ring'?ring(r,0,0,0,1,kind[1],col):ball(r,0,0,0,1,1,1,col,kind==='ball'?12:8)
  m.updateMatrix();m.matrix.premultiply(mc);m.matrix.elements[12]-=pos[0];m.matrix.elements[13]-=pos[1];m.matrix.elements[14]-=pos[2];m.matrixAutoUpdate=false
 }
 bake(r);r.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true});cache[name]=r;return r.clone()
}
export function head(k='theo'){return segment(k,'head')}
export function actor(k='theo'){
 let r=group(null),upper=group(r),parts={}
 for(let key in data[k]){
  let g=segment(k,key);g.position.set(...pivot(k,key));parts[key]=g;(key.startsWith('leg')?r:upper).add(g)
 }
 r.parts=parts;r.tick=(t,walk=0,load=0,swing=0)=>{
  let a=Math.sin(t*11),h=Math.cos(t*11),b=Math.sin(swing*Math.PI),breath=.023*Math.sin(t*3),bounce=.116*walk*Math.abs(h)
  upper.position.y=breath+bounce-.072*b;upper.rotation.z=a*walk*.047
  parts.head.rotation.set(-.088+.066*Math.sin(3*t)+b*.2,.066*Math.cos(2*t),-.054*Math.cos(t*3.65))
  if(k==='rat')return
  for(let i of [-1,1]){
   let l=parts['leg'+i],arm=parts['arm'+i]
   l.rotation.x=i*a*.76*walk;l.position.y=.673+.08*walk*Math.max(0,i*h)
   arm.rotation.x=-.06-i*a*.77*walk-b*1.54;arm.rotation.z=i*(.026*Math.sin(t*3)+b*.15)
   if(k==='theo'){
    let g=parts['cheek'+i],size=1+load*.44;g.scale.set(size,size*.88+.12+.057*h*i*walk,size)
    g.position.set(i*.373*size+.053*a*walk,.74+.066*i*h*walk,-.29*size)
   }
  }
 }
 if(k==='theo')dress(r,currentLook())
 return r
}
