import * as T from 'three'
import {group,box,ball,rod,gem,cyl,ring,bake,label,shadow,lights} from './geo.js'
import {arrive} from './lasttrain.js'
import {actor} from './actors.js'
import {panel,txt} from './ui.js'
import {rect,oval,button,wrap,poly,cream,gold,ink,green,teal} from './painter.js'
const {sin,cos,PI,min,max,abs}=Math
const iron=0x342a46,brass=0xe99845,wood=0x90463a,ivory=0xffe8ab
function checks(s){return [s.golf.holes>0,s.pinball.hits>=20,s.freight.solved>0,!!s.flags.timecard,s.coal>=6]}
export const gears=s=>checks(s).slice(0,3).filter(Boolean).length

function room(forge){
 let scene=new T.Scene(),camera=new T.OrthographicCamera(-8.889,8.889,5,-5,.05,80)
 const {sky,sun,rim}=lights(scene)
 sky.intensity=1.67;sky.groundColor.setHex(0xce8ca5);rim.intensity=1.4
 camera.position.set(0,5.55,17);camera.lookAt(0,3.61,0)
 let wall=group(scene)
 scene.background=new T.Color(0x2b1938)
 for(let j=0;j<13;j++)for(let i=-5;i<=5;i++){
  let x=i*2.2+(j%2===0?.94:0)
  box(wall,x,j*.76,-2.36,2.19,.747,.56,[0x5a3546,0x673644,0x613348,0x743842][(i+j+8)%4],.09)
 }
 for(let i=-5;i<=5;i++)box(wall,i*2.05,-.24,.21,2.02,.45,6,0x904838)
 for(let x of [-8.27,-7.8,-.93,-.57]){
  cyl(wall,x,3.6,-1.65,.144,.144,9,0xa85437)
  for(let y of [.46,3.84,6.88])cyl(wall,x,y,-1.65,.2,.2,.129,brass)
 }
 for(let y of [1,1.47,7.03,7.57])rod(wall,[-10,y,-1.89],[.7,y,-1.89],.16,iron)
 for(let x of [-8,-.9]){
  let g=group(wall,x,6.48,-.41)
  cyl(g,0,1.29,0,.031,.031,1.813,iron)
  cyl(g,0,.481,0,.179,.493,.376,brass)
  cyl(g,0,-.42,0,.467,.202,.19,iron)
  ball(scene,x,6.46,-.41,.386,.612,.386,new T.MeshBasicMaterial({color:0xffdf91}))
 }
 bake(wall)
 let man=actor(forge?'theo':'rat');scene.add(man)
 man.position.set(-7.04,0,1.66);man.rotation.y=.72
 if(!forge)man.scale.setScalar(1.59)
 shadow(scene,-7.04,1.66,1.17,.668,.56)
 return {scene,camera,man}
}
function wheel(p,x,y,z,r,col,n=12){
 let q=group(p,x,y,z)
 let edge=ring(q,0,0,0,r*.831,r*.129,col);edge.rotation.x=0
 for(let i=0;i<n;i++){
  let a=i*PI*2/n
  box(q,sin(a)*r*.963,cos(a)*r*.963,0,r*.249,r*.308,r*.243,col,.025).rotation.z=-a
  if(i%2===0)box(q,sin(a)*r*.429,cos(a)*r*.429,0,r*.143,r*.778,r*.146,col).rotation.z=-a
 }
 rod(q,[0,0,-.09],[0,0,.138],r*.314,col,undefined,16)
 rod(q,[0,0,.138],[0,0,.19],r*.152,iron)
 return bake(q)
}
function shell(ctx,c,title){
 button(ctx,c,'Esc',29,25,95,49,ctx.exit,false,22)
 panel(c,621,37,552,638,cream,ink,32,5)
 txt(c,title,897,91,44,ink)
}
function turn(ctx,i,n){
 let d=(ctx.hit('KeyS')||ctx.hit('KeyD')?1:0)-(ctx.hit('KeyW')||ctx.hit('KeyA')?1:0)
 if(d)ctx.tone(395,.053,'triangle',.06,538)
 return (i+d+n)%n
}
function strip(ctx,c,y,i,on,a,b,ready){
 let x=657,w=480,h=60
 let over=ctx.button(x,y,w,h,i)
 rect(c,x,y,w,h,on?gold:over?'#ffea9f':'#ecd2a3',17,on?ink:null,3)
 oval(c,x+29,y+30,16,16,ready?green:'#ad754c')
 if(ready)poly(c,[x+20,y+29,x+26,y+36,x+40,y+21,x+27,y+30],cream,cream,3)
 else txt(c,'›',x+29,y+28,30,cream)
 txt(c,a,x+56,y+30,23,ink,'left');txt(c,b,x+w-14,y+30,20,ready?green:'#823f32','right','Body')
}
export function clock(ctx){
 const {scene,camera,man}=room(false),s=ctx.state
 let base=group(scene,-4.377,4.71,.1),x0=-4.377
 function face(z,r,col){rod(base,[0,0,z],[0,0,z+.18],r,col,r,64)}
 face(-.33,2.83,iron);face(-.15,2.67,brass);face(0,2.49,wood)
 const tint=new T.MeshBasicMaterial({color:0xffde87});face(.135,2.35,tint)
 for(let j=0;j<60;j++){
  let a=PI*j/30
  box(base,2.146*sin(a),2.146*cos(a),.342,j%5?.047:.132,j%5?.119:.316,.044,iron).rotation.z=-a
 }
 for(let j=0;j<4;j++){
  let a=PI*j/2
  label(base,['12','3','6','9'][j],1.689*sin(a),1.689*cos(a),.386,.652,.488,ink)
 }
 label(base,'HOLLOW RAIL',0,-.841,.358,2.18,.285,ink)
 label(base,'1886',0,-1.154,.362,1.167,.298,ink)
 bake(base)
 let hands=[1.92,1.27].map((h,i)=>{
  let a=group(base,0,0,.467+i*.104)
  box(a,0,h*.407,0,.103+i*.058,h*1.085,.08,i?iron:0xa23736,.039);return a
 })
 ball(base,0,0,.699,.174,.174,.101,brass)
 let gears3=[0,1,2].map(j=>{
  let x=x0+(j-1)*1.697,y=1.448+(j%2)*.775
  rod(scene,[x,y,-.35],[x,y,.49],.895,iron,undefined,32)
  return wheel(scene,x,y,.698,.883,[0xfaab32,0xffcf68,0xfb9831][j])
 })
 let i=0,t=0,age=99,arrival,whistle=false
 const steps=['golf','pinball','freight','mine','mine']
 function missing(){return checks(s).indexOf(false)}
 i=max(0,missing())
 function go(j=i){
  if(s.flags.midnight){
   if(age<4.7){if(age>.83)age=5;return}
   return ctx.ride('stage')
  }
  if(missing()<0){
   s.flags.midnight=true;s.coal-=6;age=0;ctx.save();arrival=arrive(scene)
   for(let [j,h] of [392,523,659,784,1046,784,1046].entries())ctx.tone(h,.77,'sine',.089,h*.999,j*.242)
   return
  }
  if(checks(s)[j])j=missing()
  ctx.ride(steps[j])
 }
 function update(dt){
  t+=dt;age+=dt
  if(ctx.hit('Escape'))return ctx.exit()
  if(!s.flags.midnight)i=turn(ctx,i,5)
  if(ctx.hit('Space')&&!ctx.pointer.hit&&age>.54)go()
  if(arrival){
   let u=age-1.07
   arrival(u);camera.position.x=u>=0&&u<3.6?100:0
   if(u>2.45&&u<=3.6&&!whistle){
    whistle=true
    for(let f of [370,466,622]){
     ctx.tone(f*.961,.67,'triangle',.057,f*1.061)
     ctx.tone(f,.338,'triangle',.033,f*.944,.714)
    }
   }
  }
  let a=s.flags.midnight?max(0,1-age/.94)**3:1
  hands[0].rotation.z=PI/30*a+(a>0&&a<1?2*PI*a:0)
  hands[1].rotation.z=PI/360*a
  tint.color.set(s.flags.midnight?0x84f7d7:0xffe397)
  man.tick(t,.05,0)
  gears3.forEach((g,j)=>{g.visible=checks(s)[j];g.rotation.z=(s.flags.midnight?t*1.645:.063*sin(t*1.59))*(j===1?-1:1)+(j===1?.253:0)})
 }
 function draw(c){
  let on=s.flags.midnight,ready=missing()<0
  if(age>=1.07&&age<4.67){
   rect(c,0,0,1280,39,ink);rect(c,0,650,1280,70,ink)
   txt(c,'Lower Smoove     •     The 11:59 finally pulls in',640,686,27,cream)
   return
  }
  shell(ctx,c,on?'Clocked out!':'Last Punch Clock')
  rect(c,172,38,302,49,ink,26);txt(c,on?'MIDNIGHT   •   12:00':'STOPPED   •   11:59',323,62,26,gold)
  if(age<1.07){
   txt(c,'The whistle blows.',897,318,37,ink)
   txt(c,'The rails begin to sing.',897,377,31,green)
   return
  }
  if(on){
   rect(c,664,146,465,319,'#efd9aa',22)
   txt(c,'NIGHT SHIFT   /   1886',897,185,26,'#953e35')
   wrap(c,'Your card clicks. A hundred dusty boots step off the last train. Crumbs is waiting with a hundred paper bags.',694,244,404,25,ink,31)
   wrap(c,'“I kept their dinners warm. We might be low on fries.”',694,385,410,25,'#903f33',31)
   txt(c,'The Velvet Theater is open.',897,514,29,green)
   button(ctx,c,'To the midnight show',686,563,420,67,()=>{if(age>.52)go()},true,28)
  }else{
   wrap(c,'The last crew is still on the train. Fit three brass gears and punch out to bring them home.',657,147,474,23,ink,27)
   const info=[['Glow Putt','Sink a ball'],['Ratball',min(20,s.pinball.hits||0)+' / 20 bumpers'],['Freight','Solve a yard'],['1886 time card','Gallery 4'],['Boiler fuel',min(s.coal,6)+' / 6 coal']]
   let done=checks(s)
   info.forEach(([a,b],j)=>strip(ctx,c,233+j*66,()=>{i=j;if(!done[j])go(j)},!ready&&j===i,a,done[j]?j<3?'Gear fitted':'Ready':b,done[j]))
   let j=done[i]?missing():i
   button(ctx,c,ready?'Punch out   •   6 coal':'Go to '+['Glow Putt','Ratball','Freight','Mine No. 1','Mine No. 1'][j],684,576,425,62,()=>go(),true,27)
  }
  txt(c,ctx.touch?'Tap a stop to ride':'W / S   Select      Space   Confirm',897,657,18,ink,'center','Body')
 }
 return {scene,camera,draw,update}
}

