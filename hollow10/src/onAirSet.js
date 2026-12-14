// Hollow Radio • a little bandstand built around the two record decks.
import * as T from 'three'
import {group,box,ball,cyl,rod,ring,gem,bake,label,lights,shadow} from './geo.js'
import {actor} from './actors.js'
const {sin,cos,PI,max,abs}=Math,tau=PI*2
const wine=0x482645,iron=0x291e40,cream=0xffedc5,navy=0x30264e,
  coral=0xef513e,pink=0xf97994,honey=0xffb82f,mint=0x43dbbc
const glow=c=>new T.MeshBasicMaterial({color:c})
function mast(parent,x,y,z,signal){
 const tower=group(parent,x,y,z)
 tower.scale.y=.783
 for(let n=0;n<=6;n++){
  const a=1.48-.19*n,b=a-.19,c=n%2?cream:coral
  const points=[[-1,-1],[-1,1],[1,1],[1,-1]]
  for(let i=0;i<4;i++){
   const [u,v]=points[i],[m,l]=points[(i+1)%4]
   const one=[u*a,n*1.4,v*a],two=[u*b,(n+1)*1.4,v*b]
   rod(tower,one,two,.116,c)
   if(n<6){
    rod(tower,one,[m*b,(n+1)*1.4,l*b],.052,c)
    rod(tower,one,[m*a,n*1.4,l*a],.074,c)
   }
  }
 }
 for(const n of [3,6]){
  const r=1.8-.165*n
  box(tower,0,n*1.4,0,r*2,.21,r*2,wine)
  box(tower,0,n*1.4+.1,0,r*2.12,.094,r*2.12,honey)
  for(let side of [-1,1]){
   rod(tower,[side*r,n*1.4,0],[side*r,n*1.4+.9,0],.057,cream)
   ball(tower,side*r,n*1.4+.91,0,.145,.145,.145,signal)
  }
 }
 rod(tower,[0,9,0],[0,10.65,0],.11,cream)
 ball(tower,0,10.47,0,.32,.32,.32,signal)
 ring(tower,0,10.47,0,.57,.034,signal).rotation.x=0
}
function lightsAndFirs(g,lamps){
 // Festoon lights curve over the stage, well behind the dancers.
 const hue=[cream,honey,pink,mint]
 for(let d of [-1,1]){
  const coord=u=>[d*(.12+12.22*u),4.36+3.25*(1-u)*.36+4.8*u*u,-4.9+5*u]
  for(let i=0;i<16;i++){
   let a=coord(i/16),b=coord((i+1)/16)
   rod(g,a,b,.032,wine)
   let [x,y,z]=a
   rod(g,a,[x,y-.2,z],.033,wine)
   ball(g,x,y-.243,z,.13,.18,.13,lamps[(i+(d+1))%4],8)
  }
  for(let j=0;j<13;j++){
   const x=d*(7.21+(j*7.67)%10),z=-5.35+sin(j*6.95)*6.4
   const k=.73+(1+cos(j*2.47))*.35
   const p=group(g,x,-.5,z)
   p.scale.setScalar(k)
   cyl(p,0,1,0,.22,.32,3.6,0x583451)
   for(let i=0;i<3;i++){
    const r=1.65-.27*i
    cyl(p,0,2+i*1.12,0,0,r,3-i*.13,[0x193a54,0x176368,0x239778][i],8)
    if(j<8)for(let k=0;k<=5;k++){
     const a=PI*(.497+k*.169)
     const x=d*cos(a)*r*.857,y=.86+i*1.12+.047*sin(a*8),z=sin(a)*r*.827
     gem(p,x,y,z,.071,.088,.071,hue[(k+i)%4])
    }
   }
  }
  for(let j=0;j<24;j++){
   const x=d*(4.67+(j%6)*.42),z=1.6+sin(j)*3.9
   gem(g,x,.24,z,.66,.49,.56,j%2?0x298078:0x244e61)
   ball(g,x,.65,z,.148,.155,.149,hue[j%4],7)
  }
 }
 rod(g,[-.12,5.53,-4.9],[.12,5.53,-4.9],.032,wine)
}
// A swivelling ribbon microphone at the left lip of the console.
function microphone(g){
 const mic=group(g,-1.666,1.83,.44)
 cyl(mic,0,.023,0,.131,.141,.076,navy,16)
 rod(mic,[0,.04,0],[0,.73,0],.037,iron)
 rod(mic,[-.092,.49,0],[.458,.933,0],.036,honey)
 ball(mic,0,.559,0,.092,.092,.092,navy)
 const head=group(mic,.502,.915,0);head.rotation.z=.133
 box(head,0,0,0,.298,.401,.246,cream,.082)
 for(let j=-2;j<=2;j++)box(head,0,.057*j,.119,.232,.028,.024,navy,.01)
 box(head,0,0,.141,.04,.278,.021,honey)
 for(let d of [-1,1])ball(head,d*.164,-.018,0,.042,.042,.042,honey)
}
// The inlaid 45 on the apron of the stage peeks out when the crane rises.
function apron(g){
 const v=group(g,0,.063,5.28)
 for(let [r,col,i] of [[1.07,honey,0],[1.01,wine,1],[.891,0x6a4065,2],[.85,wine,3],[.742,0x6a4065,4],[.712,wine,5],[.61,0x6a4065,6],[.57,wine,7],[.47,coral,8],[.337,honey,9],[.128,wine,10]]){
  cyl(v,0,i*.005,0,r,r,.014,col,36)
 }
 for(let d of [-1,1]){
  for(let j=0;j<11;j++){
   const w=.244+abs(sin(j*1.24))*.764
   const x=d*(1.34+j*.21)
   box(v,x,.045,0,.115,.045,w,j%3?0xbc786b:0xe1a679,.02)
  }
 }
}
function booth(scene,g,lamps){
 microphone(g)
 apron(g)
 // Stage, quilted record label, twin turntables and wooden speaker stacks.
 cyl(g,0,-.21,0,8,8,.4,wine,48)
 for(let j=-10;j<=10;j++){
  let x=.65*j
  box(g,x,0,0,.645,.102,Math.sqrt(57-x*x)*2,j%2?0x955567:0x895268)
 }
 for(const [h,r,co] of [[.08,4,0xe39056],[.134,3.88,coral],[.176,3.78,0x9d305a],[.21,3.26,0xe85158],[.23,2.98,0xbf3b59]]){
  cyl(g,0,h,0,r,r,h*.31,co,60)
 }
 for(let j=0;j<30;j++){
  const a=tau*j/30
  box(g,3.56*sin(a),.248,3.56*cos(a),.21,.029,.21,j%2?mint:honey).rotation.y=a+PI/4
 }
 for(const [y,r,c] of [[.27,2.74,wine],[.39,2.54,0xd9663e],[.53,2.35,iron],[.625,2.345,honey],[.694,2.34,0x8c594c]]){
  cyl(g,0,y,-.3,r,r,.138,c,48)
 }
 const decks=[],cones=[],meters=[]
 box(g,0,1.185,.72,3.4,.972,1.07,0x783747,.106)
 box(g,0,1.29,.75,3.51,.664,1.05,coral,.08)
 box(g,0,1.264,1.287,3.274,.573,.041,navy,.048)
 box(g,0,1.71,.72,3.61,.17,1.148,honey,.068)
 box(g,0,1.79,.72,3.49,.107,1.08,iron,.052)
 label(g,'88.7 FM',0,1.26,1.314,1.71,.58,'#fff3ac')
 for(let d of [-1,1]){
  const x=d*.938
  const deck=group(scene,x,1.857,.699)
  cyl(deck,0,0,0,.478,.478,.058,0x0f102b,32)
  for(let i=0;i<3;i++)ring(deck,0,.031,0,.438-i*.057,.009,0x695572)
  cyl(deck,0,.034,0,.207,.207,.03,d<0?mint:coral,22)
  box(deck,.105,.053,0,.089,.008,.044,cream)
  cyl(deck,0,.06,0,.036,.036,.044,cream)
  decks.push(bake(deck))
  cyl(g,x+d*.587,1.9,.935,.12,.12,.102,cream)
  rod(g,[x+d*.587,1.98,.935],[x+d*.32,1.98,.749],.032,cream)
  box(g,x+.298*d,1.968,.694,.082,.072,.138,pink)
  for(let i=0;i<5;i++){
   const meter=box(scene,d*(.929+i*.129),1.245,1.325,.086,1,.015,lamps[i%3])
   meters.push(meter)
   box(g,d*.163,1.874,.371+i*.181,.175,.083,.091,[mint,honey,pink][i%3])
  }
  const speaker=group(g,d*3.075,0,-1.165)
  speaker.rotation.y=-d*.28
  box(speaker,0,1.31,0,1.44,2.41,1.053,0xa14d47,.112)
  box(speaker,0,1.31,.148,1.319,2.282,.938,navy,.099)
  for(let [y,r] of [[.91,.583],[1.953,.389]]){
   const cone=group(scene)
   cone.position.set(3.075*d-.175*d,y,-.549)
   cone.rotation.y=-d*.28
   cyl(cone,0,0,.028,r,r,.136,iron,28).rotation.x=PI*.5
   ring(cone,0,0,.107,r-.05,.057,y<1?honey:mint).rotation.x=0
   cyl(cone,0,0,.099,.28*r,.76*r,.068,0x635473,24).rotation.x=PI*.5
   ball(cone,0,0,.106,r*.36,r*.36,.126,0x2a1d3e)
   cones.push(bake(cone))
  }
 }
 return (beat,kick)=>{
  for(let [i,a] of decks.entries())a.rotation.y=beat*1.83*(i?1:-1)
  for(let a of cones)a.scale.z=1+kick*.69
  for(let [i,m] of meters.entries()){
   const h=.081+kick*.138+.184*abs(sin(i*2.23+beat*2.7))
   m.position.y=1.074+h*.5;m.scale.y=h
  }
 }
}
function party(scene){
 const characters=[
  ['theo',0,.78,-.133,1.21],['pup',-2.65,.27,.83,.853],
  ['cat',2.68,.27,.83,.856],['bear',-4.172,.055,-.11,1.041],
  ['boss',4.113,.055,-.09,1.057],['coon',1.568,.197,3.065,.759],
  ['rat',-1.511,.2,3.029,1.356]
 ]
 const crowd=characters.map(([id,x,y,z,size],j)=>{
  let p=actor(id);scene.add(p)
  const dark=shadow(scene,x,z,.89*size,.56*size,.54,y+.014)
  p.scale.setScalar(size)
  return (t,beat,surge)=>{
   let dj=!j
   const phase=beat-j*.075,w=phase*PI,step=sin(w),side=cos(w)
   const jump=surge*max(0,cos(w*2-.3))*.34
   const height=dj?.056:(.104+jump)
   p.tick(t,.24)
   p.position.set(x+step*(dj?.133:.066),y+height*abs(side),z)
   p.rotation.set(.015,dj?.23*sin(.67*w):-x*.149+.18*side,-step*(dj?.048:.12))
   dark.scale.x=(1.7-.26*jump)*size
   p.parts.head.rotation.set(.037+.132*sin(w*2-.51),.215*step,.061*side)
   for(let d of [-1,1]){
    const arm=p.parts['arm'+d],leg=p.parts['leg'+d]
    if(!arm)continue
    const up=surge*(.71+.29*d)
    const press=dj?max(0,sin(w*.51+1.57*d))*(1-surge):0
    arm.rotation.set(dj?-1.25-.164*d*side-.78*up+.836*press:-.73-.39*d*side-up*.72,0,
       d*(dj?.36+step*.167+up*.91+.276*press:1.22+.65*d*step+.87*up))
    leg.rotation.x=d*step*.33
   }
  }
 })
 return (t,beat,cheer)=>{for(let fn of crowd)fn(t,beat,cheer)}
}
export function concert(scene){
 const g=group(scene),lt=lights(scene)
 lt.sky.color.setHex(0xffdcea);lt.sky.groundColor.setHex(0xb291c9)
 lt.sun.color.setHex(0xffdda8);lt.sun.position.set(-5,8,8)
 lt.rim.color.setHex(0x86eaff);lt.rim.intensity=1.71
 const lamps=[0xffffc4,0xffb734,0xff7090,0x73ffdd].map(glow)
 const signal=glow(0xff604f)
 mast(g,-4.321,-1.16,-8.35,signal)
 lightsAndFirs(g,lamps)
 const mix=booth(scene,g,lamps)
 bake(g)
 const dance=party(scene)
 return (t,beat,cheer,night)=>{
  lt.sky.intensity=2.26-.382*night
  let kick=(1-beat%1)**2
  signal.color.setHex(kick<.4?0xff625b:0xffeab3)
  lt.rim.intensity=1.625+.82*kick+cheer*.53
  mix(beat,kick)
  dance(t,beat,cheer)
 }
}
