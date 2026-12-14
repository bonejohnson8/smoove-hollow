// Cedar Springs. All animations and the three ripples share the activity clock.
import * as T from 'three'
import {actor} from './actors.js'
import {newFriend} from './newfolk.js'
import {duck} from './fashion.js'
import {group,bake,ball,cyl,gem,box,ring,rod,lights,shadow} from './geo.js'
import {txt,panel} from './ui.js'

const {PI,sin,cos,max,min,exp,hypot}=Math, tau=2*PI
const ink=0x382336,wood=0x894531,cedar=0xc5733e,bamboo=0xe99a54,red=0xbb3743,
      moss=0x3e7956,sea=0x28756b,sand=0xffedbe,roof=0x3d3a5d,gilt=0xffc658,water=0x62dcdf
const stone=[0x4f5264,0x625565,0x4f5d69,0x625974]
function stream(s){
 const w=new T.ShaderMaterial({
  uniforms:{
   clock:{value:0},hits:{value:Array.from({length:4},()=>new T.Vector3(0,0,-2))}
  },
  vertexShader:`
   varying vec2 st;
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    st=wp.xz;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`
   varying vec2 st;
   uniform float clock;
   uniform vec3 hits[4];
   void main(){
    float t=clock;
    vec2 u=st+vec2(0.06*sin(4.*st.y+t),0.08*cos(2.*st.x+t));
    float r=length((u+vec2(.95,.08))/vec2(3.99,3.31));
    float f=sin(t+2.2*u.x+4.*u.y)*cos(3.6*u.y-1.01*u.x+t*.92) + sin(2.44*u.y+1.6*u.x-t*.56);
    vec3 medium=vec3(.03,.48,.49)+vec3(.012,.069,.044)*f;
    vec3 water=mix(medium,vec3(.018,.21,.29),smoothstep(.64,1.03,r));
    float fleck=sin(30.*u.y+5.*u.x+t*2.)*sin(7.*u.x-2.*u.y-t)+sin(13.*u.y+2.*u.x);
    water+=vec3(.22,.22,.16)*smoothstep(1.68,1.94,fleck);
    for(int i=0;i<4;i++){
     vec3 hit=hits[i];
     float d=distance(st,hit.xy);
     float radius=i==3?.91:.367;
     float a=fract((t+float(i)*.56)*.59);
     float line=1.-smoothstep(.003,.021,abs(d-radius-.29*a));
     float spot=1.-smoothstep(0.,radius+.21,d);
     water*=1.-spot*.45;
     water+=vec3(.3,.28,.21)*line*(1.-a);
     float p=t-hit.z;
     float ripple=1.-smoothstep(.005,.039,abs(d-radius*.43-2.02*p));
     water+=vec3(.63,.8,.63)*ripple*(1.-smoothstep(0.,1.24,p));
    }
    gl_FragColor=vec4(water,1.);
    #include <colorspace_fragment>
   }`
 })
 const pool=new T.Mesh(new T.CircleGeometry(1,64),w)
 pool.position.set(-.95,.294,-.08);pool.rotation.x=-PI*.5;pool.scale.set(4.018,3.325,1)
 s.add(pool)
 return w.uniforms
}
function garden(s,random,glow){
 const p=group(s)
 const dot=(x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,7)
 function stoneAt(x,y,z,r,h,style){
  const g=gem(p,x,y,z,r,h,r*.9,stone[style&3])
  g.rotation.y=x*z
  if(style%3===0)ball(p,x-.034,y+h*.626,z,r*.84,h*.31,r*.696,moss,7)
 }
 function clump(x,y,z,r){
  for(let j=0;j<7;j++){
   const a=j*2.3998
   gem(p,x+cos(a)*.18*r,y+.29*r,z+sin(a)*.179*r,.15*r,r*(.283+.26*random()),.106*r,j%2?0x82b63b:0x4c9448).rotation.set(.65*sin(a),0,-.66*cos(a))
  }
 }
 function lamp(x,y,z,r=1){
  const b=group(p,x,y,z);b.scale.setScalar(r)
  cyl(b,0,.134,0,.256,.267,.155,ink,8)
  cyl(b,0,.719,0,.181,.181,1.12,wood)
  cyl(b,0,1.29,0,.427,.33,.144,ink,8)
  cyl(b,0,1.67,0,.315,.29,.669,0xffce64,8)
  for(let i=0;i<4;i++)box(b,.216*cos(i*PI/2)-.216*sin(i*PI/2),1.66,.216*sin(i*PI/2)+.216*cos(i*PI/2),.046,.742,.046,wood)
  cyl(b,0,2.112,0,.126,.513,.278,roof,8)
  cyl(b,0,2.279,0,.053,.121,.238,ink)
  glow(x,y+1.677*r,z+.344*r,r*2.47)
 }
 box(p,0,-.78,0,34,1.25,48,sea)
 for(let j=0;j<31;j++){
  let z=-7.2-random()*3.5,x=j*.509-7.6,h=3+random()*3
  cyl(p,x,1.33,z,.081,.146,3,wood)
  for(let m=0;m<3;m++)cyl(p,x,h*(.452+m*.203),z,.015,1.45-m*.26,h*.693,j%2?0x14625a:0x225457,8)
 }
 for(let j=0;j<16;j++){
  let x=-7.5+j*.744,z=-5.84+sin(j*3.181)*.41
  let h=1.96+sin(j*.83)*.77
  stoneAt(x,h*.555,z,1.18,h,j)
  clump(x,h*1.341,z+.35,1.1)
 }
 for(let j=0;j<11;j++){
  let x=-4.5+j*.528,z=-4.12+sin(j*1.134)*.343
  stoneAt(x,.69,z,1.12,1.26+random()*.36,j)
  if(j>=5)clump(x,1.64,z+.33,1.011)
 }
 for(let i=0;i<14;i++){
  let x=-5.76+.33*i,y=1.26+random()*2.27,z=-5.11+sin(i)
  if(x<-4.6||x>-.83){
   cyl(p,x,y*.53,z,.06,.086,y,0x4d9741)
   cyl(p,x,y*.53,z,.079,.101,.051,0x8bc643)
   for(let q of [-1,1])gem(p,x+.141*q,y-.17,z,.146,.43,.079,0x94b948).rotation.z=-q*.62
  }
 }
 for(let i=0;i<28;i++){
  let a=i*tau/28
  let x=-.95+4.32*sin(a),z=-.08+3.652*cos(a)
  if(i>13&&i<=17)continue
  if(i>=9&&i<21){
   stoneAt(x,.126,z,.843,.71+random()*.273,i)
   if(i%2===1)clump(x,.609,z,1.073)
  }
 }
 // Cedar bath assembled from staves, with contrasting end grain.
 for(let i=0;i<56;i++){
  let a=i*tau/56
  if(i>=17&&i<40)continue
  const x=-.95+4.042*sin(a),z=-.08+3.34*cos(a)
  const pl=group(p,x,.173,z)
  pl.rotation.y=Math.atan2(sin(a)/4.042,cos(a)/3.34)
  let width=hypot(4.042*cos(a),3.34*sin(a))*.113
  box(pl,0,0,0,width,.76,.257,i%2?wood:0x9d4832)
  box(pl,0,.336,0,width*1.039,.188,.426,i%3?cedar:bamboo,.026)
  box(pl,0,-.023,.131,width*1.037,.103,.076,ink)
  dot(x+.144*sin(a),.609,z+.122*cos(a),.022,0x7c4727)
 }
 for(let k=0;k<10;k++){
  const x=2.944+.15*cos(k*2.242),z=.017+k*.34
  stoneAt(x,.145,z,.398+.18*sin(k*1.861),.473+.116*cos(k),k)
  if(k===4||k===9)clump(x,.48,z,.788)
 }
 for(let k=0;k<4;k++)stoneAt(-5.638,.03,3.09+k*.45,.833,.388,k)
 // Dock, arch and warm wood changing house.
 for(let j=0;j<22;j++){
  let z=2.7+j*.201
  box(p,3.088,.109,z,1.876,.22,.192,j%2?0x985034:0xad5736)
 } 
 for(let j=0;j<22;j++){
  let z=-4.18+j*.403
  box(p,5.964,.258,z,5.052,.554,.395,j%2?cedar:0xbf6a44)
 }
 for(let j=0;j<10;j++){
  box(p,4,.391,-.87-.403*j,2.96,.597,.388,j%2?bamboo:0xda8644)
 }
 for(let i=0;i<12;i++){
  let z=3.64+i*.425
  box(p,0,.006,z,17,.422,.415,i%2?0xb4633d:0xb15a30)
 }
 for(let x of [2.642,5.417])box(p,x,2.141,-2.745,.216,3.3,.223,0x682b32,.052)
 box(p,4,2.275,-3.046,4.83,3.02,.32,0x6f3530)
 for(let j=0;j<7;j++){
  let x=2.971+j*.364
  box(p,x,1.891,-2.854,.339,1.959,.104,0xffc064)
  for(let k=0;k<5;k++)box(p,x,1.283+k*.341,-2.787,.395,.027,.045,wood)
 }
 box(p,4.042,3.13,-2.615,3.486,.252,.786,ink)
 for(let j=0;j<12;j++)cyl(p,2.373+j*.298,3.321,-2.491,.192,.192,1.637,roof).rotation.x=1.261
 for(let j=0;j<4;j++){
  let x=3.108+j*.617
  box(p,x,2.761,-2.079,.605,.836,.055,0x8b3345)
  for(let k=-1;k<=1;k++)rod(p,[x+k*.087,2.668,-2.041],[x+k*.086+.028,2.895,-2.041],.015,sand)
  ball(p,x,2.66,-2.044,.166,.042,.022,sand)
 }
 for(let i of [0,1]){
  const x=2.376+i*3.421,z=-1.922
  ball(p,x,2.643,z,.281,.376,.277,0xfb733a,12)
  for(let k of [-1,1])cyl(p,x,2.643+k*.338,z,.154,.154,.103,ink)
  glow(x,2.613,z+.231,1.52)
 }
 lamp(-4.871,.11,-1.254,1.05);lamp(1.144,.352,-2.97,.86);lamp(4.913,.504,1.12,.755)
 for(const i of [-1,1]){
  let x=i<0?-5.38:1.27,z=i<0?-3.8:-4.87
  rod(p,[x,-.31,z],[x+.31,3.381,z-.38],.374,wood,.193)
  for(let j=0;j<6;j++){
   let dx=i*(j%2?1:-1)*(.275+j*.212)
   rod(p,[x+.141,2.09+.17*j,z],[x+dx,3.181+.16*j,z-.391],.135,wood,.064)
   for(let k=0;k<3;k++)ball(p,x+dx+.327*sin(k*2.11),3.12+.158*j+.299*k,z-.43+.521*cos(k*2.11),1.13,.51,.946,[0xc33b3c,0xf55d2f,0xf59a34][k],8)
  }
 }
 for(let k=0;k<11;k++){
  let x=3.43+k*.24,z=2.63+1.025*cos(k*.44)
  let i=k*2.47
  for(let j=0;j<2;j++)ball(p,x+j*.05,.543,z+j*.051,.043,.012,.076,k%3?0xf4b038:0xe84424,7).rotation.y=i+j*.75
 }
 // Wooden bucket on the deck, folded towels, and a hot tea set.
 cyl(p,4.683,.793,.36,.374,.313,.492,bamboo)
 cyl(p,4.683,1.039,.36,.333,.348,.029,wood)
 for(let y of [.659,.949])ring(p,4.683,y,.36,y*.125+.254,.029,ink)
 for(let i=0;i<3;i++){
  box(p,4.254,.635+.16*i,1.859,1.254,.167,.616,i===1?0x7acacf:sand,.061)
  for(let j of [0,1])box(p,3.808+j*.082,.633+.16*i,2.159,.045,.148,.019,red)
 }
 box(p,4.469,.834,-1.581,1.262,.117,.527,wood)
 for(let i of [-1,1]){
  cyl(p,4.4+.438*i,.695,-1.581,.072,.103,.335,wood,7)
  cyl(p,4.469+.283*i,.992,-1.581,.118,.084,.229,sea,9)
  cyl(p,4.469+.283*i,1.113,-1.581,.092,.09,.012,0x91ba64,9)
 }
 for(let i=0;i<13;i++){
  const a=2.398*i
  let x=-4.757-.422*sin(a),z=2.21+.694*cos(a)
  stoneAt(x,.055,z,.596,.584,i)
  if(i%2)clump(x,.382,z,.821)
 }
 bake(p)
}
function vapor(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const c=canvas.getContext('2d'),g=c.createRadialGradient(48,48,1,48,48,47)
 for(let [pos,col] of [[0,'#ffffff'],[.23,'#ffffffe0'],[.57,'#ffffff55'],[1,'#ffffff00']])g.addColorStop(pos,col)
 c.fillStyle=g;c.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
export function create(ctx){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5.75,5.75,3.234375,-3.234375,.08,65)
 const s=ctx.state
 let seed=1470
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 scene.background=new T.Color(0x446794)
 scene.fog=new T.Fog(0x49739b,20.9,30)
 const l=lights(scene)
 l.sun.color.set(0xffd9a8);l.sun.intensity=1.964;l.sky.intensity=1.65;l.rim.color.set(0xb1f6ff);l.rim.intensity=1.24
 cam.position.set(0,9.67,18);cam.lookAt(0,.886,0);cam.updateMatrixWorld()
 let fog=vapor()
 function sprite(x,y,z,size,color,alpha){
  const a=new T.Sprite(new T.SpriteMaterial({map:fog,color,opacity:alpha,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  a.scale.setScalar(size);a.position.set(x,y,z);scene.add(a);return a
 }
 function glow(x,y,z,size){sprite(x,y,z,size,0xff9954,.85)}
 garden(scene,rand,glow)
 const uni=stream(scene)
 const mist=Array.from({length:18},(_,i)=>{
  let a=(i+rand())*tau/18
  return {a,i:rand(),dot:sprite(0,0,0,1.28,0xccfbff,.29)}
 })
 const falls=group(scene)
 const drops=[]
 for(let i=0;i<9;i++){
  let x=-3.97+.153*i,z=-2.535+sin(i)*.074,y=2.361+.102*cos(i*2.2)
  rod(falls,[x,y,z-.404],[x,.262,z+.102],.158,i%3?water:0x4dc3d7,.178)
  ball(falls,x,y-.021,z-.52,.161,.183,.32,0x88e2ef)
  let jet=ball(scene,x,y,z,.029,.253,.031,0xccfbf4,7);jet.rotation.x=-.249
  let foam=ball(scene,x,.363,z+.204,.295,.22,.246,0xf1fff9,8)
  drops.push({x,y,z,jet,foam})
 }
 bake(falls)
 const fx=group(scene)
 for(let i=0;i<11;i++)ball(fx,-3.33+sin(i*2.401)*1.189,.318,-2.427+.71*cos(i*2.401),.159,.05,.097,0xd0fefd,8)
 bake(fx)
 const petals=Array.from({length:13},(_,i)=>{
  const x=(i*7.1)%10-5.5,z=sin(i*3.5)*3.01
  let a=ball(scene,x,0,z,.043,.014,.084,[0xffcf48,0xff7751,0xff9979][i%3],7)
  return {a,x,z}
 })
 const sparks=[]
 for(let i=0;i<19;i++){
  let x=-5.38+10.94*rand(),z=-3.81+5.09*rand(),y=.442+2.46*rand()
  let a=ball(scene,x,y,z,.023,.023,.023,0xffef61,6)
  sparks.push({a,x,y,z})
 }
 const clover=newFriend('bunny')
 scene.add(clover);clover.position.set(3.265,.421,-.794);clover.rotation.y=-.688
 shadow(scene,3.164,-.86,.883,.619,.48,.713)
 const hero=actor('theo')
 if(!hero.hatIndex){
  // Cedar Springs complimentary duck towel.
  box(hero.parts.head,0,.597,0,.697,.172,.47,sand,.041)
  box(hero.parts.head,0,.722,0,.669,.108,.442,sand,.045)
  box(hero.parts.head,-.2,.637,.242,.041,.166,.021,red)
  box(hero.parts.head,-.107,.637,.242,.032,.166,.021,red)
 }
 hero.scale.setScalar(1.197);scene.add(hero)
 const toys=[[-2.941,1.341],[.014,1.724],[1.082,-.453]].map(([x,z],i)=>{
  const g=duck(scene);bake(g)
  return {x,z,g,i,start:-4}
 })
 const bubbles=Array.from({length:24},()=>ball(scene,0,0,0,.064,.064,.064,0xd0fcfa,7))
 let tick=0,last=-5,chosen=-1,serial=0,action=0,duckNotes=[392,494,587,784,880,784,659,494]
 const splash=new T.Vector3(),pt=new T.Vector3()
 const active=()=>s.bathDay===s.day
 let soak=active()?1:0
 function splashAt(q,id){
  uni.hits.value[id].z=tick;last=tick;chosen=id
  splash.copy(q.position);splash.y=.319
 }
 function playDuck(i){
  let toy=toys[i];toy.start=tick;splashAt(toy.g,i)
  let f=duckNotes[serial++%duckNotes.length]
  ctx.tone(f*.644,.087,'triangle',.096,f)
  ctx.tone(f,.207,'sine',.092,f*.915,.068)
  ctx.tone(f*2,.169,'sine',.023,f*1.92,.092)
 }
 function update(dt){
  let p=ctx.pointer||{}
  if(ctx.hit('Escape')||(!ctx.touch&&p.hit&&p.x<144&&p.y<88)){ctx.exit();return}
  tick+=dt;action+=dt
  if(action>.18&&(ctx.hit('Space')||p.hit)){
   action=0
   if(!active()){
    s.bathDay=s.day
    ctx.save()
    splashAt(hero,3)
    for(let i=0;i<4;i++)ctx.tone([392,494,587,784][i],.46,'sine',.081,undefined,.146*i)
    for(const q of toys)q.start=tick+.169*(q.i+1)
   }else{
    let id=serial%3
    if(p.hit)for(const q of toys){
     pt.copy(q.g.position);pt.y+=.41;pt.project(cam)
     if(hypot(p.x-640*(1+pt.x),p.y-360*(1-pt.y))<66)id=q.i
    }
    playDuck(id)
   }
  }
  const t=tick
  uni.clock.value=t
  soak+=((active()?1:0)-soak)*(1-exp(-4*dt))
  clover.tick(t,.006)
  for(let i of [-1,1]){
   clover.parts['leg'+i].rotation.x=-1.155+.16*sin(3*t+i)
   clover.parts['arm'+i].rotation.x=-.658+.039*cos(t*3+i)
   clover.parts['arm'+i].rotation.z=i*.09
  }
  hero.tick(t,0,0)
  hero.rotation.y=.159+.167*sin(1.28*t)
  hero.position.set(-1.208,-.072-.807*soak+.039*sin(t*2.23),-.379)
  hero.parts.head.rotation.x=-.17+.056*sin(t*2.553)
  for(let i of [-1,1]){
   hero.parts['arm'+i].rotation.z=i*(.118+soak*.62+.063*sin(t*2+i))
   hero.parts['arm'+i].rotation.x=-.218-.302*soak
  }
  uni.hits.value[3].x=hero.position.x;uni.hits.value[3].y=hero.position.z
  for(const q of toys){
   const {g,x,z,i}=q,u=t*.56+i*2.39,a=t-q.start,jump=a>=0&&a<.53?sin(PI*a/.53):0
   g.position.set(x+cos(u)*.282,.23+.029*sin(3*u)+.65*jump,z+.27*sin(1.37*u))
   g.rotation.set(-.039+.059*sin(5*u),.581*cos(u)+.44-i*.436,.115*cos(u*2.23)+jump*.324)
   uni.hits.value[i].x=g.position.x;uni.hits.value[i].y=g.position.z
  }
  for(let [i,q] of drops.entries()){
   let f=(t*1.6+i*.631)%1
   q.jet.position.set(q.x,q.y-.174-f*1.855,q.z-.21+f*.43)
   q.foam.position.y=.348+.08*cos(t*5.42+i)
  }
  for(let q of mist){
   let f=(t*.226+q.i)%1
   q.dot.position.set(-.95+3*cos(q.a)+f*.344*sin(t+q.a),.294+f*1.854,2.111*sin(q.a))
   q.dot.scale.set(1.017+f*.415,.612+f*1.86,1)
   q.dot.material.opacity= .283*sin(f*PI)
  }
  for(let [i,q] of petals.entries()){
   let f=(t*.139+i*.165)%1
   q.a.position.set(q.x+.619*sin(f*5.2+i),.303+4.35*max(0,1-1.19*f),q.z+.209*cos(f*4.927+i))
   q.a.rotation.set(cos(f*PI*2),i+f*PI,sin(f*PI*4))
  }
  for(let [i,q] of sparks.entries()){
   q.a.position.set(q.x+.392*sin(i+t*.704),q.y+.214*cos(.8*t+i),q.z+.426*sin(.93*t-i))
   q.a.scale.setScalar(.032*max(0,sin(1.751*t+i)))
  }
  for(let [i,v] of bubbles.entries()){
   let u=(t-last)*1.063-.117*(i%3),a=i*2.399
   v.visible=u>0&&u<1
   if(v.visible){
    let spread=(.226+u)*(chosen===3?1.31:.71)
    v.position.set(splash.x+spread*sin(a),splash.y+u*1.727+.516*sin(PI*u+i*.056),splash.z+spread*cos(a))
    v.scale.setScalar(.074*sin(u*PI))
   }
  }
 }
 function draw(c){
  let brown='#432739',butter='#fff2cd',green='#116a65',gold='#ffcf53'
  if(!ctx.touch){panel(c,23,24,118,47,butter,brown,24,3);txt(c,'Esc   Exit',82,47,23,brown)}
  panel(c,ctx.touch?98:163,22,263,54,brown,gold,27,3)
  txt(c,'Cedar Springs',ctx.touch?229:294,49,30,butter)
  panel(c,838,24,331,48,active()?green:brown,gold,24,3)
  txt(c,active()?'+6 mine slots until tomorrow':'Day '+s.day+'     •     Free admission',1003,48,22,butter)
  let key=ctx.touch?'Tap A':'Space'
  if(!active()){
   panel(c,325,551,630,136,butter,brown,36,5)
   txt(c,'A little room in those jeans',640,585,32,brown)
   txt(c,'Carry 6 more items in the mine today.',640,619,22,'#885334','center','Body')
   panel(c,484,643,312,53,green,brown,27,4);txt(c,key+'   •   Soak',640,670,27,butter)
  }else{
   panel(c,408,620,464,61,green,butter,31,4)
   txt(c,key+'    •    Make a duck sing',640,651,26,butter)
   if(chosen===3&&tick-last<2.57){
    panel(c,373,526,534,69,butter,brown,27,4)
    txt(c,'Refreshed!   +6 mine slots',640,560,32,green)
   }
  }
 }
 return {scene,camera:cam,draw,update}
}
