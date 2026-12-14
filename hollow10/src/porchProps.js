// Every little instrument has its own pivot. Paused hands keep their place
// on the instruments as the players breathe.
import * as T from 'three'
import {box,group,bake,ball,cyl,rod,gem,mat} from './geo.js'
const {sin,cos,PI}=Math
const tau=2*PI,cream=0xffefb8,brass=0xffbc42,bronze=0x9a4828,dark=0x311833,tin=0xb6e3ea
function spoons(p){
 const kettle=group(p,0,.142,.622)
 cyl(kettle,0,0,0,.255,.214,.217,0xd74734,18)
 for(let d of [-1,1]){
  cyl(kettle,0,.101*d,0,.258,.256,.034,brass,18)
  for(let a of [-1,0,1]){
   let angle=a*.89+.445*d
   rod(kettle,[.233*sin(angle),-.096,.233*cos(angle)],[.25*sin(.89*a),.096,.25*cos(.89*a)],.012,cream)
  }
 }
 cyl(kettle,0,.12,0,.232,.233,.012,cream,20)
 bake(kettle)
 const pair=[-1,1].map(d=>{
  const stick=group(p,d*.236,.334,.343)
  ball(stick,0,0,0,.065,.066,.064,0xe59d79)
  rod(stick,[0,0,0],[-d*.117,0,.316],.02,tin,.015)
  const bowl=ball(stick,-d*.122,0,.35,.061,.029,.092,0xe0f9fc)
  bowl.rotation.y=-d*.39
  return bake(stick)
 })
 return (t,b,on)=>{
  const s=sin(tau*b)
  pair.forEach((k,i)=>k.rotation.x=on?.143-.73*(1+(i?1:-1)*s)*.5:-.29+.06*cos(t*2+i))
  kettle.scale.y=on?1-.067*s**10:1
 }
}
function bass(p){
 const a=group(p,.433,.035,.58)
 const outline=new T.Shape()
 outline.moveTo(0,.17)
 for(const d of [1,-1]){
  if(d>0){
   outline.bezierCurveTo(.399,.17,.51,.49,.277,.707)
   outline.bezierCurveTo(.193,.78,.154,.873,.29,.947)
   outline.bezierCurveTo(.347,1.128,.246,1.281,0,1.29)
  }else{
   outline.bezierCurveTo(-.246,1.281,-.347,1.128,-.29,.947)
   outline.bezierCurveTo(-.154,.873,-.193,.78,-.277,.707)
   outline.bezierCurveTo(-.51,.49,-.399,.17,0,.17)
  }
 }
 function carve(z,depth,scale,c){
  const geo=new T.ExtrudeGeometry(outline,{depth,curveSegments:8,bevelSegments:1,bevelThickness:.011,bevelSize:.011})
  const slab=new T.Mesh(geo,mat(c));a.add(slab)
  slab.position.set(0,.73*(1-scale),z);slab.scale.set(scale,scale,1)
  return geo
 }
 const shells=[carve(-.09,.175,1,0x82322c),carve(.083,.016,1,brass),carve(.098,.017,.949,0xe57531)]
 cyl(a,0,.116,0,.022,.022,.225,brass)
 cyl(a,0,.021,0,.049,.049,.035,dark)
 box(a,0,1.429,.006,.101,1.22,.102,bronze)
 box(a,0,1.417,.126,.123,1.115,.038,dark)
 box(a,0,1.93,.067,.134,.255,.093,0xc6652b,.029)
 ball(a,0,2.079,.043,.09,.096,.08,0xea8933)
 ball(a,0,2.08,.107,.05,.05,.032,brass)
 for(let d of [-1,1]){
  for(let y of [1.892,1.988])ball(a,d*.097,y,.064,.051,.033,.026,cream)
  rod(a,[.215*d,.556,.13],[.177*d,.801,.13],.018,dark)
  for(let k of [-1,1])ball(a,d*(.198-.026*k),.68+.122*k,.13,.031,.031,.017,dark)
 }
 box(a,0,.612,.149,.252,.044,.054,cream)
 cyl(a,0,.348,.148,.087,.041,.242,dark)
 for(let i of [-1.5,-.5,.5,1.5])rod(a,[i*.035,.392,.176],[i*.028,1.902,.15],.006,cream,.006,5)
 bake(a);for(let g of shells)g.dispose()
 return (t,b,on)=>{
  a.rotation.z=on?-.194+.036*sin(tau*b):-.193+.01*sin(t)
  a.rotation.y=-.22+(on?.093*cos(tau*b):0)
 }
}
function whistle(p){
 const pipes=group(p,-.511,.977,.58)
 rod(pipes,[.507,.543,.073],[.415,.059,.222],.041,brass)
 rod(pipes,[.415,.059,.222],[0,-.068,.029],.052,bronze)
 rod(pipes,[-.12,0,0],[.325,0,0],.08,brass)
 const cloud=[]
 for(let i=0;i<3;i++){
  const h=.85-i*.189,x=(i-1)*.178
  cyl(pipes,x,h*.5,0,.074,.074,h,brass,14)
  for(let y of [.081,h-.078])cyl(pipes,x,y,0,.081,.081,.042,bronze)
  cyl(pipes,x,h-.034,0,.086,.089,.044,cream)
  cyl(pipes,x,h,0,.052,.052,.004,dark)
  box(pipes,x,.167,.066,.073,.05,.026,dark)
  cloud.push(ball(p,x-.511,h+.97,.58,.098,.098,.098,0xfff3ce,8))
 }
 cyl(pipes,0,-.121,0,.148,.087,.177,0x006b69)
 cyl(pipes,0,-.217,0,.116,.116,.041,brass)
 gem(pipes,0,-.127,.124,.062,.065,.046,0xf84937)
 bake(pipes)
 return (t,b,on)=>{
  pipes.rotation.z=.16+(on?.038*sin(b*tau):0)
  cloud.forEach((o,i)=>{
   o.visible=on
   if(!on)return
   const phase=(b*.86+i/3)%1
   o.position.set(-.511+(i-1)*.178-.15-phase*.172,1.87-.189*i+.49*phase,.58)
   o.scale.setScalar(.091*sin(PI*phase))
  })
 }
}
export function prop(parent,i){return [spoons,bass,whistle][i](parent)}
