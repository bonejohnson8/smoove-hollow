import * as T from 'three'
import {group,ball,rod,ring,bake,shadow} from './geo.js'
import {site} from './places.js'
import {insect,bugs,halo} from './insects.js'
const {abs,min,max,hypot,cos,sin,PI,atan2}=Math
const tau=2*PI,reach=2.56,swingTime=.57
const clamp=x=>min(1,max(0,x))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}

// The first bug can be caught immediately on the porch. Other habitats are
// one short walk from a rail stop. Extra colonies mark stretches between stops.
const colonies=[
 [0,2.83,1.45],[0,-2.14,-1.44],[0,-12,1],[0,-39,34],
 [1,'mine',1.51,3.11],[1,20,-18],[1,35,-16],[1,13,-21],
 [2,'fish',-2.59,3.07],[2,-33,5],[2,-35,21],[2,-10,37],
 [3,'light',-3.4,.8],[3,21,38],[3,46,24],[3,37,22],
 [4,'diner',.39,3.62],[4,78,-2],[4,100,20],
 [5,'falls',-3.11,-.6],[5,65,0],[5,59,33],[5,107,-2],
 [6,'hall',-3.65,1.21],[6,84,-20],[6,93,13],
 [7,'wheel',3.42,1.72],[7,91,39],[7,76,31],
 [8,'clock',3.62,2.24],[8,310,-8],[8,270,-8],
 [9,'foundry',3.43,2.43],[9,282,2],[9,278,16],
 [10,'stage',3.17,2.4],[10,330,14],[10,321,2],
 [11,'lift',-3.61,2.01],[11,299,2],[11,331,-8],
 [12,'popcorn',-3.38,2.7],[12,510,9],
 [13,'cinema',3.85,3.55],[13,493,8.35],
 [14,'smith',3.31,2.34],[14,480,7.9],
 [15,'cinema',-3.94,3.51],[15,519.87,6.5]
]
function habitat(row,index,can){
 let [id,x,z,dz]=row
 if(typeof x==='string'){
  const stop=site(x);x=stop.x+z;z=stop.y+dz
 }
 // Reserve enough walkable space for the small elliptical flight path.
 for(let step=0;step<14;step++){
  for(let ray=0;ray<(step?16:1);ray++){
   const a=x+.41*step*cos(tau*ray/16),b=z+.41*step*sin(tau*ray/16)
   if(!can(a,b))continue
   let ok=true
   for(let j=0;j<8;j++)if(!can(a+.82*cos(j*PI/4),b+.82*sin(j*PI/4))){ok=false;break}
   if(ok)return {id,x:a,z:b,phase:index*2.39996,cool:0,left:true}
  }
 }
 return null
}
function net(){
 const root=group(),grip=group(root),bag=group(root)
 rod(grip,[0,0,-.275],[0,0,1],.052,0xc76d30,.034)
 for(const z of [-.274,.267,.924])rod(grip,[0,0,z],[0,0,z+.067],.076,0xffcf54)
 rod(grip,[0,0,-.197],[0,0,.22],.073,0x00735d)
 bake(grip)
 const orange=0xed4f2e,straw=0xffe29c
 ring(bag,0,0,0,.606,.052,orange)
 ring(bag,0,.033,0,.602,.021,straw)
 const edge=(level,j)=>{
  let a=(j+level*.5)*tau/12,r=.596*(1-(level/5)**1.8)
  return [cos(a)*r,level*.162,sin(a)*r-.123*level/5]
 }
 for(let j=0;j<12;j++){
  ball(bag,...edge(0,j),.045,.063,.045,straw,6)
  for(let l=0;l<5;l++){
   let point=edge(l,j)
   rod(bag,point,edge(l+1,j),.0134,0xffefca,.011,5)
   if(l<4)rod(bag,point,edge(l+1,j-1),.0134,0xffefca,.011,5)
  }
 }
 ball(bag,0,.808,-.125,.088,.068,.086,straw)
 bake(bag)
 root.visible=false
 return {root,grip,bag}
}
function sparkles(){
 let p=group()
 const tints=[0xffed7b,0xfdffff,0x5bfed2].map(color=>new T.MeshBasicMaterial({color}))
 const shape=new T.OctahedronGeometry(1)
 for(let i=0;i<15;i++){
  const o=new T.Mesh(shape,tints[i%3]);p.add(o)
 }
 p.visible=false
 return p
}

