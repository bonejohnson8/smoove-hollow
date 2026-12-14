// Field-guide order also identifies each species in a save. Append new entries.
import * as T from 'three'
import {group,ball,gem,rod,cyl,ring,bake} from './geo.js'
export const bugs=[
 ['Butterbell','home','butterfly','#ffac35','Taps the porch bell with one wing, then hides.'],
 ['Soot Stag','mine','stag','#7296ff','Carries a lump of coal to work so it can look busy.'],
 ['Blue Skipper','fish','darter','#45dcff','The only thing at the lake faster than a fish story.'],
 ['Wishlight','light','firefly','#ffe15c','The keeper pays it to cover his lunch break.'],
 ['Jam Jar','diner','ladybug','#ff5269','Has never paid for pie in its life.'],
 ['Mint Darter','falls','darter','#70ffd0','Practices flying upstream in the shower.'],
 ['Gold Rush','hall','stag','#ffd66d','Opal has catalogued this beetle as a nugget twice.'],
 ['Luna Lace','wheel','moth','#aaf4c5','Rides the wheel all night on a single ticket.'],
 ['Punch Bug','clock','ladybug','#ff8260','Has six little boots and six separate time cards.'],
 ['Furnace Fly','foundry','bee','#ff9655','Delivers warm honey directly to the breakfast shift.'],
 ['Velvet Bow','stage','butterfly','#fc79bf','Bows to an empty room just in case.'],
 ['Ghost Lamp','lift','firefly','#73fff7','Always presses the button for a floor that is missing.'],
 ['Pop Bee','popcorn','bee','#ffce49','Pollinates the butter pump at the concession stand.'],
 ['Ticket Tail','cinema','butterfly','#6bc9ff','Keeps the stubs from every movie it sneaks into.'],
 ['Brass Horn','smith','stag','#f5b252','Rings like a tiny bell whenever Gus sneezes.'],
 ['Marquee Moth','cinema','moth','#d996ff','Spends all night trying to hug the letter O.']
].map(([name,site,kind,color,note],i)=>({name,site,kind,color,note,night:i%4===3}))

