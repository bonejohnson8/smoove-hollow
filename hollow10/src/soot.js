import * as T from 'three'
import {group,ball,box,ring,cyl,rod,mat,shadow,bake} from './geo.js'

// Every part pivots independently. Bake one set of rigid parts per species,
// then share those buffers across the whole flock, including later visits.
const models=[],ink=0x251831,coal=0x322746,glaze=0x4d426a,brass=0xc66937,
 gold=0xffb535,cream=0xffefb3,blush=0xff6e63,cherry=0xea4134
const {sin,cos,PI}=Math
function part(parent,name,x=0,y=0,z=0) {
 const p=group(parent,x,y,z);p.name=name;return p
}
function seal(g){bake(g);return g}
// Short, tapered, curved tufts. Each row specifies the centre and two radii.
function tuft(parent,c,rows) {
 let v=[],indices=[]
 for(let i=0;i<rows.length;i++){
  let [x,y,z,r,d=r]=rows[i]
  for(let a=0;a<10;a++){
   let t=PI*a/5
   v.push(x+r*cos(t),y,z+d*sin(t))
   if(i){
    let b=(i-1)*10+a,n=(i-1)*10+(a+1)%10
    indices.push(b,b+10,n,n,b+10,n+10)
   }
  }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals()
 parent.add(new T.Mesh(g,mat(c)))
}
function enamel(g,x,y,z,points,c,t=.017){
 let s=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)))
 let obj=new T.Mesh(new T.ExtrudeGeometry(s,{depth:t,bevelThickness:t,bevelSize:t,bevelSegments:2}),mat(c))
 obj.position.set(x,y,z);g.add(obj);return obj
}
function diamond(g,x,y,z,w,h,c,t=.01){return enamel(g,x,y,z,[[0,h],[-w,0],[0,-h],[w,0]],c,t)}
function dot(g,x,y,z,r,c){return ball(g,x,y,z,r,r,r,c,9)}
function boots(parent,x,r,large){
 for(let i of [-1,1]){
  const p=part(parent,'leg'+i,i*x,r*.72,0)
  ball(p,0,0,.036,r*.92,r*.72,r*1.14,large?ink:brass,12)
  ball(p,0,r*.08,r*.38,r*.9,r*.63,r*.9,large?coal:gold,12)
  if(large){
   cyl(p,0,.165,0,.305,.265,.2,brass,14)
   ring(p,0,.085,0,.275,.041,gold)
   for(let j of [-1,0,1])ball(p,j*.154,-.058,.346-.04*Math.abs(j),.093,.108,.127,glaze)
  }
  seal(p)
 }
}

function sprout(){
 const r=group(),p=part(r,'body',0,.637),b=group(p)
 ball(b,0,0,0,.536,.532,.52,coal,17)
 for(let k=0;k<10;k++){
  let a=k*PI/5,t=.423+.036*cos(3*a)
  ball(b,sin(a)*t,cos(a)*t,.036,.186,.179,.217,k%3?0x40355a:glaze)
 }
 for(let i of [-1,1]){
  ball(b,i*.435,-.22,.195,.143,.122,.154,ink)
  ball(b,i*.443,-.222,.23,.129,.109,.146,glaze)
  ball(b,i*.35,-.075,.39,.094,.054,.046,blush).rotation.y=.52*i
  dot(b,i*.329,-.063,.435,.017,cream)
  dot(b,i*.2,-.035,-.476,.061,gold)
  dot(b,i*.1,.072,-.51,.043,cream)
 }
 ball(b,0,-.103,.512,.079,.095,.036,0x130e22)
 ball(b,0,-.133,.541,.051,.036,.013,blush)
 diamond(b,0,.334,.403,.049,.084,gold)
 seal(b)
 const e=part(p,'eyes',0,.057,.457)
 for(let i of [-1,1]){
  ball(e,i*.177,0,0,.134,.17,.078,0xfff8cf,14).rotation.y=i*.3
  ball(e,i*.153,-.015,.056,.073,.104,.044,0x1a1230,12)
  dot(e,i*.153-.02,.034,.097,.03,0xffffff)
 }
 seal(e)
 const leaves=part(p,'leaves',0,.39,-.01)
 for(let i of [-1,1]){
  const q=group(leaves,i*.093,0,0)
  q.rotation.z=-i*.297
  tuft(q,0x2ac28a,[[0,0,0,.015],[0,.1,0,.076,.043],[i*.025,.23,0,.147,.075],[i*.092,.357,0,.143,.078],[i*.172,.458,-.022,.086,.052],[i*.224,.536,-.047,.002]])
  rod(q,[0,.073,.036],[i*.022,.236,.08],.018,0xc9fc86,.016)
  rod(q,[i*.022,.236,.08],[i*.155,.457,.035],.016,0xc9fc86,.001)
  tuft(q,0xcafb73,[[i*-.05,.339,.045,.001],[i*.026,.416,.028,.053,.028],[i*.125,.486,-.012,.076,.031],[i*.22,.536,-.043,.002]])
 }
 seal(leaves);boots(r,.204,.185,false)
 return r
}

