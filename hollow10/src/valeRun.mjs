// The simulation runs in ground coordinates. Drawing, sound and rewards are
// separate, so the exact same encounter can be replayed without WebGL.
const {min,max,abs,hypot,atan2,sin,cos,PI}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
export const rooms=['Crystal Wash','Mushroom Shrine','The Fire Tree']
export const reach=2.72, dashTime=.185, pulseTime=.52, recharge=.98
const packs=[
 [[0,-3,-.7],[0,.37,-2.95],[0,3.1,.6]],
 [[0,-3.8,1.2],[1,-1.95,-2.4],[0,3,-1.77],[1,3.78,1.4]],
 [[2,0,-1.74]]
]
function pack(room,base){
 return packs[room].map(([kind,x,z],id)=>{
  const hp=[2,3,22][kind]
  return {id,kind,x,z:base+z,hp,max:hp,r:[.55,.71,1.29][kind],walk:0,wind:0,delay:.35+.21*id,slam:0,hurt:0,pop:0,turn:0,aims:[],hop:0}
 })
}
export function expedition(emit=()=>{}){
 const p={x:0,z:3.4,hp:5,yaw:0,dash:0,dx:0,dz:0,buffer:0,dodge:0,swing:0,hold:0,guard:0,hurt:0,walk:0,boost:false}
 const a={p,time:0,room:0,base:0,mobs:pack(0,0),phase:'ready',cleared:false,freeze:0,hits:0,perfect:0,kills:0,elapsed:0,open:0,paid:false}
 function tell(type,m,r=0){emit({type,x:m.x,z:m.z,r})}
 function pulse(){
  const powerful=p.boost,rad=powerful?reach*1.52:reach
  p.boost=false;p.swing=pulseTime
  tell(powerful?'surge':'pulse',p,rad)
  for(const m of a.mobs){
   let dx=m.x-p.x,dz=m.z-p.z,d=hypot(dx,dz)
   if(m.hp<=0||d>rad+m.r*.84)continue
   m.hp=max(0,m.hp-(powerful?3:1));a.hits++
   m.hurt=.215
   if(!m.hp){
    m.pop=.43;m.wind=0;m.aims=[];m.hop=0
    a.kills++;tell('pop',m,m.kind)
   }else{
    if(!m.wind&&m.kind!==2){
     m.x=clamp(m.x+.35*dx/(d||1),-5.7,5.7)
     m.z=clamp(m.z+.35*dz/(d||1),a.base-4.93,a.base+4.93)
    }
    tell('hit',m,m.kind)
   }
   a.freeze=powerful?.073:.037
  }
 }
 function strike(m){
  m.slam=.33
  const king=m.kind===2,rage=king&&m.hp<=11
  let inside=false
  for(const b of m.aims){
   if(hypot(b.x-p.x,b.z-p.z)<b.r+.12)inside=true
   tell('impact',b,b.r)
  }
  m.aims=[]
  if(inside&&p.dodge>0){
   if(!p.boost){a.perfect++;tell('perfect',p)}
   p.boost=true;p.swing=0;p.dash=min(p.dash,.37)
  }else if(inside&&p.guard<=0){
   p.hp--;p.hurt=.39;p.guard=1.24;a.freeze=.074
   tell('hurt',p)
   if(!p.hp){a.phase='lost';a.freeze=0;tell('lost',p)}
  }
  m.delay=king?(rage?.39:.69):.93+.11*m.id
 }
 function prepare(m){
  const king=m.kind===2,rage=king&&m.hp<=11
  m.wind=m.duration=[.94,.84,rage?.73:.94][m.kind];m.turn++
  m.ox=m.x;m.oz=m.z
  const aim=(x,z,r)=>({x:clamp(x,-5.9,5.9),z:clamp(z,a.base-5.2,a.base+5.2),r})
  if(!m.kind)m.aims=[aim(m.x,m.z,2.08)]
  else if(m.kind===1)m.aims=[aim(p.x,p.z,1.72)]
  else{
   // Kiln alternates a heavy stomp with a pattern of flares at the player's feet.
   m.aims=m.turn%2?[aim(m.x,m.z,rage?4.52:3.95)]:[aim(p.x,p.z,2.46)]
   if(rage||m.turn%2===0){
    const angle=m.turn*1.2
    for(let i=0;i<(rage?4:2);i++){
     const theta=angle+i*PI/(rage?2:1)
     m.aims.push(aim(p.x+3.59*cos(theta),p.z+3.59*sin(theta),1.51))
    }
   }
  }
  tell('warning',m,m.kind)
 }
 function advance(m,dt){
  m.hurt=max(0,m.hurt-dt);m.slam=max(0,m.slam-dt)
  if(!m.hp){m.pop=max(0,m.pop-dt);return}
  m.walk=0
  if(m.wind>0){
   m.wind=max(0,m.wind-dt)
   if(m.kind===1){
    const u=clamp((1-m.wind/m.duration-.42)/.58,0,1),k=u*u*(3-2*u)
    m.x=m.ox+(m.aims[0].x-m.ox)*k;m.z=m.oz+(m.aims[0].z-m.oz)*k
    m.hop=2.2*sin(PI*u)
   }
   if(!m.wind)strike(m)
   return
  }
  m.delay-=dt
  if(m.slam>0)return
  const dx=p.x-m.x,dz=p.z-m.z,d=hypot(dx,dz),k=m.kind
  if(m.delay<=0&&(d<[1.64,5.3,3.42][k]||k===2&&m.turn%2)){
   prepare(m);return
  }
  const speed=[2.12,1.75,m.hp<=11?3.97:2.76][k]
  if(d>m.r+.57){
   m.walk=1;m.x+=dt*speed*dx/d;m.z+=dt*speed*dz/d
  }
  for(const n of a.mobs){
   if(n===m||!n.hp)continue
   let x=m.x-n.x,z=m.z-n.z,l=hypot(x,z),over=m.r+n.r+.2-l
   if(over>0){m.x+=x/(l||1)*over*dt*6;m.z+=z/(l||1)*over*dt*6}
  }
  m.x=clamp(m.x,-5.7,5.7);m.z=clamp(m.z,a.base-4.93,a.base+4.93)
 }
 function tick(dt,x,z,attack){
  a.time+=dt
  if(a.phase!=='play')return
  if(a.freeze>0){a.freeze=max(0,a.freeze-dt);return}
  a.elapsed+=dt
  for(const key of ['swing','dash','guard','hurt','dodge','hold','buffer'])p[key]=max(0,p[key]-dt)
  const d=hypot(x,z),nx=x/max(1,d),nz=z/max(1,d)
  if(p.buffer&&!p.dash){
   p.dx=d>.05?x/d:sin(p.yaw);p.dz=d>.05?z/d:cos(p.yaw)
   p.dash=recharge;p.dodge=.315;p.buffer=0;tell('dodge',p)
  }
  const dashing=p.dodge>.315-dashTime
  if(dashing){p.x+=p.dx*dt*18;p.z+=p.dz*dt*18}
  else{p.x+=nx*dt*5.86;p.z+=nz*dt*5.86}
  p.walk=min(1,d)
  if(d>.06||dashing)p.yaw=dashing?atan2(p.dx,p.dz):atan2(x,z)
  const edge=a.base-5.2
  if(a.cleared){
   // Once through the gate, stay on the bridge until the next landing.
   if(p.z<edge&&abs(p.x)>1.65&&p.z>=edge-.31&&(nz<0||dashing&&p.dz<0)){
    p.x-=Math.sign(p.x)*min(abs(p.x)-1.65,dt*6)
    if(abs(p.x)>1.65)p.z=edge
   }
   a.open+=dt
  }
  p.x=clamp(p.x,a.cleared&&p.z<edge?-1.65:-5.9,a.cleared&&p.z<edge?1.65:5.9)
  p.z=clamp(p.z,a.cleared?a.base-14.8:edge,a.base+5.2)
  if(a.cleared&&p.z<=a.base-14.8){
   a.room++;a.base=-20*a.room;a.cleared=false;a.open=0;a.mobs=pack(a.room,a.base)
   p.guard=.81;p.dash=0
   tell(a.room===2?'boss':'arrive',p)
  }
  if(!a.cleared&&!p.swing&&!dashing&&(attack||p.hold)){p.hold=0;pulse()}
  for(const m of a.mobs){
   advance(m,dt)
   if(a.phase==='lost')return
  }
  if(!a.cleared&&a.mobs.every(m=>!m.hp&&!m.pop)){
   a.cleared=true
   if(a.room===2){a.phase='won';tell('win',p)}
   else{p.hp=min(5,p.hp+1);tell('clear',p)}
  }
 }
 function step(dt,x=0,z=0,attack=false,dodge=false){
  if(a.phase==='ready'&&(hypot(x,z)>.05||attack||dodge))a.phase='play'
  if(a.phase==='play'){
   if(attack)p.hold=.115
   if(dodge)p.buffer=.155
  }
  const n=Math.ceil(dt*90)
  for(let j=0;j<n;j++)tick(dt/n,x,z,attack)
 }
 return Object.assign(a,{step})
}
// The transition to the results screen is the only place money changes hands.
export function reward(run,s){
 if(run.phase!=='won'||run.paid)return 0
 run.paid=true
 const v=s.vale,gift=v.wins?30:125
 if(!v.wins)v.crown=true
 v.wins++;v.best=Math.min(v.best||Infinity,Math.ceil(run.elapsed*10)/10)
 s.money+=gift
 return gift
}
