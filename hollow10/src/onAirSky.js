// The painted horizon slides with the crane. All sparks are in world space,
// so they disappear behind the tower, firs, lanterns and dancing townsfolk.
import * as T from 'three'
import {group} from './geo.js'
const {sin,cos,PI,min,max,exp}=Math,tau=PI*2
function random(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
function paintedSky(scene){
 const rand=random(231954)
 const cv=document.createElement('canvas'),w=cv.width=2304,h=cv.height=1280,c=cv.getContext('2d')
 const grad=c.createLinearGradient(0,0,0,h)
 for(let [t,co] of [[0,'#221951'],[.133,'#423575'],[.264,'#965093'],[.393,'#f38992'],[.478,'#ffcc8c'],[.57,'#ffaf8d'],[.8,'#8d508c'],[1,'#462e76']])grad.addColorStop(t,co)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let j=0;j<1200;j++){
  const x=w*rand(),y=h*rand()*.46,r=.4+rand()*1.93
  c.fillStyle=j%3?'#ffe8afc4':'#f4e8ffaa'
  c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  if(j%24===1){
   c.save();c.translate(x,y)
   c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(.4,0,6,0)
   c.quadraticCurveTo(.4,.35,0,9);c.quadraticCurveTo(-.4,0,-6,0)
   c.quadraticCurveTo(-.4,-.35,0,-9);c.fill();c.restore()
  }
 }
 for(let i=0;i<68;i++){
  const y=h*(.185+.35*rand()),x=rand()*w,len=29+rand()*189
  c.fillStyle='#ffc8b647'
  c.beginPath();c.ellipse(x,y,len,4+rand()*14,-.036,0,tau);c.fill()
 }
 for(let layer=0;layer<4;layer++){
  let col=['#d4738c','#974f86','#633978','#462b68'][layer]
  c.fillStyle=col;c.beginPath();c.moveTo(0,h)
  for(let i=0;i<105;i++){
   const x=i*w/103, y=h*(.367+layer*.053+.032*sin(i*.284+layer*3.65)+rand()*.018+.021*cos(i*.652))
   c.lineTo(x,y)
  }
  c.lineTo(w,h);c.fill()
 }
 for(let i=0;i<250;i++){
  const x=rand()*w,y=h*(.511+.145*rand())
  c.fillStyle=i%4?'#fdb473':'#ffefae'
  c.beginPath();c.arc(x,y,rand()*2+1,0,tau);c.fill()
 }
 const sky=new T.CanvasTexture(cv)
 sky.colorSpace=T.SRGBColorSpace
 scene.background=sky
 return (cam,ratio)=>{
  const portion=min(1,ratio*.48)
  sky.repeat.set(portion,1)
  sky.offset.set(.5-portion*.5-cam.position.x*.009,.0)
 }
}
function stageLights(scene){
 const beams=[]
 for(let side of [-1,1]){
  for(let i=0;i<2;i++){
   const color=i===0?0xff7c9d:0x86faff
   const p=group(scene,side*3.51,.41,-2.45)
   const material=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(color)},strength:{value:1}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st; uniform vec3 tint; uniform float strength;
      void main(){float a=1.-st.y;gl_FragColor=vec4(tint,.185*strength*a*a);}`,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide
   })
   const cone=new T.Mesh(new T.CylinderGeometry(1.31,.058,9.72,24,1,true),material)
   cone.position.y=4.86;p.add(cone)
   beams.push((time,pulse)=>{
    p.rotation.z=side*(.09+.64*sin(time*.347+2.36*i+side*.49))
    p.rotation.x=-.55-.166*i
    material.uniforms.strength.value=.73+.84*pulse
   })
  }
 }
 return (t,pulse)=>{for(let f of beams)f(t,pulse)}
}
const colors=[[1,.795,.345],[1,.258,.514],[.264,1,.879],[.64,.609,1],[1,.711,.94]]
// One points buffer for every shell and tail. A small fixed pool bounds
// the cost even when somebody drums on Cheer for several songs.
function fireworks(scene,still){
 const rand=random(9581),count=1440,geom=new T.BufferGeometry()
 const pos=new Float32Array(count*3),rgba=new Float32Array(count*4)
 geom.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
 geom.setAttribute('tint',new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage))
 const mat=new T.ShaderMaterial({
  vertexShader:`attribute vec4 tint; varying vec4 col;
    void main(){
     col=tint;vec4 p=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(195.*(.53+tint.a)/(-p.z),1.,25.);
    }`,
  fragmentShader:`varying vec4 col; void main(){
     vec2 u=gl_PointCoord-.5;float r=dot(u,u);
     float light=max(0.,1.-4.*r);
     gl_FragColor=vec4(mix(col.rgb,vec3(1.),.25*pow(light,6.)),col.a*(.26*light*light+.93*pow(light,8.)));
    }`,
  blending:T.AdditiveBlending,transparent:true,depthWrite:false
 })
 const mesh=new T.Points(geom,mat);mesh.frustumCulled=false;scene.add(mesh)
 const shells=[]
 let seq=0,ptr
 function launch(x,y,z,size=1,pattern=seq++%3){
  if(shells.length>5)shells.shift()
  const sparks=[],co=colors[seq%5],phase=rand()*tau
  for(let i=0;i<61;i++){
   const a=i/61*tau,b=sin(i*2.399)
   let dx=cos(a),dy=sin(a),dz=.276*b,s=3.22*size*(.5+.566*rand())
   if(pattern===1){
    dx=sin(a)**3;dy=(13*cos(a)-5*cos(a*2)-2*cos(a*3)-cos(a*4))/16
    s=size*(2.86+rand()*.187)
   }else if(pattern===2){
    const r=(i%3?.52:.99)+.06*rand();s=size*3.2*r
    dx=cos(a+phase);dy=sin(a+phase)
   }
   sparks.push([dx*s,dy*s,dz*s,(.84+rand()*.46)*(still?1.1:1),i%7?co:colors[0]])
  }
  shells.push({x,y,z,age:0,sparks})
 }
 const dust=Array.from({length:90},()=>[(rand()-.5)*16,rand()*8,rand()*7-5,rand()*tau])
 function point(x,y,z,c,a){
  if(ptr>=count)return
  const i=3*ptr,j=4*ptr
  pos[i]=x;pos[i+1]=y;pos[i+2]=z
  rgba[j]=c[0];rgba[j+1]=c[1];rgba[j+2]=c[2];rgba[j+3]=a
  ptr++
 }
 function update(dt,t){
  ptr=0
  for(let i=shells.length-1;i>=0;i--){
   const {x,y,z,sparks}=shells[i],age=(shells[i].age+=dt)
   if(age>1.51){shells.splice(i,1);continue}
   for(let [dx,dy,dz,life,col] of sparks){
    if(age>=life)continue
    for(let j=0;j<5;j++){
     const a=age-j*.035
     if(a<0)break
     const r=1-exp(-a*3.24)
     const f=min(1,(life-age)*1.85)*(1-j*.186)
     point(x+dx*r,y+dy*r-a*a*1.433,z+dz*r,col,f)
    }
   }
  }
  for(let [x,y,z,u] of dust){
   const phase=t*.37+u
   point(x+sin(phase)*.438,(y+t*.24)%8,z,colors[0],.147+.32*(.5+.5*sin(phase*3.7)))
  }
  geom.setDrawRange(0,ptr)
  geom.attributes.position.needsUpdate=geom.attributes.tint.needsUpdate=true
 }
 return {update,launch}
}
// The opening shower hangs in the air. Tiny paper slips flutter and turn
// as they descend, then disappear before reaching the floor.
function confetti(scene){
 const rand=random(851),n=78
 const geo=new T.PlaneGeometry(.07,.16)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
 const slips=new T.InstancedMesh(geo,mat,n),pose=new T.Object3D()
 const papers=Array.from({length:n},(_,i)=>{
  const col=[0xffd874,0xf98c87,0x88fff1,0xffd9ee,0xffaf6c][i%5]
  slips.setColorAt(i,new T.Color(col))
  return [i%2?1:-1,rand()*6,rand()*4,rand()*1.74,rand()]
 })
 slips.instanceMatrix.setUsage(T.DynamicDrawUsage);slips.frustumCulled=false
 scene.add(slips)
 function update(elapsed){
  slips.visible=elapsed>=0&&elapsed<4.9
  if(!slips.visible)return
  slips.count=0
  for(const [d,phase,z,k,lag] of papers){
   const age=elapsed-lag*.56
   if(age<=0)continue
   const y=.74+(4.83+k)*(.998-exp(-age*3.13))-.393*age*age
   if(y<.64)continue
   const x=d*(3.82-(phase*.675)*min(1,age*.575))+.386*sin(age*3.249+phase)
   pose.rotation.set(phase+age*.285,age*5.637+phase,sin(phase+age*2.44)*1.823)
   pose.position.set(x,y,z-.56)
   pose.updateMatrix()
   slips.setMatrixAt(slips.count++,pose.matrix)
  }
  slips.instanceMatrix.needsUpdate=true
 }
 return {update,dispose:()=>slips.dispose()}
}
export function skyline(scene,still){
 const shower=confetti(scene)
 const background=paintedSky(scene),beams=stageLights(scene),flare=fireworks(scene,still)
 return {
  launch:flare.launch,dispose:shower.dispose,
  update(dt,t,cam,pulse,liveTime){
   shower.update(still?-1:liveTime)
   background(cam,cam.aspect)
   beams(still?2:t,pulse)
   flare.update(dt,t)
  }
 }
}