function lantern(){
 const r=group(),p=part(r,'body',0,1.03),b=group(p)
 // Lavender velvet, amber pollen ruff, curled feelers and a firefly tail.
 ball(b,0,-.231,-.05,.205,.311,.192,0x702c71,13)
 for(let j=0;j<3;j++)ring(b,0,-.242-j*.084,-.05,.178-j*.018,.023,j===1?0xcd4589:gold)
 ball(b,0,.085,.046,.353,.301,.311,0x442255,15)
 for(let i of [-1,1]){
  for(let k=0;k<3;k++)dot(b,i*(.034+k*.094),-.15+k*.016,.154-k*.027,.107,k===2?gold:cream)
  ball(b,i*.228,.017,.269,.069,.033,.046,blush).rotation.y=i*.5
  rod(b,[i*.105,.298,.056],[i*.177,.475,.037],.024,brass)
  rod(b,[i*.177,.475,.037],[i*.275,.509,.051],.024,gold)
  rod(b,[i*.004,.007,.358],[i*.044,.026,.355],.013,blush)
  dot(b,i*.121,-.308,.089,.053,cherry)
 }
 tuft(b,blush,[[0,.251,.228,.04],[0,.341,.137,.098,.071],[.02,.403,.106,.065],[.085,.443,.105,.001]])
 seal(b)
 const e=part(p,'eyes',0,.127,.302)
 for(let i of [-1,1]){
  ball(e,i*.128,0,0,.092,.126,.063,0x97fff1,13)
  ball(e,i*.127,.017,.031,.059,.093,.053,ink)
  dot(e,i*.124-.011,.049,.074,.023,0xffffff)
 }
 seal(e)
 const light=part(p,'light')
 for(let i of [-1,1])dot(light,i*.286,.511,.05,.07,0xffca42)
 ball(light,0,-.485,-.052,.12,.158,.119,0xffbc30)
 seal(light)
 for(let i of [-1,1]){
  const wing=part(p,'wing'+i,.172*i,-.012,-.103),w=group(wing)
  w.scale.x=i
  ball(w,.218,-.159,-.017,.207,.282,.069,0x653881,14).rotation.z=.55
  ball(w,.226,-.151,.018,.161,.235,.053,0xe6549e,14).rotation.z=.55
  dot(w,.302,-.287,.047,.052,cream)
  const shell=[[0,.013],[.05,.211],[.178,.366],[.371,.45],[.552,.486],[.598,.371],[.575,.17],[.528,.042],[.438,-.044],[.27,-.091],[.104,-.066]]
  for(let k=0;k<2;k++){
   let u=k?.855:1
   enamel(w,.047*k,.008*k,.052*k,shell.map(([x,y])=>[x*u,y*u]),k?0xbc71f3:0x57256e,.019)
  }
  ball(w,.365,.163,.093,.131,.192,.054,0x83369c,13).rotation.z=-.72
  diamond(w,.364,.16,.144,.068,.126,0xffe281).rotation.z=-.72
  dot(w,.512,.336,.101,.033,cream)
  dot(w,.501,.24,.102,.017,cream)
  seal(wing)
 }
 return r
}

