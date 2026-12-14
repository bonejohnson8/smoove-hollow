// Ratball · A silver ball in a painted tabletop cabinet.
import * as T from 'three'
import {group,box,ball,cyl,ring,shadow,bake,lights} from './geo.js'
import {actor} from './actors.js'
import {txt,panel} from './ui.js'
import {pinPhone} from './pinPhone.js'

const {sin,cos,abs,max,min,hypot,PI}=Math
const dt=1/240,R=.315,length=2.02,px=2.76,pz=6.06,rest=.43,fire=-.55
const cream='#fff5cd',gold='#ffc849',pink='#ff5178',mint='#3cf6d3',ink='#211835'
const bumpers=[[-2.2,-4.38,pink],[0,-1.60,gold],[2.2,-4.38,mint]]
const walls=[]
function path(points,type='rail'){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i]
  walls.push({x,z,dx:u-x,dz:v-z,type,r:type==='sling'?.17:.105})
 }
}
let rim=[[-px,8.7],[-px,pz],[-5.25,4.35],[-5.25,-5.65]]
for(let i=1;i<=12;i++)rim.push([-2.45-2.8*cos(i*PI/24),-5.65-2.8*sin(i*PI/24)])
for(let i=0;i<=12;i++)rim.push([3.75+2.8*sin(i*PI/24),-5.65-2.8*cos(i*PI/24)])
path([...rim,[6.55,8.7]])
path([[5.25,-5.53],[5.25,4.35],[px,pz],[px,8.7]])
path([[5.25,4.35],[5.25,8.7]])
for(const s of [-1,1]){
 path([[s*4.12,1.06],[s*3.13,3.84]],'sling')
 path([[s*3.13,3.84],[s*4.12,3.78],[s*4.12,1.06]],'back')
}
const cap=(v,a,b)=>min(b,max(a,v))
function marble(x,z,vx,vz){
 return {x,z,vx,vz,cool:[0,0,0],sling:0,still:0,trail:[],inLane:x>5.25}
}
function newRun(){
 return {balls:[],flips:[rest,rest],flash:[0,0,0],score:0,mask:0,life:1,multi:0,hits:0,save:0,t:0,quiet:0,holdL:0,holdR:0}
}
function launch(g,phase){
 g.balls.push(marble(5.9,5.95,0,-35-1.9*sin(phase)))
 g.save=4;g.quiet=0;g.used=false
}
// A line segment and two semicircular caps. Resolve impulses in the surface's own frame.
function contact(b,x,z,dx,dz,r,restitution,omega=0,boost=0){
 const k=cap(((b.x-x)*dx+(b.z-z)*dz)/(dx*dx+dz*dz||1),0,1)
 let nx=b.x-x-dx*k,nz=b.z-z-dz*k
 const d2=nx*nx+nz*nz
 if(d2>=(R+r)**2)return 0
 let d=Math.sqrt(d2)
 if(d<1e-7){nx=0;nz=-1}else{nx/=d;nz/=d}
 b.x+=nx*(R+r-d);b.z+=nz*(R+r-d)
 const along=(b.vx+omega*k*dz)*nx+(b.vz-omega*k*dx)*nz
 if(along>=0)return 0
 const impulse=-along*(1+restitution)+boost
 b.vx+=nx*impulse;b.vz+=nz*impulse
 return -along
}
function step(g,left,right,fx){
 g.t+=dt;g.save=max(0,g.save-dt);g.quiet+=dt
 for(let i=0;i<3;i++)g.flash[i]=max(0,g.flash[i]-dt)
 g.holdL=left?g.holdL+dt:0;g.holdR=right?g.holdR+dt:0
 left=left&&g.holdL<=.72;right=right&&g.holdR<=.72
 const a=g.flips,oldL=a[0],oldR=a[1]
 a[0]=left?max(fire,oldL-dt*12.5):min(rest,oldL+dt*8)
 a[1]=right?max(fire,oldR-dt*12.5):min(rest,oldR+dt*8)
 let spawn=false
 for(const b of g.balls){
  b.vz+=dt*22
  const drag=min(1-dt*.18,37/(hypot(b.vx,b.vz)||1))
  b.vx*=drag;b.vz*=drag;b.x+=dt*b.vx;b.z+=dt*b.vz
  b.sling-=dt
  if((Math.round(g.t/dt)&3)===0){b.trail.unshift([b.x,b.z]);if(b.trail.length>6)b.trail.pop()}
  if(b.inLane&&b.z< -5.78)b.inLane=false
  if(!b.inLane&&b.x>5.24&&b.z>-5.6&&b.vz>0){
   b.z=-5.6;b.vz=-max(5,b.vz*.7);b.vx=-9
  }
  for(let w of walls){
   if(b.x<min(w.x,w.x+w.dx)-.51||b.x>max(w.x,w.x+w.dx)+.51||b.z<min(w.z,w.z+w.dz)-.51||b.z>max(w.z,w.z+w.dz)+.51)continue
   const sling=w.type==='sling'&&b.sling<0
   let v=contact(b,w.x,w.z,w.dx,w.dz,w.r,sling?.95:.76,0,sling?9:0)
   if(v&&sling){g.score+=25;b.sling=.2;fx('sling',b)}
   else if(v>5.6)fx('wall',b)
  }
  for(let i=0;i<3;i++){
   b.cool[i]-=dt
   let [x,z]=bumpers[i],active=b.cool[i]<=0
   if(contact(b,x,z,0,0,.894,.92,0,active?13:0)&&active){
    b.cool[i]=.14;g.flash[i]=.22
    g.mask|=1<<i;g.hits++
    g.score+=100;g.quiet=0;fx('bump',b,i)
    if(g.mask===7){
     g.mask=0;g.score+=500
     if(g.balls.length===1&&!g.used){spawn=true;g.multi++;g.used=true}
     fx('bonus',b,spawn)
    }
   }
  }
  for(let i=0;i<2;i++){
   const s=i?1:-1,w=-s*(a[i]-(i?oldR:oldL))/dt
   if(contact(b,s*px,pz,-s*length*cos(a[i]),length*sin(a[i]),.245,.55,w)>4){
    if(w*s>0){b.vz=min(-14,b.vz);g.quiet=0;fx('flip',b)}
    else fx('wall',b)
   }
  }
  b.still=hypot(b.vx,b.vz)<1.5?b.still+dt:0
  if(b.still>1.4||g.quiet>13){
   // Free even a cradled ball. Nudge toward the centre.
   b.vx=b.x<0?5:-5;b.vz=-14;b.still=0;g.quiet=0;fx('nudge',b)
  }
 }
 if(g.balls.length===2){
  const [a,b]=g.balls
  let dx=a.x-b.x,dz=a.z-b.z,d=hypot(dx,dz)
  if(d<R*2){
   if(d<1e-6){dx=1;dz=0}else{dx/=d;dz/=d}
   const impulse=max(0,(b.vx-a.vx)*dx+(b.vz-a.vz)*dz)*.965
   for(const p of [a,b]){
    const sign=p===a?1:-1
    p.x+=dx*(R-d*.5)*sign;p.z+=dz*(R-d*.5)*sign
    p.vx+=dx*impulse*sign;p.vz+=dz*impulse*sign
   }
  }
 }
 if(spawn)g.balls.push(marble(5.9,5.95,0,-35))
 for(let i=g.balls.length-1;i>=0;i--){
  const b=g.balls[i]
  if(b.z<8.86&&b.z> -9&&b.x> -5.5&&b.x<6.8)continue
  g.balls.splice(i,1)
  if(g.save>0&&!g.balls.length){
   g.balls.push(marble(5.9,5.95,0,-35));g.save=0;fx('save',b)
  }
 }
}
function cabinet(scene){
 const fixed=group(scene),red='#b53153',steel='#659db7',wood='#603047'
 const table=group(fixed)
 // Paint a single silk-screen under the mechanical parts.
 const cvs=document.createElement('canvas');cvs.width=1152;cvs.height=1728
 const c=cvs.getContext('2d')
 c.scale(96,96);c.translate(5.35,9);c.lineCap=c.lineJoin='round'
 const hole=(x,z,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,2*PI);c.fill()}
 const stripe=(p,col,t,fill=false)=>{
  c.beginPath();for(const a of p)c.lineTo(...a)
  if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=t;c.stroke()}
 }
 const grad=c.createLinearGradient(0,-9,0,9)
 grad.addColorStop(0,'#0b3457');grad.addColorStop(.45,'#146874');grad.addColorStop(.8,'#142e50');grad.addColorStop(1,ink)
 c.fillStyle=grad;c.fillRect(-7,-9,15,18)
 for(let i=0;i<21;i++){
  let a=i*PI*2/21,b=a+.14
  stripe([[0,1],[14*sin(a),1+14*cos(a)],[14*sin(b),1+14*cos(b)]],'#57f9df16',0,true)
 }
 for(let i=0;i<99;i++){
  const x=sin(5000*i)*4.95,z=cos(659*i)*7.7,r=.025+.09*(i%3)/2
  stripe([[x,z-r*1.8],[x+r*.3,z-r*.3],[x+r,z],[x+r*.3,z+r*.3],[x,z+r*1.8],[x-r*.3,z+r*.3],[x-r,z],[x-r*.3,z-r*.3]],'#77f8e489',0,true)
 }
 // Route lines and curved attraction lane.
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)stripe([[s*(4.95-i*.22),-6.35],[s*(4.95-i*.22),-.12],[s*(2.45-i*.22),3.89],[s*(1.66-i*.22),4.33]],[ink,pink,gold][i],.15)
  for(let i=0;i<4;i++){
   const z=-1.94+i*.53
   stripe([[s*3.28,z],[s*3.59,z-.25],[s*3.90,z]],i%2?gold:pink,.13)
  }
  for(let i=0;i<4;i++)stripe([[s*(.11+i*.03),5.3+i*.55],[s*(.42+i*.17),5.5+i*.61],[s*(.79+i*.28),5.3+i*.55]],'#96759654',.13)
 }
 stripe([[5.9,-5.8],[5.9,9]],'#252045',1.15)
 for(let i=0;i<14;i++){
  let z=-5+i*.74
  stripe([[5.63,z],[5.9,z-.21],[6.17,z]],i%3===0?pink:'#b86474',.15)
 }
 for(let j=0;j<2;j++){
  const pts=[]
  for(let i=0;i<=20;i++){
   let a=i*PI/40,r=2.31-j*.27
   pts.push([3.75+r*cos(a),-5.65-r*sin(a)])
  }
  pts.push([-2.45,-7.96+j*.27])
  for(let i=0;i<=20;i++){
   let a=i*PI/40,r=2.31-j*.27
   pts.push([-2.45-r*sin(a),-5.65-r*cos(a)])
  }
  stripe(pts,j?mint:'#65a4af',j?.052:.09)
 }
 // Move the marquee up to the phone score display on tall screens.
 // Only the top silk-screen strip needs to change when the phone turns.
 const blank=c.getImageData(90,112,852,192)
 let marked=false
 function paintRail(portrait){
  c.save();c.translate(0,-6.78);c.rotate(-.047)
  if(portrait){
   for(let side of [-1,1]){
    c.save();c.scale(side,1)
    stripe([[2.81,-.05],[3.27,-.27],[3.14,-.03],[3.66,-.18],[3.04,.21],[3.16,.05]],gold,0,true)
    c.restore()
   }
   // All type uses actual texture pixels, avoiding browser minimum font size.
   c.scale(1/96,1/96)
   txt(c,'JACKPOT   20,000',0,8,60,'#151c39','center','Fat',14,ink)
   txt(c,'JACKPOT   20,000',0,-3,60,cream,'center','Fat',5,ink)
  }else{
   txt(c,'RATBALL',0,.048,1.21,pink,'center','Title',.26,ink)
   txt(c,'RATBALL',0,-.08,1.21,gold,'center','Title',.065,cream)
  }
  c.restore()
 }
 paintRail(false)
 for(const [x,z,col] of bumpers){
  hole(x,z,1.31,ink);hole(x,z,1.24,col);hole(x,z,1.17,'#392a53')
  for(let i=0;i<12;i++)hole(x+1.1*sin(i*PI/6),z+1.1*cos(i*PI/6),.045,cream)
 }
 // The arcade's hand-painted rat mascot with soft helmet and crossed bolts.
 c.save();c.translate(0,1.97);c.rotate(-.13);c.globalAlpha=.88
 for(const s of [-1,1]){
  stripe([[s*1,.12],[s*2.35,-.53],[s*2.2,.05],[s*2.9,-.04],[s*1.64,.88],[s*1.91,.36],[s*.94,.7]],gold,0,true)
  hole(s*1.05,-.74,.75,ink);hole(s*1.05,-.74,.61,'#c2c5d7');hole(s*1.09,-.76,.44,'#ef6581')
 }
 hole(0,0,1.42,ink);hole(0,0,1.30,'#c1b9d0');hole(0,.40,.89,'#f4d3be')
 for(const s of [-1,1]){
  hole(s*.55,.06,.224,ink);hole(s*.59,-.01,.064,cream)
  hole(s*.9,.45,.16,'#eb6c88')
  for(const i of [-1,1])stripe([[s*.62,.65],[s*1.73,.69+i*.22]],ink,.074)
 }
 hole(0,.58,.28,ink);hole(-.064,.493,.07,cream)
 c.fillStyle=cream;c.fillRect(-.29,.82,.25,.36);c.fillRect(.03,.82,.25,.36)
 c.fillStyle='#0c97b1';c.beginPath();c.arc(0,-.35,1.19,PI,PI*2);c.fill()
 stripe([[-1.4,-.35],[1.46,-.35]],ink,.39)
 stripe([[-1.4,-.39],[1.46,-.39]],mint,.19)
 hole(0,-.87,.59,ink);hole(0,-.87,.47,gold);hole(0,-.87,.33,cream)
 c.restore()
 for(let s of [-1,1]){
  c.fillStyle=ink;c.fillRect(s<0?-5.3:2.8,6,2.48,3.05)
  let x=s*4
  for(let i=0;i<3;i++)stripe([[x-.5,6.63+i*.61],[x,6.31+i*.61],[x+.5,6.63+i*.61]],[mint,gold,pink][i],.21)
 }
 const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace
 const paint=new T.Mesh(new T.PlaneGeometry(12,18),new T.MeshBasicMaterial({map}))
 paint.rotation.x=-PI/2;paint.position.set(.65,.005,0);fixed.add(paint)
 box(table,.65,-.92,.02,13.45,1.76,18.58,wood,.29)
 box(table,.65,-.31,0,13.36,.54,18.46,red,.21)
 box(table,.65,-.33,0,13.46,.13,18.56,gold,.052)
 for(const s of [-1,1]){
  const x=.65+s*6.30
  box(table,x,.045,0,.61,.38,18.42,ink,.14)
  box(table,x,.252,0,.49,.12,18.33,'#bb4c38',.05)
  for(let i=0;i<27;i++){
   const z=(i-13)*.68
   cyl(table,x,.347,z,.19,.21,.103,wood)
   ball(table,x,.412,z,.144,.12,.144,i%3?gold:cream)
  }
 }
 for(const w of walls){
  const {x,z,dx,dz,r,type}=w,rail=group(table,x,0,z)
  rail.rotation.y=-Math.atan2(dz,dx)
  let len=hypot(dx,dz),sling=type==='sling'
  box(rail,len/2,.183,0,len+.036,.333,2*r,sling?red:steel)
  box(rail,len/2,.363,0,len+.026,.069,1.63*r,sling?pink:'#e2fdfe')
  if(sling)box(rail,len/2,.422,0,len,.051,.11,gold)
  cyl(rail,0,.198,0,r,r,.374,sling?pink:'#e2fdfe')
 }
 for(let s of [-1,1]){
  for(let [x,z,r] of [[4.12,1.08,.237],[3.14,3.84,.28],[4.12,3.78,.20],[4.56,-7.72,.47],[3.95,-8.39,.21],[5.02,-6.82,.185]]){
   if(s>0&&z<0)x+=1.24
   cyl(table,s*x,.24,z,r,r,.45,ink)
   cyl(table,s*x,.493,z,r*.87,r*.92,.1,gold)
   cyl(table,s*x,.55,z,r*.62,r*.62,.05,pink)
   ball(table,s*x,.605,z,r*.42,.068,r*.42,cream)
  }
  for(let i=0;i<4;i++)cyl(table,s*3.85,.121,2.62+i*.278,.105,.126,.184,mint)
 }
 for(let i=0;i<11;i++)cyl(table,5.9,.255,6.52+i*.178,.232,.244,.083,i%2?steel:cream,14).rotation.x=PI/2
 box(table,5.9,.279,6.405,.914,.474,.271,pink,.085)
 box(table,.65,.11,8.893,13.35,.56,.58,ink,.18)
 box(table,.65,.396,8.893,13.08,.09,.22,gold,.04)
 box(table,.65,.11,-8.776,13.35,.56,.58,ink,.18)
 box(table,.65,.398,-8.77,13.08,.092,.213,pink,.04)
 // Chunky legs against the carpet, steel pillars and prize podiums on both sides.
 for(let i=-11;i<=11;i++)for(let j=-8;j<8;j++){
  let x=.65+i*1.73
  if(abs(i)<3)continue
  const z=j*1.73
  box(fixed,x,-2.42,z,1.719,.19,1.719,(i+j)%2?'#302347':'#382a50')
  if((i+j)%4===0)box(fixed,x,-2.307,z,.228,.034,.228,'#784465').rotation.y=.785
 }
 for(const s of [-1,1]){
  const x=.65+s*10.94
  for(let j of [7.3,14.61]){
   const e=.65+s*j
   box(fixed,e,-1.81,0,.56,.42,29,wood,.17)
   box(fixed,e,-1.514,0,.276,.248,29,red,.12)
   box(fixed,e,-1.366,0,.092,.048,29,'#ff7b73')
   for(let i=-4;i<=3;i++)box(fixed,e,-1.49,i*3.31,.65,.64,.46,'#aa5c41',.086)
  }
  for(const [y,r,h,col] of [[-1.89,3.13,.82,ink],[-1.56,3.1,.21,pink],[-1.22,3.06,.54,wood],[-.94,3.01,.23,gold],[-.74,2.83,.27,'#3f2750']]){
   cyl(fixed,x,y,5.76,r,r,h,col,36)
  }
  ring(fixed,x,-.59,5.76,2.41,.049,mint)
  ring(fixed,x,-.59,5.76,2.24,.025,mint)
  shadow(fixed,x,5.76,1.94,.87,.49,-.55)
  for(let i=0;i<30;i++)ball(fixed,x+2.664*sin(i*PI/15),-.587,5.76+2.664*cos(i*PI/15),.096,.087,.096,i%2?pink:gold,7)
 }
 bake(fixed)
 const mascots=[]
 for(let s of [-1,1]){
  const mount=group(scene,.65+s*10.94,-.503,5.76);mount.rotation.x=-.91
  const pal=actor(s<0?'theo':'rat')
  pal.scale.setScalar(s<0?2.13:4.38)
  mount.add(pal);mascots.push(pal)
 }
 const pads=bumpers.map(([x,z,col],i)=>{
  const pad=group(scene,x,0,z)
  cyl(pad,0,.217,0,.87,.91,.42,ink,24)
  cyl(pad,0,.39,0,.938,.938,.148,col,24)
  cyl(pad,0,.56,0,.74,.936,.271,cream,24)
  cyl(pad,0,.716,0,.674,.756,.12,col,24)
  bake(pad)
  const halo=ring(pad,0,.54,0,.871,.11,new T.MeshBasicMaterial({color:cream}))
  return {pad,halo}
 })
 const paddles=[-1,1].map(s=>{
  const bat=group(scene,s*px,0,pz)
  for(let [y,r,w,col] of [[.238,.257,.36,red],[.45,.243,.104,pink],[.531,.171,.074,cream]]){
   box(bat,-s*length/2,y,0,length,w,r*2,col)
   for(let x of [0,-s*length])cyl(bat,x,y,0,r,r,w,col,14)
  }
  cyl(bat,0,.59,0,.167,.173,.07,ink)
  cyl(bat,0,.645,0,.127,.127,.064,gold)
  return bake(bat)
 })
 const marbles=[0,1].map(()=>{
  const m=group(scene)
  const gloss=new T.MeshPhongMaterial({color:0xbfe9ff,specular:0xffffff,shininess:23,emissive:0x273a54})
  ball(m,0,R+.124,0,R,R,R,gloss,24)
  ball(m,-.086,R+.406,.118,.102,.067,.093,new T.MeshBasicMaterial({color:'#ffffff'}))
  shadow(m,.05,.114,.526,.52,.73)
  return m
 })
 function setMarquee(tall){
  if(marked===tall)return
  c.putImageData(blank,90,112)
  paintRail(tall)
  map.needsUpdate=true;marked=tall
 }
 return {pads,paddles,marbles,mascots,setMarquee}
}
const screenX=x=>640+40*(x-.65),screenY=(z,y=0)=>360+40*(2*z-y)/Math.sqrt(5)
const waiting={x:5.9,z:5.95}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,9,-9,.1,90)
 camera.position.set(.65,32,16);camera.lookAt(.65,0,0)
 scene.background=new T.Color('#241937')
 lights(scene)
 const {pads,paddles,marbles,mascots,setMarquee}=cabinet(scene)
 const stats=ctx.state.pinball??={}
 for(const k of ['best','hits','lastPrize','plays'])stats[k]??=0
 let g=newRun(),mode='ready',timer=0,elapsed=0,tailL=0,tailR=0,chime=-1,notice='',ttl=0,jump=0
 const effects=[]
 const tone=(f,t=.07,w='sine',v=.067,e=f,delay=0)=>ctx.tone(f,t,w,v,e,delay)
 function cheer(message){notice=message;ttl=1.42;jump=1}
 function fx(event,b,id){
  if(event==='bump'){
   stats.hits++
   const f=[523,659,784][id]
   tone(f,.159,'triangle',.112,f*1.007);tone(f*2,.117,'sine',.041,f*2,.043)
   jump=.72
   effects.push({x:screenX(b.x),y:screenY(b.z,.5),t:0,col:bumpers[id][2],s:'+100'})
  }else if(event==='sling'){
   tone(240,.077,'triangle',.046,520)
   effects.push({x:screenX(b.x),y:screenY(b.z,.5),t:0,col:gold,s:'+25'})
  }else if(event==='bonus'){
   cheer(id?'Multiball!  +500':'Rat bonus!  +500')
   ;[523,659,784,1046].forEach((f,i)=>tone(f,.174,'triangle',.081,f,i*.07))
  }else if(event==='save'){cheer('Ball saved!');tone(260,.31,'triangle',.11,880)}
  else if(event==='nudge'){cheer('A little nudge');tone(176,.19,'triangle',.09,391)}
  else if(ctx.time-chime>.082){
   chime=ctx.time
   if(event==='flip')tone(218,.067,'triangle',.085,70)
   else tone(127,.033,'sine',.038,106)
  }
 }
 function finish(){
  mode='done';timer=0;ttl=0
  stats.plays++;stats.best=max(stats.best,g.score)
  stats.lastPrize=g.score>=20000?85:Math.floor(g.score/260)
  ctx.state.money+=stats.lastPrize
  ctx.save()
  ;[392,523,659,784,1046].forEach((f,i)=>tone(f,.25,'triangle',.11,f,i*.105))
 }
 function update(delta){
  const ptr=ctx.pointer||{},back=ptr.hit&&!ctx.touch&&ptr.x<159&&ptr.y<75
  if(ctx.hit('Escape')||back){ctx.exit();return}
  const action=ctx.hit('Space')||ptr.hit
  timer+=delta;ttl-=delta;jump=max(0,jump-delta*2.9)
  const seam=ctx.portrait?360:640
  const onLeft=!!(ptr.down&&ptr.x<seam),onRight=!!(ptr.down&&ptr.x>=seam)
  const both=(ctx.held('Space')&&!ptr.down&&!ptr.hit)
  const tapL=ctx.hit('KeyA')||ptr.hit&&ptr.x<seam||ctx.hit('Space')&&!ptr.hit
  const tapR=ctx.hit('KeyD')||ptr.hit&&ptr.x>=seam||ctx.hit('Space')&&!ptr.hit
  tailL=tapL?.09:tailL-delta;tailR=tapR?.09:tailR-delta
  const left=tailL>0||ctx.held('KeyA')||both||onLeft
  const right=tailR>0||ctx.held('KeyD')||both||onRight
  if(mode==='done'){
   if(action&&timer>.65){g=newRun();mode='ready';timer=0;elapsed=0}
  }
  if(mode==='ready'&&action){
   mode='play';timer=0;launch(g,ctx.time*6.5);tone(114,.256,'triangle',.1,571)
  }else if(mode==='drain'&&timer>.85){
   mode='ready';timer=0;g.life++;g.flips=[rest,rest];g.holdL=g.holdR=0
  }
  if(mode==='play'){
   if(timer>.2&&(tapL||tapR))tone(156,.06,'triangle',.047,66)
   elapsed+=delta
   while(elapsed>=dt){
    elapsed-=dt;step(g,left,right,fx)
    if(g.score>=20000||!g.balls.length){
     if(g.life===3||g.score>=20000)finish()
     else {mode='drain';timer=0;ttl=0;tone(320,.315,'triangle',.066,76)}
     break
    }
   }
  }
  for(let i=effects.length-1;i>=0;i--){effects[i].t+=delta;if(effects[i].t>.52)effects.splice(i,1)}
  paint()
 }
 function paint(){
  pads.forEach(({pad,halo},i)=>{
   const flash=g.flash[i],lit=!!(g.mask&(1<<i))
   pad.scale.y=1-flash*2
   halo.visible=lit||flash>0
   halo.material.color.set(flash?cream:bumpers[i][2])
   halo.scale.setScalar(1.06+flash*.73)
  })
  paddles[0].rotation.y=-g.flips[0];paddles[1].rotation.y=g.flips[1]
  for(let i=0;i<2;i++){
   const m=marbles[i],b=i===0&&mode==='ready'?waiting:g.balls[i]
   m.visible=!!b
   if(b)m.position.set(b.x,0,b.z)
   const pal=mascots[i],s=i?-1:1,t=ctx.time
   pal.tick(t+.2*i,.18+.72*jump,.71,jump)
   pal.rotation.y=s*(.31+.12*sin(t*2.7)+.43*jump)
   pal.position.y=.39*jump+.075*abs(sin(3.1*t))
   pal.rotation.z=.06*sin(3*t+i)
  }
 }
 function draw(c){
  const time=ctx.time
  const word=(s,x,y,n,col=cream,face='Fat',w=0,st=ink)=>txt(c,s,x,y,n,col,'center',face,w,st)
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill()}
  function glow(color,amount=12){c.shadowBlur=amount;c.shadowColor=color}
  function billboard(x,y,w,h,col){
   panel(c,x-w/2,y,w,h,'#41233d',ink,24,6)
   panel(c,x-w/2+5,y+5,w-10,h-12,'#2c203f',col,19,3)
   for(const s of [-1,1])for(let j of [y+19,y+h-21]){
    dot(x+s*(w/2-20),j,5,ink);dot(x+s*(w/2-20),j-1,3,gold)
   }
  }
  c.save()
  if(!ctx.touch){
   panel(c,28,22,131,44,ink,gold,18,3)
   word('Esc   Exit',93,45,23)
  }
  // Marquee bulbs chase, then go solid for a jackpot.
  c.save();glow('#ff9933',13)
  for(let s of [-1,1])for(let i=-13;i<=13;i++){
   if(mode!=='done'&&(i+72+Math.floor(time*13))%6>1)continue
   dot(640+s*252,screenY(i*.68,.412),4.7,cream)
  }
  c.restore()
  const lx=202,rx=1078
  billboard(lx,92,306,232,gold)
  word('RATBALL',lx,149,53,pink,'Title',9,ink)
  word('RATBALL',lx,144,53,gold,'Title',2,cream)
  panel(c,lx-125,179,250,76,'#1c132d','#624055',14,3)
  c.save();glow('#ff613b',10)
  word(String(g.score).padStart(6,'0'),lx,220,58,'#ffce5e')
  c.restore()
  word('Best  '+Math.max(stats.best,g.score),lx,285,28,cream)
  billboard(rx,92,306,232,mint)
  word('Light all three',rx,128,30,cream)
  for(let i=0;i<3;i++){
   const lit=g.mask&(1<<i),col=bumpers[i][2],x=rx+(i-1)*75
   c.save();if(lit)glow(col,17)
   dot(x,188,32,ink);dot(x,187,29,col);dot(x,187,25,lit?col:'#362a48')
   c.restore()
   word('RAT'[i],x,191,38,lit?ink:col)
  }
  word(!g.used?'for multiball!':'for a 500 bonus!',rx,249,28,mint)
  word('20,000 wins the jackpot',rx,286,22,cream,'Body')
  for(let i=0;i<3;i++){
   const [x,z,col]=bumpers[i],X=screenX(x),Y=screenY(z,.8*pads[i].pad.scale.y)
   if(g.balls.some(b=>hypot(b.x-x,b.z-z)<1.05))continue
   word('RAT'[i],X,Y+1,34,ink)
   if(g.flash[i]){
    c.save();c.globalAlpha=g.flash[i]*4.5
    c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(X,Y,64-110*g.flash[i],0,PI*2);c.stroke();c.restore()
   }
  }
  if(mode==='play'){
   for(let b of g.balls){
    const x=screenX(b.x),y=screenY(b.z,R+.124)
    c.save()
    for(let i=0;i<b.trail.length;i++){
     const [u,v]=b.trail[i],a=screenX(u),p=screenY(v,R+.124)
     if(hypot(x-a,y-p)<14)continue
     c.globalAlpha=.55-i*.09
     dot(a,p,8-i,g.balls.length===2?gold:mint)
    }
    c.globalAlpha=1
    c.lineWidth=2;c.strokeStyle='#fffdec';glow('#b4faff')
    c.beginPath();c.arc(x,y,12.5,0,PI*2);c.stroke()
    c.restore()
   }
  }
  for(let f of effects){
   c.save()
   c.globalAlpha=min(1,(.52-f.t)*3.7)
   for(let i=0;i<8;i++){
    let a=i*PI/4+f.t,r=19+88*f.t
    dot(f.x+sin(a)*r,f.y+cos(a)*r,3.5-f.t*5,f.col)
   }
   word(f.s,f.x,f.y-31-86*f.t,27,cream,'Fat',5)
   c.restore()
  }
  panel(c,483,657,314,48,ink,gold,19,3)
  const status=mode==='drain'?'Ball lost':g.balls.length>1?'Multiball!':g.save>0&&mode==='play'?'Saver  '+Math.ceil(g.save)+'s':'Ball  '+g.life+' / 3'
  word(status,586,682,26,cream)
  for(let i=0;i<3;i++){
   const x=686+32*i
   dot(x,681,12,'#574361')
   if(i+1>=g.life){dot(x,681,11,'#aad8e7');dot(x-1,679,9,'#daf9fe');dot(x-4,676,4,'#ffffff')}
  }
  if(mode==='ready'){
   let y=481+3*sin(time*4)
   panel(c,462,y,308,58,gold,ink,24,5)
   word(ctx.touch?'Tap to launch':'Space to launch',616,y+30,32,ink)
  }
  if(mode==='drain'||ttl>0){
   const s=mode==='drain'?'Next ball…':notice
   panel(c,441,45,353,51,ink,pink,22,3)
   word(s,617,72,30,gold)
  }
  if(ctx.touch){
   for(let s of [-1,1]){
    let x=640+s*315
    panel(c,x-68,638,136,56,ink,mint,23,3)
    word(s<0?'Tap left':'Tap right',x,666,24,cream)
   }
  }else{
   for(let s of [-1,1]){
    const x=640+438*s
    panel(c,x-145,628,290,61,ink,s<0?pink:mint,26,3)
    word(s<0?'A   /   Left flipper':'D   /   Right flipper',x,659,26,cream)
   }
  }
  if(mode==='done'){
   c.fillStyle='#21142891';c.fillRect(0,0,1280,720)
   for(let i=0;i<64;i++){
    const x=(i*787+49*sin(i+timer*4))%1280,y=((197*i+timer*(86+13*(i%9)))%780)-30
    c.save();c.translate(x,y);c.rotate(i+timer*3.2)
    c.fillStyle=[mint,gold,pink,cream][i%4];c.fillRect(-5,-9,10,18);c.restore()
   }
   billboard(640,131,537,446,gold)
   word(g.score>=20000?'Jackpot!':'Last ball!',640,200,57,gold,'Title')
   word(g.score.toLocaleString('en-US'),640,285,86,cream)
   word(g.hits+' bumper hits   •   '+g.multi+' multiball'+(g.multi!==1?'s':''),640,360,26,cream,'Body')
   word('+'+stats.lastPrize+' scrip',640,416,44,mint)
   word('Best  '+stats.best,640,467,28,cream)
   word(ctx.touch?'Tap for a rematch   •   Back to leave':'Space to replay   •   Esc to leave',640,529,26,gold)
  }
  c.restore()
 }
 const portrait=pinPhone(ctx,camera,setMarquee,pads,bumpers,stats,effects,()=>({g,mode,timer,notice,ttl,tailL,tailR}))
 paint()
 return {scene,camera,update,draw,portrait,get mode(){return mode},get run(){return g}}
}
