// Porchlight. Three company houses, a little dance floor and an entire
// valley beyond the roofs. The distant tree line is painted at load time.
import * as T from 'three'
import {box,cyl,gem,ball,rod,group,ring,bake,lights} from './geo.js'
const {PI,sin,cos,atan2,hypot}=Math,tau=2*PI
const wood=0x713e48,oak=0xaf6051,ink=0x291d37,cream=0xffd999,amber=0xffaf38
const palette=[0xff715d,0xffbe4e,0x40d2c0,0xf386ab,0x81b7ec]
function valley(scene,r){
 const can=document.createElement('canvas'),c=can.getContext('2d')
 can.width=2048;can.height=1024;c.scale(2/3,2/3)
 c.translate(1536,1120);c.scale(40,-40)
 const sky=c.createLinearGradient(0,0,0,13)
 for(const [y,color] of [[0,'#f2a377'],[.18,'#ba678e'],[.42,'#503c84'],[.69,'#18255d'],[1,'#08153c']])sky.addColorStop(y,color)
 c.fillStyle=sky;c.fillRect(-39,-11,78,40)
 for(let i=0;i<770;i++){
  const x=r()*68-34,y=r()*22+3,d=.012+.024*r()
  c.fillStyle='rgba(255,249,221,'+(.24+r()*.76)+')'
  c.beginPath();c.arc(x,y,d,0,tau);c.fill()
  if(i%9===1){c.fillRect(x-d*.4,y-d*3,d*.8,d*6);c.fillRect(x-d*2,y-d*.4,d*4,d*.8)}
 }
 // A faint river of starlight across the upper sky.
 for(let i=0;i<1360;i++){
  const x=52*(r()-.5),y=15+.45*x+sin(.25*x)+6*(r()-.5)+4*(r()-.5)
  c.fillStyle='rgba(136,181,255,'+(.12+r()*.48)+')'
  if(y<8)continue
  c.beginPath();c.arc(x,y,.011+r()*.032,0,tau);c.fill()
 }
 // The moon above the trestles.
 const mx=8.3,my=6.17
 let g=c.createRadialGradient(mx,my,0,mx,my,4.5)
 g.addColorStop(0,'#ffe19a9c');g.addColorStop(1,'#f6ab8e00')
 c.fillStyle=g;c.fillRect(mx-5,my-5,10,10)
 c.fillStyle='#ffebb4';c.beginPath();c.arc(mx,my,1.04,0,tau);c.fill()
 for(let i=0;i<28;i++){
  const x=r()*60-30,y=3+r()*4,w=.7+r()*3
  c.fillStyle='rgba(255,162,175,.15)'
  c.beginPath();c.ellipse(x,y,w,.05+w*.015,0,0,tau);c.fill()
 }
 for(let layer=0;layer<3;layer++){
  c.fillStyle=['#685487','#42447d','#202954'][layer]
  for(let i=0;i<680;i++){
   const x=i*.1-34,a=x+12*layer,y=3.7-layer*1.22+sin(.36*a)+.52*cos(.91*a)+.12*r()
   c.fillRect(x,-11,.12,11+y)
   if(layer===0||r()<.45)continue
   const h=.28+r()**3*1.22
   c.beginPath();c.moveTo(x-.2*h,y-.27);c.lineTo(x,y+h);c.lineTo(x+.2*h,y-.27);c.fill()
  }
 }
 const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace
 const bg=new T.Mesh(new T.PlaneGeometry(76.8,38.4),new T.MeshBasicMaterial({map,fog:false}))
 bg.position.set(0,8.8,-37);scene.add(bg);scene.background=new T.Color(0x091439)
}
function gable(p,cx,hue,tint,windows,off){
 const center=cx===0,house=group(p,cx,0,-5.6),e=center?3.2:2.86,top=e+(center?1.38:1.17)
 house.rotation.y=-cx*.022
 box(house,0,e*.5,-1.2,4.42,e,2.4,hue)
 for(let i=0;i<17;i++){
  let y=.31+i*.24
  if(y>top-.04)break
  const w=y<e?4.48:4.48*(top-y)/(top-e)
  box(house,0,y,-.04,w,.22,.18,i%3?hue:tint)
  box(house,0,y-.114,.024,w,.026,.068,wood)
 }
 const lights=group(windows,cx,0,-5.6)
 lights.rotation.y=house.rotation.y
 const roof=center?0x34446a:cx>0?0x3b4965:0x3a4157
 for(const side of [-1,1]){
  let a=atan2(top-e,2.22),w=2.44/cos(a)
  const y=top-1.22*Math.tan(a)
  box(house,side*1.22,y,-.95,w,.23,3.14,roof).rotation.z=-side*a
  box(house,side*1.22,y,.662,w,.179,.14,cream).rotation.z=-side*a
  box(house,side*1.21,y-.16,.61,w,.152,.11,wood).rotation.z=-side*a
  for(let i=0;i<5;i++){
   const sx=.25+i*.49
   box(house,side*sx,top+.134-sx*Math.tan(a),-.94,.07,.057,3.12,0x647297)
  }
  const x=side*1.4
  box(house,x,1.7,.081,1.132,1.53,.13,wood)
  box(lights,x,1.7,.16,.93,1.31,.075,0xffecbf)
  for(let j=0;j<3;j++)box(lights,x,1.24+.456*j,.167,.926,.41,.074,[0xffc875,0xffe199,0xffefc2][j])
  for(let a of [-1,1]){
   box(house,x+a*.5,1.7,.201,.095,1.45,.107,cream)
   box(house,x,1.7+a*.68,.213,1.17,.098,.126,cream)
   box(house,x,1.7+a*.235,.211,.96,.049,.062,wood)
  }
  box(house,x,1.7,.211,.061,1.39,.076,wood)
  box(house,x,1,.26,1.24,.125,.28,oak)
  if(side===1)for(let a of [0,1]){
   const y=.245-a*.12
   box(house,0,y,1.26+a*.28,1.545,.18,.398,oak)
   box(house,0,y+.091,1.42+a*.28,1.556,.046,.08,cream)
  }
  const px=side*2.16
  box(house,px,1.4,1.04,.162,2.72,.174,cream)
  box(house,px,.67,1.04,.23,.74,.23,wood)
  for(let j=0;j<5;j++)box(house,side*(.78+.279*j),.68,1.08,.065,.72,.084,cream)
  box(house,side*1.41,1,1.1,1.54,.122,.173,wood)
  box(house,side*1.41,1.066,1.1,1.54,.03,.18,cream)
  rod(house,[px,2.03,1.02],[px-side*.48,2.56,1.02],.067,cream,.067,6)
 }
 box(house,0,.19,.56,4.66,.38,1.2,wood)
 box(house,0,.366,.594,4.69,.093,1.28,oak)
 box(house,0,1.38,.06,.989,2.18,.103,cream)
 box(house,0,1.38,.136,.85,2.065,.087,0x633e4b)
 box(lights,0,1.93,.19,.54,.55,.044,0xffce80).rotation.z=PI*.25
 gem(house,.3,1.22,.24,.075,.075,.068,amber)
 box(house,0,2.716,.64,4.67,.127,1.57,roof).rotation.x=.2
 for(let j=-5;j<6;j++)box(house,j*.43,2.787,.64,.045,.048,1.57,0x677897).rotation.x=.2
 box(house,0,2.535,1.43,4.71,.157,.15,wood)
 box(house,0,2.595,1.511,4.76,.049,.061,cream)
 const y=(2.89+top)/2,r=center?.513:.32
 cyl(house,0,y,.127,r+.11,r+.11,.248,wood,18).rotation.x=PI*.5
 cyl(lights,0,y,.259,r,r,.082,0xffebaf,18).rotation.x=PI*.5
 if(center){
  for(let i=0;i<12;i++)box(house,r*.82*sin(i*PI/6),y+r*.82*cos(i*PI/6),.31,.027,.078,.038,ink).rotation.z=-i*PI/6
  rod(house,[0,y,.331],[.263,y+.184,.331],.029,ink)
  rod(house,[0,y,.331],[-.151,y+.143,.331],.034,ink)
  gem(house,0,y,.354,.059,.059,.06,oak)
 }else{
  for(let i=0;i<2;i++)box(house,0,y,.32,r*2,.067,.042,wood).rotation.z=i*PI*.5
 }
 const x=off*1.52
 box(house,x,top-.43,-.72,.496,1.52,.43,0x83444c)
 box(house,x,top+.31,-.72,.61,.15,.54,0xd79a83)
}
// Soft halos, tiny sparks and the paper sky lanterns share one point pass.
function fire(scene,points){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(q=>q.slice(0,3)),3))
 geo.setAttribute('hue',new T.Float32BufferAttribute(points.flatMap(q=>new T.Color(q[3]).toArray()),3))
 geo.setAttribute('size',new T.Float32BufferAttribute(points.map(q=>q[4]),1))
 geo.setAttribute('style',new T.Float32BufferAttribute(points.map(q=>q[5]),1))
 const uniforms={clock:{value:0},party:{value:0},height:{value:720},lit:{value:new T.Vector3()}}
 const m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms,
  vertexShader:`uniform float clock,party,height;
   uniform vec3 lit;
   attribute vec3 hue;
   attribute float size,style;
   varying vec3 rgb;
   varying float kind;
   void main(){
    vec3 p=position;
    float a=0.92;
    if(style==1.0)a=lit.x;
    if(style==2.0)a=lit.y;
    if(style==3.0)a=lit.z;
    if(style==4.0){
      p.y+=.36*sin(clock*1.3+p.x*4.9);
      p.x+=.3*cos(clock*1.2+p.z*3.);
      a=(.48+.53*sin(clock*2.+p.x*3.))*(.68+.32*party);
    }
    if(style==5.0){
      p.y=mod(p.y+clock*1.06,15.);
      p.x+=.62*sin(clock*.78+p.z*2.);
      a=party*smoothstep(.5,2.6,p.y)*(1.-smoothstep(11.,15.,p.y));
    }
    kind=style;
    rgb=hue*max(0.,a);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=size*height*.5*projectionMatrix[1][1]/gl_Position.w;
   }`,
  fragmentShader:`varying vec3 rgb;varying float kind;
   void main(){
    vec2 q=gl_PointCoord-.5;
    float d=length(q)*2.,v=max(0.,1.-d);
    float a=.61*v*v*v;
    if(kind==0.)a+=1.7*(1.-smoothstep(.08,.132,d));
    if(kind==4.)a+=1.5*(1.-smoothstep(0.,.18,d));
    if(kind==5.){
     vec2 k=abs(q);
     float lantern=1.-smoothstep(.05,.068,max(k.x*(1.+q.y),k.y*.8)+.2*length(k));
     float stripe=smoothstep(.046,.052,k.y);
     a+=lantern*(1.9+q.y*19.)*(1.-.94*stripe);
     a+=1.1*(1.-smoothstep(.006,.016,length(q-vec2(0.,.048))));
    }
    gl_FragColor=vec4(rgb*a,1.);
   }`})
 const draw=new T.Points(geo,m),res=new T.Vector2()
 draw.frustumCulled=false
 draw.onBeforeRender=renderer=>{uniforms.height.value=renderer.getDrawingBufferSize(res).y}
 scene.add(draw)
 return (t,g,l)=>{uniforms.clock.value=t;uniforms.party.value=g;uniforms.lit.value.fromArray(l)}
}
export function porchSet(scene){
 let seed=601
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 valley(scene,r)
 const {sky,sun,rim}=lights(scene)
 sky.color.set(0xaeceff);sky.groundColor.set(0xda95bc);sky.intensity=1.17
 sun.color.set(0xffdfbb);sun.position.set(-2,6,6);sun.intensity=1.86
 rim.color.set(0x92d8ff);rim.position.set(2,6,-7);rim.intensity=1.55
 const root=group(scene),dots=[],panes=[],lit=[0,0,0]
 const tint=[0xd56958,0x52ad9d,0x7385de]
 for(let i=0;i<3;i++){
  const x=(i-1)*5.02,w=group(scene)
  gable(root,x,[0xbd5756,0x409486,0x5c67ad][i],tint[i],w,i===0?-1:1)
  bake(w)
  const m=new T.MeshBasicMaterial({color:0x3c4f70,vertexColors:true})
  w.children.find(o=>o.isMesh).material=m;panes.push(m)
  for(let side of [-1,1])dots.push([x+side*1.42,1.7,-5,0xff9442,3.4,i+1])
  dots.push([x,i===1?3.71:3.45,-4.84,0xffbd65,2.68,i+1])
 }
 // The dark hills behind the houses and firs edging the dance floor.
 for(let s of [-1,1]){
  for(let j=0;j<15;j++){
   let x=s*(3+r()*13),z=-9-r()*3,h=2.3+r()*2.54
   if(j<5){x=s*(7.71+j*.62);z=-3+j*1.063;h=3.2+r()*2.26}
   cyl(root,x,h*.38,z,.1,.18,h*.76,ink,6)
   for(let k=0;k<3;k++)cyl(root,x,h*(.39+k*.206),z,.027,h*(.277-.059*k),h*.487,[0x162d46,0x154153,0x225865][k],7)
  }
 }
 // Plank dance platform and painted rays.
 box(root,0,-.212,0,40,.23,30,0x2f3549)
 for(let i=0;i<44;i++){
  const z=i*.296-3.52,x=r()*6-3
  for(let side of [-1,1]){
   const a=side*5.21
   box(root,(x+a)*.5,-.065,z,Math.abs(x-a)-.015,.118,.286,[0x764456,0x80495b,0x7a4657,0x88535d][i%4])
   for(let j=0;j<3;j++){
    const dx=(x-a)*(.21+.59*r()),w=.18+r()*.55
    box(root,a+dx,-.004,z+.068*(j-1),w,.006,.012,j===0?0x945d64:0x713f52)
   }
   for(let j=0;j<2;j++)cyl(root,x+side*.071,-.003,z+(j-.5)*.137,.021,.02,.013,0x543046,6)
  }
 }
 for(let i=0;i<4;i++)ring(root,0,.002,.61,[1.07,3.216,3.35,3.82][i],.018,i%2?0xc27e58:0xe99d69)
 for(let j=0;j<32;j++){
  let a=tau*j/32
  box(root,3.56*sin(a),.002,.61+3.56*cos(a),.09,.012,.246,j%2?amber:cream).rotation.y=a
 }
 for(let s of [-1,1]){
  // Radial dotted inlay of the company crest on the front apron.
  for(let i=0;i<12;i++){
   box(root,s*(i*.425+.212),.002,5.02,.188,.01,.188,i%2?0xbb7957:0xeb9859).rotation.y=PI*.25
  }
  for(let i of [-1,1])box(root,s*2.617,.002,5.02+i*.27,5.24,.012,.041,0xd68855)
  for(let j=0;j<6;j++){
   const x=s*(4.23+r()*.99),z=j*.93-2.21
   for(let k=0;k<6;k++){
    const a=1.05*k,y=.36+r()*.36
    let leaf=gem(root,x+.16*cos(a),y*.45,z+.16*sin(a),.127,y*.5,.115,[0x307865,0x75b66a,0x559c6a][k%3])
    leaf.rotation.z=.73*cos(a);leaf.rotation.x=.58*sin(a)
    if(k===1||k===3){
     const color=palette[(j+k)%5],px=x+.13*k-.22
     rod(root,[x,0,z],[px,y,z+.067],.024,0x56865d,.017,5)
     for(let n=0;n<5;n++)gem(root,px+.094*cos(n*tau/5),y+.094*sin(n*tau/5),z+.07,.084,.084,.059,color)
     gem(root,px,y,z+.143,.072,.072,.057,0xffd752)
    }
   }
  }
  box(root,s*5.13,.027,.1,.19,.138,8.2,wood)
  for(let j=0;j<28;j++){
   let x=s*(4.69+r()*2.7),z=-3.1+r()*6.4,h=.18+.6*r()
   gem(root,x,h*.23,z,h,h,h*.78,[0x1c624e,0x38754f,0x36866b][j%3])
   if(j%2===1)for(let k=0;k<4;k++){
    gem(root,x+.19*sin(k*1.6),h+.019*k,z+.21*cos(k*1.6),.084,.115,.097,palette[j%5])
   }
  }
  for(let j=0;j<3;j++){
   const x=s*(j===1?6.88:4.41),z=j===0?-1.52:j===1?.28:3.37
   box(root,x,.29,z,.143,.88,.143,wood)
   box(root,x,.744,z,.394,.104,.394,amber)
   box(root,x,1,z,.301,.39,.301,cream)
   cyl(root,x,1.268,z,.12,.39,.209,ink,4).rotation.y=PI*.25
   dots.push([x,1,z+.206,0xffb136,1.8,0])
  }
 }
 // The light string dips over the steps, tied off to posts beyond the stage.
 const string=(start,end,z,base,rise,n)=>{
  const at=i=>[start+(end-start)*i/n,base+rise*(i/n-.5)**2*4,z+.32*sin(PI*i/n)]
  for(let i=1;i<=n;i++){
   rod(root,at(i-1),at(i),.018,ink,.018,5)
   const [x,y,b]=at(i-.5)
   if(i%2===0){
    box(root,x,y-.041,b,.044,.096,.044,ink)
    dots.push([x,y-.166,b,0xffd375,1.24,0])
   }else{
    const p=group(root,x,y,b)
    p.rotation.z=atan2(at(i)[1]-at(i-1)[1],(end-start)/n)
    const hue=palette[(i+2)%5]
    cyl(p,0,-.188,0,.224,.008,.376,hue,4).rotation.y=PI*.5
    box(p,0,-.021,0,.45,.044,.044,hue)
    rod(p,[-.19,-.033,0],[0,-.361,0],.011,cream,.011,4)
    rod(p,[.19,-.033,0],[0,-.361,0],.011,cream,.011,4)
   }
  }
 }
 string(-8.22,8.22,-2.53,3.04,1.16,38)
 for(let i=0;i<72;i++)dots.push([r()*16-8,.18+r()*4,r()*7-5,i%2?0x9efb9b:0xffca43,.19+r()*.39,4])
 for(let i=0;i<53;i++)dots.push([r()*26-13,15*r(),-7-r()*9,i%2?0xff9e42:0xff6354,1.32+r()*1.36,5])
 bake(root)
 const flicker=fire(scene,dots),warm=new T.Color(0xfff4d6),dark=new T.Color(0x40528e)
 return (t,glow=0,mask=0)=>{
  for(let i=0;i<3;i++){
   lit[i]=mask&(1<<i)?.93+.07*sin(3*t+i):0
   panes[i].color.copy(dark).lerp(warm,lit[i])
  }
  sun.intensity=1.86+.27*glow;flicker(t,glow,lit)
 }
}
