// Lantern Flight • a night run up the Blackwater valley.
// Flight coordinates use the plane through the basket. Moving the view rig
// banks the horizon without ever changing the player's steering axes.
import * as T from 'three'
import {actor} from './actors.js'
import {group,box,ball,cyl,rod,gem,ring,bake,lights,mat} from './geo.js'
import {flightPlane,podium,flightPhoneScreen} from './flightPhone.js'
import {txt,panel} from './ui.js'
import {rect,line,oval,poly,button} from './painter.js'

const {PI,cos,sin,abs,min,max,sqrt,hypot,floor,exp}=Math,tau=2*PI
const clamp=(n,a=0,b=1)=>max(a,min(n,b)),smooth=n=>(n=clamp(n),n*n*(3-2*n))
const dex=16,fov=43,scale=360/(dex*Math.tan(PI*fov/360)),limitX=7.62,limitY=3.47
const goal=12,count=24,radius=2.14
const cream='#fff4cd',mint='#8fffe0',gold='#ffcf55',night='#221735',ink='#3b2144',berry='#be3a53'
const lightGold=0xffdb66,black=0x3b2036,brass=0xf8ae3f,red=0xdd3e3f,wood=0x913d2c,rope=0xffcb77
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function lit(g){
 bake(g)
 g.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})})
 return g
}
function glowTexture(){
 let cv=document.createElement('canvas');cv.width=cv.height=96
 const c=cv.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 for(const [p,a] of [[0,1],[.192,.73],[.466,.29],[.7,.076],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 return new T.CanvasTexture(cv)
}
function glow(g,tex,x,y,z,r,color,opacity=.6){
 const v=new T.Sprite(new T.SpriteMaterial({map:tex,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 v.position.set(x,y,z);v.scale.set(r,r,1);g.add(v);return v
}
function twinkle(c,x,y,r,col){
 poly(c,[x,y-r,x+.2*r,y-.18*r,x+r*.8,y,x+.2*r,y+.18*r,x,y+r,x-.2*r,y+.18*r,x-r*.8,y,x-.2*r,y-.18*r],col)
}
function sky(){
 const cv=document.createElement('canvas'),w=cv.width=2048,h=cv.height=1152,c=cv.getContext('2d')
 let wash=c.createLinearGradient(0,0,0,h*.515),rand=random(622)
 for(let [t,col] of [[0,'#110e38'],[.27,'#2c2568'],[.54,'#844b92'],[.73,'#e98494'],[.84,'#ffbd8c'],[1,'#a46ba1']])wash.addColorStop(t,col)
 rect(c,0,0,w,h,wash)
 for(let j=0;j<600;j++){
  const x=w*rand(),y=h*.308*rand(),a=rand()
  if(a>.93)twinkle(c,x,y,3+6*rand(),'#fffcc7')
  else oval(c,x,y,1+a,1+a,rand()>.5?'#f3e4ffc9':'#ffffdb76')
 }
 // Faint, long bands of clouds with gilt edges.
 for(let i=0;i<32;i++){
  let x=rand()*2200-105,y=rand()*244+98,r=38+rand()*183
  for(let k=0;k<4;k++){
   rect(c,x,y,r,9,'#ffa9cc23',6)
   x+=r*(rand()*.62-.22);r*=.78;y-=9
  }
 }
 let x=1134,y=262,r=88
 let halo=c.createRadialGradient(x,y,r*.45,x,y,412)
 for(let [u,a] of [[0,'#fff2aa'],[.22,'#ffd880af'],[.53,'#ffd28535'],[1,'#ffb87200']])halo.addColorStop(u,a)
 rect(c,x-415,y-415,830,830,halo)
 for(let i=0;i<4;i++)oval(c,x,y,r+7+i*21,r+7+i*21,'#fff6ae0a',0,'#fff6ae23',2)
 let moon=c.createLinearGradient(x,y-r,x,y+r)
 moon.addColorStop(0,'#ffffde');moon.addColorStop(1,'#ffe59c')
 oval(c,x,y,r,r,moon)
 for(let [a,b,d] of [[-.6,-.3,21],[-.35,.1,9],[.31,.56,17],[.61,.4,9],[-.4,.6,10],[-.16,-.54,13]])oval(c,x+r*a,y+r*b,d,d,'#f9bf7633')
 rect(c,x-167,y+56,94,8,'#fffdd799',5);rect(c,x+39,y+67,172,6,'#fffdd7b0',5)
 // Distant painted sawtooth ridges give way to the 3D valley.
 for(let j=0;j<4;j++){
  let pts=[-18,h]
  for(let k=0;k<52;k++){
   let x=k*44-18,peak=48+28*cos(2*j+k*.77)+25*rand()
   pts.push(x,435+45*j-peak)
  }
  poly(c,pts.concat([w+3,h]),['#95558c','#6d4686','#513a78','#3b356c'][j])
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 tex.repeat.set(.936,.936);tex.center.set(.5,.5);return tex
}
function paperLamp(root){
 // Faceted paper ribs with apricot light falling off at each cap.
 const p=[],v=[],idx=[],color=new T.Color(),profile=[
  [-.96,.37,0xe4492a],[-.878,.577,0xff922c],[-.712,.795,0xffc341],
  [-.43,.943,0xffdd64],[0,1,0xfff2a2],[.38,.965,0xffde69],
  [.709,.824,0xffb337],[.91,.593,0xf65c20],[1.008,.38,0xcc2831]
 ]
 for(let j=0;j<24;j++){
  for(let k=0;k<profile.length;k++){
   let [y,r,col]=profile[k],a=j*tau/24
   p.push(r*cos(a),y,r*sin(a))
   color.set(col).multiplyScalar(j%2===0?.87:1);v.push(color.r,color.g,color.b)
   if(k){
    let i=j*profile.length+k,m=(j+1)%24*profile.length+k
    idx.push(i-1,m-1,m,i-1,m,i)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(v,3));geo.setIndex(idx)
 root.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}
function ship(scene,halo){
 const g=group(scene),deck=group(g),shade=group(g,0,1.05),cloth=group(shade),litParts=group(g)
 paperLamp(shade)
 const trims=[[-.95,.389],[-.868,.618],[.901,.625],[1.026,.409]]
 for(let [y,r] of trims)ring(cloth,0,y,0,r,.037,brass)
 for(let d of [-1,1]){
  cyl(cloth,0,d<0?-.925:.968,0,d<0?.54:.37,d<0?.388:.54,.138,red,20)
  cyl(cloth,0,d<0?-.997:1.068,0,.423,.423,.068,black,20)
 }
 for(let j=0;j<12;j++){
  const a=tau*(j+.5)/12,h=group(cloth)
  h.rotation.y=a
  gem(h,0,-.69,.812,.102,.154,.033,red).rotation.x=.62
  gem(h,0,.709,.858,.093,.147,.026,red).rotation.x=-.6
  ball(h,0,.846,.71,.034,.035,.035,lightGold,6)
 }
 for(let side of [-1,1]){
  for(let dir of [-1,1]){
   const q=group(cloth);q.rotation.y=dir>0?0:PI
   ball(q,.271*side,.012,.961,.069,.116,.041,black,12)
   ball(q,.255*side,.057,1.001,.019,.025,.009,0xffffff)
   ball(q,.449*side,-.154,.89,.122,.063,.025,0xff735c).rotation.y=.48*side
   if(side===1){
    rod(q,[-.09,-.108,1.001],[0,-.144,1.001],.017,black)
    rod(q,[0,-.144,1.001],[.09,-.108,1.001],.017,black)
   }
   rod(deck,[.596*side,-1.447,.412*dir],[.358*side,.076,.241*dir],.024,rope)
   ball(deck,.625*side,-1.481,.407*dir,.106,.099,.086,brass)
  }
  let leaf=ball(cloth,side*.161,1.226,0,.213,.103,.129,side<0?0x29c897:0x8ce456)
  leaf.rotation.z=side*.56
 }
 cyl(cloth,0,1.159,0,.052,.083,.221,wood)
 glow(shade,halo,0,0,-.49,4.7,0xff7d1f,.65)
 glow(litParts,halo,0,.069,0,.924,0xffbb35,.52)
 ball(litParts,0,.058,0,.202,.057,.202,lightGold)
 const basket=group(deck,0,-1.749)
 cyl(basket,0,0,0,.797,.635,.578,wood,14)
 for(let i=0;i<5;i++)ring(basket,0,.236-i*.111,0,.793-.035*i,.061,i%2?0xd3752e:0xed9743)
 for(let j=0;j<14;j++){
  let a=tau*j/14
  rod(basket,[.639*sin(a),-.263,.639*cos(a)],[.811*sin(a),.277,.811*cos(a)],.037,j%2?0xaf4925:0x74342e)
 }
 ring(basket,0,.3,0,.801,.069,red)
 ring(basket,0,.326,0,.798,.033,lightGold)
 ring(basket,0,-.293,0,.636,.055,black)
 for(let dir of [-1,1]){
  const f=group(basket,0,.069,.821*dir);f.rotation.y=dir===1?0:PI
  ball(f,0,0,0,.21,.218,.061,black,14)
  ball(f,0,0,.044,.171,.176,.073,0x1c9d91,14)
  gem(f,0,0,.114,.121,.146,.049,lightGold)
 }
 bake(deck);bake(cloth)
 const passengers=group(g,0,-1.792)
 const miner=actor(),pal=actor('rat')
 passengers.add(miner,pal)
 miner.position.set(-.177,0,.091);miner.scale.setScalar(.46);miner.rotation.y=.134
 pal.position.set(.328,.237,.277);pal.scale.setScalar(.57);pal.rotation.y=-.162
 const hat=group(pal.parts.head,0,.395,0)
 cyl(hat,0,0,0,.273,.305,.174,0xdb4741)
 cyl(hat,0,.097,0,.283,.278,.043,brass)
 box(hat,0,-.064,.207,.471,.044,.268,black,.022)
 gem(hat,0,.022,.307,.071,.091,.029,lightGold)
 bake(hat)
 const bell=group(g,0,-2.03)
 cyl(bell,0,-.101,0,.018,.018,.231,rope)
 ball(bell,0,-.24,0,.101,.112,.101,brass)
 cyl(bell,0,-.389,0,.043,.122,.231,red)
 ring(bell,0,-.457,0,.095,.013,lightGold)
 bake(bell)
 return {g,tick(t,bank,wave){
  miner.tick(t,0,0);pal.tick(t,0)
  miner.parts.arm1.rotation.z=.49+wave*(1.27+.43*sin(t*9))
  miner.parts.arm1.rotation.x=-.7
  pal.position.y=.237+.026*sin(t*5)+wave*abs(sin(t*6))*.079
  bell.rotation.z=.194*cos(t*3)-bank*.72
 }}
}
function county(scene){
 const rng=random(288),spacing=42
 const lake=group(scene),water=group(scene)
 box(lake,0,-.204,-71,290,.291,154,0x1d75a2)
 const ripple=new T.PlaneGeometry(1,1)
 function glint(x,z,w,h,col){
  let v=new T.Mesh(ripple,mat(col))
  v.position.set(x,.026,z);v.scale.set(w,h,1);v.rotation.x=-PI/2;water.add(v)
 }
 for(let i=0;i<560;i++){
  const z=-rng()*98,x=(rng()-.5)*39
  const col=i%7===0?0xffcb93:i%4?0x3a83b0:0x6db2c5
  glint(x,z,.331+rng()*1.69,.036+rng()*.15,col)
 }
 const sparkle=random(5882)
 for(let i=0;i<280;i++){
  glint((sparkle()-.5)*3.74+1.12,-sparkle()*98,.29+sparkle(),.05+sparkle()*.135,i%5===0?0xffd996:0x66d9ef)
 }
 bake(lake);lit(water);ripple.dispose()
 const reflection=water.clone();scene.add(reflection)
 function tree(g,x,z,size){
  cyl(g,x,1,z,.114,.271,1.7,0x372349,6)
  for(let i=0;i<3;i++)cyl(g,x,size*(.369+i*.258),z,.036,size*(.333-i*.044),size*.627,[0x113247,0x166067,0x278684][i],7)
 }
 function house(g,h,x,z,d){
  const height=2+rng()*1.8,r=rng()*2+3
  const tint=[0x753559,0x883455,0x66385f,0x256576,0x3d4c76][floor(rng()*5)]
  box(g,x,height*.5,z,r,height,r,tint)
  cyl(g,x,height+1.21,z,.143,r*.95,2.68,iColor(d),4).rotation.y=.7854
  box(g,x,height+.102,z,r+1,.204,r+1,0x332032)
  box(g,x+.864,height+1.8,z,.559,2.06,.528,0x543345)
  for(let i of [-1,1]){
   const col=rng()>.33?0xffdc89:0xff977d
   box(h,x+i*r*.246,height*.595,z+r*.5,.758,height*.381,.031,col)
   box(g,x+i*r*.246,height*.595,z+r*.5+.03,.066,height*.4,.073,0x95424d)
   box(h,x-d*r*.5,height*.58,z+i*r*.252,.022,height*.412,.8,col)
  }
  if(rng()>.56){
   const porch=group(g,x,height*.507,z+r*.5+.24);porch.rotation.x=.37
   box(porch,0,0,0,1.18,.206,1.09,0xda6549)
  }
 }
 function iColor(d){return (d<0?[0x268e87,0x965377,0x65345e]:[0xb34b59,0x693568,0x76517b])[floor(3*rng())]}
 const blocks=[]
 for(let j=0;j<4;j++){
  const block=group(scene),g=group(block),h=group(block)
  for(let side of [-1,1]){
   for(let i=0;i<6;i++){
    const z=i*7+rng()*.742,x=(12+3.3*rng())*side
    gem(g,x+22*side,-1.7,z,17,7+rng()*10,12+rng()*6,i%2?0x44366c:0x494276)
    ball(g,x+side*9,-2.9,z,14.32,4.089,10.51,0x135567,8)
    if((j+i)%3)house(g,h,x,z,side);else tree(g,x,z,3.92+rng()*4)
    tree(g,x+5.01*side,z+2.56,4.67+rng()*5)
    tree(g,x-1.602*side,z+3.39,2.2+rng()*3.6)
    for(let k=0;k<4;k++){
     const q=rng()>.58
     box(h,x*.715,.04,z-k*.312,.277+rng(),.043,.127,q?0xeda56e:0x84d5e0)
    }
    // Clusters of wishing lanterns climb through the trees on each bank.
    for(let k=0;k<4;k++){
     const a=x+side*(rng()*14),y=6+rng()*17,b=z+rng()*5,r=.14+rng()*.36
     cyl(h,a,y,b,.9*r,r*.72,1.91*r,k%2?0xff9652:0xffcd61,8)
     cyl(h,a,y-.356*r,b,.965*r,.925*r,.923*r,0xffec9e,8)
     cyl(g,a,y+r,b,.844*r,.976*r,.24*r,0x99323c,8)
     cyl(g,a,y-r,b,.669*r,.776*r,.326*r,0xaa3039,8)
     rod(g,[a,y-1.36*r,b],[a,y-1.92*r,b],.076*r,brass)
    }
   }
  }
  if(!(j%2)){
   // Each village has a clock tower above the lit roofs.
   let side=j===0?-1:1,x=14.57*side,z=16
   box(g,x,4.55,z,3.64,9.1,3.64,0xc66948)
   for(let y of [4.65,8.95])box(g,x,y,z,4.39,.28,4.39,0x612d56)
   cyl(g,x,10.98,z,.123,3.189,4.12,0x247b81,4).rotation.y=.7854
   gem(h,x,13.17,z,.225,.624,.225,0xffd149)
   for(let dir of [0,-side*PI/2]){
    const a=group(g,x,6.89,z),b=group(h,x,6.89,z)
    a.rotation.y=b.rotation.y=dir
    cyl(a,0,0,1.831,1.44,1.44,.12,0x612d56,16).rotation.x=PI/2
    cyl(b,0,0,1.91,1.23,1.23,.12,0xffe593,16).rotation.x=PI/2
    rod(a,[0,0,2],[.35,.8,2],.091,black)
    rod(a,[0,0,2],[-.59,.23,2],.118,black)
   }
  }
  if(j%2){
   box(g,0,1.39,6,24,.503,3.1,0x99383d)
   for(let i=-5;i<=5;i++){
    let x=i*2
    cyl(g,x,1.12,7.46,.19,.25,2.63,0xb83440,7)
    ball(h,x,2.52,7.46,.229,.24,.229,0xffeba7,6)
    for(let d of [-1,1])rod(g,[x,.329,7.49],[x+1.097*d,1.27,7.49],.111,0x5c3046)
   }
   box(g,0,2.091,7.46,21,.129,.135,red)
   for(let i=0;i<10;i++){
    let x=i*2-9,z=6.81
    const coat=[0x12c3ae,0xff525c,0xffc800,0x43a8d8][(i+j)%4],fur=i%3===0?0x855752:i%3===1?0xcb643b:0xbab9ac
    cyl(g,x,2,z,.289,.398,.761,coat,7)
    ball(g,x,2.644,z,.454,.392,.391,fur,8)
    for(let d of [-1,1]){
     gem(g,x+d*.305,2.937,z,.169,.21,.168,fur)
     gem(g,x+d*.149,2.717,z+.352,.049,.076,.047,black)
    }
    const dir=i%2===0?1:-1
    rod(g,[x,2.211,z],[x+.497*dir,2.425,z],.106,coat)
    rod(g,[x+.497*dir,2.411,z],[x+.665*dir,2.895,z],.031,black)
    ball(h,x+.665*dir,2.895,z,.144,.177,.144,0xffcf62,6)
   }
  }
  bake(g);lit(h)
  h.traverse(o=>{if(o.isMesh)o.material.fog=false})
  blocks.push(block)
 }
 return function update(distance,t){
  for(let j=0;j<blocks.length;j++)blocks[j].position.z=(distance+j*spacing)%(4*spacing)-4*spacing
  water.position.z=(distance+sin(t*2)*.164)%98
  water.position.x=.29*sin(1.53*t)
  reflection.position.set(water.position.x,0,water.position.z-98)
 }
}
function gate(parent,texture,active){
 const g=group(parent),edge=group(g),front=group(g),core=group(g)
 const glowColor=active?0xffbd4a:0x56e2ff
 for(let i=0;i<2;i++){
  ring(edge,0,0,0,2.149+i*.12,.11-i*.032,i?wood:black).rotation.x=0
  ring(front,0,0,.059,2.12+i*.127,.069-i*.04,i?glowColor:active?0xfffa9f:0xc5fdff).rotation.x=0
 }
 for(let j=0;j<24;j++){
  const a=tau*j/24,x=2.27*cos(a),y=2.27*sin(a)
  if(j%6===0){
   let u=group(edge,x,y,.106);u.rotation.z=a
   gem(u,0,0,0,.361,.259,.168,brass)
   let m=gem(front,x,y,.27,.207,.158,.06,0xffffc8);m.rotation.z=a
   if(active)glow(g,texture,x,y,.21,1.32,0xffb532,.71)
  }else ball(front,x,y,.086,.093,.093,.091,j%2?glowColor:0xffffd2,7)
 }
 bake(edge);lit(front)
 if(active){
  const bug=group(core),litBug=group(core)
  ball(bug,0,.114,.024,.258,.203,.221,black)
  ball(litBug,0,-.135,0,.249,.248,.212,0xfaff89)
  for(let d of [-1,1]){
   ball(litBug,.09*d,.131,.236,.031,.049,.034,0xfffbcc)
   rod(bug,[.061*d,.262,.06],[.19*d,.387,.06],.014,black)
   const v=ball(litBug,.35*d,.163,0,.248,.113,.073,0x84fff1)
   v.rotation.z=.44*d
  }
  bake(bug);lit(litBug)
  glow(core,texture,0,-.08,-.003,2.41,0xffec42,.85)
 }
 return {g,core}
}
function course(seed){
 const rng=random(seed),sign=rng()>=.5?1:-1,targets=[]
 let x=0,y=0,time=2.5
 for(let i=0;i<count;i++){
  if(i){
   const r=i%6===0?2.39:i<6?1.97:i<16?1.73:1.428
   time+=r
  }
  let a=2.7,b=.832
  if(i>0){
   for(let j=0;j<90;j++){
    a=(rng()-.5)*13.746;b=(rng()-.5)*6.32
    const d=hypot(x-a,(y-b)*1.24)
    if(d>3.333&&d<(i<6?5.8:7.6)&&abs(x-a)<6.76&&abs(y-b)<4.89)break
   }
  }
  x=a;y=b
  targets.push({x:a*sign,y:b,at:time})
 }
 return {targets,x:0,y:0,vx:0,vy:0,index:0,total:time+1.2,time:0,score:0,flies:0,streak:0,chain:0,travel:0,lastMove:-10,prize:0,markers:[],get next(){return this.targets[this.index]}}
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,16/9,.125,234)
 const stars=sky(),{sun,rim,sky:light}=lights(scene)
 scene.background=stars;scene.fog=new T.FogExp2(0x63477f,.014)
 sun.position.set(-5,8,8);sun.intensity=1.83;sun.color.set(0xffdda3)
 rim.color.set(0x9bbfff);rim.intensity=1.42
 light.color.set(0xffefcf);light.groundColor.set(0xcf8879);light.intensity=1.6
 const view=group(camera,0,0,-dex)
 scene.add(camera)
 const tex=glowTexture(),shipper=ship(view,tex),landscape=county(scene),gates=[gate(view,tex,true),gate(view,tex,false)]
 const stats=ctx.state.fire.flight
 const nextCourse=()=>course(1093+Math.imul(stats.plays,97)+Math.imul(ctx.state.day,613))
 const sunbeam=new T.PointLight(0xff9b4d,3.6,4.1);shipper.g.add(sunbeam)
 sunbeam.position.set(0,-.035,1)
 let mode='ready',t=0,age=0,run=nextCourse(),distance=16,burst=null,bank=0,done=false,perfect=false,record=false
 function start(){
  if(done||mode==='play'||(mode==='results'&&age<.531))return
  run=nextCourse();mode='play';age=0;burst=null;bank=0
  ctx.tone(493,.174,'triangle',.067,739)
  ctx.tone(740,.194,'sine',.077,986,.134)
 }
 function quit(){
  if(!done){done=true;ctx.exit()}
 }
 function finish(){
  if(mode!=='play')return
  mode='results';age=0
  const r=run
  const win=r.score>=goal
  perfect=r.score===count
  record=r.score>stats.best
  stats.plays++
  if(win)stats.wins++
  stats.best=max(stats.best,r.score)
  r.prize=r.travel>=3.5&&r.score>=3?2*r.score+r.flies+(win?18:0):0
  ctx.state.money+=r.prize
  ctx.save()
  ;(win?[523,659,784,1047,1318]:[523,493,392]).forEach((a,i)=>ctx.tone(a,.292,'triangle',.082,a+.02,.14*i))
 }
 function steer(x,y){
  if(mode==='play')run.pin={x:clamp(x,-limitX,limitX),y:clamp(y,-limitY,limitY)}
 }
 function tick(dt){
  const r=run,a=r.next
  let x=Number(ctx.held('KeyD'))-Number(ctx.held('KeyA')),y=Number(ctx.held('KeyW'))-Number(ctx.held('KeyS'))
  const drag=ctx.pointer.down&&!ctx.portrait
  if(x||y||drag)r.pin=null
  if(drag||r.pin){
   const px=r.pin?r.pin.x:(ctx.pointer.x-640)/scale
   const py=r.pin?r.pin.y:(360-ctx.pointer.y)/scale
   x=clamp((px-r.x)*.65,-1,1);y=clamp((py-r.y)*.8,-1,1)
  }
  // Hold Steady for gentler turns and a quicker stop on release.
  r.steady=ctx.held('Space')
  const speed=clamp((r.time-.095)*4)*(r.steady?.56:1)
  let smoothing=1-exp(-dt*(r.steady?14:8.5))
  r.vx+=(x*9.95*speed-r.vx)*smoothing;r.vy+=(y*7.48*speed-r.vy)*smoothing
  const p=r.x,q=r.y
  r.x=clamp(r.x+r.vx*dt,-limitX,limitX);r.y=clamp(r.y+r.vy*dt,-limitY,limitY)
  if(abs(r.x)===limitX)r.vx*=.3
  if(abs(r.y)===limitY)r.vy*=.3
  const travel=hypot(r.x-p,r.y-q)
  if(travel>dt*.26)r.lastMove=r.time
  r.travel+=travel
  r.time+=dt
  if(a&&r.time>=a.at){
   const d=hypot(r.x-a.x,r.y-a.y),caught=d<radius&&r.time-r.lastMove<3.42,fly=caught&&d<1.043
   if(caught){
    r.score++;r.streak++;r.chain=max(r.chain,r.streak)
    if(fly)r.flies++
    const note=[391.99,440,523.25,587.33,659.25,783.99,880,1046.5][min(r.streak-1,7)]
    ctx.tone(note,.18,'triangle',.078,note)
    if(fly)ctx.tone(note*1.5,.183,'sine',.06,note*1.5,.073)
    if(r.score===goal)ctx.tone(1318.51,.397,'sine',.079,1047,.19)
   }else{
    r.streak=0;ctx.tone(248,.163,'triangle',.044,171)
   }
   burst={x:a.x,y:a.y,age:0,caught,fly,earned:caught&&r.score===goal}
   r.markers.push(caught);r.index++
  }
  if(r.time>=r.total)finish()
 }
 function update(dt){
  if(done)return
  t+=dt;age+=dt
  if(ctx.hit('Escape')){quit();return}
  if(ctx.hit('Space')&&mode!=='play'){start()}
  if(burst&&(burst.age+=dt)>.95)burst=null
  if(mode==='play'){
   if(ctx.portrait&&(ctx.pointer.down||ctx.pointer.hit)){
    const {unit,middle}=flightPlane(ctx.phoneH),p=ctx.pointer
    steer((middle-p.y)/unit,(p.x-360)/unit)
   }
   for(let left=dt;left>0&&mode==='play';left-=1/120)tick(min(left,1/120))
  }
  const r=run,play=mode==='play',into=play?smooth(r.time/.887):mode==='results'?1-smooth(age/.948):0
  const push=play&&burst&&burst.caught?sin(PI*clamp(burst.age/.436)):0
  distance+=dt*(3.334+into*(10.16+4.5*r.time/r.total)+push*3)
  landscape(distance,t)
  const hand=ctx.portrait,dx=hand?r.vy:r.vx,dy=hand?r.vx:r.vy
  const lean=-dx*.024*into,sway=sin(t*.43)
  bank+=(lean-bank)*(1-exp(-dt*6))
  camera.position.set((hand?r.y:r.x)*.447*into+2.55*sway,10.31+(hand?r.x*.27:r.y*.63)*into+1.05*cos(t*.664)+push*.257,0)
  camera.rotation.set(-.117-.042*sin(t*.438)-dy*into*.0058,0,.014*sway-bank*.238)
  stars.rotation=hand?0:-camera.rotation.z;stars.offset.set(-.013*sway,.043*cos(t*.53)+camera.rotation.x+.122)
  const h=hand?ctx.phoneH:720
  const q=hand?flightPlane(h):{unit:scale,middle:360}
  const depth=hand?h/(2*q.unit*Math.tan(PI*phoneFOV(h)/360)):dex
  view.position.z=-depth
  const hero=shipper.g
  const card=hand&&into<1?podium(h,mode!=='results',stats.best):null
  const idleY=card?(h*.5-card.center)/q.unit:.114
  const x=(1-into)*(hand?0:4.91)+into*(hand?r.y:r.x)
  const y=(1-into)*(idleY+.211*sin(t*1.63))+into*((hand?r.x:r.y)+(h/2-q.middle)/q.unit)
  hero.position.set(x,y,0)
  hero.rotation.set(-.087+.061*sin(t*2.01)+dy*into*.014,.14+.168*sin(t*1.32)+PI*into-.026*dx*into,.052*sin(t*1.88)+bank)
  const heroSize=card?card.unit/q.unit:2.047
  hero.scale.setScalar(heroSize*(1-into)+into*((hand?.605:.526)+.033*push))
  shipper.tick(t,bank,1-into)
  for(let j=0;j<2;j++){
   const a=r.targets[r.index+j],{g,core}=gates[j]
   g.visible=!!(a&&play&&into>.39)
   if(!g.visible)continue
   const seconds=max(0,a.at-r.time),z=j?-2.3:-min(1.2,seconds*4.4),ratio=1-z/depth
   // Keep the next hoop on its steering line, growing as it approaches.
   g.position.set((hand?a.y:a.x)*ratio,((hand?a.x:a.y)+(h/2-q.middle)/q.unit)*ratio,z)
   const size=(j?.632:1)*ratio/(1+seconds*.721)*smooth((into-.39)/.61)
   g.scale.setScalar(size)
   core.position.y=.1*sin(t*5);core.rotation.z=.196*cos(t*7)
  }
 }
 const phoneFOV=h=>min(79,52+.017*h)
 const portrait={
  layout(w,h){
   const hand=ctx.portrait
   const lens=hand?phoneFOV(h):fov
   if(camera.aspect!==w/h||camera.fov!==lens){
    camera.aspect=w/h;camera.fov=lens;camera.updateProjectionMatrix()
    stars.repeat.set(.936*(w/h)/(16/9),.936)
   }
  },
  draw(c,tap){
   flightPhoneScreen(c,ctx.phoneH,tap,{r:run,ready:mode==='ready',play:mode==='play',t,burst,best:stats.best,record,goal,start})
  },
  project(a){return flightPlane(ctx.phoneH).project(a)}
 }
 function display(c){
  const win=mode==='results'&&run.score>=goal,ready=mode==='ready',r=run
  const colors=['#dd5c55','#ffcb52','#fbf9bd']
  const glow=c.createLinearGradient(0,0,876,0)
  glow.addColorStop(0,'#130a2ad1');glow.addColorStop(.58,'#211338a2');glow.addColorStop(1,'#21133800')
  rect(c,0,0,880,720,glow)
  const header=ready?'L A N T E R N':win?(perfect?'P E R F E C T':'L A N T E R N'):'N E X T   T I M E'
  const title=ready?'FLIGHT':win?(perfect?'FLIGHT':'PILOT'):'ALMOST!'
  const m=365
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    const fx=m+k*(149+j*18)
    line(c,[fx,139-9*j,m+k*246,139-9*j],j?gold:cream,3)
   }
   twinkle(c,m+258*k,151,14,cream)
  }
  txt(c,header,m,128,34,mint,'center','Fat',6,night)
  for(let j=0;j<3;j++)txt(c,title,m,226+(2-j)*7,title==='ALMOST!'?116:133,colors[j],'center','Title',[28,14,0][j],j===0?ink:j===1?berry:gold)
  txt(c,ready?'Firefly Festival     •     Blackwater Valley':win?'The valley is lit up!':'Bring the lights home next time.',m,310,27,cream,'center','Fat',5,night)
  panel(c,83,364,564,185,'#271937e9','#ffdc77',33,3)
  if(ready){
   oval(c,136,420,27,27,'#854836',0,gold,5)
   twinkle(c,136,420,15,mint)
   txt(c,'Fly through 12 gold hoops',185,407,31,cream,'left')
   txt(c,'Aim for the fireflies for extra scrip.',185,445,24,gold,'left','Body')
   txt(c,ctx.touch?'Drag anywhere to steer':'WASD or drag   •   Hold Space to steady',m,504,25,mint)
  }else{
   const values=[[r.score+' / '+count,'Hoops'],[r.flies,'Fireflies'],[r.chain,'Streak']]
   values.forEach(([a,b],i)=>{
    const x=188+i*174
    txt(c,a,x,420,37,cream)
    txt(c,b,x,463,21,mint,'center','Body')
   })
   txt(c,'+'+r.prize+' scrip      •      '+(record?'New best!':'Best   '+stats.best+'/24'),m,514,25,gold)
  }
  button(ctx,c,ready?'Take off':'Fly again',82,576,268,67,start,true,29)
  button(ctx,c,'Back to town',373,576,273,67,quit,false,27)
  if(!ctx.touch)txt(c,'Space   Launch      •      Esc   Leave',365,680,20,cream,'center','Body',5,night)
  if(ready&&stats.plays)txt(c,'Best flight     '+stats.best+' / 24',1073,673,24,cream,'center','Fat',6,night)
 }
 function draw(c){
  if(mode!=='play'){display(c);return}
  const r=run
  if(burst){
   const b=burst,x=640+b.x*scale,y=360-b.y*scale,f=clamp(b.age/.857)
   c.save();c.globalAlpha=clamp((1-f)*3)
   if(b.caught){
    const n=b.fly?28:16
    for(let j=0;j<n;j++){
     const a=tau*j/n+.31*f,rad=scale*(2.12+(sin(j*21.16)+1.68)*sqrt(f))
     twinkle(c,x+cos(a)*rad,y+sin(a)*rad+96*f*f,5+10*(1-f),[cream,mint,gold][j%3])
    }
   }
   let msg=b.earned?'Festival win!':!b.caught?'Next hoop!':b.fly?'Firefly!  +1':'Nice!'
   const ty=y>269?y-96-32*f:y+127+28*f
   txt(c,msg,x,ty,b.earned?36:30,b.caught?b.fly?gold:mint:cream,'center','Fat',7,night)
   c.restore()
  }
  // A dotted arc to the next gate is useful on small screens.
  if(r.next&&r.time>.72){
   let dx=(r.next.x-r.x)*scale,dy=(r.y-r.next.y)*scale,d=hypot(dx,dy)
   for(let i=0;i<6&&d>186;i++){
    let f=(i+t*3.1%1)/6,dist=66+(d-133)*f
    const x=640+r.x*scale+dx*dist/d,y=360-r.y*scale+dy*dist/d
    oval(c,x,y,3+f*2.2,3+f*2.2,'#fff4b4ce',0,'#5e333d91',2)
   }
  }
  button(ctx,c,'Exit',22,22,128,61,quit,false,25)
  panel(c,313,20,656,67,'#291834e6','#ffe3a4',33,3)
  oval(c,361,53,16,16,'#64333f',0,gold,4)
  txt(c,r.score>=goal?r.score+'  ✓':r.score+' / '+goal,397,54,29,cream,'left')
  for(let i=0;i<count;i++){
   const x=504+i*12.1
   rect(c,x,44,8,19,i<r.index?(r.markers[i]?gold:'#885167'):'#68536a',4)
  }
  twinkle(c,831,53,16,mint)
  txt(c,r.flies===1?'1 fly':r.flies+' flies',856,55,24,cream,'left')
  panel(c,1082,23,176,60,'#281832e6',gold,29,3)
  txt(c,Math.ceil(r.total-r.time)+'s',1170,54,30,cream)
  if(!ctx.portrait&&r.steady){
   txt(c,'Steady',640,684,26,mint,'center','Fat',6,night)
  }else if(r.time<4.16||r.streak>=2){
   const msg=r.time<4.16?ctx.portrait?'Fly through the gold hoops':ctx.touch?'Drag to fly through gold hoops':'WASD   •   Fly through gold hoops':r.streak+' in a row!'
   txt(c,msg,640,684,26,r.time<4.16?cream:gold,'center','Fat',6,night)
  }
 }
 return {scene,camera,update,draw,steer,portrait,get mode(){return mode},get run(){return run},get goal(){return goal}}
}
