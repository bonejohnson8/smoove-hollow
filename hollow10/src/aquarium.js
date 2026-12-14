// The county aquarium. Every catch gets its own exhibit.
import * as T from 'three'
import {group,box,ball,gem,rod,ring,cyl,bake,lights,shadow} from './geo.js'
import {actor} from './actors.js'
import {fishList,fishModel} from './fishing.js'
import {panel,txt} from './ui.js'
const sin=Math.sin,cos=Math.cos,pi=Math.PI
const waterNames=['Blackwater Lake','Saltwhistle Pier','Sunken Pit']
const tips=['Cast at Blackwater Lake to start your collection.','Find Saltwhistle Pier on the south coast.','Reach the second mine gallery to open Sunken Pit.']
const paper='#fff3cf',ink='#372238',navy='#123646',gold='#ffcf57',mint='#89f5d4'
const clamp=t=>Math.min(1,Math.max(0,t))

function glass(scene){
 const water=new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  varying vec2 v;
  uniform float clock;
  void main(){
   float t=clock*.48;
   vec2 p=v;
   float a=sin(41.7*p.x+sin(t+6.*p.y)*.24+t*.34);
   float b=sin(33.7*p.x+sin(2.*t+7.*p.y)*.42);
   float h=p.y+.014*a+.009*b;
   float light=pow(max(0.,h),2.3);
   vec3 col=mix(vec3(.004,.035,.083),vec3(.018,.60,.635),light);
   col+=vec3(.012,.084,.082)*sin(h*3.);
   float ray=p.x-(p.y-.5)*.185;
   float c=sin(51.*ray+.7*sin(22.*ray+1.5*t)+.7*sin(89.*ray-t));
   float d=sin(98.*ray-.8*sin(147.*ray+t));
   float rays=.17*pow(max(c,0.),2.)+.15*smoothstep(.66,.98,d);
   col+=vec3(.56,1.,.93)*rays*light;
   col+=vec3(.05,.34,.34)*smoothstep(.66,.84,h);
   col*=1.-1.48*pow(abs(p.x-.5),1.5);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 })
 const sheet=new T.Mesh(new T.PlaneGeometry(18,10),water)
 sheet.position.set(0,3.64,-5.4)
 scene.add(sheet)
 return water
}

