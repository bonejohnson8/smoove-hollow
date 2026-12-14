// Hog Mountain Mowdown. Distance along an arc-length spline plus signed cross-track
// displacement keeps every kart on the circuit, even during collisions or frame stalls.
import * as T from 'three'
const { max,min,cos,sin,abs,exp,floor,PI,atan2,hypot }=Math
const clamp=(n,a,b)=>max(a,min(b,n)),mod=(x,m)=>(x%m+m)%m
const laps=2, edge=7.25, lapRows=384
let L,finish,route,gates,hazards
function initCircuit(){
 if(route)return
 const curve=new T.CatmullRomCurve3([
  [0,0,-48],[30,0,-48],[55,0,-40],[62,0,-17],[50,0,6],[41,0,33],[18,0,47],[-10,0,38],[-43,0,45],[-61,0,28],[-58,0,4],[-34,0,-8],[-32,0,-36],[-19,0,-47]
 ].map(p=>new T.Vector3(...p)),true)
 curve.arcLengthDivisions=1024
 L=curve.getLength();finish=L*laps
 route=Array.from({length:lapRows},(_,i)=>{
  const t=i/lapRows,p=curve.getPointAt(t),u=curve.getTangentAt(t)
  return {x:p.x,z:p.z,dx:u.x,dz:u.z}
 })
 gates=[-2.7,3.1,.7,-3.45,3.3,-1.9,2.64,-3.06,.25,3.42,-2.67].map((r,i)=>({r,d:L*(i+.7)/11}))
 hazards=[.03,-2.5,3.2,.14,-3.43,-.28,2.86].map((r,i)=>({r,d:L*(i+1.06)/7.5}))
}
function at(distance,r=0){
 const h=mod(distance*lapRows/L,lapRows),i=floor(h),j=h-i,a=route[i],b=route[(i+1)%lapRows],
 dx=a.dx+j*(b.dx-a.dx),dz=a.dz+j*(b.dz-a.dz)
 return {x:a.x+j*(b.x-a.x)-dz*r,z:a.z+j*(b.z-a.z)+dx*r,dx,dz,yaw:atan2(dx,dz)}
}
function bend(s){
 const a=at(s-4),b=at(s+6)
 return clamp(2.1*(a.dx*b.dz-b.dx*a.dz),-1.35,1.35)
}
const drivers=['theo','boss','bear','cat'],colors=[0xed4a2e,0x51c5ef,0x77bc48,0xffbe2e]
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')+'.'+String(floor((n%1)*100)).padStart(2,'0')
function createHeat(level=0) {
 const field=drivers.map((who,id)=>({who,id,d:[0,4,4,8][id],r:[0,2.8,-2.8,0][id],vy:0,v:0,gas:id?0:1,burst:0,bonk:0,settle:0,rank:0,pads:0,finish:0}))
 return {time:0,completed:0,level:clamp(level,0,3),field,lapTime:0,events:[]}
}
function onward(s,dt,steer,trigger){
 if(s.field[0].rank)return
 const p=s.field[0]
 s.time+=dt
 const emit=k=>s.events.push(k)
 let crossing=null
 if(trigger&&p.gas>=.999&&p.burst<=.635){p.gas=0;p.burst=1.58;emit('boost')}
 for(const v of s.field){
  const {id,d,r}=v
  if(v.rank){v.d+=v.v*dt;v.v*=exp(-.59*dt);continue}
  const turn=bend(d+1.5),onGrass=abs(r)>5.45,slip=s.field.some(w=>w!==v&&w.d>d+1.5&&w.d<d+7&&abs(w.r-r)<1.4)
  v.burst=max(0,v.burst-dt);v.bonk=max(0,v.bonk-dt);v.settle=max(0,v.settle-dt)
  let gas=steer
  if(id) {
   const goal=gates.find(t=>t.d>mod(d,L))||gates[0]
   const spice=((gates.indexOf(goal)*7+id*5+floor(d/L)*3)%11)/11
   let target=1.9*sin(d*.076+id*2.21)+turn*.67
   if(spice<[0,.43,.33,.27][id]&&mod(goal.d-d,L)<15)target=goal.r
   for(const other of s.field)if(other!==v&&other.d>d&&other.d<d+4&&abs(other.r-r)<1.8)target+=other.r>=r?-1.95:1.95
   for(const h of hazards)if(mod(h.d-d,L)<9&&abs(h.r-r)<1.97&&spice>.25)target+=r<h.r?-2.4:2.4
   gas=clamp(.43*(target-r),-1,1)
   if(v.gas>=.999&&abs(turn)<.4&&v.burst<=0){v.burst=1.26;v.gas=0}
  }
  const grip=v.burst>0?1.08:1
  v.vy+=((gas*(onGrass?7.2:9.75)*grip-(turn*v.v*.116))-v.vy)*(1-exp(-(onGrass?5.6:8.5)*dt))
  v.r+=v.vy*dt
  // Riding the outside of a bend costs distance, steering into the apex saves it.
  const speed=id?([0,15.43,15.08,14.94][id]+.29*sin(d*.071+id)+clamp((p.d-d)*.056,-1.38,1.64)):15.33+.57*s.level
  const aim=(speed+Number(slip)*1.11+(v.burst>0?7.74:0))*(onGrass?.765:1)*(v.bonk>.1?.62:1)
  v.v+=(aim-v.v)*(1-exp(-(aim<v.v?2.97:1.56)*dt))
  v.d+=dt*v.v*clamp(1+.017*turn*v.r,.91,1.095)
  v.gas=min(1,v.gas+dt*(slip?.147:.087))
  for(const g of gates)if(mod(g.d-d,L)<=v.d-d&&abs(v.r-g.r)<1.74){
   v.gas=min(1,v.gas+.58);v.burst=max(.635,v.burst);v.pads++;if(!id)emit('pad')
  }
  for(const h of hazards)if(mod(h.d-d,L)<=v.d-d&&abs(v.r-h.r)<1.47&&v.burst<=0) {
   v.bonk=.54;v.v*=.62;v.vy+=(v.r>h.r?1:-1)*3;if(!id)emit('hay')
  }
  if(id===0&&d<L&&v.d>=L){s.lapTime=s.time-dt*(v.d-L)/(v.d-d);emit('lap')}
  if(v.d>=finish&&!v.rank){
   v.finish=s.time-dt*(v.d-finish)/(v.d-d)
   ;(crossing??=[]).push(v)
  }
 }
 // Photo finish, ordered by actual line crossing time within a frame.
 if(crossing)for(const v of crossing.sort((a,b)=>a.finish-b.finish))v.rank=++s.completed
 for(const a of s.field){
  for(const b of s.field){
   if(a.id>=b.id||a.rank||b.rank)continue
   const dr=a.r-b.r,ds=a.d-b.d
   if(abs(dr)>1.57||abs(ds)>1.92)continue
   const repel=(dr>=0?1:-1)*(1.57-abs(dr))*(1-abs(ds)/1.95)*.27
   a.r+=repel;b.r-=repel
   if(!a.settle&&!b.settle) {
    a.vy+=dr>=0?2.12:-2.12;b.vy-=dr>=0?2.12:-2.12
    const leader=ds>0?a:b,trail=ds>0?b:a
    trail.v*=.91;leader.v+=.28;a.settle=.33;b.settle=.33
    if(!a.id)emit('bump')
   }
  }
  if(abs(a.r)>edge){
   a.r=clamp(a.r,-edge,edge);a.vy=-a.vy*.33
  }
 }
}
// scenery
import {group,box,gem,ball,cyl,rod,ring,bake,label,shadow,lights} from './geo.js'
import {racePhone} from './racePhone.js'
import {head} from './actors.js'
import {txt,panel} from './ui.js'
const blue=0x475470,dark=0x382c3a,cream=0xfff1bf,sun=0xffbd36
function trackGroup(root,d,r,y=0) {
 const {x,z,yaw}=at(d,r),o=group(root,x,y,z);o.rotation.y=yaw;return o
}
function terrain(scene){
 const root=group(scene),foliage=group(scene)
 let state=38139
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const pick=arr=>arr[floor(random()*arr.length)]
 box(root,0,-.31,0,332,.52,313,0x92c660)
 function ribbon(width,offset,high,col,alternate=null) {
  let vertices=[],color=[]
  for(let i=0;i<lapRows;i++){
   const a=route[i],b=route[(i+1)%lapRows]
   let c=new T.Color(alternate&&floor(i/3)%2?alternate:col)
   for(const [v,w] of [[a,0],[a,1],[b,1],[b,1],[b,0],[a,0]]){
    let r=offset+(w-.5)*width
    vertices.push(v.x-v.dz*r,high,v.z+v.dx*r);color.push(c.r,c.g,c.b)
   }
  }
  let mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
  mesh.computeVertexNormals()
  const surf=new T.Mesh(mesh,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  scene.add(surf)
 }
 ribbon(12,0,.001,0xce9251)
 for(let s of [-1,1]){
  ribbon(.49,s*5.9,.016,0xffe39a,0xda4636)
  ribbon(.84,s*5.23,.012,0xbc7a46)
  ribbon(.15,s*4.8,.013,0xe2a45d)
 }
 for(let i=0;i<395;i++){
  let m=trackGroup(root,random()*L,(random()-.5)*9.26)
  box(m,0,.008,0,.07+.24*random(),.009,.19+.49*random(),pick([0xc6874a,0xdca55c,0xc0844e,0xe7af6f]))
 }
 // Hold the whole grandstand together with several hundred feet of pine fence.
 for(let j=0;j<128;j++)for(const s of [-1,1]){
  const a=at(j*L/128,8.56*s),b=at((j+1)*L/128,8.56*s)
  box(root,a.x,.67,a.z,.22,1.42,.22,0xad623d)
  box(root,a.x,1.313,a.z,.249,.19,.249,cream)
  for(let y of [.49,1.07]){
   let b1=box(root,(a.x+b.x)/2,y,(a.z+b.z)/2,.108,.243,hypot(a.x-b.x,a.z-b.z)+.09,y>.6?0xf6bf73:0xd99856)
   b1.rotation.y=atan2(b.x-a.x,b.z-a.z)
  }
  if(j%4===0){
   let m=trackGroup(root,j*L/128,8.56*s)
   cyl(m,0,2.11,0,.053,.067,2.4,cream,6)
   const color=[0xf55146,0xffcc44,0x1ca397,0x7c87f5][j/4%4]
   for(let k=0;k<4;k++)box(m,.0,2.931+k*.058,.145+.24*k,.047,.795-.182*k,.282,color)
  }
  if(j%8===2&&abs(bend(j*L/128))>.29&&s*bend(j*L/128)<0){
   let m=trackGroup(root,j*L/128,s*7.98,1.919)
   m.rotation.y+=PI+s*.45
   box(m,0,0,0,2.2,1.24,.157,dark)
   box(m,0,0,.082,2,1,.041,sun)
   for(let h of [-1,1])for(let f of [-1,1])box(m,.44*h,.192*f,.111,.63,.206,.038,dark).rotation.z=f*s*.72
  }
 }
 // Farm beyond the circuit.
 function barn(x,z,theta){
  const o=group(foliage,x,0,z);o.rotation.y=theta
  box(o,0,2.132,0,9,4.41,7,0xc8483a)
  for(let s of [-1,1]){
   box(o,0,2.17,s*3.55,3.94,4.24,.175,cream)
   box(o,0,1.96,s*3.68,3.57,3.91,.13,0x883838)
   for(let k of [-1,1]){
    box(o,s*4.42,2.109,k*3.398,.24,4.45,.32,cream)
    box(o,0,2,k*3.813,.135,4.969,.11,cream).rotation.z=s*.75
    box(o,4.585*s,2.43,k*1.62,.14,1.54,1.65,cream)
    box(o,4.668*s,2.43,k*1.62,.11,1.28,1.35,0x496373)
   }
   box(o,2.39*s,5.412,0,5.86,.52,8.1,0x465267).rotation.z=-s*.531
  }
  for(let i=0;i<4;i++)box(o,0,4.635+i*.59,0,8.29-i*2,.613,7.02,0xb03f3d)
  cyl(o,7,4.38,-1,1.77,1.935,8.9,0xf4c995,12)
  cyl(o,7,9.426,-1,.22,2.02,1.53,0x48847c,12)
  for(let y of [3.84,7.93])cyl(o,7,y,-1,1.98,1.98,.26,0x68444e,12)
 }
 barn(19,-27,-.881);barn(-17,63,-2.54);barn(82,11,-1.863)
 function tree(x,z,scale,i) {
  const m=group(foliage,x,0,z);m.scale.setScalar(scale)
  gem(m,.4,-.033,.21,1.716,.097,1.38,0x6ca457)
  cyl(m,0,1.15,0,.219,.344,2.424,0x99543b,7)
  const h=pick([0x4a9b58,0x448851,0x659d43,0x2b845f,0x30a679])
  if(i%3) {
   cyl(m,0,2.314,0,.521,1.95,2.061,h,8)
   cyl(m,0,3.714,0,.249,1.521,2.427,h,8)
   cyl(m,0,4.933,0,0,1.078,2.251,0x6abd68,8)
  }else{
   gem(m,0,2.67,.26,2.12,1.86,1.896,h)
   gem(m,.41,3.888,.13,1.899,1.633,1.79,0x9ccd47)
   gem(m,-1.117,3.266,-.69,1.39,1.57,1.34,0x6cab4c)
   for(let j=0;j<3;j++)gem(m,cos(j*2)*1.88,2.73+j*.13,sin(j*2)*1.84,.283,.38,.293,0xf77636)
  }
 }
 for(let i=0;i<124;i++){
  let d=(i+random())*L/124,sign=i%2?1:-1,p=at(d,sign*(11.4+random()*13));
  if(route.every(r=>(p.x-r.x)**2+(p.z-r.z)**2>121))tree(p.x,p.z,.687+random()*1.006,i)
 }
 for(let j=0;j<117;j++){
  let p=at(L*random(),(j%2?1:-1)*(6.875+random()*4.39))
  for(let k=0;k<4;k++)gem(foliage,p.x+cos(k)*.5,.13,p.z+sin(k)*.5,.136,.147,.141,pick([0xffdb41,0xff8a5a,0xffefb7]))
 }
 for(let j=0;j<30;j++){
  const t=j*2*PI/30,x=104*cos(t),z=96*sin(t)
  cyl(foliage,x,4,z,8+random()*7,27+random()*14,22+random()*32,pick([0x56a987,0x419280,0x6fc391]),8)
  if(j%2){let y=13+random()*18;for(let k=-1;k<=1;k++)ball(foliage,61*cos(t)+4*k,y-k*k*1.64,64*sin(t),4.2,2.77,4.31,0xfff5d8,7)}
 }
 for(const g of gates){
  let m=trackGroup(root,g.d,g.r)
  box(m,0,.037,0,3.4,.045,3.68,dark)
  box(m,0,.065,0,3.26,.043,3.524,0x1da479)
  for(let side of [-1,1]){
   box(m,side*1.458,.094,0,.12,.012,3.52,0x99f79c)
   for(let j=0;j<3;j++)box(m,side*.556,.1,j-1,1.475,.018,.473,0xffed58).rotation.y=side*.568
  }
 }
 for(const h of hazards){
  let m=trackGroup(root,h.d,h.r)
  box(m,0,.514,0,1.821,1.026,1.35,0xf5b233,.074)
  for(let side of [-1,1]){
   box(m,.528*side,.518,0,.129,1.078,1.408,0xb5702c)
   box(m,0,.5,-.689,.168,1.01,.039,0x9e352f).rotation.z=.883*side
  }
  for(let x=-3;x<=3;x++)box(m,x*.226,1.02,0,.056,.11,1.34,0xffda59)
 }
 // The county fair start gate.
 const arch=trackGroup(root,0,0)
 for(let i=-6;i<6;i++)for(let j=0;j<3;j++)box(arch,i+.5,.033,j*.71-.71,1,.034,.71,((i+j)&1)?cream:dark)
 for(let s of [-1,1]){
  box(arch,s*7.75,3.4,0,.46,6.81,.46,dark)
  for(let j=0;j<9;j++)box(arch,s*7.75,j*.72+.5,0,.488,.36,.49,cream)
  ball(arch,s*7.75,7.126,0,.46,.49,.461,sun)
 }
 const gantry=trackGroup(scene,0,0)
 box(gantry,0,6.166,0,15.888,1.73,.41,dark)
 for(let s of [-1,1]){
  box(gantry,0,6.166,s*.223,11.2,1.398,.106,0xae402c)
  const board=label(gantry,'HOG MOUNTAIN',0,6.167,s*.336,9.69,1.06,'#ffe791')
  board.rotation.y=s===1?0:PI
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(gantry,(5.881+i*.52)*s,6.166+(j-1)*.482,0,.52,.49,.463,(i+j)%2?cream:dark)
 }
 bake(root);bake(foliage);bake(gantry)
 return gantry
}
function buildMower(scene,id) {
 const ground=group(scene),kart=group(ground),body=group(kart),tint=colors[id]
 shadow(ground,0,0,1.382,1.69,.52,.111)
 const rubber=0x302a39
 // Deck, engine, exhaust stack, seat, lights and steering.
 box(body,0,.245,.385,1.804,.267,1.13,tint,.053)
 box(body,0,.246,.376,1.822,.116,1.14,dark)
 box(body,0,.486,-.038,1.382,.297,2.087,dark,.1)
 box(body,0,.704,-.096,1.581,.286,1.911,tint,.081)
 box(body,0,.923,.693,1.011,.793,1.037,tint,.132)
 box(body,0,.942,1.21,.824,.489,.083,dark,.032)
 for(let z=0;z<4;z++)box(body,0,.796+z*.097,1.275,.746,.038,.039,blue)
 box(body,0,.981,-.474,.991,.224,.755,rubber,.061)
 box(body,0,.47,-1.124,1.495,.233,.204,blue,.094)
 box(body,0,.692,-1.076,.692,.317,.062,sun)
 for(let i=-1;i<=1;i++)box(body,i*.173,.695,-1.118,.081,.184,.025,dark)
 for(let a of [-1,1]) {
  box(body,.618*a,.803,-1.054,.223,.184,.076,0xffd854,.04)
  ball(body,a*.364,1.195,1.143,.123,.115,.101,cream,8)
  box(body,a*.653,.824,-.592,.539,.183,1.022,tint,.088)
  rod(body,[a*.51,.84,-1.105],[a*.51,.97,-1.105],.043,dark)
 }
 rod(body,[0,.704,.038],[0,1.235,.104],.067,dark)
 ring(body,0,1.265,.11,.316,.045,dark).rotation.x=-1.112
 cyl(body,.531,1.18,.869,.076,.061,.627,rubber)
 cyl(body,.531,1.494,.869,.094,.094,.136,blue)
 const fur=[0xf9b685,0x2b2b42,0x7c513f,0xfb9f44][id];
 const overalls=[0x447dca,0x3a4352,0x4b515f,0x574b67][id];
 const shirt=[0xffefcc,0x9e6e3f,0x58a391,0xee7654][id]
 const torso=group(kart,0,1.032,-.43)
 ball(torso,0,.247,0,.474,.557,.369,shirt)
 for(let a of [-1,1]){
  rod(torso,[a*.33,.456,.041],[a*.395,.258,.466],.147,id?shirt:fur)
  ball(torso,a*.395,.258,.466,.157,.159,.157,fur)
  ball(torso,a*.262,-.021,.269,.247,.25,.328,overalls)
  if(!id) {
   const thigh=group(torso,a*.371,.094,-.362)
   ball(thigh,0,0,0,.493,.416,.501,overalls)
   box(thigh,0,-.011,-.495,.246,.206,.034,0x2e4e8c)
   box(thigh,0,.094,-.497,.26,.028,.031,0xacc9e5)
   for(let s of [-1,1])box(thigh,.057*s,-.053,-.52,.149,.015,.013,sun).rotation.z=.433*s
  } else rod(torso,[a*.195,.579,-.237],[a*.242,-.047,-.299],.055,overalls)
 }
 bake(body);bake(torso)
 const skull=head(drivers[id]);torso.add(skull);skull.position.set(0,.97,.086)
 const wheels=[]
 for(let a of [-1,1])for(let b of [-1,1]){
  let r=b===1?.313:.397,wh=group(kart,.739*a,r,.726*b)
  cyl(wh,0,0,0,r,r,.378,rubber,12).rotation.z=PI/2
  for(let j=0;j<8;j++){
   let p=j*PI/4
   box(wh,0,r*cos(p),r*sin(p),.379,.036,.104,0x494151).rotation.x=p
  }
  cyl(wh,.206*a,0,0,.59*r,.59*r,.048,sun,10).rotation.z=PI/2
  cyl(wh,.237*a,0,0,.29*r,.29*r,.05,dark,8).rotation.z=PI/2
  wheels.push(bake(wh))
 }
 const plume=group(kart,0,.47,-1.113)
 for(let a of [-1,1]){
  gem(plume,a*.416,.028,-.485,.18,.148,.69,0xff7516)
  gem(plume,a*.416,.04,-.635,.096,.13,.728,0xffea41)
 }
 bake(plume)
 const dust=Array.from({length:7},(_,i)=>gem(ground,0,0,0,.21,.149,.22,0xf4ba76))
 return function paint(v,t,mode) {
  const loc=at(v.d,v.r),yaw=loc.yaw
  ground.position.set(loc.x,.088,loc.z)
  ground.rotation.y=yaw;const speed=clamp(v.v/18,0,1.23)
  kart.rotation.y=-v.vy*.014;kart.rotation.z=-v.vy*.011+sin(t*37+id)*.006*speed
  kart.position.y=.016*sin(t*21+id)*speed
  torso.rotation.z=-v.vy*.023+sin(t*9.3+id)*.071*speed
  torso.rotation.x=.127*speed-.24*min(1,v.burst*3)+v.bonk*.24
  skull.rotation.y=-v.vy*.036+(mode==='ready'&&!id?2.65:0)
  skull.rotation.z=.071*sin(t*4.5+id)
  wheels.forEach(q=>q.rotation.x=v.d*3.12)
  plume.visible=v.burst>0;plume.scale.z=.822+sin(t*54)*.217
  dust.forEach((q,j)=>{
   let h=mod(t*2.1+j/7,1),r=sin(h*PI)*.11*speed
   q.visible=speed>.41
   q.position.set((j%2?1:-1)*(.69+h*.48),.079+h*.465,-1-h*1.42)
   q.scale.set(r*1.126,r,r*1.4);q.rotation.y=j+t*3
  })
 }
}
const rankName=['','1st','2nd','3rd','4th']
const gold='#ffca46',brown='#472539',ivory='#fff1cb',teal='#228875'
function startHud(c,touch,best,lvl){
 panel(c,266,43,748,124,brown,'#f3b857',30,5)
 txt(c,'Hog Mountain Mowdown',640,88,51,gold)
 txt(c,'Two laps   •   Motor '+(lvl+1)+'   •   '+(best?'Best '+clock(best):'First prize  $110 + $80 bonus'),640,135,23,ivory,'center','Body')
 panel(c,296,532,688,87,ivory,brown,21,5)
 txt(c,touch?'Steer left or right. Tap the action button for turbo!':'A / D    Steer        •        Space    Turbo',640,558,28,brown)
 txt(c,'Green arrows refill turbo. Dodge the hay bales.',640,594,23,'#824429','center','Body')
 panel(c,463,632,354,62,teal,brown,25,4)
 txt(c,touch?'Tap action to start':'Space to start',640,663,30,ivory)
}
function endHud(c,ctx,p,r,record) {
 panel(c,344,142,592,453,ivory,brown,33,6)
 txt(c,['','Lawn royalty!','Silver on the sod','Bronze trimmings','The lawn won'][p.rank],640,205,52,brown)
 txt(c,rankName[p.rank]+' place    •    +$'+r.lastPrize,640,274,38,teal)
 txt(c,'Finish time',405,342,24,brown,'left','Body')
 txt(c,clock(p.finish),875,342,27,brown,'right')
 txt(c,record?'New record!':'Personal best',405,383,24,'#a05228','left','Body')
 txt(c,clock(r.best),875,383,27,'#a05228','right')
 txt(c,'Best lap',405,421,24,brown,'left','Body')
 txt(c,clock(r.bestLap),875,421,27,brown,'right')
 txt(c,'Turbo pads',405,459,24,brown,'left','Body')
 txt(c,String(p.pads)+' / '+gates.length*laps,875,459,27,brown,'right')
 panel(c,425,500,430,58,teal,brown,23)
 txt(c,ctx.touch?'Action to race again':'Space to race again',640,529,27,ivory)
}
function raceHud(c,s,note,ctx) {
 const p=s.field[0],position=1+s.field.filter(o=>o.d>p.d).length
 panel(c,103,20,221,68,brown,'#e39a51',22,4)
 txt(c,rankName[position],161,52,38,gold)
 txt(c,'Lap '+(p.d<L?1:2)+'/2',256,52,24,ivory)
 panel(c,1002,20,168,65,brown,'#e39a51',20)
 txt(c,clock(s.time),1086,52,28,ivory)
 panel(c,380,38,520,27,brown,'#f9b559',13)
 for(const v of [...s.field].reverse()){
  let x=393+494*clamp(v.d/finish,0,1)
  c.beginPath();c.arc(x,51,v.id?8:13,0,PI*2);c.fillStyle='#'+colors[v.id].toString(16).padStart(6,'0');c.fill()
  c.lineWidth=v.id?3:4;c.strokeStyle=v.id?brown:ivory;c.stroke()
 }
 if(note)txt(c,note,640,133,36,ivory,'center','Fat',7,brown)
 else if(p.bonk>.12)txt(c,'Baled out!',640,138,36,ivory,'center','Fat',7,brown)
 panel(c,426,625,428,67,brown,'#f6b355',24)
 txt(c,roundSpeed(p.v)+' mph',504,658,26,ivory)
 panel(c,574,636,265,42,'#311d32','#311d32',14,1)
 if(p.gas>.035)panel(c,574,636,p.gas*265,42,p.gas>=.999?teal:'#946438',brown,14,1)
 txt(c,p.gas>=.999?(ctx.touch?'Turbo ready!':'Space • Turbo'):p.burst>0?'Turbo!':'Charging',707,658,23,p.gas>=.999?ivory:gold)
}
function roundSpeed(v){return Math.round(v*2.23694)}
export function create(ctx,options={}) {
 initCircuit()
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.12,206)
 scene.background=new T.Color(0x8ddbf6)
 scene.fog=new T.Fog(0xb8ebef,24,123)
 lights(scene);const gantry=terrain(scene)
 const karts=drivers.map((_,i)=>buildMower(scene,i))
 const save=ctx.state, r=save.race??={}
 r.wins??=0;r.starts??=0;r.finishes??=0
 let race=createHeat(save.motor||0),mode='ready',timer=0,time=0,toast='',left=0,record=false,queueBoost=false,engine=0
 function show(text,sec){toast=text;left=sec}
 function audio(freq,end,dur=.10,wave='triangle',delay=0,vol=.056){ctx.tone(freq,dur,wave,vol,end,delay)}
 function grid(){
  race=createHeat(save.motor||0);mode='count';timer=2.54;queueBoost=false;left=0
  audio(281,281,.19)
 }
 function payout(){
  if(mode!=='running')return
  const p=race.field[0]
  r.finishes++
  record=!r.best||r.best>p.finish
  r.best=Math.min(p.finish,r.best||Infinity)
  r.bestLap=Math.min(r.bestLap||Infinity,race.lapTime,p.finish-race.lapTime)
  r.lastTime=p.finish;r.lastPlace=p.rank;r.lastPrize=[0,110,70,42,20][p.rank]
  if(p.rank===1){
   if(!r.wins)r.lastPrize+=80
   r.wins++
  }
  save.money+=r.lastPrize
  mode='result';timer=.69;ctx.save()
  for(let [j,f] of [392,493.88,587,783.99].entries())audio(f,f,.26,'triangle',j*.119,.09)
 }
 function pose(){
  const p=race.field[0],q=at(p.d,p.r)
  for(let i=0;i<karts.length;i++)karts[i](race.field[i],time,mode)
  const ready=mode==='ready'?1:mode==='count'?min(1,timer*.455):0
  const phone=ctx.portrait
  // Keep the checkerboard on the start line. The hanging name board spans the
  // full width of the phone and would cross the title and meters each lap.
  gantry.visible=!phone
  const dest=at(p.d+3.62,p.r*.58),behind=at(p.d-6.47-ready*1.49,p.r*.732)
  // Keep a full mower's length on screen around the inside of tight corners.
  let dx=behind.x-q.x,dz=behind.z-q.z,scale=max(1,6.28/hypot(dx,dz))
  behind.x=q.x+dx*scale;behind.z=q.z+dz*scale
  const wob=p.bonk*.183
  let wide=p.burst>0?min(1,p.burst*2.77):0
  if(phone){
   // Aim along the local tangent so tight corners never push the driver
   // against an edge of the tall frame. Widen slightly during a boost.
   const span=6.39+ready*1.19
   behind.x=q.x-q.dx*span;behind.z=q.z-q.dz*span
   dest.x=q.x+q.dx*3;dest.z=q.z+q.dz*3
  }
  camera.aspect=phone?720/ctx.phoneH:16/9
  camera.fov=(phone?min(87,42+ctx.phoneH*.025):55.8)+wide*5.1;camera.updateProjectionMatrix()
  camera.position.set(behind.x,3.94+.39*ready+.033*sin(time*7)+wob*cos(time*72),behind.z)
  camera.lookAt(dest.x,(phone?1.57-.39*ready:.78-.57*ready)+.03*sin(time*5),dest.z)
  camera.rotateZ(-p.vy*.0037)
 }
 function update(dt){
  time+=dt
  const click=ctx.pointer
  if(ctx.hit('Escape')||(!ctx.touch&&click?.hit&&click.x<96&&click.y<78)){ctx.exit();return}
  if(mode==='ready'){if(ctx.hit('Space'))grid()}
  else if(mode==='result'){timer-=dt;if(timer<=0&&ctx.hit('Space'))grid()}
  else if(mode==='count'){
   const prev=Math.ceil(timer/.85)
   timer-=dt
   if(timer<=0){mode='running';r.starts++;ctx.save();show('MOW!',.747);audio(659,987,.28)}
   else if(prev!==Math.ceil(timer/.85))audio(281,281,.19)
   if(ctx.hit('Space')&&timer<.65)queueBoost=true
  }else{
   left-=dt
   let steer=Number(!!ctx.held('KeyD'))-Number(!!ctx.held('KeyA'))
   let boost=ctx.hit('Space')||queueBoost;queueBoost=false
   const substeps=Math.max(1,Math.ceil(dt*120))
   for(let j=0;j<substeps;j++)onward(race,dt/substeps,steer,boost&&!j)
   if(race.events.length){
    for(let ev of race.events){
     if(ev==='boost'){audio(99,589,.401,'sawtooth',0,.024);show('TURBO!',.47)}
     if(ev==='pad'){audio(490,987,.156);audio(730,1250,.128,'sine',.05)}
     if(ev==='hay'){audio(144,40,.227,'square',0,.038);show('Baled out!',.548)}
     if(ev==='bump')audio(178,59,.124)
     if(ev==='lap'){show('Final lap!   •   '+clock(race.lapTime),1.65);audio(617,617);audio(933,933,.233,'triangle',.115)}
    }
    race.events.length=0
   }
   const me=race.field[0]
   engine-=dt
   if(engine<=0&&!me.rank) {
    // A tiny, increasingly frantic four-stroke putter below the music.
    engine=max(.08,.163-me.v*.00331)
    audio(51+me.v*1.74,38+me.v,.097,'triangle',0,.034)
   }
   if(me.rank)payout()
  }
  pose()
 }
 function draw(c){
  c.save()
  if(!ctx.touch){panel(c,16,24,77,49,brown,'#f1b662',17,3);txt(c,'Esc',55,48,23,ivory)}
  if(mode==='ready')startHud(c,ctx.touch,r.best,race.level)
  if(mode==='count'){
   const num=Math.ceil(timer/.85)
   txt(c,String(num),640,193,131,gold,'center','Title',12,brown)
   txt(c,'No brakes. No insurance.',640,269,26,ivory,'center','Fat',6,brown)
  }
  if(mode==='result')endHud(c,ctx,race.field[0],r,record)
  if(mode==='running')raceHud(c,race,left>0?toast:'',ctx)
  c.restore()
 }
 pose()
 const portrait={
  layout(w,h){if(camera.aspect!==w/h)pose()},
  draw(c,tap){
   const p=race.field[0],position=p.rank||1+race.field.filter(o=>o.d>p.d).length
   racePhone(c,ctx,tap,{mode,timer,field:race.field,clock,place:rankName[position],time:race.time,
    lap:p.d<L?1:2,note:left>0?toast:'',progress:min(1,p.d/finish),speed:roundSpeed(p.v),record})
  }
 }
 return {scene,camera,update,draw,portrait,get mode(){return mode},get run(){return race}}
}
