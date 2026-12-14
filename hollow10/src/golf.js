import * as T from 'three'
import {group,box,ball,cyl,ring,gem,shadow,rod,bake,lights} from './geo.js'
import {actor} from './actors.js'
import {txt} from './ui.js'
import {rect,oval,line} from './painter.js'
import {shade} from './touchart.js'
import {milk,ink,jade,gold,mist,glass,slate,control,top,stars} from './cabinetHud.js'

// x and z are measured from the centre of the felt. All moving gates ride in slots.
const {sin,cos,sqrt,hypot,atan2,abs,min,max,PI}=Math
const TAU=PI*2,X=7.56,Z=4.53,R=.185,STEP=1/120,DRAG=5.4,MAX=28,PAR=16,LIMIT=8
const clamp=(v,a,b)=>max(a,min(b,v))
const rail=(x,z,w,d)=>({x,z,w,d})
const gate=(x,z,d,travel,rate,phase)=>({...rail(x,z,.68,d),travel,rate,phase})
const post=(x,z,r=.58)=>({x,z,r})
const pond=(x,z,r)=>({x,z,r,water:true})
const courses=[
 {name:'First Light',par:2,tee:[-5.33,2.35],cup:[5.17,-2.26],tip:'Click the green to aim, then putt. The dots show your path.',
  objects:[post(-4.2,-2.55,.9),post(-2.5,-2.12,.56),post(4.5,2.35,.94),post(2.76,2.53,.52),pond(.4,-3.27,1.12)]},
 {name:'The Elbow',par:2,tee:[-5.57,1.54],cup:[5.57,1.54],tip:'Bank off the far rail. Click it for extra power.',
  objects:[rail(0,1.55,1,6),post(-3.4,3.3),post(3.4,3.3),post(-5.86,-2.62,.92),post(5.86,-2.62,.92)]},
 {name:'Shift Change',par:2,tee:[-5.81,.05],cup:[5.67,.05],tip:'Watch the gates. The dots predict a shot taken now.',
  objects:[gate(-1.78,0,3.45,2.44,1.8,0),gate(1.78,0,3.45,2.44,1.8,2.51),pond(-4,-3.47,1),pond(4,3.47,1)]},
 {name:'Lily Lagoon',par:3,tee:[-5.55,1.86],cup:[5.55,-1.86],tip:'Water costs the shot. Try the dry route above the lilies.',
  objects:[pond(-1.83,.92,2),pond(1.56,-1.28,1.77),post(.58,3.47),post(-5.65,-2.64,.81),post(5.65,2.64,.81)]},
 {name:'Bumper Bonanza',par:3,tee:[-5.86,-1.4],cup:[5.86,1.4],tip:'Springy crystal pillars can turn a corner for you.',
  objects:[post(-3.66,1.24,.86),post(-2.16,-2.44,.8),post(0,0,1.04),post(3.66,-1.24,.86),post(2.16,2.44,.8)]},
 {name:'Last Train',par:4,tee:[-5.67,2.39],cup:[5.67,-2.39],tip:'Thread the two openings and bring it home!',
  objects:[rail(-2.24,1.74,.76,5.58),rail(2.24,-1.74,.76,5.58),gate(0,0,2.19,2,1.87,.21),pond(-5.95,-3.14,1.2),pond(5.95,3.14,1.2)]}
]
const aqua='#65ead0'
function gateZ(o,t){return o.travel?o.z+o.travel*sin(t*o.rate+o.phase):o.z}
function shot([x,z],dir,length){
 const v=sqrt(2*DRAG*length)
 return {x,z,u:v*cos(dir),v:v*sin(dir),age:0,smack:0,status:''}
}
function bounce(p,nx,nz,overlap,rest=.89,vz=0){
 p.x+=nx*(overlap+.0001);p.z+=nz*(overlap+.0001)
 const speed=p.u*nx+(p.v-vz)*nz
 if(speed>=0)return
 p.u-=nx*(1+rest)*speed
 p.v-=nz*(1+rest)*speed
 p.smack=max(p.smack,-speed)
}
// The preview and the live shot use the same fixed-step integrator. Even the
// fastest ball travels less than its own radius per step.
function step(h,p,t){
 p.age+=STEP
 p.x+=p.u*STEP;p.z+=p.v*STEP
 for(let o of h.objects){
  let x=p.x-o.x,z=p.z-gateZ(o,t)
  if(o.r){
   let d=hypot(x,z)
   if(o.water){if(d<o.r-.046){p.status='water';return}}
   else if(d<o.r+R)bounce(p,x/d,z/d,o.r+R-d,.99)
  }else{
   x-=clamp(x,-o.w/2,o.w/2);z-=clamp(z,-o.d/2,o.d/2)
   let d=hypot(x,z)
   // A parked ball can start inside a moving gate. The safety clutch
   // disengages that gate until the ball has cleared its footprint.
   if(o.travel&&p.skip===o){if(d>R)p.skip=null;continue}
   if(o.travel&&p.age===STEP&&d<R){p.skip=o;continue}
   if(d<R&&d>1e-8)bounce(p,x/d,z/d,R-d,.87,o.travel?o.travel*o.rate*cos(t*o.rate+o.phase):0)
  }
 }
 if(abs(p.x)>X-R)bounce(p,-Math.sign(p.x),0,abs(p.x)-X+R)
 if(abs(p.z)>Z-R)bounce(p,0,-Math.sign(p.z),abs(p.z)-Z+R)
 let u=h.cup[0]-p.x,v=h.cup[1]-p.z,d=hypot(u,v)
 let s=hypot(p.u,p.v)
 if(d<.4&&s<8.9||d<.56&&s<3){p.status='cup';return}
 if(d<.87&&s<5){p.u+=u*.21;p.v+=v*.21;s=hypot(p.u,p.v)}
 if(s<DRAG*STEP+.04||p.age>=5){p.status='rest';return}
 let f=min(17,s-DRAG*STEP)/s
 p.u*=f;p.v*=f
}
function preview(h,start,dir,length,t,points){
 let p=shot(start,dir,length),x=p.x,z=p.z
 points.length=0
 while(!p.status){
  step(h,p,t+p.age+STEP)
  if(hypot(p.x-x,p.z-z)>.38){x=p.x;z=p.z;points.push(x,z)}
 }
 return p
}