function buildTank(scene){
 let seed=831659
 const r=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const g=group(scene)
 const stone=[0x30566f,0x385080,0x437890,0x70628d]
 const brass=0xe3a85e,navy=0x273453
 // Gravel and broken slate line the pool.
 box(g,0,.15,-1,18,.35,9.4,0x60adb3)
 for(let i=0;i<130;i++){
  const x=r()*16-8,z=-4.8+r()*7.4
  const a=.108+r()*.29
  gem(g,x,.338,z,a,a*(.18+r()*.46),a*.9,[0x6594a3,0x7399a5,0x9fc2af,0xb2caa6][i%4])
 }
 for(let i=0;i<44;i++){
  const x=r()*16-8,z=-4.83+2.17*r()
  const h=.91+r()*1.22+.026*x*x
  gem(g,x,.11,z,h*.37,h,h*.382,stone[i%4])
 }
 // Fan coral and tape grass frame the center.
 function kelp(x,z,h){
  const col=[0x3aa9a7,0x4376a2,0x40c693,0x5fd6a9]
  for(let j=0;j<7;j++){
   const a=(j-3)*.21+(r()-.5)*.22
   const w=h*(.59+.27*r())
   let o=ball(g,x+sin(a)*w*.42,.31+cos(a)*w*.42,z+(r()-.5)*.25,.075+.096*r(),w*.51,.075,col[j%4])
   o.rotation.z=-a
  }
 }
 function coral(x,z,h){
  const co=[0xff7e62,0xf45d77,0xff9982]
  for(let i=-2;i<=2;i++){
   const a=[x,.37,z],b=[x+i*.108*h,.89*h,z+.12*r()]
   const c=[b[0]+i*.139*h,1.18*h-.082*Math.abs(i),b[2]+.041]
   const d=[c[0],c[1]+(.11+r()*.51)*h,c[2]]
   rod(g,a,b,.106,co[1],.088)
   rod(g,b,c,.091,co[0],.071)
   rod(g,c,d,.072,co[0],.057)
   ball(g,...d,.058,.063,.058,co[2])
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   const x=s*(3.77+i*.438),z=-3.96+.486*i
   kelp(x,z,1.81+r()*1.98)
   gem(g,x,.34,z+.27,.568+r()*.633,.47+r()*.91,.676,stone[i%4])
  }
  for(let i=0;i<6;i++)kelp(s*(1.24+i*1.18),1.62-.39*r(),1.1+r()*1.08)
  coral(s*4.44,-.37,1.43)
  coral(s*6.45,1.04,1.37)
  coral(s*2.84,1.22,.85)
 }
 // Brass frame with rivets, wood plinth and rail.
 for(let s of [-1,1]){
  const x=s*7.76
  box(g,x,3.82,2.05,.86,8.41,.77,navy,.082)
  box(g,x-s*.385,3.82,2.21,.094,8.42,.448,brass,.03)
  for(let j=0;j<8;j++)ball(g,x,.581+.944*j,2.46,.087,.087,.068,brass)
  for(let i=0;i<2;i++){
   const y=i?7.16:.78
   box(g,x-s*.369,y,2.47,1.09,1.08,.061,navy).rotation.z=.786
   box(g,x-s*.491,y,2.51,1.26,.095,.081,brass).rotation.z=s*(i?.785:-.785)
  }
 }
 for(let y of [.54,7.392]){
  box(g,0,y,2.31,16.4,.676,.51,navy)
  for(let s of [-1,1])box(g,0,y+s*.351,2.36,16.32,.074,.53,brass)
  for(let i=-8;i<=8;i++)ball(g,i*.839,y,2.605,.071,.071,.055,brass)
 }
 box(g,0,-.056,2.288,17,.54,.71,0x7b4c3e)
 box(g,0,8.09,2.306,17,.7,.71,0x344560)
 box(g,0,-.419,6.5,18,.28,8.7,0x613d39)
 for(let i=0;i<23;i++){
  const x=-8.84+i*.821
  box(g,x,-.235,6.43,.803,.26,8.61,i%2?0xa56148:0x8b523e)
  for(let z of [3.67,7.13])cyl(g,x,-.105,z,.042,.042,.011,0x754431)
 }
 for(let x of [-7.4,-4.13,4.13,7.4]){
  cyl(g,x,.684,3.23,.079,.09,1.56,0x7f4934)
  cyl(g,x,.034,3.23,.139,.2,.286,brass)
  ball(g,x,1.416,3.23,.164,.164,.164,brass)
 }
 rod(g,[-8.5,1.23,3.23],[8.5,1.23,3.23],.064,brass)
 bake(g)
 const bubbles=[]
 for(let i=0;i<4;i++){
  const plume=group(scene),x=[-6.49,-3.12,3.38,6.23][i]
  plume.position.set(x,0,-1.71+r()*1.54)
  for(let j=0;j<14;j++){
   const radius=.018+r()*.055,px=r()*.78-.39,py=.61+r()*6.27
   ring(plume,px,py,0,radius,.008,0x93f4f1).rotation.x=0
   ball(plume,px-radius*.36,py+radius*.68,.012,radius*.268,radius*.255,.013,0xfaffff,7)
  }
  bake(plume)
  const following=plume.clone()
  scene.add(following)
  bubbles.push({plume,x,following})
 }
 const schools=[]
 for(let s of [-1,1]){
  const school=group(scene)
  for(let i=0;i<9;i++){
   const x=r()*3.1,y=r()*1.11,z=r()*.62
   const size=.098+r()*.119
   const co=i%3===1?0x4194ae:0x258294
   ball(school,x,y,z,size,size*.457,size*.33,co,8)
   rod(school,[x-size*1.27,y,z],[x-size*.58,y,z],size*.49,co,.014,6)
  }
  bake(school);school.scale.x=s
  schools.push(school)
 }
 return t=>{
  bubbles.forEach(({plume,x,following},i)=>{
   plume.position.y=((t*.51+1.72*i)%7)-7
   plume.position.x=x+.13*sin(2*t+i)
   following.position.x=plume.position.x
   following.position.y=plume.position.y+7
  })
  schools.forEach((q,i)=>{
   const s=i?1:-1
   q.position.set(s*((t*(.812+i*.24)+8.3*i+3.78)%23-13.76),3.05+1.74*i+.26*sin(t*.776),-4.466)
  })
 }
}

