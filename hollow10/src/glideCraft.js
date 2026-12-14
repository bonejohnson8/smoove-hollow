import * as T from 'three'
import {group,bake,rod,ball,cyl,gem,box} from './geo.js'
import {actor} from './actors.js'
import {level,path,route,total,limit} from './glideRun.mjs'
const {PI,sin,cos,min}=Math
const sun=0xffb81c,coral=0xfc6038,white=0xfffbe2,navy=0x263041,blue=0x13889b,aqua=0x7cf7e4,wood=0xad5830
function neon(g){
 bake(g)
 g.traverse(o=>{
  if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 })
 return g
}
function fabric(g){
 const points=[],paint=[]
 const cells=[[0,.22,coral],[.22,.26,white],[.26,.58,sun],[.58,.75,white],[.75,.89,blue],[.89,.94,white],[.94,1,coral]]
 function sail(p1,p2,p3,m,light){
  let color=new T.Color(m).multiplyScalar(light)
  for(const p of [p1,p2,p3]){
   points.push(...p)
   paint.push(color.r,color.g,color.b)
  }
 }
 // Cambered sail, swept leading edge and batten patches along the seams.
 const at=(d,u,v)=>{
  const a=u*5.1*d,b=1.87-.67*u+sin(v*PI)*(.44-.25*u)+.08*cos(6*u)
  return [a,b,-1.45+2.78*u+v*(2.63-1.42*u)]
 }
 for(let d of [-1,1]){
  for(const [a,b,col] of cells)for(let j=0;j<6;j++){
   const v=j/6,w=(j+1)/6
   const q=at(d,a,v),r=at(d,b,v),s=at(d,b,w),t=at(d,a,w)
   const tone=.94+.05*sin(PI*j/3)
   sail(q,r,t,col,tone);sail(r,s,t,col,tone*.98)
  }
  for(let k=0;k<8;k++){
   const a=k/8,b=(k+1)/8
   rod(g,at(d,a,0),at(d,b,0),.059,navy)
   rod(g,at(d,a,1),at(d,b,1),.056,navy)
   rod(g,at(d,1,a),at(d,1,b),.049,navy)
   for(let u of [.22,.58,.89])rod(g,at(d,u,a),at(d,u,b),.017,white)
  }
  rod(g,at(d,.74,.6),[d*.87,.12,-.15],.021,white)
  rod(g,[0,1.73,.16],[d*.97,.15,.03],.055,navy)
  rod(g,[d*.97,.15,.03],at(d,.38,.23),.047,wood)
  ball(g,d*5.11,1.24,2.47,.156,.108,.152,d>0?0x23f9ab:0xff7053)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 geo.computeVertexNormals()
 g.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})))
 rod(g,[0,1.83,-1.53],[0,1.78,2.73],.076,wood)
 rod(g,[-1.01,.15,.04],[1.01,.15,.04],.068,navy)
 // Airspeed vane on the stern.
 const tail=group(g,0,1.83,2.46)
 for(let d of [-1,1]){
  box(tail,.56*d,.03,.09,1.07,.095,.72,coral).rotation.z=d*.1
  box(tail,.85*d,.067,.09,.24,.115,.73,white)
 }
 box(tail,0,.4,.09,.18,.91,1.02,blue).rotation.x=.37
 box(tail,0,.91,.39,.21,.19,.86,sun)
 ball(tail,0,.06,.51,.16,.16,.22,white)
 return g
}
function trail(scene,d){
 const history=Array.from({length:25},()=>new T.Vector3())
 const scratch=new T.Vector3()
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(25*6),3)
 positions.setUsage(T.DynamicDrawUsage)
 const index=[]
 for(let i=1;i<25;i++){
  const j=i*2
  index.push(j-2,j-1,j,j-1,j+1,j)
 }
 geo.setIndex(index);geo.setAttribute('position',positions)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xe6fffa,opacity:.83,transparent:true,depthWrite:false})
 const ribbon=new T.Mesh(geo,mat)
 ribbon.visible=false;ribbon.frustumCulled=false;scene.add(ribbon)
 return (craft,run)=>{
  if(!run){ribbon.visible=false;return}
  const tip=craft.localToWorld(scratch.set(d*5.1,1.24,2.53))
  if(!ribbon.visible||tip.distanceToSquared(history[0])>26){
   for(let h of history)h.copy(tip)
  }
  ribbon.visible=true
  if(tip.distanceToSquared(history[0])>.0625)history.unshift(history.pop().copy(tip))
  for(let i=0;i<history.length;i++){
   const h=history[i],w=(1-i/25)*(run.boost>.08?.195:.075)
   positions.setXYZ(i*2,h.x-w,h.y,h.z)
   positions.setXYZ(i*2+1,h.x+w,h.y,h.z)
  }
  mat.color.setHex(run.boost>.08?0xffdf64:0xd8fff7)
  positions.needsUpdate=true
 }
}
export function pilot(scene){
 const root=group(scene),wing=fabric(group(root)),passenger=group(root),miner=actor()
 bake(wing)
 passenger.add(miner)
 miner.position.set(0,-1.87,.04)
 miner.rotation.y=PI
 const scarf=group(passenger,0,-.52,.69)
 for(let i=0;i<5;i++){
  box(scarf,0,-.035*i,i*.234,.285,.077,.253,i===3?white:coral)
 }
 bake(scarf)
 const straps=group(passenger)
 for(let d of [-1,1]){
  rod(straps,[d*.38,-1.15,.82],[d*.64,-.21,.32],.063,wood)
  rod(straps,[d*.54,-.22,.31],[d*.074,1.7,.31],.031,white)
  rod(straps,[d*.35,-1.47,.97],[d*.65,-1.48,.07],.086,navy)
  ball(straps,d*.59,-1.53,.59,.129,.129,.108,sun)
 }
 bake(straps)
 const jet=[trail(scene,-1),trail(scene,1)]
 return {
  root,
  animate(t,r,active){
   miner.tick(t,0,.41)
   for(let d of [-1,1]){
    miner.parts['arm'+d].rotation.set(-2.96,-.16,d*.56)
    miner.parts['leg'+d].rotation.x=.38+.14*sin(7*t+d)
   }
   wing.rotation.x=.036*sin(t*3.6)+.057*r.dive
   passenger.rotation.z=.087*r.bank+.023*sin(t*2.47)
   scarf.rotation.set(.073*sin(14*t),r.bank*.46+.12*sin(t*8.2),0)
   for(let trail of jet)trail(root,active?r:null)
  }
 }
}
function token(g,kind){
 const gold=kind==='cut'||kind==='lift'
 const q=group(g),front=group(q),rays=group(q)
 const outer=gold?0x94442b:0x105471,edge=gold?0xffc331:0x37e9dd,core=gold?0xff8a23:0x0599b9
 const bead=(r,h,z,color)=>{
  const a=cyl(front,0,0,z,r,r,h,color,32)
  a.rotation.x=PI*.5
 }
 bead(1.56,.42,0,outer)
 bead(1.45,.317,.176,edge)
 bead(1.29,.304,.243,core)
 const p=group(front,.02,.04,.52)
 // Music note silhouette.
 p.rotation.z=-.152
 ball(p,-.175,-.47,.04,.543,.385,.123,white,16).rotation.z=.48
 box(p,.241,.16,0,.264,1.43,.19,white,.106)
 box(p,.518,.667,.012,.74,.31,.22,white,.103).rotation.z=-.27
 for(const d of [-1,1]){
  ball(front,d*1.77,.12,.02,.86,.32,.15,white,12).rotation.z=d*.56
  ball(front,d*1.56,-.3,.02,.67,.235,.14,0xfff1b7,12).rotation.z=d*.188
  for(let j=0;j<3;j++){
   const a=group(rays);a.rotation.z=PI*j/3+PI*.16
   gem(a,0,d*2.13,0,.099,.36,.094,0xffed79)
  }
 }
 neon(front);neon(rays)
 return {q,rays}
}
function wake(g,kind,width){
 const q=group(g),rodset=group(q),glow=group(q)
 const glowCol=kind==='cut'||kind==='lift'?0xffcf55:0x86fff1
 for(let d of [-1,1]){
  for(let j=0;j<5;j++){
   const u=j/4,px=d*width*(.1+.9*u)
   gem(glow,px,-1.4+u*u*.36,-.03,.14,.085,.12,glowCol)
  }
  for(let i=0;i<3;i++){
   const x=d*(width+i*.38),y=-.49+i*.46
   rod(glow,[x,y+.67,0],[x-.64*d,y,0],.088,glowCol)
   rod(glow,[x-.64*d,y,0],[x,y-.67,0],.086,glowCol)
  }
  gem(rodset,d*width,-1.06,.08,.17,.35,.21,0xffb448)
 }
 bake(rodset);neon(glow)
 const mark=token(q,kind)
 return (x,y,z,t,k)=>{
  q.visible=k>0
  if(!q.visible)return
  q.position.set(x,y,z)
  q.scale.setScalar(min(k*1.3,1))
  mark.q.rotation.y=sin(t*2.62+z)*.3
  mark.q.position.y=sin(t*3.68+z)*.234
  mark.q.scale.setScalar(limit(.75+k*.006,.75,1.25))
  mark.rays.rotation.z=t*1.64
 }
}
export function soundtrack(scene){
 const signals=route.map(a=>{
  const q=group(scene,path(a.s),level(a.s),-a.s)
  const main=wake(q,a.kind,a.width),low=a.kind==='split'?wake(q,'cut',a.width):null
  const sparkles=group(q)
  for(let i=0;i<6;i++){
   const z=6+i*4
   for(let d of [-1,1]){
    const x=path(a.s-z)-path(a.s)+a.x
    const y=level(a.s-z)-level(a.s)+a.y-1
    gem(sparkles,x+d*(1.55+i*.19),y,z,.093,.093,.35,0x97fff7)
   }
  }
  neon(sparkles)
  return (s,t)=>{
   const k=a.s-s
   q.visible=k>-2&&k<135
   if(!q.visible)return
   main(a.x,a.y,0,t,k)
   if(low)low(-a.x,-5.8,0,t,k)
   sparkles.visible=k>26
  }
 })
 const finish=total-26
 const end=group(scene,path(finish),level(finish)+1.9,-finish),arch=group(end)
 for(let d of [-1,1]){
  cyl(arch,d*20,-5,0,.42,.65,34,coral)
  ball(arch,d*20,12,0,.91,.91,.91,sun)
 }
 rod(arch,[-20,10.6,0],[20,10.6,0],.149,wood)
 for(let i=0;i<26;i++)for(let j=0;j<2;j++){
  box(arch,(i-12.5)*1.54,9.91-1.47*j,0,1.54,1.48,.11,(i+j)%2?navy:white)
 }
 bake(arch)
 return (s,t)=>{
  for(let f of signals)f(s,t)
  end.visible=s>1050
 }
}