const {sin,cos,PI}=Math
const ink=0x302040,cream=0xfff2c8,white=0xfff9ec,gold=0xffbb40
const accents=[0xff6338,0x463d8f,0x1d77c9,0xff922d,0xb92d5d,0x208586,0xd66023,0x138987,0x63387b,0xcd321f,0x912165,0x447ded,0xe87731,0x3853b0,0x9d3e26,0x673990]
let haloMap
export function halo(color,opacity=.5){
 if(!haloMap){
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
  for(const [a,b] of [[0,'#fff'],[.31,'#ffffffa4'],[.62,'#ffffff33'],[1,'#fff0']])g.addColorStop(a,b)
  c.fillStyle=g;c.fillRect(0,0,64,64)
  haloMap=new T.CanvasTexture(cv);haloMap.userData.shared=true
 }
 const h=new T.Sprite(new T.SpriteMaterial({map:haloMap,opacity,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 return h
}
function bead(g,x,y,z,r,c){return ball(g,x,y,z,r,r,r,c,8)}
function pin(g,x,y,z,r,c){return ball(g,x,y,z,r,r,.018,c,10)}
function jewel(g,x,y,z,r,c){return gem(g,x,y,z,r*.79,r,.036,c)}
function petal(g,x,y,z,w,h,col,angle=0){
 let o=ball(g,x,y,z,w,h,.058,col,12);o.rotation.z=angle;return o
}
// A curved velvet rim and a second, smaller lobe leave room for the eye spots.
function velvet(w,base,accent,id){
 const moth=bugs[id].kind==='moth',sky=id===13
 const tilt=moth?-.39:sky?-.26:-.57
 let width=moth?.36:.327
 petal(w,.437,.25,0,width,.523,ink,tilt)
 petal(w,.437,.25,.027,width-.048,.48,accent,tilt)
 petal(w,.413,.194,.058,width-.091,.39,base,tilt)
 petal(w,.421,-.201,.064,.338,.309,ink,.2)
 petal(w,.411,-.198,.089,.297,.261,base,.2)
 if(moth||sky){
  petal(w,.591,-.489,.052,.106,.316,ink,.31)
  petal(w,.588,-.47,.076,.075,.273,accent,.31)
  jewel(w,.665,-.675,.125,.063,cream)
 }
 pin(w,.491,-.221,.146,.151,accent)
 pin(w,.491,-.221,.159,.103,cream)
 pin(w,.491,-.221,.178,.061,ink)
 pin(w,.47,-.192,.194,.028,white)
 if(moth){
  pin(w,.484,.276,.12,.141,cream)
  pin(w,.531,.32,.142,.116,base)
 }else{
  for(let j=0;j<3;j++){
   let a=.26+j*.49
   rod(w,[.134,.05,.13],[.131+.477*cos(a),.04+.465*sin(a),.13],.013,accent,.009)
  }
  if(sky)for(let i=0;i<3;i++)jewel(w,.552,.312+i*.101,.145,.039,white)
 }
 for(let j=0;j<4;j++)pin(w,.338+.126*j,.552+.016*sin(j*2)-j*j*.016,.111,j%2?.042:.032,cream)
}
function wing(w,base,accent,id,kind){
 if(kind==='butterfly'||kind==='moth')velvet(w,base,accent,id)
 else if(kind==='darter'){
  for(let a of [-1,1]){
   const tilt=a*.304
   petal(w,.471,a*.161,0,.459,.124,accent,tilt)
   petal(w,.47,a*.161,.04,.41,.092,base,tilt)
   petal(w,.564,a*.191,.067,.27,.054,0xd0ffff,tilt)
   pin(w,.808,.283*a,.105,.047,accent)
  }
 }else if(kind==='stag'||kind==='ladybug'||kind==='firefly'){
  const wide=kind==='firefly'?.209:.248
  petal(w,.211,-.204,0,wide,.419,ink,.245)
  petal(w,.198,-.202,.057,wide-.03,.386,base,.245)
  petal(w,.274,-.242,.09,wide*.61,.312,accent,.245)
  if(kind==='ladybug'){
   for(let [x,y,r] of [[.176,-.111,.079],[.32,-.272,.06],[.182,-.411,.066]])pin(w,x,y,.166,r,ink)
   if(id===8)jewel(w,.234,-.271,.174,.063,cream)
  }else{
   for(let j=0;j<2;j++)petal(w,.221+j*.103,-.201-j*.02,.14,.014,.265-j*.073,base,.235)
   jewel(w,.27,-.235,.176,.073,cream)
  }
  pin(w,.305,-.064,.142,.032,white)
 }else{
  for(let a of [0,1]){
   let x=.378+a*.047,y=.048-a*.21
   petal(w,x,y,.00,.143,.315,accent,a?-1.21:-.86)
   petal(w,x,y,.034,.117,.286,0x9de1ff,a?-1.21:-.86)
   pin(w,x+.122,y+.088,.105,.054,white)
  }
 }
}
function build(i){
 const {kind,color,night}=bugs[i],base=parseInt(color.slice(1),16),accent=accents[i]
 const root=group(),body=group(root),stag=kind==='stag',bee=kind==='bee',long=kind==='darter',lamp=kind==='firefly'
 const y=long?.237:.252
 const dark=i===6?0x783525:ink
 if(long){
  for(let j=0;j<7;j++)bead(body,0,.144-j*.126,-.082,.105-j*.007,j%2?base:accent)
  bead(body,0,-.684,-.08,.064,gold)
 }else if(bee){
  ball(body,0,-.106,.032,.277,.426,.221,ink)
  for(let j=-1;j<=1;j++)ball(body,0,-.163+.191*j,.041,j<0?.209:.282,.103,j<0?.174:.231,base)
  cyl(body,0,-.544,.032,.05,0,.156,ink)
 }else if(lamp){
  ball(body,0,-.045,-.037,.244,.276,.188,dark)
  ball(body,0,-.399,.029,.273,.309,.236,accent)
  ball(body,0,-.421,.066,.24,.243,.247,base)
  pin(body,0,-.429,.313,.108,cream)
 }else{
  ball(body,0,-.173,.024,stag||kind==='ladybug'?.334:.137,.41,.13,dark)
  if(!stag&&kind!=='ladybug')for(let j=0;j<3;j++)ball(body,0,-.129-j*.144,.032,.14-j*.011,.094,.136,j%2?accent:base)
 }
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   let yd=-.023-.153*j,xd=(stag||kind==='ladybug')?.446:.244
   rod(body,[0,yd-.044,-.099],[xd*side,yd+.054,-.099],.023,dark)
   rod(body,[xd*side,yd+.054,-.099],[side*(xd+.055),yd-.056,-.114],.023,dark)
   bead(body,side*(xd+.055),yd-.056,-.114,.037,dark)
  }
  if(stag){
   const c=i===1?0x9688ec:gold
   if(i!==14){
    rod(body,[.14*side,y+.1,.047],[.338*side,.597,.061],.073,c,.059)
    rod(body,[.338*side,.597,.061],[.213*side,.747,.104],.06,c,.017)
    rod(body,[.302*side,.538,.099],[.15*side,.628,.119],.04,c,.021)
   }else{
    rod(body,[.144*side,.42,.111],[.281*side,.584,.137],.057,accent,.025)
    bead(body,.271*side,.584,.139,.063,base)
   }
  }else if(!long){
   rod(body,[.073*side,.293,.1],[.251*side,.628,.131],kind==='moth'?.035:.021,dark)
   bead(body,.251*side,.628,.132,.051,base)
   if(kind==='moth')for(let j=0;j<5;j++){
    let a=.129+.023*j,b=.411+.044*j
    rod(body,[side*a,b,.115],[side*(a+.096),b+.021,.115],.019,cream,.006)
   }
  }
 }
 if(i===14){
  rod(body,[0,.398,.113],[0,.834,.081],.087,gold,.023)
  rod(body,[0,.717,.086],[0,.782,.224],.047,gold,.01)
 }
 const rad=long?.179:bee?.288:stag?.315:kind==='butterfly'||kind==='moth'?.191:.249
 ball(body,0,y,.131,rad,rad*.85,rad*.78,dark,12)
 if(kind==='moth')ball(body,0,.048,.178,.166,.106,.109,cream,10)
 for(let a of [-1,1]){
  let x=long?.155:rad*.483,z=rad*.635+.151
  if(long)bead(body,a*x,y+.018,z-.125,.151,accent)
  pin(body,x*a,y+.018,z,long?.096:rad*.197,long?cream:0x171326)
  if(long)pin(body,x*a,y+.018,z+.017,.066,ink)
  pin(body,x*a-.012,y+.039,z+.021,.024,white)
  pin(body,x*a*1.25,y-.059,z+.008,long?.031:rad*.133,0xff8e8b)
 }
 if(!long)for(let a of [-1,1])rod(body,[a*.041,y-.035,rad*.781+.137],[0,y-.055,rad*.783+.142],.011,cream)
 if(i===12){
  for(let j=-1;j<=1;j++)bead(body,.118*j,.468-.032*Math.abs(j),.215,.091,0xffeb9e)
  bead(body,0,.521,.172,.089,cream)
 }
 if(i===8){
  ring(body,0,.527,.126,.106,.022,gold).rotation.x=0
  pin(body,0,.527,.141,.091,cream)
  for(let [x,d] of [[.041,.028],[0,.071]])rod(body,[0,.527,.167],[x,.527+d,.167],.011,ink)
 }
 bake(body)
 for(const d of [-1,1]){
  const w=group(root,0,long?.114:0,stag||kind==='ladybug'?.203:lamp?-.119:-.069)
  wing(w,base,accent,i,kind);bake(w);w.scale.x=d
 }
 root.traverse(v=>{if(v.isMesh)v.geometry.userData.shared=true})
 return root
}
const models=[]
export function insect(i){
 const {kind,color,night}=bugs[i]
 const r=(models[i]??=build(i)).clone()
 const [body,left,right]=r.children
 const beetle=kind==='stag'||kind==='ladybug',lamp=kind==='firefly'
 let glow
 if(night){
  glow=halo(color,.47);glow.position.set(0,lamp?-.34:0,-.13)
  r.add(glow)
 }
 r.tick=t=>{
  const beat=.5+.5*sin(t*(beetle?6.4:lamp?17:kind==='darter'?31:kind==='bee'?24:11)+i)
  const angle=beetle?.021+.23*beat:lamp?.52+.38*beat:-.17+1.06*beat
  left.rotation.y=-angle;right.rotation.y=angle
  left.rotation.z=-(beetle?.12+.26*beat:lamp?.61+.24*beat:.04*beat)
  right.rotation.z=-left.rotation.z
  body.rotation.z=.032*sin(t*4+i)
  if(glow){let f=2.11+.394*sin(t*3);glow.scale.set(f,f,1)}
 }
 r.tick(0)
 return r
}
