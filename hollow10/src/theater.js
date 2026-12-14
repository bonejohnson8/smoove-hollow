import * as T from 'three'
import {group,rod,cyl,box,ball,ring,gem,shadow,lights,label,bake} from './geo.js'
import {actor} from './actors.js'
import {newFriend} from './newfolk.js'
import {dress} from './fashion.js'
import {petModel} from './rescue.js'
import {panel,txt} from './ui.js'
import {rect,oval,button,cream,ink,gold,teal} from './painter.js'
const {PI,sin,cos,max,min,abs}=Math, tau=2*PI
const brass=0xf7b447,mahogany=0x7b3843,wine=0x9f1635,red=0xd42340,blue=0x2a2046
function scenery(scene,live){
 let g=group(scene),lit=group(scene)
 box(g,0,4,-5.12,25,13,1,blue)
 for(let i=-13;i<=13;i++)box(g,i*.735,-.192,.36,.72,.34,9.91,i%2?0xad4742:0x9e4145)
 for(let d of [-1,1]){
  for(let i=0;i<13;i++){
   let theta=i*.153
   rod(g,[0,1,-4.54],[d*sin(theta)*8,1+cos(theta)*8,-4.54],.043,0xbb724a,.177)
  }
  for(let j=0;j<7;j++){
   let x=d*(5.96+j*.544)
   let drape=group(g,x,4,-2.36+.59*cos(j*1.6))
   drape.rotation.z=-d*.105
   cyl(drape,0,0,0,.709,.436,9.98,j%2?wine:red)
   for(let y of [-2.14,-1.924,-1.773])cyl(drape,0,y,0,.658,.657,.09,brass)
  }
  for(let j=0;j<9;j++){
   let x=d*(6.24+j*.365)
   cyl(g,x,4,-4,.38,.32,9,j%2?0xb12036:wine)
  }
 }
 for(let r of [2.16,2.344,2.984,3.44,3.66,4.38,4.61]){
  ring(g,0,1.26,-4.222,r,.058,brass).rotation.x=0
  if(r>4.5||r===2.344)for(let k=0;k<63;k++){
   ball(lit,r*sin(tau*k/63),1.26+r*cos(tau*k/63),-4.067,.082,.082,.082,0xffe684,6)
  }
 }
 for(let j=-6;j<=6;j++){
  ball(g,j*1.63,7.015,-2,1.865,.989,.662,brass,17)
  ball(g,j*1.63,7.17,-1.925,1.876,1,.659,j%2?red:wine,17)
 }
 box(g,0,4.874,-3.714,7.688,1.487,.444,brass,.19)
 box(g,0,4.874,-3.54,7.532,1.325,.32,0x552042,.16)
 label(scene,live?'THE MIDNIGHT REVUE':'DRESS REHEARSAL',0,4.88,-3.237,6.917,1.092,'#ffeb9d',null,'Title')
 for(let i=-11;i<=11;i++)for(let d of [-1,1])ball(lit,i*.311,4.876+d*.586,-3.368,.046,.046,.05,0xffd47a,6)
 for(let side of [-1,0,1]){
  const x=side*3.47,z=side?-.386:.706,r=side?1.62:1.936
  cyl(g,x,.098,z,r,r,.227,blue,48)
  cyl(g,x,.211,z,r-.088,r,.135,brass,48)
  cyl(g,x,.306,z,r-.176,r-.174,.101,side?0x148779:wine,48)
  for(let i=0;i<24;i++)ball(lit,x+r*cos(i*PI/12),.122,z+r*sin(i*PI/12),.067,.067,.067,0xffcf73,6)
 }
 for(let j=-12;j<=12;j++){
  let x=j*.704,z=3.681-.025*j*j
  cyl(g,x,.092,z,.234,.243,.149,blue)
  ball(lit,x,.159,z,.129,.134,.129,0xffdd8b)
 }
 bake(g);bake(lit);lit.children[0].material=new T.MeshBasicMaterial({vertexColors:true})
}
export function create(ctx){
 const s=ctx.state,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,16/9,.05,66)
 const live=!!s.flags.midnight,{sun,rim,sky}=lights(scene)
 scene.background=new T.Color(0x210f32)
 sun.intensity=2.04;sun.color.set(0xffd09a);rim.intensity=1.358;rim.color.set(0x8feaff)
 sky.intensity=1.78;sky.groundColor.setHex(0xc86aa9)
 scenery(scene,live)
 const star=actor(),left=newFriend('bunny'),right=live?actor():newFriend('fox')
 if(live)dress(right,1)
 const names=['Clover','Theo',live?'Theo, 1886':'Red']
 const front=[left,star,right]
 for(let [i,m] of front.entries()){
  scene.add(m);m.position.set((i-1)*3.47,.37,i===1?.706:-.386);m.scale.setScalar(i===1?1.166:.946)
  shadow(scene,m.position.x,m.position.z,1.32,.956,.606,.372)
 }
 let friends=[]
 for(let d of [-1,1])for(let j=0;j<3;j++){
  let q=actor('rat');scene.add(q)
  let x=d*([5.355,2.324,4.192][j]),z=[.33,1.479,1.172][j]
  q.position.set(x,0,z)
  if(!j)q.scale.setScalar(1.326)
  shadow(scene,x,z,.71,.568,.493);friends.push(q)
 }
 const pet=petModel(s.pets.active??0);scene.add(pet);pet.position.set(-1.409,0,2.136);shadow(scene,-1.409,2.136,.509,.381,.53)
 const spots=[-1,0,1].map(i=>{
  let cone=new T.Mesh(new T.ConeGeometry(1.919,11.81,24,1,true),
   new T.MeshBasicMaterial({color:[0x73e8ff,0xffb752,0xff7db7][i+1],transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}))
  scene.add(cone)
  return cone
 })
 const confetti=Array.from({length:114},(_,i)=>box(scene,0,0,0,.087,.125,.019,[0xffd350,0x70ecf7,0xff8996,0x80eb66,0xffe8a7][i%5]))
 let curtains=[-1,1].map(d=>{
  let g=group(scene)
  for(let i=0;i<17;i++){
   let x=d*(.23+i*.435)
   cyl(g,x,3,3.02,.338,.316,8.8,i%2?red:wine)
   for(let y of [.16,.36])cyl(g,x,y,3.02,.339,.339,.077,brass)
  }
  return bake(g)
 })
 let side=1,t=0,age=0,beat=0,perfect=0,count=0,cue=0,message='',result='',prev=-5
 const pulse=60/126
 function change(n){side=(side+3+n)%3;ctx.tone(390+side*101,.087,'triangle',.037,880)}
 function dance(){
  if(count===8){count=perfect=0;result='';return}
  if(age<.622||t-prev<.267)return
  prev=t;cue=.543
  let good=abs(beat-Math.round(beat))<.289
  if(good)perfect++
  message=good?'Right on time!':['Dip!','Spin!','Shake!'][count%3]
  ctx.tone([392,494,587,659,784,659,587,988][count],.221,'triangle',.064)
  count++
  if(count===8){
   if(live){
    let first=!s.flags.encore
    s.flags.encore=true;s.flags.revueBest=max(perfect,s.flags.revueBest||0)
    if(first){
     if(!s.hats.includes(7))s.hats.push(7)
     s.hat=7;dress(star,7);result='Night Train hat unlocked!'
    }else result='Best timing   '+s.flags.revueBest+' / 8'
    ctx.save()
   }else result='Fix the clock for opening night'
   ctx.jingle()
  }
 }
 function update(dt){
  if(ctx.hit('Escape'))return ctx.exit()
  age+=dt;t+=dt;cue=max(0,cue-dt)
  let audio=ctx.music.liveTime('reunion')
  beat=(audio??t)/pulse
  if(ctx.hit('KeyD'))change(1)
  if(ctx.hit('KeyA'))change(-1)
  if(ctx.hit('Space')&&!ctx.pointer.hit)dance()
  let move=1-(1-min(1,max(0,(age-.106)/.922)))**3
  curtains.forEach((g,i)=>{g.position.x=(i*2-1)*move*7.61;g.visible=move<1})
  let bounce=abs(sin(PI*beat)),kick=sin(PI*cue/.543),solo=count===8
  front.forEach((m,i)=>{
   let active=i===side||solo,u=active?1:.515
   m.position.y=.37+bounce*.159*u+kick*.491*u
   m.rotation.y=sin(beat*PI/2+i)*.47-(i-1)*.27+(active&&count%3===2?tau*(1-cue/.543):0)+(i===2&&live?sin(beat*.76)*.36:0)
   m.rotation.z=sin(PI*beat)*.125*u
   m.tick(t*1.16+i,.67*u, i===1?.717:i===2&&live?.839:.349, .57*kick*u)
   let cone=spots[i],a=sin(beat*.516+i)*.267-(i-1)*.174
   cone.position.set(m.position.x-5.91*sin(a),5.82,m.position.z-.56)
   cone.rotation.z=a;cone.material.opacity=active?.162+bounce*.056:.055
  })
  friends.forEach((m,i)=>{
   m.position.y=max(0,sin(PI*beat+(i%2)*PI))*.36
   m.rotation.y=sin(beat*1.572+i)*.414-.064*m.position.x
   m.rotation.z=.209*sin(beat*PI+i);m.tick(t+i,.706)
  })
  pet.tick(t,.71);pet.position.y=.154*bounce;pet.rotation.y=.24+sin(beat)*.378
  confetti.forEach((m,i)=>{
   m.visible=live||solo||cue>0
   m.position.set(6.272*cos(i*2.472)+.447*sin(t*1.71+i),6.4-((i*7.55+t*(1.41+i%5*.21))%6.47),-3.046+(i*7.717%5.574))
   m.rotation.set(t*3.71+i,t+i,t*2.3+i)
  })
  const x=(side-1)*1.49
  camera.position.set(x+.73*sin(.619*t),3.58+.41*cos(.785*t),11.52+.487*cos(.611*t)-.668*kick)
  camera.lookAt(x*.729,1.854,-.43)
 }
 function draw(c){
  button(ctx,c,'Esc',30,23,92,48,ctx.exit,false,22)
  let done=count===8
  if(!done){
   panel(c,457,20,366,51,ink,gold,26,3)
   for(let j=0;j<8;j++)oval(c,499+j*40.3,46,11,11,j<count?teal:'#733c4f',0,cream,2)
   if(cue>0)txt(c,message,640,131,34,gold,'center','Fat',6,ink)
   panel(c,293,572,694,112,ink,gold,33,4)
   button(ctx,c,'‹',312,591,66,69,()=>change(-1),false,37)
   button(ctx,c,'›',902,591,66,69,()=>change(1),false,37)
   txt(c,names[side],477,613,26,cream)
   txt(c,ctx.touch?'Pick a soloist':'A / D   Soloist',477,644,18,gold,'center','Body')
   const d=abs(beat-Math.round(beat))
   rect(c,590,588,283,76,d<.289?gold:'#985258',29)
   txt(c,ctx.touch?'Dance!':'Space   Dance!',731,613,27,d<.289?ink:cream)
   txt(c,'Tap on gold   •   '+perfect+' on beat',731,642,18,d<.289?ink:cream,'center','Body')
   ctx.button(590,588,283,76,dance)
  }else{
   panel(c,260,558,760,123,cream,ink,35,4)
   txt(c,result,505,598,29,ink)
   txt(c,perfect+' / 8 on beat   •   '+(live?'The night crew is home.':'Rehearsal complete.'),505,638,21,ink,'center','Body')
   button(ctx,c,'Encore',748,586,221,62,dance,true,27)
  }
 }
 return {scene,camera,draw,update,get count(){return count},get perfect(){return perfect}}
}