export function field(scene,player,state,can){
 const habitats=colonies.map((c,i)=>habitat(c,i,can)).filter(Boolean)
 const meadow=group(scene),sweep=net(),burst=sparkles()
 meadow.name='Firefly trail';meadow.add(sweep.root,burst)
 const hand=new T.Vector3()
 let target=null,elapsed=swingTime,shot=null,recent=null,lastSeen=-1
 const circle=ring(meadow,0,0,0,.494,.018,new T.MeshBasicMaterial({color:0xffe983,transparent:true,opacity:.8,depthWrite:false}))
 circle.visible=false
 const flash=halo(0xffdc66,.73);meadow.add(flash);flash.visible=false
 function show(h){
  h.sprite=group(meadow)
  h.model=insect(h.id);h.sprite.add(h.model)
  if(bugs[h.id].night){
   const glow=halo(bugs[h.id].color,.63);glow.scale.set(3.39,3.39,1)
   glow.position.set(0,-.211,.027);h.model.add(glow)
  }
  shadow(h.sprite,0,0,.429,.25,.34,.136)
 }
 function cast(object){
  elapsed=0
  let yaw=player.rotation.y
  const x=object?.x??state.x+1.91*sin(yaw),z=object?.z??state.z+1.91*cos(yaw)
  const side=(x-state.x)*cos(yaw)-(z-state.z)*sin(yaw)>=0?1:-1
  shot={side,x,y:object?.y??.87,z,x0:state.x,z0:state.z,hit:!!object}
  if(object){
   object.home.cool=18
   object.home.left=false
   object.home.sprite.visible=false
   target=null
  }
 }
 function animate(u){
  const {side,x,y,z,hit}=shot
  const a=smooth(u/.47),b=smooth((u-.47)/.53)
  // The shoulder and the wrist move with the net, even when running.
  let arm=player.parts['arm'+side]
  arm.rotation.x-=1.05*sin(PI*u)
  arm.rotation.z+=side*.356*sin(PI*u)
  hand.set(side*.186,-.485,.114);arm.localToWorld(hand)
  const dx=x-hand.x,dz=z-hand.z
  const yaw=atan2(dx,dz)-side*(.963*(1-a)-.767*b)
  const rise=1.14*(1-a)-.32*b+(.49*b*b)
  const d=max(.83,hypot(dx,dz))
  const pitch=atan2(y-hand.y,d)+rise
  const length=min(2.83,max(.942,hypot(d,y-hand.y)))
  const grow=.15+.85*smooth(u/.153)*(1-smooth((u-.81)/.19))
  sweep.root.visible=true;sweep.root.position.copy(hand)
  sweep.root.rotation.set(-pitch,yaw,0,'YXZ')
  sweep.root.scale.setScalar(grow)
  sweep.grip.scale.z=length-.605
  sweep.bag.position.z=length
  sweep.bag.rotation.set(.18*b,0,side*(.47-a*.31+b*.4))
  const v=clamp((u-.273)/.727)
  flash.visible=burst.visible=hit&&v>0
  if(hit){
   burst.position.set(x,y,z)
   flash.position.copy(burst.position)
   let f=sin(v*PI)**.68
   flash.scale.set(1.66*f,1.66*f,1)
   burst.children.forEach((o,j)=>{
    const angle=j*2.39996,r=(.82+(j%3)*.19)*v
    o.position.set(r*cos(angle),r*sin(angle)+1.8*v-1.48*v*v,sin(j*2)*r*.62)
    o.rotation.z=angle*.47+v*1.36
    const size=(.049+.028*(j%3))*f
    o.scale.set(size,size*1.83,size)
   })
  }
 }
 function update(t,dt,enabled,swing){
  meadow.visible=!!enabled
  target=null
  if(!enabled){elapsed=swingTime;shot=recent=null;return null}
  const {x,z,hour}=state,night=hour>=18||hour<6
  let nearest=reach
  for(const h of habitats){
   const distance=hypot(x-h.x,z-h.z)
   if(distance>5.15)h.left=true
   h.cool=max(0,h.cool-dt)
   if(distance>18||h.cool>0||!h.left||(bugs[h.id].night&&!night)){
    if(h.sprite)h.sprite.visible=false
    continue
   }
   if(!h.sprite)show(h)
   const {sprite,model,id,phase}=h
   sprite.visible=true
   const a=t*1.173+phase
   let px=h.x+.46*cos(a),pz=h.z+.33*sin(a*1.29)
   if(!can(px,pz)){px=h.x;pz=h.z}
   const d=hypot(x-px,z-pz)
   const py=1.192+.205*sin(a*2.377)+.116*cos(phase+a*3.8)
   sprite.position.set(px,0,pz)
   sprite.scale.setScalar(smooth((18-distance)/2.36))
   model.position.y=py
   model.rotation.set(-.468+.115*cos(a*1.73),-.51*sin(a),.152*sin(a*2.12),'YXZ')
   model.scale.setScalar((bugs[id].kind==='stag'||bugs[id].kind==='ladybug'?.62:.534)*(.34+.66*smooth(d/1.15)))
   model.tick(t+phase)
   if(d<=nearest){
    nearest=d;target={x:px,y:py,z:pz,id,home:h}
   }
  }
  // Briefly retain a lit target at the edge of the swing. The prompt and
  // B input can arrive one rendered frame apart on a busy device.
  if(target){recent=target;lastSeen=t}
  else if(recent&&t-lastSeen<.15&&recent.home.sprite.visible&&hypot(recent.x-x,recent.z-z)<reach+.39)target=recent
  else recent=null
  let caught=null
  elapsed+=dt
  if(shot&&hypot(shot.x0-x,shot.z0-z)>5)elapsed=swingTime
  if(swing&&elapsed>=swingTime){
   caught=target?.id??null
   cast(target);recent=null
  }
  burst.visible=flash.visible=sweep.root.visible=false
  if(elapsed<swingTime)animate(elapsed/swingTime)
  else shot=null
  circle.visible=!!target&&elapsed>=swingTime
  if(circle.visible){
   circle.position.set(target.x,.161,target.z)
   circle.scale.setScalar(1+.103*sin(t*5))
  }
  return caught
 }
 return {
  update,
  get target(){if(!target||elapsed<swingTime)return null;const {x,y,z,id}=target;return {x,y,z,id}},
  get busy(){return elapsed<swingTime},
  get spots(){return habitats.map(({id,x,z})=>({id,x,z}))}
 }
}