function crystal(g,x,y,z,s,palette,lean=0){
 const r=group(g,x,y,z);r.rotation.z=lean
 cyl(r,0,s*.4,0,.238*s,.3*s,.82*s,palette[0],5)
 cyl(r,0,.989*s,0,0,.238*s,.37*s,palette[1],5)
}
const lilac=['#9555df','#e3a1fc'],ice=['#30accd','#82ffff'],rose=['#cf559d','#ff9bb3']
function cluster(g,x,y,z,s,pal){
 crystal(g,x,y,z,s,pal,-.16)
 crystal(g,x-.25*s,y,z+.06*s,s*.71,pal,.45)
 crystal(g,x+.23*s,y,z+.16*s,s*.51,pal,-.63)
}
function cavern(scene){
 const g=group(scene)
 let seed=128
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 box(g,0,-1.96,0,36,.41,30,'#23517b')
 for(let i=0;i<194;i++){
  let x=random()*25-12.5,z=random()*17-10
  if(abs(x)<7.8&&abs(z)<4.9)continue
  box(g,x,-1.745,z,random()*.68+.13,.025,.048,random()>.54?'#3b88a4':'#44699d')
 }
 for(let i=-11;i<=11;i++){
  for(let z of [-9,-7.75,6.56]){
   let h=random()*2+(z<0?.88:.2)
   gem(g,i,-1.28,z,1.93,h,1.62,i%2?'#483f6c':'#37345d')
   if(random()>.57)cluster(g,i,-.33,z,random()*1.3+.54,i%2?ice:lilac)
  }
 }
 for(let k of [-1,1])for(let i=-7;i<=6;i++){
  const x=k*(10.67+random()*.67),s=.62+random()*1.62
  gem(g,x,-1,i,1.53,s,1.99,i%2?'#3e3560':'#473967')
  if(i%3)cluster(g,x-k*.64,-.4,i,1.8*random()+.89,i%2?ice:lilac)
  if(i%3===0){
   let a=k*9.45
   cyl(g,a,-.56,i,.23,.26,2.45,'#78453f')
   cyl(g,a,.39,i,.28,.28,.25,'#392b46')
   cyl(g,a,1,i,.18,.21,.62,'#ffb545')
   cyl(g,a,1.42,i,.09,.34,.29,'#994f37',6)
   cyl(g,a,1,i,.21,.24,.33,'#ffeb89')
  }
 }
 // Scalloped bunting, with little miners' lanterns above the water.
 for(let i=-10;i<10;i++){
  const y=x=>1.3+.53*cos(x*PI/5)
  rod(g,[i,y(i),-6.44],[i+1,y(i+1),-6.44],.035,'#302339')
  cyl(g,i,y(i)-.158,-6.44,.124,.124,.26,'#ffa725',8)
  ball(g,i,y(i)-.31,-6.44,.123,.123,.123,'#fff79c')
 }
 bake(g)
}
function wood(g,x,z,w,d,inner=false){
 const horizontal=w>d,L=max(w,d),D=min(w,d)
 const b=group(g,x,0,z)
 if(!horizontal)b.rotation.y=PI/2
 box(b,0,inner?.197:-.075,0,L,inner?.44:.65,D,'#944958',.057)
 box(b,0,inner?.45:.259,0,L,.149,D+.026,inner?'#ef8654':'#e29253',.06)
 box(b,0,inner?.528:.338,0,L-.175,.02,D*.34,'#ffcc77')
 for(let i=0,m=Math.ceil(L/2.3);i<=m;i++){
  let a=(L-.25)*(i/m-.5)
  box(b,a,inner?.24:-.044,0,.182,inner?.62:.79,D+.068,'#53304a',.026)
  cyl(b,a,inner?.564:.361,0,.055,.055,.034,'#ffdb79',6)
 }
}
function platform(g){
 box(g,0,-.85,0,15.62,1.23,9.63,'#654058',.21)
 box(g,0,-.37,0,15.78,.51,9.74,'#bb6f47',.116)
 for(let i=-7;i<=7;i+=2){
  box(g,i,-1,4.76,.52,1.7,.39,'#8c4a45',.05)
  box(g,i,-.84,4.77,.551,.2,.404,'#41283c',.026)
 }
 for(let side of [-1,1]){
  wood(g,0,side*(Z+.164),2*X+.65,.328)
  wood(g,side*(X+.164),0,.328,2*Z+.1)
 }
 for(let side of [-1,1]){
  box(g,0,.001,side*(Z-.08),X*2,.008,.168,'#357c70')
  box(g,side*(X-.08),.001,0,.168,.008,Z*2,'#357c70')
 }
}
function turf(g,index){
 const pair=[['#54b992','#60bd91'],['#35a9a2','#42afaa'],['#82be65','#8ec66e'],['#37aa8b','#47b28e'],['#559ab7','#62a3b7'],['#56ad85','#61b789']][index]
 for(let i=-7;i<=7;i++)for(let j=-4;j<=4;j++)
  box(g,i*2*X/15,-.109,j*2*Z/9,2*X/15+.001,.218,2*Z/9+.001,pair[abs(i+j)%2])
}
function lily(g,o){
 let {x,z,r}=o
 cyl(g,x,.013,z,r,r,.023,'#307779',36)
 cyl(g,x,.026,z,r*.94,r*.92,.023,'#224e85',36)
 cyl(g,x,.04,z,r*.84,r*.84,.023,'#2c77a7',36)
 for(let i of [-1,1]){
  let a=x+r*i*.556,b=z-r*i*.39
  cyl(g,a,.064,b,.185,.193,.04,'#71c456')
  for(let j=0;j<5;j++)gem(g,a+cos(j*TAU/5)*.078,.122,b+sin(j*TAU/5)*.078,.092,.072,.083,'#ffa7c9')
  ball(g,a,.18,b,.07,.063,.07,'#ffe16e')
  box(g,x+r*i*.235,.068,z+r*i*.313,.253,.014,.046,'#62d9ec')
 }
}
function fixture(g,o,no){
 let {x,z,r,w,d}=o
 if(o.water)return lily(g,o)
 if(r){
  cyl(g,x,.18,z,r,r,.36,'#4c3567',16)
  cyl(g,x,.26,z,r+.018,r+.018,.134,'#ffba58',16)
  cyl(g,x,.39,z,r*.87,r*.94,.102,'#825674',16)
  cluster(g,x,.44,z,r*1.26,[lilac,ice,rose][no%3])
 }else if(o.travel){
  const a=group(g.parent,x,0,z)
  box(g,x,.01,z,.216,.021,o.travel*2+o.d,'#2d655e',.01)
  for(let i of [-1,1])box(g,x+i*.12,.025,z,.05,.03,o.travel*2+o.d,'#cfba79')
  box(a,0,.257,0,w,.48,d,'#482e53',.08)
  box(a,0,.518,0,w+.04,.172,d+.028,'#ef5e48',.062)
  for(let j=-Math.floor(d/1.04);j<=Math.floor(d/1.04);j++)box(a,0,.62,j*.47,w*.85,.03,.219,'#ffdc76').rotation.y=.32
  for(let i of [-1,1])cyl(a,0,.617,i*(d*.5-.135),.113,.113,.106,'#fef6bd',8)
  return bake(a)
 }else wood(g,x,z,w,d,true)
}
function holeArt(parent,h,index){
 const root=group(parent),g=group(root),moving=[]
 turf(g,index)
 if(index===1){
  // Brass inlay marks the sweet spot for a bank shot on the second hole.
  for(let i of [-1,1])box(g,i*.15,.013,-4.20,.435,.015,.10,'#ffea92').rotation.y=-i*.68
 }
 h.objects.forEach((o,i)=>{
  const m=fixture(g,o,i)
  if(o.travel)moving.push([o,m])
  if(!o.water){
   const k=o.travel?m:g
   shadow(k,o.travel?0:o.x+.05,o.travel?0:o.z-.1,o.r?1.53*o.r:o.w*.9,o.r?1.53*o.r:o.d*.79,.43,.054)
  }
 })
 const [x,z]=h.cup
 cyl(g,x,.014,z,.487,.49,.022,'#fff3b4',32)
 cyl(g,x,.031,z,.398,.409,.026,'#2b1834',32)
 ring(g,h.tee[0],.022,h.tee[1],.362,.029,'#eafcd2')
 bake(g)
 const flag=group(root,x,0,z)
 cyl(flag,0,1.22,0,.036,.046,2.4,'#fff2cf')
 for(let i=0;i<5;i++)cyl(flag,0,.19+i*.462,0,.046,.046,.207,'#dc4259')
 ball(flag,0,2.494,0,.107,.106,.107,'#ffda58')
 const pennant=group(root,x,2.329,z)
 box(pennant,.553,-.332,0,1.104,.676,.062,'#f03851',.029)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j)%2===0)
  box(pennant,.152+i*.22,-.117-j*.214,.033,.22,.211,.028,'#fff4bd')
 bake(flag);bake(pennant)
 return {root,moving,flag,pennant}
}

