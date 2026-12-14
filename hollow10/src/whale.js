// The Bellwater calf. All sizes are in local lengths, nose pointing west.
// Each rib defines a cross-section of the back and the pleated underside.
// Dorsal markings share the same swimming wave as the underlying skin.
import * as T from 'three'
import {group,ball,ring,cyl,rod,bake} from './geo.js'
const {sin,cos,PI,pow,max,min}=Math
const ink=0x151931, cream=0xfff5cf, gold=0xffb732, blush=0xff8f82
const color=n=>new T.Color(n)
const ribs=[
 [-5,.033,.022,.023],[-4.96,.054,.33,.38],[-4.8,.076,.72,.824],[-4.55,.087,1.02,1.13],
 [-4.15,.094,1.272,1.404],[-3.52,.104,1.478,1.551],[-2.8,.109,1.55,1.637],
 [-2.01,.1,1.54,1.603],[-1.15,.08,1.445,1.489],[-.25,.06,1.257,1.332],
 [.55,.044,1.041,1.116],[1.32,.025,.819,.88],[1.98,.03,.632,.666],
 [2.58,.106,.444,.469],[3.14,.322,.315,.331],[3.57,.623,.245,.299],[3.93,.937,.178,.301],
 [4.08,1.031,.048,.144]
]
function rib(x){
 let i=1
 while(i<ribs.length-1&&ribs[i][0]<x)i++
 const a=ribs[i-1],b=ribs[i],u=(x-a[0])/(b[0]-a[0])
 return a.map((v,j)=>v+u*(b[j]-v))
}
function surface(x,angle,side=1,raise=.008){
 const [,y,h,w]=rib(x)
 return [x,y+sin(angle)*(h+raise),side*cos(angle)*(w+raise)]
}
// Loft stations into a single indexed shell with matching normals on both
// sides, including the seam. Cap sections shrink into the final point.
function shell(parent,rows,n,sample){
 const pos=[],col=[],idx=[]
 rows.forEach((r,i)=>{
  for(let j=0;j<n;j++){
   const [x,y,z,tint]=sample(r,j*PI*2/n,i)
   pos.push(x,y,z);col.push(tint.r,tint.g,tint.b)
   let a=i*n+j,b=i*n+(j+1)%n
   if(i)idx.push(a-n,a,b,b,b-n,a-n)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(idx);g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 parent.add(m)
 return m
}
function seaWing(parent,rows,side,light){
 const top=color(light?0x408de3:0x395bc3),edge=color(0x6af1f1),base=color(0x22336e)
 return shell(parent,rows,14,([x,y,z,w,h],a,i)=>{
  const s=i/(rows.length-1),q=cos(a)
  let tint=base.clone().lerp(top,(1+sin(a))*.5)
  if(i>=rows.length-2||q<-.72)tint.lerp(edge,.82)
  if(q>.82)tint.lerp(color(cream),.8)
  return [x+w*q,y+h*sin(a)+q*w*s*.36,side*z,tint]
 })
}
function pulse(g,x,y,z,r){
 // Faceted compass stars. The raised centre catches light from either bank.
 const tint=color(gold),core=color(0xffffcf)
 const star=shell(g,[-1,0,1],8,(h,a)=>{
  const span=h?0:r*(Math.abs(sin(2*a))>.5?.36:1)
  return [x+span*cos(a)*.82,y+span*sin(a)*1.16,z+r*.73*h,h?core:tint]
 })
 star.userData.star=true
}
function bakeGlow(g,strength){
 const facets=g.children.filter(c=>c.userData.star)
 bake(g)
 for(const f of facets){f.geometry.dispose();f.material.dispose()}
 const m=g.children.find(a=>a.isMesh)
 if(!m)return
 m.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 m.material.color.setScalar(strength)
 return m
}
function lamp(parent){
 const fixture=group(parent,-3.5,1.47,0)
 const a=[0,.1,0],b=[-.5,.57,0],d=[-1.14,.58,0],end=[-1.53,.216,0]
 const path=new T.CubicBezierCurve3(...[a,b,d,end].map(p=>new T.Vector3(...p)))
 const post=new T.Mesh(new T.TubeGeometry(path,14,.046,7,false),new T.MeshLambertMaterial({color:0x79523d}))
 fixture.add(post)
 for(let j=0;j<8;j++){
  let p=path.getPoint(j/8)
  ball(fixture,p.x,p.y,0,.055,.055,.055,gold,7)
 }
 cyl(fixture,0,.079,0,.24,.31,.112,0x925731,16)
 cyl(fixture,0,.16,0,.175,.255,.087,gold,16)
 bake(fixture);post.geometry.dispose();post.material.dispose()
 const arm=group(fixture,...end),brass=group(arm),glow=group(arm)
 ring(brass,0,-.063,0,.083,.028,gold).rotation.x=0
 for(let h of [-.196,-.555]){
  cyl(brass,0,h,0,.205,.205,.064,0xb66827,16)
  cyl(brass,0,h+.025,0,.217,.215,.027,0xffd95b,16)
 }
 cyl(brass,0,-.125,0,.081,.195,.112,gold,12)
 cyl(brass,0,-.615,0,.174,.095,.066,gold,12)
 for(let s of [-1,1])rod(brass,[s*.183,-.545,0],[s*.183,-.186,0],.024,gold)
 cyl(glow,0,-.374,0,.171,.171,.346,0xffbb33,14)
 ball(glow,0,-.37,0,.142,.183,.185,0xfff991,12)
 bake(brass);bakeGlow(glow,1.32)
 const cv=document.createElement('canvas');cv.width=cv.height=96
 const c=cv.getContext('2d'),r=c.createRadialGradient(48,48,0,48,48,48)
 r.addColorStop(0,'#ffec83ed');r.addColorStop(.24,'#ffb83a70');r.addColorStop(.57,'#ff912324');r.addColorStop(1,'#ff7b1100')
 c.fillStyle=r;c.fillRect(0,0,96,96)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const halo=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 halo.position.y=-.379;arm.add(halo)
 return t=>{
  fixture.rotation.z=.06*sin(t*1.85)
  arm.rotation.z=.18*sin(t*1.85-.96)
  halo.scale.setScalar(1.95+.13*sin(3.8*t))
 }
}
export function whale(parent){
 const root=group(parent),skin=group(root),stars=group(root)
 const face=group(root),eyes=[],wings=[]
 const blue=color(0x184391),aqua=color(0x319bd4),moon=color(0x54cce6),belly=color(0xfff1cc)
 const body=shell(skin,ribs,48,([x,y,h,w],a)=>{
  let s=sin(a),f=blue.clone().lerp(aqua,.85*(1-max(0,s)))
  if(s>.49)f.lerp(moon,.85*(s-.49))
  let border=-.225-.212*min(1,max(0,(x+4)/2))-.21*max(0,x/3)
  if(s<border)f.copy(belly)
  else if(s<border+.07)f.copy(moon)
  return [x,y+s*h,w*cos(a),f]
 })
 // Ventral pleats converge towards the tail.
 for(let i=-3;i<=3;i++){
  let prev
  for(let j=0;j<=19;j++){
   let x=-4.92+j*.326,ang=-PI/2+i*(.358-.10*j/19)
   const pt=surface(x,ang,1,.014)
   if(prev)rod(skin,prev,pt,.019,0xc09b94,.019,5)
   prev=pt
  }
 }
 // Soft hooked dorsal fin.
 const dorsal=shell(skin,[[.69,.578,.732,.243],[.72,.941,.589,.202],[.86,1.131,.386,.179],[1.022,1.391,.189,.103],[1.204,1.522,.122,.076],[1.435,1.574,.008,.016]],16,([x,y,w,h],a,i)=>[x+cos(a)*w,y,sin(a)*h,color(i>3?0x53d3eb:0x2557a6)])
 for(let side of [-1,1]){
  // Eyes and the upturned mouth stay on the undeformed portion.
  const socket=group(root,...surface(-3.36,.063,side,.035))
  socket.rotation.y=-side*.15
  ball(socket,0,0,0,.264,.319,.115,ink,18)
  ball(socket,.047,-.072,side*.066,.173,.188,.055,0x372c4e,12)
  ball(socket,-.069,.09,side*.107,.087,.096,.041,0xfffce3,12)
  ball(socket,.094,-.079,side*.109,.038,.043,.028,0x75eafa,10)
  bake(socket);eyes.push(socket)
  let prev
  for(let j=0;j<=20;j++){
   const f=j/20,pt=surface(-5+1.328*f*f,-.20-.122*sin(f*PI)+.039*f,side,.034)
   if(prev)rod(face,prev,pt,.034,ink)
   if(j===20)ball(face,...pt,.046,.046,.046,ink,8)
   prev=pt
  }
  ball(face,...surface(-2.998,-.169,side,.012),.192,.086,.043,blush,12)
  for(let i=0;i<3;i++){
   ball(face,...surface(-3.51+i*.138,.352+.041*sin(i*2.1),side,.013),.076,.046,.056,0x79e6fa,9)
  }
  const wing=group(root,-1.961,-.228,side*1.287)
  const g=seaWing(wing,[[0,0,0,.32,.154],[.12,-.116,.405,.508,.203],[.433,-.241,.937,.497,.164],[.91,-.374,1.39,.437,.127],[1.437,-.51,1.761,.366,.092],[1.899,-.574,2.017,.153,.061],[2.109,-.567,2.12,.008,.008]],side,true)
  wings.push([wing,side])
  for(let j=0;j<4;j++){
   const v=j*.33
   ball(wing,.265+v*1.25,-.012-v*.421,side*(.71+v*.954),.084-.011*j,.034,.077-.01*j,0xb2f9ef,8)
  }
  bake(wing);g.geometry.dispose();g.material.dispose()
  // Gold trail marking a winding path through a field of blue freckles.
  const path=[[-2.32,.583,.152],[-1.68,.227,.085],[-1.078,.544,.195],[-.379,.273,.104],[.353,.579,.124],[1.186,.313,.092],[1.936,.464,.086]]
  prev=null
  for(let [x,a,r] of path){
   const pt=surface(x,a,side,.051);pulse(stars,...pt,r)
   if(prev){
    const mid=surface((prev[0]+x)*.5,(prev[1]+a)*.5,side,.05)
    rod(stars,prev[2],mid,.012,gold);rod(stars,mid,pt,.012,gold)
   }
   prev=[x,a,pt]
  }
  for(let i=0;i<36;i++){
   let x=-2.73+(i%18)*.307,a=i<18?.868+.154*sin(i*9):-.103+.136*cos(i*7),r=.027+.019*(1+sin(i*5.21))
   ball(skin,...surface(x,a,side,.011),r*1.19,r,r,0x66ddeb,7)
  }
 }
 const flukes=group(root)
 for(let side of [-1,1]){
  const m=seaWing(flukes,[[0,0,0,.368,.137],[.134,.174,.386,.577,.176],[.328,.298,.813,.557,.138],[.559,.379,1.209,.391,.107],[.813,.437,1.521,.243,.075],[1.043,.461,1.68,.101,.044],[1.183,.446,1.763,.008,.008]],side,false)
  m.rotation.x=side*.373
 }
 bake(flukes);bake(skin);bake(face)
 for(let m of [body,dorsal]){m.geometry.dispose();m.material.dispose()}
 const light=bakeGlow(stars,1.23),lantern=lamp(root)
 // A traveling wave increases in amplitude toward the peduncle. The
 // flukes rotate on that same tangent with a delayed pitch for thrust.
 const deform=[skin.children[0],light].map(mesh=>{
  const geo=mesh.geometry,a=geo.attributes.position,v=a.array.slice()
  const active=[]
  for(let i=0;i<v.length;i+=3)if(v[i]>-1.34)active.push(i)
  geo.computeBoundingSphere();geo.boundingSphere.radius+=1.4
  a.setUsage(T.DynamicDrawUsage)
  return {a,v,active}
 })
 function animate(t){
  let beat=t*2.214
  for(let {a,v,active} of deform){
   for(let i of active){
    const x=v[i],f=(x+1.34)/5.1
    a.array[i+1]=v[i+1]+f*f*.662*sin(beat-.612*x)
    a.array[i+2]=v[i+2]+f*f*.18*sin(beat*.67-.76*x)
   }
   a.needsUpdate=true
  }
  flukes.position.set(3.756,.811,.18*sin(beat*.67-2.855))
  flukes.position.y+=.66*sin(beat-2.299)
  flukes.rotation.z=.27+.38*sin(beat-3.395)
  flukes.rotation.x=.17*sin(beat*.615)
  const blink=pow(max(0,cos(t*1.317+2.3)),184)
  for(let e of eyes)e.scale.y=1-.914*blink
  for(let [wing,d] of wings){
   wing.rotation.x=d*(.239+.21*sin(beat*.717+d*.366))
   wing.rotation.y=d*(.077+.108*cos(beat*.717))
   wing.rotation.z=-.103+.135*cos(beat*.717)
  }
  light.material.color.setScalar(1.32+.194*sin(2.702*t))
  lantern(t)
 }
 animate(0)
 return {root,animate}
}