const crafts=[
 ['pick','Lunar pick','Break rock faster. Every strike does one extra point of damage.',1,4],
 ['bag','Deep pockets','Eight more slots for coal and gems. Stacks with a soak at Cedar Springs.',2,5],
 ['boots','Whistle boots','Walk and sprint 22% faster across all three districts.',2,8]]
export function create(ctx){
 const {scene,camera,man}=room(true),s=ctx.state
 let oven=group(scene),sparks=[],tools=[],x=-4.42
 box(oven,x,3.14,-1,5.13,5.31,1.728,iron,.474)
 for(let i=-2;i<=2;i++)cyl(oven,x+i*.8,6.36,-1,.24,.26,2.38,i%2?wood:brass)
 box(oven,x,3.05,-.06,4.54,4.78,.37,brass,.442)
 box(oven,x,3.027,.113,4.23,4.49,.347,0x492243,.401)
 for(let j=-5;j<=5;j++)rod(oven,[x+j*.36,1,.338],[x+j*.36,4.7,.338],.052,0x7c343a)
 box(oven,x,1.33,1.54,2.37,.732,1.28,0x473953,.15)
 box(oven,x,1.997,1.54,3.553,.681,1.537,0x667288,.12)
 box(oven,x,2.314,1.54,3.56,.108,1.543,0x9eaec3)
 for(let d of [-1,1])for(let k=0;k<3;k++){
  let a=x+d*(1.66+.4*k)
  gem(oven,a,.55,1.018,.44,.69,.5,k===1?0xa54fd3:0x55d6f2)
 }
 bake(oven)
 let firelight=new T.PointLight(0xff5d22,8,6);scene.add(firelight);firelight.position.set(x,2.74,1.91)
 const flames=Array.from({length:14},(_,j)=>gem(scene,x+sin(j*4)*1.697,2.39,.625,.44,1,.36,new T.MeshBasicMaterial({color:j%3?0xff822b:0xffeb70})))
 for(let i=0;i<21;i++)sparks.push(gem(scene,0,0,0,.057,.13,.054,i%2?0xfffb88:0xff9e21))
 for(let i=0;i<3;i++){
  let g=group(scene,x,3.89,1.86)
  if(!i){
   cyl(g,0,-.14,0,.11,.1,2.22,wood);cyl(g,0,.798,0,.19,.19,.48,brass)
   for(let d of [-1,1])rod(g,[d*.082,.83,0],[d*1.295,.46,0],.253,0x68f4ff,.021)
   g.rotation.z=-.51
  }else if(i===1){
   box(g,0,0,0,1.65,1.96,.966,0xae4535,.303);box(g,0,-.21,.436,1.38,.82,.493,0xf29847,.201)
   for(let d of [-1,1])box(g,d*.465,.04,.492,.174,1.63,.18,brass,.056)
   gem(g,0,.427,.639,.256,.319,.162,0x84f7e7)
  }else for(let d of [-1,1]){
   let boot=group(g,.58*d,0,0);boot.rotation.y=.5*d
   box(boot,0,.21,0,.735,1.18,.84,0x237f89,.161)
   box(boot,0,-.33,.158,.79,.713,1.34,0x245d74,.162)
   box(boot,0,-.668,.192,.807,.171,1.35,brass,.055)
   cyl(boot,0,.716,0,.519,.518,.24,brass)
   gem(boot,0,0,.595,.17,.243,.173,0x7cffff)
  }
  tools.push(bake(g))
 }
 let i=0,t=0,hit=0,streak=0,perfect=0,age=5,prize=''
 const can=()=>s.moonstone>=crafts[i][3]&&s.coal>=crafts[i][4]
 const phase=()=>sin(t*3.71+streak)
 function select(j){if(!streak){i=j;prize=''}}
 function use(){
  let [id,name,,stone,coal]=crafts[i]
  if(s.forge[id])return ctx.exit()
  if(!can())return ctx.ride('mine')
  if(!streak){streak=1;perfect=0;age=0;return}
  if(hit>0||age<.15)return
  let nice=abs(phase())<.26
  if(nice)perfect++
  ctx.tone(nice?1074:734,.25,'triangle',.107,395);hit=.247;age=0
  if(++streak>3){
   s.forge[id]=true;s.moonstone-=stone;s.coal-=coal-perfect;streak=0
   prize=name+' forged!'+(perfect?'   Saved '+perfect+' coal.':'');ctx.jingle();ctx.save()
  }
 }
 function update(dt){
  t+=dt;age+=dt;hit=max(0,hit-dt)
  if(ctx.hit('Escape'))return ctx.exit()
  if(!streak){let j=turn(ctx,i,3);if(i!==j)select(j)}
  if(ctx.hit('Space')&&!ctx.pointer.hit)use()
  man.tick(t,.039,.46,hit/.247)
  tools.forEach((g,j)=>{g.visible=j===i;g.position.y=3.958+.14*cos(t*3)-hit*1.4;g.rotation.y=.48*sin(t*1.88)})
  flames.forEach((m,j)=>{m.scale.y=.274+abs(sin(j+t*2.46))**2*.719+hit*1.731})
  firelight.intensity=4+1.34*sin(t*5)+hit*32
  sparks.forEach((m,j)=>{
   let u=(t*1.149+j*.443)%1;m.position.set(x+1.68*cos(j)*(.558+u),2.438+u*2.67,1.106);m.scale.y=.083*(1-u)
  })
 }
 function draw(c){
  shell(ctx,c,'Moonstone Forge')
  rect(c,654,136,486,52,ink,26)
  txt(c,s.moonstone+' moonstone     •     '+s.coal+' coal',897,162,25,cream)
  crafts.forEach(([id,n,,m,b],k)=>strip(ctx,c,209+k*71,()=>select(k),k===i,n,s.forge[id]?'Forged':m+' stone  +  '+b+' coal',s.forge[id]))
  let [id,n,h]=crafts[i]
  if(streak){
   txt(c,'Strike '+streak+' / 3    •    Gold saves a coal',897,450,25,ink)
   rect(c,692,486,410,27,ink,13);rect(c,844,486,106,27,gold,6)
   rect(c,889+phase()*197,477,16,45,cream,8,ink,3)
  }else{
   wrap(c,h,665,450,467,23,ink,27)
   txt(c,prize||(!can()&&!s.forge[id]?'Tap a blue geode in Mine No. 1':'Permanent upgrade'),897,540,21,green)
  }
  button(ctx,c,streak?'Strike':s.forge[id]?'Back to town':can()?'Heat the forge':'Ride to the mine',683,569,428,63,use,true,27)
  txt(c,ctx.touch?'Tap to select and forge':'W / S   Select      Space   Confirm',897,654,18,ink,'center','Body')
 }
 return {scene,camera,update,draw}
}