function golfer(scene,ctx){
 const avatar=group(scene),guy=actor('theo')
 avatar.add(guy);guy.scale.setScalar(.86)
 shadow(avatar,0,0,.86,.46,.38)
 const club=group(scene),head=group(club)
 box(head,0,0,0,.517,.178,.153,'#472a3d',.04)
 box(head,0,0,.08,.45,.134,.041,'#eeb558',.02)
 bake(head)
 const shaft=cyl(club,0,0,0,.034,.047,1,'#efebf2')
 const handle=new T.Vector3(),delta=new T.Vector3(),up=new T.Vector3(0,1,0)
 function chooseStance(h,x,z,dx,dz){
  // Prefer the far side, keeping both the ball and the guide in view.
  let best=-Infinity
  for(let j=0;j<24;j++){
   let c=cos(TAU*j/24),s=sin(TAU*j/24)
   let a=x+c*1.17,b=z+s*1.17
   let quality=-abs(c*dx+s*dz+.45)+.61*(ctx.portrait?c:-s)
   quality-=8*max(0,abs(a)-X+.52,abs(b)-Z+.52)
   for(let o of h.objects){
    if(o.travel)continue
    let d=o.r?hypot(a-o.x,b-o.z)-o.r:hypot(max(abs(a-o.x)-o.w*.5,0),max(abs(b-o.z)-o.d*.5,0))
    quality-=6*max(0,.43-d)
   }
   if(quality>best){
    best=quality
    avatar.position.set(a,0,b)
    avatar.rotation.y=atan2(-c,-s)
   }
  }
 }
 return (h,time,start,dir,phase,win)=>{
  let [x,z]=start,dx=cos(dir),dz=sin(dir)
  chooseStance(h,x,z,dx,dz)
  avatar.position.y=win?.28*abs(sin(time*9)):0
  guy.tick(time,win?.87:0,.77,phase)
  const arm=guy.parts.arm1
  arm.rotation.x=-.7-.25*sin(PI*phase)
  arm.rotation.z=-.52-.28*sin(PI*phase)
  arm.localToWorld(handle.set(.13,-.51,.11))
  const reach=-.29-.563*sin(phase*TAU)
  head.rotation.y=atan2(dx,dz)
  head.position.set(x+reach*dx,.138+.103*sin(phase*TAU)**2,z+reach*dz)
  delta.subVectors(handle,head.position)
  shaft.scale.y=delta.length()
  shaft.position.lerpVectors(head.position,handle,.5)
  shaft.quaternion.setFromUnitVectors(up,delta.normalize())
  club.visible=!win
 }
}
export function create(ctx){
 const stats=ctx.state.golf??={}
 for(let k of ['holes','plays','aces','lastPrize','best'])stats[k]??=0
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-11.33,11.33,6.373125,-6.373125,.1,66)
 scene.background=new T.Color('#2e2249')
 lights(scene)
 camera.position.set(0,16,10.27);camera.lookAt(0,0,.27);camera.updateMatrixWorld()
 cavern(scene)
 const board=group(scene);platform(board);bake(board)
 const player=golfer(scene,ctx)
 const marble=group(scene)
 ball(marble,0,0,0,R,R,R,'#fffffc',18)
 for(let i=0;i<3;i++)ring(marble,0,(i-1)*.019,0,R-.007,.012,'#ee7254')
 bake(marble)
 const marbleShadow=shadow(scene,0,0,.33,.25,.58,.052)
 const courseArt=new Map()
 const dots=new T.InstancedMesh(new T.SphereGeometry(.065,7,5),new T.MeshBasicMaterial({color:'#fff7c6'}),120)
 dots.frustumCulled=false
 const matrix=new T.Matrix4()
 scene.add(dots)
 let t=0,age=0,h,index,art,start,p,dir,distance,aimHold=0,strokes,card=[],mode,guide,previewPoints=[],newBest=false,cooldown=0,lastStart=0
 // Turn the view to play up the length of the phone. The course, shot
 // integrator and aim preview all stay in one set of world coordinates.
 let W=1280,H=720,phone=false,deck=0,center=0,scale=0,drag=''
 const project=(x,y,z)=>{
  const v=new T.Vector3(x,y,z).project(camera)
  return [(1+v.x)*W/2,(1-v.y)*H/2]
 }
 function layout(w,height){
  if(W===w&&height===H&&scale)return
  W=w;H=height;phone=w===720;drag=''
  deck=phone?min(310,H*.209):0
  const head=phone?min(232,H*.19):0
  center=(head+H-deck)/2
  scale=phone?min(65,(H-head-deck-28)/14.75):640/11.33
  camera.left=-W/(2*scale);camera.right=-camera.left
  camera.top=center/scale;camera.bottom=(center-H)/scale
  position()
 }
 function position(){
  const zoom=mode==='holed'?1+.142*sin(PI*min(1,age/2.48))**2:1
  camera.zoom=zoom
  if(phone){camera.position.set(-10,21,0);camera.lookAt(0,0,0)}
  else{camera.position.set(0,16,10.27);camera.lookAt(0,0,.27)}
  camera.position.x+=(zoom-1)*h.cup[0];camera.position.z+=(zoom-1)*h.cup[1]
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  art.pennant.rotation.y=(phone?-PI/2:0)+sin(t*2.71)*.216
 }
 function setMode(m){mode=m;age=0}
 function ready(loc,first=false){
  start=loc;p=null
  dir=atan2(h.cup[1]-loc[1],h.cup[0]-loc[0])
  distance=clamp(hypot(h.cup[0]-loc[0],h.cup[1]-loc[1])*(first&&index?1.2:1.04),.55,MAX)
  setMode('aim')
 }
 function begin(i){
  if(art)art.root.visible=false
  index=i;h=courses[i]
  if(!courseArt.has(i))courseArt.set(i,holeArt(scene,h,i))
  art=courseArt.get(i);art.root.visible=true
  if(!i){card=[];newBest=false}
  strokes=0;aimHold=0;ready(h.tee,true)
 }
 begin(0);layout(1280,720)
 function total(){return card.reduce((sum,n)=>sum+n,0)}
 function finish(sunk){
  if(sunk){
   stats.holes++;if(strokes===1)stats.aces++
   ;(strokes===1?[523,659,784,1047,1318,1568]:[523,659,784,1047]).forEach((f,i)=>ctx.tone(f,.32,'triangle',.086,f,i*.077))
  }else ctx.tone(232,.25,'triangle',.067,132)
  card.push(sunk?strokes:LIMIT+1)
  if(index===courses.length-1){
   const n=total()
   newBest=!stats.best||n<stats.best
   stats.plays++
   if(newBest)stats.best=n
   stats.lastPrize=clamp(96+6*(PAR-n),15,120)
   ctx.state.money+=stats.lastPrize
  }
  ctx.save()
  setMode(sunk?'holed':'limit')
 }
 function clickAim(x,y){
  const point=new T.Vector3(x*2/W-1,1-y*2/H,0).unproject(camera)
  const ray=camera.getWorldDirection(new T.Vector3())
  point.addScaledVector(ray,-point.y/ray.y)
  const mx=point.x,mz=point.z
  const [gx,gy]=project(h.cup[0],0,h.cup[1])
  const reach=phone?max(23,.5*scale):27
  if((abs(gx-x)<reach&&abs(gy-y)<reach)||(x>gx-9&&x<gx+1.24*scale&&y>gy-1.48*scale&&y<gy)){
   dir=atan2(h.cup[1]-start[1],h.cup[0]-start[0])
   distance=1.04*hypot(h.cup[0]-start[0],h.cup[1]-start[1])
   return
  }
  let a=clamp(mx,R-X,X-R),b=clamp(mz,R-Z,Z-R)
  const d=hypot(a-start[0],b-start[1])
  if(d<.05)return
  dir=atan2(b-start[1],a-start[0])
  let bank=abs(mx)>=X-.3||abs(mz)>=Z-.3
  distance=clamp(bank?d+1.22*hypot(a-h.cup[0],b-h.cup[1]):d,.55,MAX)
 }
 function update(dt){
  let ptr=ctx.pointer??{},hit=ctx.hit('Space')
  if(ctx.hit('Escape')||!phone&&ptr.hit&&ptr.x<108&&ptr.y<83){ctx.exit();return}
  t+=dt;age+=dt;cooldown-=dt
  if(mode==='aim'){
   const axis=+!!ctx.held('KeyD')-+!!ctx.held('KeyA')
   const gain=+!!ctx.held('KeyW')-+!!ctx.held('KeyS')
   aimHold=axis?aimHold+dt:0
   dir+=axis*dt*(.73+1.74*clamp((aimHold-.2)*2.4,0,1))
   distance=clamp(distance+gain*dt*11,.55,MAX)
   if(phone){
    if(ptr.hit){
     const ry=(ptr.y-H+deck)/deck
     drag=ry>.205&&ry<.57?'power':ry<0&&ptr.y>116?'green':''
    }
    if(ptr.hit||ptr.down){
     if(drag==='power')distance=clamp((ptr.x-191)/363*MAX,.55,MAX)
     if(drag==='green')clickAim(ptr.x,ptr.y)
    }else drag=''
   }else if(ptr.hit||ptr.down){
    hit=ptr.hit&&ptr.x>822&&ptr.x<1027&&ptr.y>619&&ptr.y<704
    if(!hit&&ptr.y<613&&ptr.y>84)clickAim(ptr.x,ptr.y)
    if(!hit&&ptr.x>454&&ptr.x<796&&ptr.y>=621)distance=clamp((ptr.x-455)/338*MAX,.55,MAX)
   }
   if(hit){
    // A click accepts the prediction the player just saw, even if the next
    // animation frame lands late. Keep the gate phase from that preview.
    lastStart=t-dt+.19
    setMode('swing');strokes++
    ctx.tone(171,.103,'triangle',.047,326)
   }
  }else if(mode==='swing'){
   if(age>=.19){
    setMode('roll');age=t-lastStart
    p=shot(start,dir,distance)
    ctx.tone(936,.079,'sine',.09,649)
    ctx.tone(321,.072,'triangle',.06,177)
   }
  }else if(mode==='roll'){
   while(p.age+STEP<=age+1e-7&&!p.status){
    step(h,p,lastStart+p.age+STEP)
    if(p.smack>1&&cooldown<=0){
     ctx.tone(340+p.smack*26,.103,'triangle',.057,252);cooldown=.096
    }
    p.smack=0
   }
   marble.rotation.x+=dt*p.v/R
   marble.rotation.z-=dt*p.u/R
   if(p.status==='water'){
    setMode('splash');ctx.tone(820,.19,'sine',.069,171);ctx.tone(475,.2,'sine',.061,267,.096)
   }else if(p.status==='cup')finish(true)
   else if(p.status==='rest'){
    if(strokes>=LIMIT)finish(false)
    else ready([p.x,p.z])
   }
  }else if(mode==='splash'){
   if(age>.92){if(strokes===LIMIT)finish(false);else ready(start)}
  }else if(mode==='holed'||mode==='limit'){
   if((age>.51&&(hit||ptr.hit))||age>2.48){
    if(index<courses.length-1)begin(index+1)
    else setMode('results')
   }
  }else if(mode==='results'&&age>.52){
   if(!phone&&ptr.hit&&ptr.y>530&&ptr.y<603&&ptr.x>414&&ptr.x<866){
    if(ptr.x>679){ctx.exit();return}
    begin(0)
   }else if(hit&&!ptr.hit)begin(0)
  }
  const aiming=mode==='aim',win=mode==='holed',wet=mode==='splash'
  if(aiming){
   guide=preview(h,start,dir,distance,t+.19,previewPoints)
   dots.count=min(120,previewPoints.length/2)
   for(let j=0;j<dots.count;j++){
    const scale=.95+.22*sin(t*6-j*.6)
    matrix.makeScale(scale,scale,scale);matrix.setPosition(previewPoints[j*2],.107,previewPoints[j*2+1])
    dots.setMatrixAt(j,matrix)
   }
   dots.instanceMatrix.needsUpdate=true
   dots.material.color.set(guide.status==='water'?'#ffab74':guide.status==='cup'?'#ffffce':'#f0fff1')
  }
  dots.visible=aiming
  let x=p?p.x:start[0],z=p?p.z:start[1],sink=win||wet?clamp(age*5,0,1):0
  x+=((win?h.cup[0]:x)-x)*sink;z+=((win?h.cup[1]:z)-z)*sink
  marble.position.set(x,R+.039-sink*.28,z)
  marble.scale.setScalar(1-sink)
  marbleShadow.position.set(x,.067,z);marbleShadow.visible=!sink
  player(h,t,start,dir,mode==='swing'?age/.4:mode==='roll'?min(1,(age+.19)/.4):0,win)
  for(let [o,m] of art.moving){
   m.position.z=gateZ(o,t)
   const clutch=(aiming||mode==='swing'||p?.skip===o)&&abs(x-o.x)<o.w/2+R+.026&&abs(z-m.position.z)<o.d/2+R+.026
   m.position.y=clutch?-.72:0
  }
  art.pennant.rotation.set(-.47,sin(t*2.71)*.216,.035*sin(4.6*t))
  let lift=win?abs(sin(t*9))*.32:0
  art.flag.position.y=lift;art.pennant.position.y=2.329+lift
  // Ease into a holed putt, returning to the exact top-down projection before aiming.
  position()
 }
 function confetti(c){
  let [x,y]=project(h.cup[0],.35,h.cup[1])
  c.save()
  for(let i=0;i<93;i++){
   let a=i*2.4,speed=108+(i*91)%253,k=age-(i%6)*.025
   if(k<0)continue
   c.save()
   c.translate(x+cos(a)*speed*k,y-sin(a)*speed*k*.64-331*k+249*k*k)
   c.rotate(i+7*k)
   c.globalAlpha=clamp(2.4-k,0,1)
   c.fillStyle=[gold,aqua,'#ff756a','#f8f1fd','#ea8cff'][i%5]
   c.fillRect(-6,-4,13,7+3*sin(i+9*k))
   c.restore()
  }
  c.restore()
 }
 function draw(c,tap){
  const aim=mode==='aim',touch=ctx.touch,win=mode==='holed',short=phone&&H<1030
  const tip=['Tap the green to aim. Follow the dots.','Bank off the marked rail for more power.','Watch the timing of the gates.','Aim around the water to save a shot.','Bank off a crystal to turn a corner.','Slip through the gaps and bring it home.'][index]
  const help=touch?tip:tip.replace('Tap','Click')
  c.save();c.lineCap=c.lineJoin='round'
  if(phone){
   const cy=min(168,H*.134+6)
   shade(c,0,cy+113,'#15162df5','#15162d00')
   if(!short){
    slate(c,54,cy-41,612,82,glass)
    rect(c,64,cy-31,143,62,jade,30)
    txt(c,'Hole '+(index+1)+' / 6',135,cy+1,26,milk)
    txt(c,h.name,361,cy+1,34,milk)
    txt(c,'Par '+h.par,586,cy+1,28,gold)
   }else{
    slate(c,122,cy-17,476,45,glass)
    txt(c,(index+1)+' / 6     '+h.name+'     Par '+h.par,360,cy+6,25,milk)
   }
  }else{
   shade(c,0,113,'#16142ff5','#16142f00',W)
   top(c,ctx,'Glow Putt',ctx.exit)
   slate(c,381,18,518,61,glass)
   rect(c,388,25,134,47,jade,25)
   txt(c,'Hole '+(index+1)+' / 6',455,49,22,milk)
   txt(c,h.name,657,49,30,milk)
   txt(c,'Par '+h.par,838,49,23,gold)
   slate(c,983,21,187,54,milk)
   txt(c,'Shots   '+strokes+' / '+LIMIT,1077,49,23,ink)
  }
  if(mode==='results'){
   const x=W/2,y=H/2+9
   rect(c,0,0,W,H,'#1d162b8f')
   slate(c,x-320,y-249,640,514,milk,43)
   stars(c,x,y-249,46,gold)
   txt(c,newBest?'New course record!':'Round complete',x,y-164,48,ink)
   for(let i=0;i<6;i++){
    const a=x-235+i*94
    txt(c,''+(i+1),a,y-101,23,mist)
    rect(c,a-39,y-74,78,69,card[i]<=courses[i].par?jade:'#b7594e',19)
    txt(c,card[i]===1?'Ace':card[i]===9?'9*':''+card[i],a,y-39,31,milk)
   }
   txt(c,'Total  '+total()+'      Par  '+PAR+'      Best  '+stats.best,x,y+34,29,ink)
   txt(c,card.includes(9)?'* Eight shots without sinking the ball.':'Six cups below sea level.',x,y+78,23,mist,'center','Body')
   txt(c,'+'+stats.lastPrize+' scrip',x,y+133,45,jade)
   const exit=()=>ctx.exit(),again=()=>{if(age>.52)begin(0)}
   const btn=(a,w,s,go,pr,key)=>{
    if(phone)tap(a,y+169,w,78,go)
    const on=!phone&&ctx.button?.(a,y+169,w,78,go)
    control(c,a,y+169,w,78,s,pr,touch?'':key,on)
   }
   btn(x-287,316,'Play again',again,true,'Space');btn(x+41,245,'Leave',exit,false,'Esc')
  }else if(win||mode==='limit'||mode==='splash'){
   const n=strokes-h.par,wet=mode==='splash',x=W/2
   const y=phone?H-deck*.58:595
   if(win)confetti(c)
   const msg=wet?'Splash!':!win?'Shot limit':strokes===1?'Hole in one!':n<=-2?'Eagle!':n===-1?'Birdie!':!n?'Par!':'In the cup!'
   slate(c,x-293,y-79,586,158,glass,36)
   txt(c,msg,x,y-25,56+6*Math.exp(-age*4)*sin(age*26),wet?aqua:gold)
   txt(c,wet?'Try again from your last spot':(win?strokes+' shot'+(strokes===1?'':'s'):'9 on your card')+'     •     '+(index===5?'Round complete':'Next up   '+courses[index+1].name),x,y+40,27,milk)
  }else{
   if(aim&&guide){
    const target=guide.status==='cup'
    const [x,y]=target?project(h.cup[0],0,h.cup[1]):project(guide.x,.107,guide.z)
    const r=target?scale*.602+2*sin(t*6):11
    oval(c,x,y,r,r*(phone?.9:.85),'transparent',0,guide.status==='water'?'#f54b44':target?'#ffe074':'#fffbda',3)
   }
   const power=(x,y,w,round)=>{
    const a=x+w*distance/MAX
    line(c,[x,y,x+w,y],'#e4dacd',round*.83)
    line(c,[x,y,a,y],jade,round*.83)
    for(let i=1;i<8;i++)oval(c,x+w*i/8,y,2.1,2.1,'#fffdf9c0')
    oval(c,a,y+2,round+2,round+2,'#42281738')
    oval(c,a,y,round,round,gold,0,'#fffdf6',3)
   }
   if(phone){
    const y=H-deck
    shade(c,y-119,deck+119,'#1c1b3400','#15152aeb')
    slate(c,29,y+deck*.21,662,deck*.71,milk,min(46,deck*.17))
    txt(c,aim?help:'Rolling…',360,y+deck*.091,short?24:29,milk,'center','Body',4,'#241f36')
    txt(c,'Power',70,y+deck*.399,29,ink,'left')
    power(191,y+deck*.4,363,18)
    txt(c,Math.round(distance/MAX*100)+'%',651,y+deck*.402,28,jade,'right')
    const h=deck*.311,base=y+deck*.556
    rect(c,56,base,204,h,'#f0e7d9',h/2)
    txt(c,'Shots   '+strokes+' / '+LIMIT,158,base+h/2+1,27,ink)
    rect(c,276,base,389,h,aim?jade:'#877d86',h/2)
    txt(c,aim?'Putt':'Rolling…',469,base+h*.5+1,min(40,h*.55),milk)
    if(aim)tap(268,base-5,411,h+12,'Space')
   }else{
    shade(c,548,172,'#15142d00','#15142df4',W)
    txt(c,aim?help:'Rolling…',640,599,23,milk,'center','Body',4,'#241f36')
    slate(c,244,623,792,73,milk)
    txt(c,touch?'Tap to aim':'A / D   Aim',346,659,24,ink)
    txt(c,touch?'Drag for power':'W / S   Power',625,644,21,ink)
    power(455,672,338,13)
    const on=aim&&ctx.button?.(823,630,205,58,()=>ctx.press('Space'))
    control(c,823,630,205,58,aim?'Putt':'Rolling…',aim,aim&&!touch?'Space':'',on)
   }
  }
  c.restore()
 }
 return {scene,camera,draw,update,portrait:{layout,draw},get mode(){return mode},get info(){return {index,strokes,dir,distance,start:[...start],end:guide?.status,card:[...card]}}}
}
