// Midnight on the Lower Smoove viaduct. All movement is sampled from shot time.
import * as T from 'three'
import {group,box,ball,cyl,rod,gem,ring,bake,label} from './geo.js'
import {head} from './actors.js'
const {cos,sin,PI}=Math
const ink=0x29213b,iron=0x45405e,slate=0x323b5c,red=0xd93a37,maroon=0x86243a,
 copper=0xce6a39,brass=0xffbd54,cream=0xffe7a6,teal=0x138984
function disc(g,x,y,z,r,d,c,n=20){
 rod(g,[x,y,z-d/2],[x,y,z+d/2],r,c,r,n)
}
function lights(g){
 bake(g);g.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true})})
}
function wheel(p,x,r){
 const g=group(p,x,r,1.067)
 disc(g,0,0,0,r,.212,ink)
 disc(g,0,0,.11,r*.9,.106,brass)
 disc(g,0,0,.172,r*.83,.093,maroon)
 for(let i=0;i<6;i++)box(g,0,0,.207,r*.104,r*1.478,.106,copper).rotation.z=i*PI/6
 disc(g,0,0,.278,r*.347,.149,iron,12)
 disc(g,0,0,.351,r*.197,.103,brass,8)
 return bake(g)
}
function passenger(p,x,y,i,bulb){
 const g=group(p,x,y,.991),bear=i===3
 if(bear){
  let bearHead=head('bear');bearHead.scale.setScalar(1.238);g.add(bearHead)
 }else{
  let brown=[0xa67c77,0x91858f,0xcb8e6c][i]
  for(let a of [-1,1]){
   ball(g,a*.478,.226,-.121,.267,.265,.144,brown)
   ball(g,a*.49,.238,-.047,.207,.193,.088,0xff98a4)
  }
  ball(g,0,-.033,0,.593,.52,.515,brown,14)
  for(let a of [-1,1]){
   ball(g,a*.216,-.083,.487,.066,.1,.042,ink)
   ball(g,a*.216-.018,-.047,.526,.024,.024,.012,cream)
   ball(g,a*.345,-.18,.416,.078,.052,.037,0xff918f)
   box(g,a*.04,-.396,.56,.072,.128,.074,cream,.022)
   ball(g,a*.117,-.259,.494,.177,.114,.127,0xffdfb9)
  }
  ball(g,0,-.173,.589,.113,.071,.089,0xfc7082)
 }
 const h=bear?.492:.322
 ball(g,0,h-.023,0,.53,.316,.562,i===1?red:brass)
 cyl(g,0,h-.097,.05,.597,.624,.099,i===1?maroon:copper,16)
 disc(g,0,h+.031,.536,.146,.142,ink)
 disc(g,0,h+.031,.624,.104,.041,bulb)
 ball(g,.398,-.551,.259,.15,.116,.179,bear?0x865238:0xffc2a9)
 return bake(g)
}
function cave(p){
 const wall=group(p),shine=group(p),drops=group(p)
 let seed=1886
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 box(wall,0,4,-6,24,14,1,0x20203b)
 for(let i=0;i<75;i++){
  let x=rand()*22-11,y=rand()*11
  gem(wall,x,y,-4.82,.66+rand()*2,.69+rand()*2,.89,[0x313252,0x26234b,0x272444,0x453159][i%4])
 }
 // Two ribbons of water, broken up by little moving threads of foam.
 for(let [x,w] of [[-4.432,4.21],[6.081,2.106]]){
  for(let i=0;i<13;i++){
   const u=x+w*(i/12-.5)
   box(wall,u,4,-3.579,w*.091,14,.419,[0x1590a6,0x176c90,0x2699ae,0x1b8399][i%4])
   for(let j=0;j<4;j++)box(drops,u,rand()*10+10*j-12,-3.297,.018+.064*rand(),rand()*1.6,.062,i%2?0x58dbde:0x55b6cb)
  }
 }
 for(let i=-10;i<=10;i++){
  let h=rand()*1.69+1.16
  cyl(wall,i,9.42-h*.5,-2.97,.461+rand()*.442,.029,h,0x2c2144,6)
  gem(wall,i,.371,-2.84,1.594,.763+rand()*.874,1.197,0x232443)
 }
 for(let [x,h,y,z,pink] of [[-8.04,5.721,.53,-2.082,1],[-1.026,4.842,.58,-2,0],[3.487,2.988,.465,-2.17,1],[8.511,5.906,.533,-1.438,0],[-8.13,3.372,-.74,3.347,0],[8.591,3.233,-.51,3.583,1]]){
  for(let j=-1;j<=1;j++){
   const g=group(shine,x+j*.522,y,z+.277*Math.abs(j)),d=j===0?h:.67*h,r=d*.103
   g.rotation.z=-j*.236+.104
   cyl(g,0,d*.414,0,r,r*1.198,d*.836,pink?0x995dd4:0x258cae,5)
   cyl(g,0,d*.913,0,0,r,d*.174,pink?0xffacca:0x76fff3,5)
   cyl(g,r*.377,d*.516,r*.881,.08*r,.216*r,d*.593,pink?0xff86d6:0x49dede,4)
  }
 }
 // Cable lights are suspended behind the train and steam plume.
 let prev
 for(let i=-13;i<=13;i++){
  let x=i*.748,y=7.547+.59*cos(x*.7)
  if(prev)rod(wall,prev,[x,y,-2.021],.031,ink)
  prev=[x,y,-2.021]
  cyl(wall,x,y-.057,-2.021,.064,.088,.126,ink)
  ball(shine,x,y-.219,-2.021,.095,.132,.097,i%3?0xffdb91:0xff8b62)
 }
 for(let i=-3;i<=3;i++){
  let x=i*3.416
  box(wall,x,-.13,0,.56,2.504,3.088,0x683641)
  for(let a of [-1,1])rod(wall,[x,-.226,1.569],[x+a*1.619,.945,1.569],.193,copper)
  box(wall,x,.742,1.543,.814,.692,.209,iron,.053)
  disc(shine,x,.702,1.682,.121,.128,brass)
 }
 box(wall,0,1.052,0,21,.345,3.296,0x773d3b)
 box(wall,0,1.194,0,21,.123,3.306,copper)
 for(let i=-17;i<=17;i++)box(wall,i*.592,1.324,0,.422,.169,3.136,0x8f4940)
 for(let a of [-1,1])box(wall,0,1.478,1.118*a,22,.151,.228,iron)
 bake(wall);lights(shine);lights(drops)
 return drops
}
export function arrive(scene){
 const root=group(scene,100),drops=cave(root)
 root.visible=false
 const train=group(root,0,1.552,0),body=group(train),shine=group(train)
 const lamp=new T.MeshBasicMaterial({color:0xffedaf})
 const riders=[],wheels=[],arms=[]
 for(let [x,w] of [[3.611,7.132],[-4.316,7.725]]){
  box(body,x,1.191,0,w,.542,2.182,ink,.131)
  box(body,x,1.447,0,w+.151,.127,2.349,brass,.046)
  box(body,x,1.271,0,w+.091,.127,2.289,red)
 }
 box(body,-.295,.932,0,1.36,.178,1.421,iron)
 for(let x of [1.292,3.022,4.752])wheels.push(wheel(train,x,.809))
 for(let x of [6.524,-1.592,-2.838,-5.793,-7.035])wheels.push(wheel(train,x,.594))
 const crank=group(train)
 box(crank,3.022,.809,1.474,3.452,.161,.09,0xc6b19b)
 for(let x of [1.292,3.022,4.752])disc(crank,x,.809,1.529,.171,.131,brass,10)
 bake(crank)
 // Brass-banded fire tube and the red cabin.
 rod(body,[2.012,2.338,0],[6.77,2.338,0],.952,slate,.952,22)
 for(let x of [2.664,3.116,4.86,6.323,6.743])rod(body,[x,2.338,0],[x+.112,2.338,0],.998,brass,.998,22)
 for(let y of [1.742,2.845])rod(body,[2.223,y,.942],[6.706,y,.942],.052,copper)
 box(body,4.038,2.341,1.036,1.642,.846,.214,brass,.104)
 box(body,4.038,2.341,1.141,1.492,.703,.105,maroon,.048)
 label(train,'1886',4.038,2.341,1.205,1.4,.86,'#ffe59e')
 cyl(body,5.839,3.878,0,.387,.291,1.385,ink)
 cyl(body,5.839,4.229,0,.627,.316,.477,ink)
 cyl(body,5.839,4.537,0,.644,.644,.184,brass)
 cyl(body,5.839,3.348,0,.442,.549,.176,copper)
 ball(body,4.396,3.354,0,.456,.471,.46,copper)
 cyl(body,4.396,3.382,0,.497,.497,.116,brass)
 cyl(body,3.455,3.583,0,.092,.123,.773,copper)
 cyl(body,3.455,3.95,0,.181,.144,.255,brass)
 rod(body,[6.706,2.625,0],[7.226,2.625,0],.465,copper,.486)
 ball(shine,7.24,2.625,0,.233,.404,.394,0xffee91)
 for(let j=0;j<5;j++)rod(body,[6.684,1.47,j*.516-1.033],[7.65,.294,j*.516-1.033],.092,red)
 box(body,7.659,.312,0,.127,.166,2.211,brass)
 // Open windows, a waving crew, and lanterns at each coach end.
 for(let [x,w,c] of [[1.428,2.593,red],[-4.352,7.48,teal]]){
  box(body,x,2.744,-.497,w,2.522,1.238,c,.066)
  box(body,x,2.993,.206,w-.332,1.864,.177,maroon)
  box(shine,x,3.025,.336,w-.502,1.741,.104,0xffc96c)
  box(body,x,1.926,.696,w,.882,.812,c,.068)
  for(let y of [1.601,2.362,3.974])box(body,x,y,1.078,w+.092,.116,.234,brass,.044)
  for(let a of [-1,1]){
   box(body,x+a*(w*.5-.156),3.169,.913,.315,1.691,.393,c)
   cyl(body,x+a*(w*.5-.16),2.003,1.194,.097,.126,.479,ink,8)
   ball(shine,x+a*(w*.5-.16),2.008,1.252,.121,.168,.133,0xffed93)
  }
  box(body,x,4.174,0,w+.455,.443,2.703,ink,.187)
  box(body,x,4.261,0,w+.271,.293,2.519,slate,.121)
  box(body,x,4.013,0,w+.541,.089,2.764,copper,.044)
 }
 for(let x of [-5.514,-3.169])box(body,x,3.19,.922,.186,1.737,.434,teal)
 for(let [i,x] of [-6.701,-4.342,-2.041,1.419].entries()){
  riders.push(passenger(train,x,2.941,i,lamp))
  const arm=group(train,x-.297,2.523,1.37),fur=i===3?0x865238:0xffc2a9
  const jacket=i===3?red:teal
  ball(body,x,2.453,.984,.489,.304,.286,jacket)
  ball(arm,0,0,0,.119,.119,.116,jacket)
  rod(arm,[0,0,0],[0,.329,0],.116,jacket,.123)
  ball(arm,0,.396,0,.151,.164,.136,fur)
  for(let k=-1;k<=1;k++)ball(arm,k*.094,.512-.041*Math.abs(k),.025,.061,.084,.082,fur,8)
  ball(arm,0,.389,.113,.084,.071,.035,i===3?0xba8366:0xff9097)
  arms.push(bake(arm))
  for(let j=-1;j<=1;j++)box(body,x+j*.451,1.976,1.121,.323,.264,.047,i===3?maroon:0x10636b,.023)
 }
 bake(body);lights(shine)
 const steam=Array.from({length:13},(_,i)=>{
  let g=group(root),c=i%2?0xdacdd4:0xf2e4df
  ball(g,0,0,0,1.166,.785,.835,c,10)
  ball(g,-.452,.311,.13,.633,.571,.656,c,8)
  ball(g,.556,-.317,.135,.796,.662,.596,c,8)
  return bake(g)
 })
 const cv=document.createElement('canvas')
 cv.width=cv.height=128
 const ctx=cv.getContext('2d'),flare=ctx.createRadialGradient(64,64,0,64,64,64)
 flare.addColorStop(0,'#fff');flare.addColorStop(.25,'#ffffff89');flare.addColorStop(.55,'#ffffff27');flare.addColorStop(1,'#ffffff00')
 ctx.fillStyle=flare;ctx.fillRect(0,0,128,128)
 const glow=new T.CanvasTexture(cv)
 function halo(p,x,y,z,color,r){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.58}))
  sprite.position.set(x,y,z);sprite.scale.set(r,r,1);p.add(sprite)
 }
 halo(train,7.344,2.606,.681,0xffbf5a,2.73)
 halo(root,-8.46,6.162,-.557,0xff6699,3.268)
 halo(root,8.107,6.147,-.557,0x72ffff,3.378)
 halo(root,-1.607,5.125,-.884,0x56f6fb,3.215)
 const whistle=ring(root,0,0,0,.468,.051,lamp)
 const sparks=group(root)
 for(let j=0;j<45;j++)gem(sparks,8.97*sin(j*147),4.147+3.324*cos(j*2.254),1.874,.024,.041,.024,0xffd889)
 lights(sparks)
 const offset=t=>-14.2*Math.max(0,1-t/2.7)**1.72
 return t=>{
  root.visible=t>=0&&t<=3.6
  if(!root.visible)return
  drops.position.y=-4.099*t
  sparks.position.y=.44*sin(t*1.535)
  const x=train.position.x=offset(t),phi=-x/.809
  wheels.forEach((w,i)=>w.rotation.z=i<3?phi:-x/.594)
  crank.position.set(.339*cos(phi),.339*sin(phi),0)
  riders.forEach((m,i)=>{
   m.position.y=2.952+.041*sin(t*8+i*2)
   m.rotation.y=.124+.294*sin(i+t*2.521)
   m.rotation.z=.063*cos(i+t*5.11)
   let wave=Math.min(1,Math.max(0,(t-1.46-i*.141)*2))
   arms[i].rotation.z=1.669+wave*(-.858+.422*sin(i*1.426+t*13.191))
   arms[i].position.y=2.505+.037*sin(i+t*3)
  })
  steam.forEach((m,i)=>{
   const age=(t+i*.124)%1.612
   m.position.set(5.839+offset(t-age)-age,6.152+age*1.727,-.128+.12*sin(age*7))
   m.rotation.z=.433*sin(i*2+age*2)
   m.scale.setScalar((.133+.442*age)*Math.min(1,(1.612-age)*2.627))
  })
  const a=t-2.45
  whistle.visible=a>0&&a<.896
  whistle.position.set(x+3.455,5.673+a*2.73,0)
  whistle.scale.setScalar(.223+1.411*a)
  whistle.rotation.x=-1.183+a*.621
 }
}