function kiln(){
 const r=group(),p=part(r,'body',0,1.326,-.05),b=group(p)
 ball(b,0,0,0,1.084,1.012,1.014,0x463350,22)
 cyl(b,0,.011,0,1.062,1.027,.48,coal,24)
 for(let i of [-1,1]){
  ring(b,0,i*.262,0,1.012,.06,ink)
  ring(b,0,i*.266,0,1.016,.021,brass)
  ring(b,0,i*.703,0,.731,.123,brass)
  ring(b,0,i*.743,0,.738,.066,gold)
  for(let j=0;j<5;j++){
   let a=i*(1.308+j*.39)
   dot(b,1.043*sin(a),0,1.043*cos(a),.071,brass)
  }
  let cheek=ball(b,i*.65,-.061,.725,.187,.093,.132,cherry)
  cheek.rotation.y=i*.68
  dot(b,i*.73,.142,.716,.068,glaze)
  // Scorched ash handles.
  let handle=ring(b,i*.943,.358,0,.266,.092,brass)
  handle.rotation.x=0
  dot(b,i*1.2,.382,.023,.11,gold)
 }
 cyl(b,0,.847,0,.701,.621,.228,ink,24)
 ring(b,0,.766,0,.636,.041,cream)
 cyl(b,0,1.013,0,.762,.676,.171,gold,24)
 ring(b,0,.936,0,.689,.069,brass)
 ring(b,0,1.072,0,.701,.052,cream)
 cyl(b,0,1.085,0,.641,.641,.015,0xcf3027,24)
 for(let k=0;k<7;k++){
  let a=2*PI*k/7
  const q=group(b,sin(a)*.684,1.018,cos(a)*.684);q.rotation.y=a
  const h=k?.406:.566
  enamel(q,0,0,0,[[-.301,0],[.301,0],[.154,h*.56],[0,h],[-.154,h*.56]],gold,.041)
  dot(q,0,h,.056,.092,cream)
  diamond(q,0,h*.43,.088,.078,.097,k?cherry:0x20bd9b,.02)
 }
 // Arch and iron grate of the oven door.
 ball(b,0,-.329,.921,.504,.376,.152,brass,19)
 ball(b,0,-.319,.956,.463,.349,.143,ink,19)
 box(b,0,-.579,1.01,.866,.091,.155,brass,.04)
 for(let i of [-1,0,1])box(b,i*.21,-.362,1.122,.058,.451,.055,ink,.026)
 for(let i of [-1,1]){
  let eye=ball(b,i*.383,.283,.914,.291,.257,.154,ink,17)
  eye.rotation.y=i*.317
  diamond(b,i*.621,.564,.57,.048,.062,gold)
 }
 seal(b)
 let e=part(p,'eyes',0,.245,1.005)
 for(let i of [-1,1]){
  ball(e,i*.395,0,0,.199,.19,.091,0xffba32,15).rotation.y=i*.33
  ball(e,i*.352,-.005,.069,.093,.137,.056,0x2c1231,14)
  dot(e,i*.319,.032,.118,.041,cream)
 }
 seal(e)
 const brows=part(p,'brows',0,.293,1.11)
 for(let i of [-1,1]){
  let q=group(brows);q.scale.x=i
  const brow=enamel(q,0,0,0,[[.047,.04],[.458,.235],[.806,.281],[.651,.139],[.685,.092],[.353,.053],[.104,-.062]],gold,.03)
  brow.rotation.y=.282
 }
 seal(brows)
 const light=part(p,'light')
 ball(light,0,-.326,1.028,.411,.267,.075,0xfb5028,17)
 ball(light,0,-.432,1.063,.33,.134,.046,0xffcf40,14)
 for(let i of [-1,1]){
  dot(light,i*.682,-.053,.846,.044,0xffac61)
  const back=group(light,0,0,-1.037)
  diamond(back,i*.272,.438,.132,.089,.135,0xf86b37).rotation.x=.418
 }
 seal(light)
 const fire=part(p,'fire',0,1.047,0)
 tuft(fire,0xff4e23,[[0,0,0,.521],[0,.327,0,.508],[-.082,.599,0,.36],[-.139,.711,0,.245],[-.122,.831,0,.166],[.065,1.068,0,.001]])
 tuft(fire,0xffb729,[[0,.022,.302,.335,.261],[.063,.277,.394,.343,.208],[.138,.46,.339,.202,.148],[.124,.642,.29,.103,.076],[.174,.82,.21,.001]])
 tuft(fire,0xffefa0,[[0,.044,.467,.102],[0,.277,.515,.149,.117],[-.029,.468,.46,.096],[-.052,.639,.384,.003]])
 for(let i of [-1,1])tuft(fire,0xff8622,[[i*.373,.04,0,.182],[i*.432,.261,0,.168],[i*.392,.466,0,.14],[i*.522,.692,0,.003]])
 seal(fire)
 // When the kiln is stoked halfway through the fight its handles catch fire.
 // The shoulder flames stay clear of the eyes, including while winding up.
 const flare=part(p,'flare',0,.405,.02)
 for(let i of [-1,1]){
  tuft(flare,0xff4420,[[i*1.193,-.091,0,.041],[i*1.169,.016,0,.163],[i*1.22,.21,-.027,.189],[i*1.177,.372,-.021,.13],[i*1.186,.528,0,.09],[i*1.356,.766,.03,.003]])
  tuft(flare,0xffce44,[[i*1.19,-.04,.091,.05],[i*1.194,.088,.125,.132],[i*1.268,.217,.082,.094],[i*1.325,.418,.085,.001]])
  diamond(flare,i*.977,.574,.03,.043,.097,cream)
  diamond(flare,i*1.063,.765,.021,.029,.058,gold)
 }
 seal(flare)
 for(let i of [-1,1]){
  let arm=part(r,'fist'+i,i*1.05,1.13,.53),q=group(arm)
  q.rotation.x=-.4;q.rotation.z=i*.32
  ball(q,-i*.148,.041,-.274,.298,.287,.447,coal)
  ball(q,0,-.02,0,.391,.445,.395,ink,15)
  cyl(q,0,.239,0,.298,.378,.206,brass,14)
  ring(q,0,.181,0,.351,.066,gold)
  ring(q,0,.277,0,.301,.029,cream)
  for(let j of [-1,0,1])ball(q,.208*j,-.201,.202-.062*Math.abs(j),.15,.221,.185,glaze)
  ball(q,-i*.169,-.054,.282,.182,.151,.201,coal)
  seal(arm)
 }
 boots(r,.462,.37,true)
 return r
}

