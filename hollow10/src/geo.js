import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const colors=new Map(),shapes=new Map()
function geo(k,f){if(!shapes.has(k)){let g=f();g.userData.shared=true;shapes.set(k,g)}return shapes.get(k)}
export function mat(k){if(k?.isMaterial)return k;if(!colors.has(k)){let m=new T.MeshLambertMaterial({color:k});m.userData.shared=true;colors.set(k,m)}return colors.get(k)}
export function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);if(p)p.add(g);return g}
function draw(p,geometry,c,x,y,z,w=1,h=1,d=1){let m=new T.Mesh(geometry,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);if(p)p.add(m);return m}
export function box(p,x,y,z,w,h,d,c,b=0){
 if(b>0)return draw(p,geo('b'+[w,h,d,b],()=>new RoundedBoxGeometry(w,h,d,1,b)),c,x,y,z)
 return draw(p,geo('cube',()=>new T.BoxGeometry(1,1,1)),c,x,y,z,w,h,d)
}
export function ball(p,x,y,z,w,h,d,c,n=10){return draw(p,geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.floor(.65*n)))),c,x,y,z,w,h,d)}
export function gem(p,x,y,z,w,h,d,c){return draw(p,geo('gem',()=>new T.IcosahedronGeometry(1,0)),c,x,y,z,w,h,d)}
export function cyl(p,x,y,z,rt,rb,h,c,n=10){let r=Math.max(rt,rb,.00001);let a=+(rt/r).toFixed(3),b=+(rb/r).toFixed(3);return draw(p,geo('c'+[a,b,n],()=>new T.CylinderGeometry(a,b,1,n)),c,x,y,z,r,h,r)}
const up=new T.Vector3(0,1,0)
export function rod(p,a,b,r,c,r2=r,n=8){let v=new T.Vector3(...a),w=new T.Vector3(...b),q=v.clone().lerp(w,.5),dir=w.sub(v);let m=cyl(p,q.x,q.y,q.z,r2,r,dir.length(),c,n);if(dir.lengthSq()>1e-10)m.quaternion.setFromUnitVectors(up,dir.normalize());return m}
export function ring(p,x,y,z,r,t,c){let m=draw(p,geo('ring'+[r,t],()=>new T.TorusGeometry(r,t,6,18)),c,x,y,z);m.rotation.x=-Math.PI/2;return m}
const bakedMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
bakedMat.userData.shared=true
export function bake(root){
 root.updateWorldMatrix(true,true)
 let inv=root.matrixWorld.clone().invert(),m=new T.Matrix4,ls=[],sz=0,ic=0
 root.traverse(o=>{let a=o.material;if(o===root||!o.isMesh||!a?.isMeshLambertMaterial||a.transparent||a.map||o.isInstancedMesh||o.userData.dynamic||!o.visible||!o.geometry.attributes.normal)return
 let g=o.geometry,k=g.attributes.position.count;ls.push(o);sz+=k;ic+=g.index?.count??k})
 if(!sz)return root
 let pos=new Float32Array(sz*3),nor=new Float32Array(sz*3),color=new Float32Array(sz*3),idx=new (sz>65534?Uint32Array:Uint16Array)(ic),begin=0,id=0,v=new T.Vector3,nmat=new T.Matrix3
 for(let o of ls){
  let g=o.geometry,co=o.material.color,ap=g.attributes.position,an=g.attributes.normal,ac=g.attributes.color
  m.multiplyMatrices(inv,o.matrixWorld);nmat.getNormalMatrix(m)
  for(let j=0;j<ap.count;j++){
   let q=(j+begin)*3
   v.fromBufferAttribute(ap,j).applyMatrix4(m).toArray(pos,q)
   v.fromBufferAttribute(an,j).applyNormalMatrix(nmat).toArray(nor,q)
   if(ac&&o.material.vertexColors){color[q]=ac.getX(j)*co.r;color[q+1]=ac.getY(j)*co.g;color[q+2]=ac.getZ(j)*co.b}
   else co.toArray(color,q)
  }
  if(g.index){for(let j=0;j<g.index.count;j++)idx[id++]=begin+g.index.getX(j)}
  else for(let j=0;j<ap.count;j++)idx[id++]=begin+j
  begin+=ap.count
 }
 for(let o of ls){let p=o.parent;if(!p)continue;for(let q of [...o.children])p.attach(q);p.remove(o)}
 let g=new T.BufferGeometry()
 for(let [k,v] of [['position',pos],['normal',nor],['color',color]])g.setAttribute(k,new T.BufferAttribute(v,3))
 g.setIndex(new T.BufferAttribute(idx,1));let obj=new T.Mesh(g,bakedMat);root.add(obj);return root
}
function texture(w,h,fn){let cv=document.createElement('canvas');cv.width=w;cv.height=h;let c=cv.getContext('2d');fn(c,w,h);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let sh,shmat=new Map()
export function shadow(p,x,z,rx,rz,opacity=.3,y=.018){
 if(!sh){sh=texture(96,96,c=>{let g=c.createRadialGradient(48,48,1,48,48,47);g.addColorStop(0,'#2b1320');g.addColorStop(.58,'#371c31dd');g.addColorStop(1,'#2b151d00');c.fillStyle=g;c.fillRect(0,0,96,96)});sh.userData.shared=true}
 if(!shmat.has(opacity)){let m=new T.MeshBasicMaterial({map:sh,transparent:true,opacity,depthWrite:false});m.userData.shared=true;shmat.set(opacity,m)}
 let m=draw(p,geo('plane',()=>new T.PlaneGeometry(1,1)),shmat.get(opacity),x,y,z,rx*2,rz*2,1);m.rotation.x=-Math.PI/2;return m
}
export function label(p,text,x,y,z,w,h,color='#fff3d2',bg=null,font='Fat'){
 let tex=texture(Math.max(128,Math.min(1024,Math.floor(144*w/h))),144,(c,a,b)=>{
  if(bg){c.fillStyle=bg;c.beginPath();c.roundRect(0,0,a,b,18);c.fill()}
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='108px '+font+', sans-serif';c.fillText(text,a/2,b*.54,a*.94)
 })
 let mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide})
 return draw(p,geo('plane',()=>new T.PlaneGeometry(1,1)),mat,x,y,z,w,h,1)
}
export function lights(s){
 let sky=new T.HemisphereLight(0xfff5ee,0xebc8d1,1.94);sky.name='sky'
 let sun=new T.DirectionalLight(0xfff1cb,2.06);sun.position.set(-5,9,5);sun.name='sun'
 let rim=new T.DirectionalLight(0xb9dcff,.78);rim.position.set(6,4,-5);rim.name='rim'
 s.add(sky,sun,rim);return {sky,sun,rim}
}
