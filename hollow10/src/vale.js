import * as T from 'three'
import {actor} from './actors.js'
import {shadow,group,gem,ring,bake} from './geo.js'
import {expedition,reward,dashTime} from './valeRun.mjs'
import {valeArt} from './valeArt.js'
import {soot} from './soot.js'
import {valeUI} from './valeUI.js'
const {abs,min,max,sin,cos,PI,atan2}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
const pi2=PI*2
// A small floating circlet leaves all eight wearable hats intact.
export function emberCrown(scene){
 const g=group(scene)
 ring(g,0,0,0,.382,.051,0xffb335)
 const light=new T.MeshBasicMaterial({color:0xfff5a1})
 for(let i=0;i<7;i++){
  let a=pi2*i/7,x=sin(a)*.38,z=cos(a)*.38
  gem(g,x,.076,z,.108,.187,.116,0xffbd38)
  gem(g,x,.22,z,.061,.088,.061,light)
 }
 bake(g)
 return (p,t,on,k=1)=>{
  g.visible=on
  if(!on)return
  g.scale.setScalar(k)
  g.position.set(p.x,p.y+(3.18+.061*sin(3.3*t))*k,p.z)
  g.rotation.set(-.08,t*.57,.115)
 }
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,7,-7,.1,98),s=ctx.state
 const art=valeArt(scene),player=actor(),crown=emberCrown(scene)
 player.scale.setScalar(.82)
 scene.add(player)
 const outlines=[]
 const glow=new T.MeshBasicMaterial({color:0x89fdd7,transparent:true,opacity:.13,depthFunc:T.GreaterDepth,depthWrite:false,side:T.FrontSide})
 const parts=[]
 player.traverse(o=>{if(o.isMesh&&o.geometry.index)parts.push(o)})
 for(const mesh of parts){
  const copy=new T.Mesh(mesh.geometry,glow)
  copy.renderOrder=4;mesh.add(copy);outlines.push(copy)
 }
 const foot=group(scene)
 shadow(foot,0,0,1.04,.73,.69,.046)
 let run,paused=false,focus=0,angle=0,shake=0,prize=0,notice='',ttl=0,winDelay=0
 let models=[],room=-1,fx=[],W=1280,H=720,uiTime=0
 const figures=[[],[],[]]
 function ringMesh(inner,outer,color,opacity){
  const m=new T.Mesh(new T.RingGeometry(inner,outer,72),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
  m.rotation.x=-PI/2;scene.add(m);return m
 }
 const anchor=ringMesh(.89,1,0x8ffff5,.86)
 const warnings=Array.from({length:6},()=>[ringMesh(.001,1,0xf34933,.18),ringMesh(.967,1,0xff8250,1),ringMesh(.945,1,0xffefb3,.96)])
 const ripples=Array.from({length:12},()=>[ringMesh(.76,1,0xb2fff3,.55),ringMesh(.958,1,0xffffff,1)])
 const motes=Array.from({length:96},(_,i)=>gem(scene,0,-2,0,.03,.03,.03,new T.MeshBasicMaterial({color:0xfff5b3})))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function say(text,d=1.2){notice=text;ttl=d}
 function handle(e){
  const {type,x,z,r}=e
  const sound=type
  if(type==='hurt')shake=.195
  if(type==='perfect'){say('Perfect dodge!',.92);shake=.086}
  if(type==='clear'){say('Bridge open   ·   Head north',2.6)}
  if(type==='pop'&&r===2)shake=.29
  if(type==='boss'){say('King Kiln wakes',1.1);shake=.18}
  if(type==='arrive')ctx.tone(732,.2,'sine',.04,1082)
  if(type==='win'||type==='lost')winDelay=.52
  if(type==='lost')ctx.tone(284,.62,'triangle',.047,117)
  if(['hit','surge','clear','pulse','hurt','dodge','perfect','warning','boss','win','pop'].includes(sound))ctx.music.vale(sound,x/6)
  if(['pulse','surge','impact','pop','hit','dodge','perfect','hurt','win'].includes(type))fx.push({...e,age:0,life:type==='win'?1.65:type==='pop'?.61:type==='hit'?.225:type==='dodge'?.28:.38})
 }
 function start(){
  run=expedition(handle);paused=false;angle=0;focus=0;room=-1;shake=0;fx=[];prize=0;ttl=0;winDelay=0
 }
 start()
 function pause(){if(run.phase==='play'){paused=!paused;ctx.axis=null;ctx.tone(paused?325:562,.073)}}
 function toggle(){if(s.vale.wins){s.vale.crown=!s.vale.crown;ctx.save();ctx.tone(780,.12)}}
 function leave(){ctx.exit()}
 function layout(w,h){
  W=w;H=h
  const width=ctx.portrait?max(14.66,15.25*w/h):25.35,height=width*h/w
  camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2
  camera.updateProjectionMatrix()
 }
 function place(m,x,z,r,h,opacity,color){
  m.visible=true;m.position.set(x,h,z);m.scale.setScalar(max(.001,r))
  m.material.opacity=opacity;if(color)m.material.color.setHex(color)
 }
 function effects(){
  let w=0,n=0,i=0
  for(let m of run.mobs){
   for(let b of m.aims){
    const u=1-m.wind/m.duration,[fill,edge,inner]=warnings[w++]
    place(fill,b.x,b.z,b.r,.052,.12+.23*u)
    place(edge,b.x,b.z,b.r,.062,.92,u>.78?0xffe794:0xff704c)
    place(inner,b.x,b.z,b.r*(.12+.88*u),.071,.97)
   }
  }
  while(w<warnings.length)for(let m of warnings[w++])m.visible=false
  for(const f of fx){
   const {type,x,z,r}=f,u=f.age/f.life,t=1-u,impact=type==='impact',power=type==='surge',pop=type==='pop',win=type==='win',dash=type==='dodge'
   const color=impact||type==='hurt'?0xff794e:power||win||pop?0xffd75c:0x52f9e5
   if((type==='pulse'||impact||power||dash)&&n<ripples.length){
    const [band,edge]=ripples[n++],size=(r||1.21)*(impact?.94+.15*u:1-.83*t**3)
    place(band,x,z,size,.123+.125*u,t*.52,color)
    place(edge,x,z,size,.128+.13*u,t*.99,impact?0xffbe84:0xf3fff0)
   }
   const quantity=win?80:pop||impact?13:type==='hit'?6:10
   for(let j=0;j<quantity&&i<motes.length;j++){
    const m=motes[i++],a=j*2.4+x,u2=sin(j*13.9)*.33+.96
    const d=(pop?1.6:win?8:r||1.35)*(impact?.9+.23*u:1-t*t)*u2
    m.visible=true;m.position.set(x+cos(a)*d,.27+(pop?1.66:win?5:.79)*u2*sin(PI*u)+(pop||type==='hit'?.75:0),z+sin(a)*d)
    let h=(win?.19:pop?.143:.084)*t
    m.scale.set(h,h*1.87,h);m.material.color.setHex(j%3?color:0xfff8cb);m.rotation.z=a+4*u
   }
  }
  while(n<ripples.length)for(let m of ripples[n++])m.visible=false
  while(i<motes.length)motes[i++].visible=false
 }
 function update(dt){
  const {hit,held,axis}=ctx
  if(hit('Escape')){
   if(run.phase!=='play')return leave()
   pause();return
  }
  if(paused){
   if(hit('KeyV'))return leave()
   if(hit('Space'))pause()
   return
  }
  uiTime+=dt
  if(run.phase==='won'||run.phase==='lost'){
   winDelay=max(0,winDelay-dt)
   if(!winDelay&&hit('Space')){if(run.phase==='won')return leave();start();return}
   if(!winDelay&&hit('KeyR')){start();return}
  }
  const x=axis?.x??(+held('KeyD')-held('KeyA')),z=axis?.z??(+held('KeyS')-held('KeyW'))

  run.step(dt,x,z,held('Space'),hit('ShiftLeft')||hit('ShiftRight'))
  if(run.phase==='won'&&!run.paid){prize=reward(run,s);ctx.save()}
  const p=run.p,t=run.time
  ttl=max(0,ttl-dt);shake=max(0,shake-dt)
  const u=clamp((run.base-p.z-3.1)/11.7,0,1)
  const target=run.base-(run.cleared&&run.room<2?20*u*u*(3-2*u):run.phase==='won'?3.2:0)
  focus+=(target-focus)*(1-Math.exp(-10.5*dt))
  const jitter=reduced?0:shake*.63
  const cx=jitter*sin(145*t),cz=focus-.44+jitter*cos(136*t)
  camera.position.set(cx,18,cz+14);camera.lookAt(cx,0,cz);camera.updateMatrixWorld()
  art(t,run.room,run.cleared)
  if(run.room!==room){
   for(const model of models)model.visible=false
   room=run.room
   const counts=[0,0,0]
   models=run.mobs.map(m=>{
    const k=m.kind,j=counts[k]++
    if(!figures[k][j]){const obj=soot(k);scene.add(obj);figures[k][j]=obj}
    return figures[k][j]
   })
  }
  run.mobs.forEach((m,i)=>{
   const obj=models[i]
   obj.visible=!!(m.hp||m.pop)
   if(!obj.visible)return
   obj.position.set(m.x,m.hop+(m.pop?.54*sin(PI*m.pop/.43):0),m.z)
   obj.rotation.y=clamp((p.x-m.x)*.21,-.84,.84)+(m.pop?pi2*(1-m.pop/.43):0)
   obj.scale.setScalar(m.pop?min(1.08,1.54*m.pop/.43):1)
   obj.tick(t+i*1.12,m.walk,m.wind?1-m.wind/m.duration:0,m.hurt/.215,m.slam/.33,m.kind===2&&m.hp<=11)
  })
  const dash=clamp((.315-p.dodge)/dashTime,0,1),bounce=sin(dash*PI)
  angle+=atan2(sin(p.yaw-angle),cos(p.yaw-angle))*(1-Math.exp(-dt*22))
  const low=run.phase==='lost'
  player.rotation.set(.32*bounce,angle,low?-.46:sin(t*49)*p.hurt*.38)
  player.position.set(p.x,low?-.1:.49*bounce,p.z)
  foot.position.set(p.x,0,p.z)
  player.tick(t*1.48,p.walk,.12,min(1,(.52-p.swing)*3.45))
  player.visible=low||p.hurt<=.05||sin(t*43)>-.67
  // A dodge may pass behind Kiln. Tint only the part hidden by his body.
  const occluded=run.mobs.some(m=>m.hp&&m.z>p.z+.16&&m.z-p.z<(m.kind===2?2.8:1.45)&&abs(m.x-p.x)<m.r+.68)
  for(const mesh of outlines)mesh.visible=occluded
  crown(player.position,t,s.vale.crown,.82)
  place(anchor,p.x,p.z,.81+.055*sin(t*6),.091,.83,p.boost?0xffce55:p.hurt?0xff8665:0xaafff7)
  for(let f of fx)f.age+=dt
  fx=fx.filter(f=>f.age<f.life)
  effects()
 }
 const pt=new T.Vector3()
 function project(x,y,z){pt.set(x,y,z).project(camera);return [(pt.x+1)*W/2,(1-pt.y)*H/2]}
 function draw(c,tap=(x,y,w,h,fn)=>ctx.button(x,y,w,h,typeof fn==='function'?fn:()=>ctx.press(fn)),thumb){
  valeUI(ctx,c,{W,H,tap,thumb,run,paused,pause,start,toggle,leave,prize,notice,ttl,winDelay,project,t:uiTime})
 }
 return {scene,camera,update,draw,portrait:{layout,draw},get mode(){return paused?'paused':run.phase},get run(){return run},
  visibility(hidden){if(hidden&&!paused)pause()}}
}