export function soot(kind=0){
 const boss=kind===2,moth=kind===1
 if(!models[kind]){
  const model=[sprout,lantern,kiln][kind]()
  model.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
  models[kind]=model
 }
 const root=group(),figure=models[kind].clone(),p={}
 if(boss)figure.scale.setScalar(.967)
 const clay=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),hot=clay.clone()
 figure.traverse(o=>{
  if(o.name)p[o.name]=o
  if(o.isMesh)o.material=['light','eyes','fire','flare'].includes(o.parent.name)?hot:clay
 })
 root.add(figure)
 const blob=shadow(root,0,0,boss?1.65:moth?.661:.776,boss?1.192:.604,.56)
 const base=p.body.position.y,offset=kind*.843
 root.tick=(time=0,walk=0,windup=0,hurt=0,slam=0,rage=false)=>{
  const t=time+offset,breath=sin(t*4.6),gait=sin(t*(boss?8.4:14)),step=Math.abs(gait)*walk
  const heat=boss&&rage?1+.19*breath:0
  const c=windup*windup,blink=Math.min(1,.087+Math.abs((t+1.36)%3.25-1.54)*14)
  const lift=(moth?.112*sin(t*6.2):.022*breath+.117*step)-(kind?.141:.095)*c+.129*hurt-.094*slam
  const stretch=1+.022*breath+.08*step-.178*c-.159*slam+.086*hurt
  p.body.position.y=base+lift*(boss?1.21:1)
  p.body.scale.set(1.5-stretch*.5,stretch,1.5-stretch*.5)
  p.body.rotation.set((boss?-.548:-.692)+walk*.09-.224*hurt+.21*slam,.04*sin(t*2.68),.058*gait*walk+.026*breath+.117*hurt+.05*c*sin(t*51))
  p.eyes.scale.y=blink*Math.max(.08,1-.52*c-.71*hurt+.14*slam)
  // A moth can leap above the arena and all three pop into the air on defeat.
  // Counteract that translation here so the shadow stays on the floor.
  const altitude=Math.max(0,root.position.y)
  const footprint=(1-.38*lift)/(1+.31*altitude)
  blob.position.y=(.018-altitude)/Math.max(.001,root.scale.y)
  blob.scale.set((boss?3.3:moth?1.322:1.552)*footprint,(boss?2.384:1.208)*footprint,1)
  if(moth){
   p.light.scale.setScalar(1+.05*breath+.085*c)
   for(let i of [-1,1]){
    let wing=p['wing'+i]
    wing.rotation.y=i*(.077+.788*sin(t*17.4)*(1-.53*c)+.892*c-.363*slam)
    wing.rotation.z=i*(.084*sin(t*8.7)+.286*c-.3*slam)
   }
  }else{
   for(let i of [-1,1]){
    const leg=p['leg'+i],s=gait*i*walk
    leg.position.y=(boss?.2664:.1332)+Math.max(0,s)*.124+(boss?.026:.021)*Math.max(0,-s)
    leg.position.z=s*(boss?.176:.121)
    leg.rotation.x=-s*.278
    if(boss){
     const fist=p['fist'+i]
     fist.position.y=1.133+.06*breath+.081*s+.626*windup-.601*slam
     fist.position.z=.53-.149*s+.394*slam
     fist.rotation.x=-.819*c+.41*slam
    }
   }
   if(boss){
    p.brows.position.y=.293-.059*c+.095*hurt-.017*heat
    p.flare.visible=!!rage
    p.flare.scale.y=1+.087*sin(t*15.1)+.13*breath+.27*windup
    p.fire.scale.y=.777+.056*sin(t*17)+.057*breath+.264*windup
    p.fire.rotation.z=.109*sin(t*9.33)
   }else{
    p.leaves.rotation.z=.16*breath+.133*walk*gait
    p.leaves.rotation.x=.384*c-.421*slam
   }
  }
  clay.emissive.setRGB(.73*hurt+.226*c+.314*slam+.032*heat,.591*hurt+.031*c+.063*slam,.418*hurt+.009*c)
  hot.emissive.setRGB(.035+.018*breath+.411*c+.624*hurt+.722*slam+.34*heat,.019+.013*breath+.173*c+.461*hurt+.249*slam+.045*heat,.016+.413*hurt)
 }
 root.tick()
 return root
}
