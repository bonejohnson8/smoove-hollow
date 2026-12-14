// A night on the county pier. All geometry in this vignette is local to the title.
import * as T from 'three'
import {group,box,ball,gem,cyl,rod,ring,bake,shadow} from './geo.js'
import {actor} from './actors.js'
import {soot} from './soot.js'
import {newFriend} from './newfolk.js'
import {dress} from './fashion.js'
const {sin,cos,PI,max}=Math, tau=PI*2
const dark=0x241b37,gold=0xffb544,bright=0xffed9b,berry=0xff4853
function paint(size,draw){
 const cv=document.createElement('canvas');cv.width=cv.height=size
 draw(cv.getContext('2d'),size)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map
}
function flat(root,fog=true){
 bake(root)
 root.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog})})
 return root
}
function lights(){
 const map=paint(96,(c,s)=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  for(const [k,v] of [[0,1],[.12,.8],[.26,.37],[.57,.095],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,s,s)
 })
 const cache=new Map()
 return (p,x,y,z,r,col=0xff9d32,opacity=.7)=>{
  const k=col+'-'+opacity
  if(!cache.has(k))cache.set(k,new T.SpriteMaterial({map,color:col,depthWrite:false,transparent:true,blending:T.AdditiveBlending,fog:false,opacity}))
  const o=new T.Sprite(cache.get(k));p.add(o);o.position.set(x,y,z);o.scale.set(r,r,1)
  return o
 }
}
function valley(root,rand,glow){
 const sky=paint(1024,(c,s)=>{
  const g=c.createLinearGradient(0,455,0,651)
  for(const [k,color] of [[0,'#11133e'],[.27,'#282674'],[.57,'#613991'],[.82,'#ff7086'],[1,'#ffae79']])g.addColorStop(k,color)
  c.fillStyle=g;c.fillRect(0,0,s,s)
  for(let j=0;j<860;j++){
   const x=rand()*s,y=158+rand()*522,r=.24+rand()*.97
   c.fillStyle=['#ddf8fc','#ffd2b1','#ebeffe','#9f97ee'][j%4]
   c.fillRect(x,y,r,r)
   if(j%22===0){c.fillRect(x+.2,y-2.5,.65,6);c.fillRect(x-2.5,y+.2,6,.65)}
  }
 })
 sky.wrapS=T.RepeatWrapping;sky.repeat.x=1.5
 const skybox=new T.Mesh(new T.PlaneGeometry(72,48),new T.MeshBasicMaterial({map:sky,fog:false}))
 skybox.position.set(12,7.08,-30);root.add(skybox)
 const moon=group(root,3.43,5.3,-16.25)
 ball(moon,0,0,0,1.048,1.048,1.048,0xffefbe,28)
 for(let [x,y,r] of [[-.53,.38,.217],[-.16,.622,.116],[.54,-.436,.123]]){
  ball(moon,x,y,Math.sqrt(1-x*x-y*y),r,r,.081,0xffdfac)
 }
 flat(moon,false);glow(moon,0,0,-1.21,8.21,0xffb55d,.787)
 const ridge=group(root),forest=group(root),windows=group(root)
 for(let layer=0;layer<2;layer++){
  for(let i=-8;i<=8;i++){
   const x=i*2.12,z=-14+4.25*layer+rand(),h=.95+rand()*2.87
   ball(ridge,x,-.76,z,2.22,h+.71,2.4,layer?0x273253:0x59427b,9)
   for(let a=-1;a<=1;a++){
    const px=x+a*.84,py=-.96+h*.71,pz=z+1.5
    for(let n=0;n<3;n++)cyl(ridge,px,py+n*.48,pz,0,.63-.104*n,1.35,layer?0x18274d:0x4b4174,6)
   }
  }
 }
 flat(ridge)
 for(let j=-9;j<=10;j++){
  const x=j*1.14,z=-7.2+.44*cos(j*4.45),h=.56+rand()*.54
  box(forest,x,h*.5-.38,z,.95,h,1.1,[0x553d5f,0x694458,0x775075][(j+10)%3])
  cyl(forest,x,h-.22,z,.04,.97,.794,0x1a1d45,4).rotation.y=.785
  for(let d of [-1,1])box(windows,x+d*.19,h-.667,z+.557,.174,.245,.04,d*j%2?0xffba53:0xffe794)
 }
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=side*(4.27+i*.82),z=-1.55-i*.488,h=3.111+rand()*2.818
  cyl(forest,x,1,z,.13,.218,3,0x432e42,7)
  // Overlapping tiers and scalloped tips break up the distant tree line.
  for(let n=0;n<3;n++){
   const y=h*(.365+.221*n),r=1.43-n*.265
   const shade=[0x10304b,0x163e55,0x175965][n]
   cyl(forest,x,y,z,.025,r,h*.445,shade,10)
   if(i>1)continue
   for(let j=-3;j<=3;j++){
    const a=j*.57
    const e=ball(forest,x+sin(a)*r*.744,y-h*.164,z+cos(a)*r*.733,.377,.356,.424,shade,9)
    e.rotation.y=a;e.rotation.x=-.5
    const dx=x+sin(a)*r*.688,dy=y-h*.086+(j%2)*.085,dz=z+cos(a)*r*.695
    const leaf=ball(forest,dx,dy,dz,.076,.031,.142,n===2?0x28847b:0x175461,8)
    leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.6
    leaf.rotation.z=cos(6.45*j+3.1*i)*.83
   }
  }
 }
 for(let d of [-1,1]){
  // Paper stars on the outer branches of the festival pines.
  for(let j=0;j<10;j++){
   const x=d*(4.031+.497*sin(3.7*j)),y=1.17+.36*j,z=-.277-.093*cos(j*2.16)
   const star=group(windows,x,y,z);star.rotation.z=.742*cos(j*3.79)
   gem(star,0,0,0,.103,.038,.035,j%2?bright:0xff9561)
   gem(star,0,0,0,.027,.116,.027,j%2?bright:0xff9561)
   glow(root,x,y,z,.56,0xff8854,.558)
  }
 }
 bake(forest);flat(windows,false)
 const pond=group(root),ref=group(root)
 box(pond,0,-.52,-4.28,32,.358,10.4,0x22496d)
 for(let k=0;k<438;k++){
  const z=-6.6+rand()*6.2,x=(rand()-.5)*16,r=.054+rand()*.34,mirror=Math.abs(x-(7-z)*.156)<.12+rand()*.84
  box(ref,x,-.331,z,r,.012,.034+rand()*.044,mirror?[0xffd484,0xfff1c4,0xe49868][k%3]:[0x36649c,0x56a5b8,0x5e7fa0][k%3])
 }
 for(let k=0;k<9;k++){
  const x=k*1.51-6.33,z=-5.24+.81*sin(k*3.41)
  for(let j=0;j<5;j++)box(ref,x+rand()*.233,-.321,z+.144*j,.081+rand()*.39,.013,.069,j%2?0xe19957:0xc57c55)
 }
 flat(pond);flat(ref)
 return ref
}
function deck(root,rand){
 const planks=group(root),foliage=group(root)
 for(let i=0;i<23;i++){
  const z=-.828+i*.295
  box(planks,0,-.105,z,10.9,.195,.287,[0x86474a,0x7d445a,0x88514a,0x7e4554][i%4],.017)
  for(let x of [-3.32,-.43,3.37])cyl(planks,x,-.006,z,.026,.026,.017,0xedac77,8)
  for(let j=0;j<16;j++)box(planks,rand()*10-5,-.006,z+.231*(rand()-.5),.068+rand()*.418,.007,.009,[0xb66f66,0x663846,0x6d475b][j%3])
 }
 for(const x of [-4.4,-1.775,.1,4.21]){
  cyl(planks,x,.208,-.775,.116,.149,1.116,0x713936)
  cyl(planks,x,.762,-.775,.112,.113,.024,0xfcaf54)
  for(let i=0;i<3;i++)ring(planks,x,.65-i*.06,-.775,.122,.029,0xf8b962)
 }
 for(const [a,b] of [[-4.4,-1.775],[-1.775,.1],[.1,4.21]]){
  let prev=[a,.596,-.78]
  for(let i=1;i<=16;i++){
   let point=[a+(b-a)*i/16,.596-.311*sin(i*PI/16),-.78]
   rod(planks,prev,point,.033,0xde9261);prev=point
  }
 }
 bake(planks)
 for(let side of [-1,1])for(let i=0;i<26;i++){
  let x=side*(1.754+rand()*2.42),z=2.245+rand()*.72,y=-.341+rand()*.327
  const colors=[0x1f6655,0x56bb67,0x187260,0x3f9877]
  for(let a=-1;a<=1;a++){
   let leaf=ball(foliage,x+.093*a,y+.071,z,.147,.27+rand()*.213,.118,colors[i%4],7)
   leaf.rotation.z=-a*.722
  }
  if(i%4!==0)continue
  let q=group(foliage,x,y+.414,z);q.rotation.x=-.61;q.rotation.y=rand()-.5
  for(let j=0;j<5;j++)ball(q,.106*sin(tau*j/5),.106*cos(tau*j/5),0,.078,.104,.065,i%3?0xff6460:0xffcf39,7).rotation.z=-tau*j/5
  ball(q,0,0,.063,.065,.062,.073,0xffe272,7)
 }
 bake(foliage)
}
function lantern(parent,x,y,z,size,col,glow){
 const body=group(parent,x,y,z)
 body.scale.setScalar(size)
 // Rounded pleats with two brass bands and a silk tassel.
 for(let i=-4;i<=4;i++){
  const r=.51*Math.sqrt(1-i*i*.037)
  cyl(body,0,i*.116,0,r,r,.113,i===4||i===-4?0xff9833:col,12)
 }
 for(const d of [-1,1]){
  cyl(body,0,d*.556,0,.287,.278,.079,gold,12)
  cyl(body,0,d*.612,0,.26,.259,.094,dark,12)
  cyl(body,0,d*.425,0,.381,.381,.036,bright,12)
 }
 cyl(body,0,-.773,0,.057,.118,.271,berry,7)
 flat(body,false)
 glow(body,0,0,.404,2.86,0xff9a2c,.718)
 return body
}
function strings(root,glow){
 const rods=group(root),dots=group(root),pendants=[]
 const phase=x=>4.297+.436*cos(x*.91+.498)
 let prev=[-7,phase(-7),-1.05]
 for(let j=1;j<=50;j++){
  let x=-7+14*j/50,y=phase(x)
  rod(rods,prev,[x,y,-1.05],.016,dark);prev=[x,y,-1.05]
  if(j%2===0||j===1||j>=47)continue
  if(j===5||j===15||j===27||j===39){
   rod(rods,[x,y,-1.05],[x,y-.206,-1.05],.027,dark)
   const l=lantern(root,x,y-.41,-1.05,.387,j===5||j===39?0xff473a:0xffa61f,glow)
   pendants.push(l)
  }else{
   box(rods,x,y-.044,-1.05,.046,.091,.051,dark)
   ball(dots,x,y-.136,-1.05,.064,.093,.064,j%4===1?0xffce72:0xfff6d8)
   glow(root,x,y-.136,-1.006,.79,0xffb32e,.735)
  }
 }
 bake(rods);flat(dots,false);return pendants
}
function jar(root,glow){
 const base=group(root,1.49,0,1.074),brass=group(base),leaf=group(base)
 shadow(base,0,0,.807,.696,.668,.009)
 cyl(brass,0,.201,0,.416,.531,.41,0x814336,13)
 for(let j=0;j<11;j++){
  const angle=tau*j/11,x=sin(angle),z=cos(angle)
  rod(brass,[x*.49,.044,z*.49],[x*.398,.401,z*.398],.039,j%2?0xaf6642:0x5b3346,.017,6)
 }
 cyl(brass,0,.417,0,.467,.486,.09,0xf4a754,16)
 for(let r of [.208,.346,.412])ring(brass,0,.465,0,r,.008,0xb1674e)
 const profile=[[.238,.457],[.277,.48],[.309,.532],[.309,.984],[.29,1.039],[.232,1.10],[.232,1.176],[.244,1.188]]
 const glass=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24),
   new T.MeshBasicMaterial({color:0x8cdcec,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}))
 base.add(glass)
 for(let [y,r,c,w] of [[.517,.303,0x68eae1,.018],[1.148,.25,0x62dbe6,.021],[1.19,.251,0xb4ffff,.023]]){
  ring(leaf,0,y,0,r,w,c)
 }
 for(const d of [-1,1]){
  let x=d*.26,z=d>0?.173:.165
  rod(leaf,[x,d>0?.82:.55,z],[x,.975,z],d>0?.009:.017,0xfff9d8)
  ball(leaf,x*.932,1.019,z,.024,.037,.021,0xfbfff6,8)
 }
 ring(brass,0,1.106,0,.244,.035,0xf23e46)
 for(const d of [-1,1])ball(brass,d*.093,1.112,.248,.11,.057,.036,0xec2d49).rotation.z=d*.314
 rod(brass,[-.019,1.11,.27],[-.125,.971,.30],.025,0xdb2546,.046)
 ball(leaf,0,1.114,.283,.047,.041,.036,gold)
 for(let i=0;i<9;i++){
  const a=tau*i/9
  ball(brass,.138*sin(a),.537,.133*cos(a),.048,.129,.048,i%2?0x46c784:0x177f64,7).rotation.z=.914*sin(a)
 }
 for(let i=0;i<7;i++){
  const a=i*2.74,y=.643+.063*i
  ball(leaf,.149*cos(a),y,.136*sin(a),.027,.034,.027,i%2?0xffd76a:0xffffd8,7)
 }
 glow(base,0,.814,0,1.6,0xffb941,.756)
 const tint=paint(64,(c,n)=>{
  const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
  g.addColorStop(0,'#ffb33191');g.addColorStop(.38,'#ffc54c42');g.addColorStop(1,'#ffa84d00')
  c.fillStyle=g;c.fillRect(0,0,n,n)
 })
 const pool=new T.Mesh(new T.PlaneGeometry(4.38,3.36),new T.MeshBasicMaterial({map:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 pool.rotation.x=-PI/2;pool.position.set(0,.0005,0);base.add(pool)
 // Luminous reflections on the inside of the rim.
 for(let i=0;i<10;i++){
  const u=i*.081-.774
  ball(leaf,.249*sin(u),1.198,.249*cos(u),.018,.013,.012,0xfeffef,7)
 }
 bake(brass);flat(leaf,false)
}
function spirit(root,glow){
 // The first creature the player meets in the Vale. Preserve the shared model,
 // but tip it to meet the lower eyeline of the title camera.
 const body=group(root),guest=soot(0)
 body.add(guest)
 guest.scale.setScalar(.481)
 guest.children[1].visible=false // ground shadow
 guest.position.set(0,-.254,-.159)
 guest.rotation.x=.573
 const halo=glow(body,0,.019,-.342,2.075,0xffb665,.798)
 const pool=glow(body,0,-.267,.015,1.163,0xff7e25,.674)
 body.tick=t=>{
  body.position.set(.929+.048*sin(t*1.53),1.763+.079*cos(t*2.51),1.024+.038*cos(t*1.8))
  body.rotation.set(.053+.067*sin(t*2.9),.042+.275*cos(2.18*t),-.096+.12*sin(t*2))
  guest.tick(t,.35,0,0,0)
  halo.scale.setScalar(2.11+.204*cos(t*4.45))
  pool.scale.setScalar(.995+.17*cos(t*4.45))
 }
 return body
}
function sparks(p,rand){
 // A single points batch draws the cores and their halos.
 const swarm=[],n=48,points=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(n*3),3),hue=new T.BufferAttribute(new Float32Array(n*3),3)
 points.setAttribute('position',pos);points.setAttribute('color',hue)
 const map=paint(64,(c,w)=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  for(const [k,v] of [[0,1],[.12,1],[.15,.678],[.31,.236],[.63,.069],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,w,w)
 })
 const dots=new T.Points(points,new T.PointsMaterial({size:.88,map,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,fog:false}))
 dots.frustumCulled=false;p.add(dots)
 for(let i=0;i<n;i++){
  const x=rand()*10-5,y=.37+rand()*3.73,z=rand()*3-2.79
  swarm.push({x,y,z,phase:i*11.7})
 }
 return t=>{
  swarm.forEach(({x,y,z,phase:a},i)=>{
   const k=.72+.395*cos(t*2.6+a)
   pos.setXYZ(i,x+.31*sin(a+t*.59),y+.20*cos(a+t*1.37),z+.27*sin(a+t*.713))
   hue.setXYZ(i,k,k*(i%3?.509:.822),k*.125)
  })
  pos.needsUpdate=hue.needsUpdate=true
 }
}
export function fete(scene){
 const root=group(scene,800);root.visible=false
 let seed=777
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const glow=lights(),ref=valley(root,rand,glow),lightsOn=strings(root,glow)
 deck(root,rand);jar(root,glow)
 const star=spirit(root,glow),dance=sparks(root,rand)
 const key=new T.PointLight(0xffba4a,2.76,3.47)
 root.add(key)
 const drifters=[]
 for(let i=0;i<7;i++){
  const x=[-8.3,-5.6,-1.88,.49,.553,2.02,9.46][i]
  const y=[4.43,6.49,7,3.29,4.5,3.63,4.57][i],z=[-9,-9.57,-12,-10.4,-7.9,-11.76,-12.1][i]
  let node=lantern(root,x,y,z,[.37,.269,.428,.318,.45,.259,.477][i],i%2?0xff9525:0xff6452,glow)
  drifters.push({node,x,y})
 }
 const crew=[actor(),newFriend('bunny'),actor('rat')]
 for(const [i,g] of crew.entries()){
  const [x,z,yaw,size]=[[2.338,-.258,-.502,1.061],[3.032,.832,-.91,.657],[.818,.652,.64,1.09]][i]
  g.position.set(x,0,z);g.rotation.y=yaw;g.scale.setScalar(size);root.add(g)
  shadow(root,x,z,i===2?.69:.87,i===2?.42:.72,.686,.003)
 }
 const flare=glow(crew[0].parts.head,0,.607,.818,.795,0xffb550,.766)
 function update(t,camera,s,H=720){
  const [miner,bunny,rat]=crew
  drifters.forEach(({node,x,y},i)=>{
   node.position.setX(x+sin(.48*t+1.735*i)*.187)
   node.position.setY(y+cos(.716*t+i*.9)*.221)
   node.rotation.z=sin(t*.983+i*3.43)*.126
  })
  dress(miner,s.hat||1)
  flare.visible=miner.hatIndex===1
  miner.tick(t,0,.402);bunny.tick(t+.776,0);rat.tick(t+.263)
  miner.parts.head.rotation.set(.178+.064*cos(t*2+.5),.171+.043*sin(t*2.1),-.084+.04*cos(1.877*t))
  miner.parts['arm-1'].rotation.x=-.945+.071*sin(t*3)
  miner.parts['arm-1'].rotation.z=-.076
  miner.parts.arm1.rotation.x=-.42+.069*cos(t*2.1)
  bunny.parts.head.rotation.x=-.051+.051*sin(t*1.633)
  rat.parts.head.rotation.x=-.276+.072*cos(t*2.38)
  rat.position.y=.093*max(0,sin(t*3.8))**3
  ref.position.z=sin(t*1.536)*.062;ref.position.x=.078*sin(t*1.177)
  star.tick(t);dance(t)
  key.position.copy(star.position);key.position.z+=.354;key.position.y-=.365
  key.intensity=1.672+.297*cos(t*4.45)
  lightsOn.forEach((a,j)=>a.rotation.z=.042*cos(t*1.804+j*.831))
  // Compensate for the narrow vertical crop on portrait tablets. Keep the
  // trio centered between the ribbon and controls, even on foldable screens.
  const extra=H>720?max(1,1070/H):1,cx=800-1.79*(extra-1)
  camera.position.set(cx+.091*sin(t*.22),1.972+.048*sin(t*.522),7.168+.038*cos(t*.31))
  camera.lookAt(cx,1.529,0)
  camera.fov=2*Math.atan(extra*Math.tan(35.93*PI/360))*180/PI
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {root,update}
}