export function create(ctx){
 const scene=new T.Scene()
 scene.background=new T.Color(0x23364c)
 const camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,100)
 camera.position.set(0,6.52,27)
 camera.lookAt(0,3.06,0);camera.updateMatrixWorld()
 const light=lights(scene)
 light.sky.color.set(0xe2ffff)
 light.rim.color.set(0x62e6ff)
 light.rim.intensity=1.36
 const water=glass(scene),animate=buildTank(scene)
 const visitors=[actor(),actor('boss')]
 visitors.forEach((a,i)=>{
  scene.add(a)
  a.position.set(i?5.69:-5.69,-.101,4.26)
  a.rotation.y=pi+(i?.5:-.55)
  if(i)a.scale.setScalar(1.243)
  shadow(scene,a.position.x,4.21,1.14,.65,.69,-.097)
 })
 const data=ctx.state.fish
 const owned=fishList.filter(f=>data.book?.[f.id]?.count)
 const loan=!owned.length
 const exhibits=loan?[0,54,97,14,58,111].map(id=>fishList[id]):owned
 let pos=Math.max(0,exhibits.findIndex(q=>q.id===data.last)),model
 let t=0,spawn=0,feed=-8,paid=false,swipe=1,repeat=0
 const jump=exhibits.length>=12?10:1
 const tone=(pitch,d=.135,delay=0)=>ctx.tone(pitch,d,'triangle',.08,pitch*1.06,delay)
 function clear(){
  if(!model)return
  model.removeFromParent()
  model.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})
  model=null
 }
 function show(step){
  clear()
  pos=(pos+step+exhibits.length)%exhibits.length
  swipe=Math.sign(step)||1;spawn=t;feed=-8
  model=fishModel(exhibits[pos].id)
  scene.add(model)
  if(step){tone(356+36*pos%290);tone(627,.12,.059)}
 }
 show(0)
 const food=group(scene)
 for(let i=0;i<5;i++)ball(food,.232*sin(i*5),.051*i,.102*cos(i*4),.06,.064,.062,i%2?0xffcf52:0xf89139)
 bake(food);food.visible=false
 function snack(){
  if(t-feed<1.38)return
  feed=t;tone(515,.112);tone(795,.127,.581);tone(970,.156,.74)
 }
 function update(dt){
  t+=dt
  const p=ctx.pointer||{}
  if(ctx.hit('Escape')||(!ctx.touch&&p.hit&&p.x<144&&p.y<89)){ctx.exit();return}
  if(!data.exhibit&&owned.length>=5){
   data.exhibit=true;ctx.state.money+=100;ctx.save();paid=true
   ;[523,659,783,1046].forEach((q,i)=>tone(q,.255,i*.087))
  }
  if(t>.136){
   let step=0
   if(ctx.hit('KeyA'))step=-1
   if(ctx.hit('KeyD'))step=1
   if(ctx.hit('KeyW'))step=-jump
   if(ctx.hit('KeyS'))step=jump
   if(step)repeat=t+.47
   else if(repeat&&t>repeat){
    step=ctx.held('KeyA')?-1:ctx.held('KeyD')?1:0
    repeat=step?t+.227:0
   }
   if(p.hit&&p.y>214&&p.y<383&&(p.x<236||p.x>1044))step=p.x<640?-1:1
   if(step&&exhibits.length>1)show(step)
   else if(ctx.hit('Space')||(p.hit&&p.x>235&&p.x<1045&&p.y>120))snack()
  }
  water.uniforms.clock.value=t
  animate(t)
  const born=clamp((t-spawn)/.43),f=t-feed
  visitors.forEach((q,i)=>{
   const cheer=clamp((f-.57-i*.154)/.576)
   q.tick(t+i*2,0,0,cheer)
   q.position.y=-.101+.15*sin(pi*cheer)
  })
  const up=sin(pi*clamp((f-.241)/.846))
  const size=1.715*(1-.14*(1-born)**2)
  const x=.973*sin(t*.703)+swipe*4.16*(1-born)**3
  model.position.set(x,4.066+.121*sin(t*1.79)+up*.66,-.216+.12*cos(t))
  model.scale.setScalar(size)
  model.rotation.set(-.06+.028*cos(t),.269*sin(t*.88)-.282,.059*sin(t*1.75)-up*.214)
  model.tick(t+up*.3)
  food.visible=f<.654
  if(food.visible)food.position.set(x-1.935,7.52-f*3.85,.844)
 }
 function draw(c){
  const f=exhibits[pos],rec=data.book?.[f.id],touch=ctx.touch
  const badge=(x,y,w,s,bg=navy,fg=paper,fs=24)=>{
   panel(c,x-w*.5,y-25,w,50,bg,bg===navy?'#eabb74':ink,23,3)
   txt(c,s,x,y+1,fs,fg)
  }
  if(!touch)badge(80,47,117,'Esc  Exit',paper,ink,22)
  badge(touch?228:280,47,249,'Aquarium',navy,paper,31)
  badge(1045,47,242,owned.length+' / '+fishList.length+'   Found',navy,mint,25)
  const reward=paid&&t<5?'Exhibit award!  +100 scrip':data.exhibit?'County angler award':owned.length+' / 5 found   •   Earn 100 scrip'
  badge(661,47,395,reward,data.exhibit?gold:navy,data.exhibit?ink:gold,23)
  if(exhibits.length>1){
   for(let s of [-1,1]){
    const x=640+s*497,y=288
    c.save();c.lineCap='round';c.lineJoin='round'
    panel(c,x-43,y-43,86,86,navy,'#f9cc76',43,4)
    c.beginPath();c.moveTo(x-s*7,y-17);c.lineTo(x+s*11,y);c.lineTo(x-s*7,y+17)
    c.lineWidth=9;c.strokeStyle=paper;c.stroke();c.restore()
    if(!touch)badge(x,y+63,52,s===1?'D':'A',paper,ink,22)
   }
  }
  const eat=t-feed-.623
  if(eat>=0&&eat<.91){
   c.save()
   for(let j=0;j<4;j++){
    const x=640+77*sin(t*.703)-151+j*36
    const y=213-71*eat+14*sin(j*5)
    c.fillStyle=j%2?gold:'#ff8087';c.globalAlpha=1-eat**3
    c.beginPath();c.moveTo(x,y+12)
    c.bezierCurveTo(x-34,y-9,x-7,y-21,x,y-8)
    c.bezierCurveTo(x+7,y-21,x+34,y-9,x,y+12);c.fill()
   }
   c.restore()
  }
  panel(c,269,456,742,223,paper,ink,33,4)
  const heading=loan?'Guest exhibit':jump===1?'Your collection':touch?'Hold to scroll':'W / S   Jump 10'
  badge(640,455,346,heading+'   '+(pos+1)+' / '+exhibits.length,navy,mint,24)
  txt(c,f.name,640,520,f.name.length>23?36:41,ink)
  const facts=loan?f.rarity+'   •   '+waterNames[f.site]:waterNames[f.site]+'   •   '+f.rarity+'   •   '+rec.count+' caught   •   Best '+rec.cm+' cm'
  txt(c,facts,640,567,25,'#0c7469')
  const lore=loan?tips[f.site]:f.bio
  txt(c,lore,640,613,23,'#764037','center','Body')
  badge(640,666,276,(touch?'Action':'Space')+'   Feed the fish',gold,ink,23)
 }
 update(0)
 return {scene,camera,draw,update,leave:clear}
}
