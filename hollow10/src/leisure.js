import * as T from 'three'
import {ball,box,group,bake,gem,cyl,ring,rod,shadow,label,lights} from './geo.js'
import {newFriend} from './newfolk.js'
import {actor} from './actors.js'
import {villagers} from './places.js'
import {dress,model,hats,newLook} from './fashion.js'
import {panel,txt} from './ui.js'
import {ink,cream,gold,green,rect,oval,poly,icon} from './painter.js'
const {PI,sin,cos,abs,max,min}=Math
const red='#d64a46',navy='#27304e',beige='#ffdfa6',blue='#287e84',yellow='#fcb94d'
const tau=2*PI
function backdrop(scene,a,b,d){
 let cv=document.createElement('canvas');cv.width=8;cv.height=512;let c=cv.getContext('2d')
 let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,a);g.addColorStop(.65,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(0,0,8,512)
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;scene.background=map
}
function badge(c,x,y,w,text,fill=cream,col=ink){
 panel(c,x,y,w,52,fill,ink,29,4);txt(c,text,x+w/2,y+26,25,col)
}
function header(ctx,c,name,other){
 badge(c,ctx.touch?104:142,20,318,name,ink,cream)
 if(!ctx.touch)badge(c,23,20,109,'Esc   Exit')
 badge(c,883,20,288,other,ink,gold)
}
function out(ctx){
 let p=ctx.pointer
 if(ctx.hit('Escape')||!ctx.touch&&p.hit&&p.y<80&&p.x<124){ctx.exit();return true}
 return false
}
function arrow(c,x,y,side){
 oval(c,x,y,33,33,cream,0,ink,4)
 c.save();c.translate(x,y);c.scale(side,1);icon(c,'go',0,0,1,green);c.restore()
}
function lantern(g,x,y,z,col){
 ball(g,x,y,z,.224,.304,.224,col,12)
 for(let k of [-1,1])cyl(g,x,y+k*.287,z,.137,.137,.069,navy)
 cyl(g,x,y-.365,z,.025,.036,.112,yellow)
 ring(g,x,y,z,.221,.014,'#ffdb72')
}
function market(ctx){
 const s=ctx.state,scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,3.375,-3.375,.05,50)
 backdrop(scene,'#382849','#a05967','#632540')
 lights(scene);camera.position.set(0,4.86,12);camera.lookAt(0,1.607,0)
 let stand=group(scene)
 const colors=['#ba604b','#b36849','#cd7b4f']
 for(let j=-12;j<=12;j++)box(stand,0,-.067,.603*j,14,.116,.593,colors[(j+12)%3])
 for(let side of [-1,1]){
  box(stand,side*5.693,2.6,-1.546,.33,6.3,.368,'#954a39')
  box(stand,side*5.693,1.219,-1.537,.446,.307,.459,beige)
 }
 box(stand,0,2.78,-2.699,14,6.1,.316,navy)
 for(let i=-12;i<=12;i++){
  box(stand,.565*i,2.68,-2.47,.527,5.6,.118,i%2?'#333867':'#41406a')
  box(stand,.565*i,4.96,-.392,.565,.26,4.62,i%2?cream:red)
  ball(stand,.565*i,4.69,1.698,.284,.406,.085,i%2?cream:red)
 }
 for(let i=-4;i<=4;i++)lantern(stand,1.277*i,3.97+.041*i*i,-1.73,[red,gold,'#4bcacc'][Math.abs(i)%3])
 for(let row=0;row<2;row++){
  let y=1.378+1.512*row
  box(stand,-.41,y-.21,-1.487,11,.144,1.482,'#78402d')
  box(stand,-.41,y-.125,-.787,11,.16,.114,beige)
  for(let i=0;i<6;i++){
   let g=model((i+row*5)%6+1);stand.add(g)
   g.scale.setScalar(.627);g.position.set(-4.954+i*1.639,y,-1.245)
   cyl(stand,g.position.x,y-.06,-1.234,.418,.435,.273,'#e89846')
  }
 }
 box(stand,0,.4,1.305,10.91,.912,.296,'#884137')
 box(stand,0,.814,1.266,11.24,.212,.514,beige)
 for(let j=-6;j<=6;j++)box(stand,.863*j,.391,1.496,.825,.652,.104,j%2?red:'#c43f46')
 let platform=group(stand,-2.222,0,.931)
 cyl(platform,0,.271,0,2.147,2.212,.567,'#743c44',36)
 cyl(platform,0,.516,0,2.228,2.184,.256,'#fed865',36)
 cyl(platform,0,.63,0,2.054,2.054,.099,'#247b78',36)
 for(let i=0;i<27;i++){let a=i*tau/27;ball(platform,2.209*sin(a),.47,2.209*cos(a),.073,.078,.073,'#fffbca',6)}
 bake(stand)
 const hero=actor();scene.add(hero);hero.position.set(-2.22,.702,1.263);hero.scale.setScalar(1.164)
 shadow(scene,-2.221,1.24,1.628,1.026,.644,.714)
 let idx=s.hat,t=0,spin=0,notice='',ttl=0,woo=0,rate=0
 function change(n){
  idx=(idx+n+8)%8;dress(hero,idx);ttl=0;rate=n*.81;ctx.tone(371+idx*54,.115,'triangle',.07,580)
 }
 function buy(){
  let [name,price]=hats[idx],owned=s.hats.includes(idx)
  if(idx===7&&!owned){ttl=2;notice='Play the midnight show to unlock.';return}
  if(!owned&&s.money<price){ttl=1.8;notice='Need '+(price-s.money)+' more scrip.';ctx.tone(162,.16);return}
  if(!owned){s.money-=price;s.hats.push(idx)}
  s.hat=idx;newLook(idx);notice=owned?'Wearing '+name:'Yours to keep!';ttl=2;woo=.9
  ;[440,554,660].forEach((f,i)=>ctx.tone(f,.18,'sine',.082,f,i*.089));ctx.save()
 }
 function update(dt){
  if(out(ctx))return
  t+=dt;woo=max(0,woo-dt);ttl-=dt
  let p=ctx.pointer
  if(p.hit){
   if(p.y>406&&p.y<506&&p.x>648){if(p.x<787)change(-1);else if(p.x>1013)change(1)}
   else if(p.x>702&&p.x<1085&&p.y>510&&p.y<591)buy()
   else if(p.x<654&&p.y>86)spin+=PI
  }else if(ctx.hit('KeyA'))change(-1)
  else if(ctx.hit('KeyD'))change(1)
  else if(ctx.hit('Space'))buy()
  let d=Number(ctx.held('KeyS'))-Number(ctx.held('KeyW'));spin+=d*dt*3.36
  hero.rotation.y=spin+.183*sin(t*1.82)+rate+.21+tau*(1-cos(PI*woo/.9))*.5
  hero.tick(t,0,.29);hero.position.y=.71+.217*sin(PI*woo/.9)
  rate*=Math.exp(-7*dt)
 }
 function draw(c){
  header(ctx,c,'Night Market',s.money+' scrip')
  panel(c,641,116,520,513,cream,ink,35,5)
  rect(c,706,146,390,50,'#ad473a',26)
  txt(c,'MABEL’S MILLINERY',901,171,25,cream)
  txt(c,hats[idx][0],901,257,48,ink)
  txt(c,hats[idx][2],901,313,22,'#91543b','center','Body')
  for(let i=0;i<8;i++){
   let x=901+41*(i-3.5)
   oval(c,x,370,13,13,i===idx?gold:s.hats.includes(i)?green:'#dec7a1',0,i===idx?ink:cream,3)
   if(s.hats.includes(i))icon(c,'tick',x,370,.578,i===idx?ink:cream)
  }
  arrow(c,733,451,-1);arrow(c,1069,451,1)
  txt(c,idx+1+'   /   8',901,452,31,green)
  let equipped=idx===s.hat,owned=s.hats.includes(idx)
  panel(c,717,514,368,67,equipped?gold:green,ink,35,4)
  txt(c,equipped?'Equipped':owned?'Wear it':idx===7?'Velvet Theater':'Buy & wear   •   '+hats[idx][1],901,547,30,equipped?ink:cream)
  txt(c,ttl>0?notice:s.hats.length+' / 8 owned',901,605,20,ink,'center','Body')
  txt(c,ctx.touch?'Tap the arrows to browse. Tap Theo to turn.':'A / D   Hats      •      W / S   Turn      •      Space   Choose      •      Esc   Leave',640,679,22,cream,'center','Body',6,ink)
 }
 return {scene,camera,draw,update}
}
function ride(ctx){
 const s=ctx.state,scene=new T.Scene(),camera=new T.PerspectiveCamera(41,16/9,.05,156)
 backdrop(scene,'#10152f','#563658','#f18661')
 let seed=1187,r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let {sky,sun}=lights(scene);sky.intensity=1.45;sun.intensity=1.522
 let back=group(scene)
 for(let i=0;i<310;i++){
  let x=r()*119-60,y=r()*52-4,a=.041+.131*r()
  gem(back,x,y,-58,a,a,.067,i%2?'#ffeca9':'#f1f7ff')
 }
 ball(back,-23,19,-48,4.31,4.31,4.31,'#ffe7bb',28)
 for(let i=0;i<54;i++){
  let x=r()*133-64,y=r()*7-2
  gem(back,x,-2,-44+r()*9,r()*8+3,r()*11+3,r()*4+2,i%2?'#423354':'#372949')
 }
 box(back,0,-1,0,160,1,120,'#1c3c5c')
 for(let i=0;i<930;i++){
  let x=74*r()-37,z=r()*46-32
  box(back,x,-.456,z,.21+1.89*r(),.04,.072+.148*r(),i%9===0?'#ed996a':i%4?'#3a6486':'#34638d')
 }
 for(let i=-16;i<=16;i++){
  let x=i*2.676,z=-26+sin(i*.93)*2,h=r()*2.83+1.32
  box(back,x,h*.5,z,2.524,h+1,3,['#643e55','#935368','#3f5a65'][Math.abs(i)%3])
  cyl(back,x,h+.71,z,.13,2.39,1.74,i%2?'#a34c47':'#695267',4).rotation.y=PI*.25
  for(let j=0;j<3;j++)box(back,x-.711+j*.692,h-.346,z+1.511,.274,.518,.095,j===1?cream:gold)
  for(let j=0;j<8;j++)box(back,x+1.25*r(),-.431,z+1.91+4*r(),.257+.694*r(),.082,.108,i%2?'#ebac6a':'#cb6675')
 }
 for(let i=-21;i<=21;i++){
  ball(back,i*1.55,.412,-16,.098,.094,.111,i%2?gold:red,6)
  cyl(back,i*1.55,-.038,-16,.076,.104,.913,'#5e353a')
 }
 box(back,0,-.136,-16,72,.132,1.62,'#a35f40')
 bake(back)
 let frame=group(scene),cab=group(scene),hero=actor();cab.add(hero)
 box(cab,0,0,0,4.891,.234,1.944,navy,.096)
 box(cab,0,.621,0,4.722,1.14,1.872,red,.123)
 for(let k of [-1,1]){
  for(let j of [-1,1]){
   rod(cab,[k*2.17,1.14,j*.76],[k*1.986,3.453,j*.76],.064,'#fbc05c')
   rod(cab,[k*1.986,3.453,j*.76],[k*.386,4.61,0],.124,navy)
  }
  box(cab,0,1.302,k*.946,4.799,.189,.174,beige,.076)
 }
 box(cab,0,3.519,0,4.941,.19,2.112,'#157479',.066)
 for(let i=-6;i<=6;i++)ball(cab,i*.373,3.4,.931,.195,.254,.135,i%2?red:cream,9)
 for(let i=-5;i<=5;i++)gem(cab,i*.381,.641,.946,.174,.294,.042,gold)
 hero.position.set(-.918,.296,.126)
 let idx=s.buddy?villagers.findIndex(a=>a.kind===s.buddy):6,friend,elapsed=0,clock=0
 function companion(dir=0){
  if(friend)friend.visible=false
  idx=(idx+dir+10)%10
  let k=villagers[idx].kind
  friend=cab.getObjectByName('guest'+idx)
  if(!friend){friend=idx<6?actor(k):newFriend(k);friend.name='guest'+idx;cab.add(friend)}
  friend.visible=true;friend.rotation.y=-.292
  friend.position.set(.893,k==='rat'?1.193:.297,.129)
 }
 companion()
 let bursts=[]
 const sparkMat=new T.MeshBasicMaterial({color:'#fff094',vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(let j=0;j<8;j++){
  let a=new Float32Array(144*3),col=new Float32Array(144*3),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(a,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
  let m=sparkMat.clone(),o=new T.LineSegments(geo,m);o.frustumCulled=false;scene.add(o)
  let tips=new T.Points(geo,new T.PointsMaterial({size:.132,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));tips.frustumCulled=false;o.add(tips)
  bursts.push({a,col,geo,o,m,tips,age:8})
 }
 let total=0
 function burst(){
  let q=bursts[total%8],a=total%2?1:-1
  q.age=0;q.o.position.set(cab.position.x+a*(7+5.9*r()),cab.position.y+1.71+r()*5.35,-10-r()*9)
  q.tint=new T.Color(['#ff92e8','#ffba56','#62f8da','#ff6846','#ffffb2'][total%5]);q.m.color.copy(q.tint);q.tips.material.color.copy(q.tint)
  q.rays=Array.from({length:72},(_,i)=>{let u=i*2.4,d=3+3*r();return [d*cos(u),d*sin(u),r()*4-2]})
  for(let i=0;i<72;i++)q.col.set([1,1,1,.28,.33,.72],i*6)
  q.geo.attributes.color.needsUpdate=true
  total++;ctx.tone(673+total%8*86,.38,'sine',.043,265)
 }
 function update(dt){
  if(out(ctx))return
  elapsed+=dt;clock-=dt
  let p=ctx.pointer
  if(ctx.hit('KeyA')||p.hit&&p.x<446&&p.y>548)companion(-1)
  else if(ctx.hit('KeyD')||p.hit&&p.x>822&&p.y>548)companion(1)
  else if(clock<0&&(ctx.hit('Space')||p.hit)){burst();clock=.18}
  if(clock<-.955){burst();clock=0}
  let phase=elapsed*.236
  cab.position.set(7.2*sin(phase),8.453-5.93*cos(phase),0)
  cab.rotation.z=.039*sin(1.63*elapsed)
  hero.tick(elapsed,.051,.292,max(0,sin(elapsed*3.17))*.451)
  hero.rotation.y=.268+.061*sin(elapsed)
  friend.tick(elapsed+1.337,.047)
  camera.position.set(cab.position.x+1.815*cos(phase),cab.position.y+3.021+.34*cos(phase),8.072)
  camera.lookAt(cab.position.x,cab.position.y+1.867,0)
  for(let q of bursts){
   q.age+=dt;q.o.visible=q.age<1.674;if(!q.o.visible)continue
   let t=q.age;q.m.opacity=min(1,1.68-t);q.tips.material.opacity=q.m.opacity
   q.rays.forEach(([a,b,d],i)=>{let j=i*6
    for(let k=0;k<2;k++){
     let u=max(0,t-k*.173),v=1.084*(1-Math.exp(-2.731*u))
     q.a[j++]=a*v;q.a[j++]=b*v-u*u*1.728;q.a[j++]=d*v
    }
   });q.geo.attributes.position.needsUpdate=true
  }
 }
 function draw(c){
  header(ctx,c,'Jubilee Pier','Riding with '+villagers[idx].name)
  panel(c,368,594,544,76,ink,cream,34,3)
  txt(c,ctx.touch?'Tap A for lights':'Space    Light up the sky',640,631,29,gold)
  arrow(c,400,631,-1);arrow(c,880,631,1)
  txt(c,ctx.touch?'Tap arrows to invite a friend':'A / D   Invite a friend     •     Esc   Step off',640,697,20,cream,'center','Body',5,ink)
 }
 return {scene,camera,draw,update}
}
export function create(ctx,{spot}){return spot==='market'?market(ctx):ride(ctx)}
