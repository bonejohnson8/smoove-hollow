// Four old shift bells on the flooded platform. The watchman still answers.
import * as T from 'three'
import {group,cyl,box,ball,gem,bake} from './geo.js'
import {rect,oval,line,poly} from './painter.js'
import {text,gradient} from './folio.js'
import {mark} from './touchart.js'
import {whale} from './whale.js'
import {bellSound} from './bellSound.js'
import {bellLake} from './bellLake.js'
import {ready,song} from './bellSong.mjs'
const {sin,cos,min,max,PI,exp}=Math
const colors=['#ffb163','#67f5c6','#ff8bb3','#9fc7ff']
const honey='#ffda7d',cream='#fff9e5',ink='#152039',mint='#96ffdd',glass='#111a37ed',tau=PI*2
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function buoy(scene,i){
 const root=group(scene),stand=group(root),swing=group(root,0,1.83,0)
 const wood=0x934834,brass=0xf6b445,brown=0x512e34
 for(const [y,w,h,col] of [[.05,.94,.28,0x233344],[.16,.97,.11,brass],[.26,.90,.14,wood],[.34,.82,.08,0xffbd62]])cyl(stand,0,y,0,w,w,h,col,24)
 for(let side of [-1,1]){
  const x=.739*side
  box(stand,x,1.13,0,.131,1.69,.17,brown,.033)
  for(let y of [.454,1.664,1.89])cyl(stand,x,y,0,.13,.13,.101,brass,10)
  gem(stand,x,2.055,0,.084,.164,.084,colors[i])
 }
 box(stand,0,1.866,0,1.898,.174,.195,wood,.04)
 box(stand,0,1.914,.108,1.844,.055,.047,brass)
 const profile=[[0,-.11],[.18,-.13],[.3,-.22],[.34,-.32],[.39,-.69],[.48,-.82],[.55,-.85],[.55,-.938],[.48,-.95],[.37,-.73],[0,-.68]]
 const bell=new T.Mesh(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),32),new T.MeshLambertMaterial({color:0xffbc49,side:T.DoubleSide}))
 swing.add(bell)
 cyl(swing,0,-.56,0,.384,.412,.156,colors[i],32)
 for(let y of [-.458,-.652,-.878])cyl(swing,0,y,0,y<-.8?.566:.41,y<-.8?.566:.407,.043,0xffe078,32)
 ball(swing,0,-.976,0,.166,.18,.166,brass)
 cyl(swing,0,-.068,0,.096,.092,.214,brass)
 bake(stand);bake(swing);bell.geometry.dispose();bell.material.dispose()
 const lamp=new T.MeshBasicMaterial({color:colors[i]})
 gem(swing,0,-.555,.425,.157,.20,.066,lamp)
 const ring=new T.Mesh(new T.RingGeometry(.968,1,64),new T.MeshBasicMaterial({color:colors[i],transparent:true,depthWrite:false,side:T.DoubleSide}))
 ring.rotation.x=-PI/2;root.add(ring)
 const pulse=new T.PointLight(colors[i],0,3.4)
 root.add(pulse);pulse.position.set(0,1.12,.93)
 return {root,lamp,swing,ring,pulse,age:20,x:0,y:0}
}
function spray(scene){
 const n=106,bits=new T.InstancedMesh(new T.IcosahedronGeometry(.056),new T.MeshBasicMaterial({color:0xaffffb,transparent:true}),n)
 const temp=new T.Object3D()
 bits.frustumCulled=false;scene.add(bits)
 return age=>{
  bits.visible=age>=0&&age<2.2
  if(!bits.visible)return
  bits.material.opacity=1-ease((age-1.29)/.91)
  for(let i=0;i<n;i++){
   const a=i*2.4,q=max(0,age-(i%9)*.062),speed=3+(i*31%53)/8
   const y=q*(speed-6.8*q)
   const radius=1.24+q*3.57
   temp.position.set(1.5*radius*cos(a),y,sin(a)*radius*.82)
   temp.scale.set(.63,1.81,.65).multiplyScalar(y>0?1:0)
   temp.rotation.z=-cos(a)*.57;temp.updateMatrix()
   bits.setMatrixAt(i,temp.matrix)
  }
  bits.instanceMatrix.needsUpdate=true
 }
}
export function bellwater(ctx,back){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,16/9,.15,130)
 const lake=bellLake(scene),friend=whale(scene),burst=spray(scene)
 const bells=colors.map((_,i)=>buoy(scene,i))
 const b=ctx.state.mine.bell,fx=bellSound(ctx),anchor=new T.Vector3()
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let W=1280,H=720,t=0,mode='',age=0,cycle,focus=0,shown=0,miss=0,flash=-1,done=false
 const confirm=()=>{if(!done){done=true;back()}}
 function layout(w,h){
  W=w;H=h;camera.aspect=W/H
  camera.fov=W===720?2*Math.atan(.352*H/W)*180/PI:41
  camera.position.set(0,5.8,16);camera.lookAt(0,1.6,0)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function phase(k){mode=k;age=0;miss=0;shown=0;flash=-1}
 function begin(){cycle=song(b);focus=0;phase('listen')}
 function sound(i){
  bells[i].age=0;flash=i;fx.strike(i)
 }
 function ring(i){
  if(done||mode!=='answer')return
  focus=i;sound(i)
  const result=cycle.play(i)
  if(result==='miss'){miss=.73;return}
  miss=0
  if(result!=='end')return
  const final=cycle.i===2
  phase(final?'festival':'won')
  fx.solved(cycle.i+1)
  if(final)fx.breach()
  if(cycle.paid)ctx.save()
 }
 function forward(){
  if(mode==='won'&&age>.55){
   if(ready(b))begin()
   else confirm()
  }else if(mode==='festival'&&age>1)confirm()
 }
 function replay(){
  if(mode==='answer'){phase('listen');return}
  if(mode==='festival'&&age>1)begin()
 }
 function update(dt){
  if(done)return
  if(ctx.hit('Escape'))return confirm()
  age+=dt;t+=dt;miss=max(0,miss-dt)
  for(let v of bells)v.age+=dt
  if(mode==='listen'){
   if(shown<cycle.notes.length&&age>.53+shown*.72)sound(cycle.notes[shown++])
   else if(age>.57+cycle.notes.length*.72)phase('answer')
  }else if(ctx.hit('KeyR'))replay()
  else if(mode==='answer'){
   focus=(focus+4+Number(ctx.hit('KeyD'))-Number(ctx.hit('KeyA')))%4
   if(ctx.hit('Space'))ring(focus)
  }else if(ctx.hit('Space')){forward();if(done)return}
  const reveal=mode==='festival',lift=reveal?ease(age/1.47):0
  const height=still?0:sin(t*1.39)
  const tall=W===720
  const spacing=tall?2.02:3.28,unit=tall?.799:1.12
  for(let j=0;j<bells.length;j++){
   const v=bells[j],rip=1-ease(v.age/.89)
   const bob=still?0:.066*sin(t*1.67+j)
   v.root.position.set((j-1.5)*spacing*(1+lift*.25),bob-lift*2.8,4.42+.32*cos(j*2))
   v.root.scale.setScalar(unit)
   v.root.visible=lift<.98
   v.swing.rotation.z=(still?0:sin(v.age*18)*exp(-v.age*4)*.61)
   v.pulse.intensity=rip*8.1+.31
   v.lamp.color.set(rip>.45?cream:colors[j])
   v.ring.position.y=(.013-bob)/unit;v.ring.scale.setScalar(1.04+(1-rip)*1.57)
   v.ring.material.opacity=rip*.95
   anchor.copy(v.root.position);anchor.y+=1.05*unit;anchor.project(camera)
   v.x=(1+anchor.x)*W/2;v.y=(1-anchor.y)*H/2
  }
  const g=friend.root
  const half=mode==='won'
  const drift=still?0:cos(age*.52)
  const scale=tall?.848:1.122
  g.visible=reveal||half
  if(g.visible){
   // On the early visits only a glowing back breaks the water.
   g.scale.setScalar(scale)
   g.position.set(reveal?drift*(tall?.52:1.62):3-age*1.35,
    reveal?-3.3+lift*(5.34+.31*height)+(still?0:1.21*sin(PI*lift)):-1.86+.91*sin(min(1,age/3)*PI),reveal?0:-3.65)
   g.rotation.z=reveal?-.51*(1-lift)+height*.081:0
   g.rotation.y=.24+(still?0:sin(t*.55)*.146)
   friend.animate(still?t*.42:t)
  }
  burst(reveal&&!still?age-.36:-1)
  const glow=max(lift,...bells.map(v=>max(0,1-v.age/.67)*.73))
  lake(t,glow,reveal ? g.position.x : null);fx.tick(dt,glow)
 }
 function draw(c,tap=ctx.button){
  const tall=W===720,mid=W/2,finished=mode==='festival',won=mode==='won'
  const header=tall?66:54,rx=tall?66:58,pad=ctx.padActive
  const sub=cycle.i===0?'The first echo':cycle.i===1?'A voice below':'The last shift'
  const playing=!finished&&!won
  rect(c,0,0,W,174,gradient(c,0,0,0,174,'#06142fe8','#06142f00'))
  for(let [x,icon,fn] of [[rx,'back',confirm],[W-rx,ctx.state.muted?'mute':'sound',ctx.mute]]){
   const hot=tap(x-46,header-46,92,92,fn)
   oval(c,x,header,tall?40:31,tall?40:31,hot?honey:glass,0,'#fff8e64a',1.5)
   mark(c,icon,x,header,tall?44:35,hot?ink:cream)
  }
  text(c,finished?'Bellwater':'Bellwater   •   '+(cycle.i+1)+' / 3',mid,header-12,tall?40:34,W-212,cream,'center')
  text(c,finished?'THE KEEPER OF MINE NO. 1':sub,mid,header+25,tall?24:21,W-211,honey,'center','Body')
  if(playing){
   const hearing=mode==='listen'
   const y=tall?min(H*.218,247):141
   const gap=tall?77:62,r=tall?29:23,w=gap*cycle.notes.length+24
   rect(c,mid-w/2,y-r-13,w,2*r+26,glass,46,'#9fe7fa52',1.6)
   cycle.notes.forEach((n,j)=>{
    const x=mid+(j-(cycle.notes.length-1)*.5)*gap
    const active=hearing?j===shown-1:j===cycle.index
    const show=hearing?j<shown:j<cycle.index||miss>0&&active||age>3.8+cycle.index*1.3&&active
    oval(c,x,y,r,r,show?colors[n]:'#31435d',0,active?cream:'#00000000',3.8)
    if(show)text(c,n+1,x,y+1,r*1.28,2*r,ink,'center')
    else oval(c,x,y,5,5,active?honey:'#8297ab')
   })
   const bottom=tall?min(267,H*.196):133
   rect(c,0,H-bottom-70,W,bottom+70,gradient(c,0,H-bottom-70,0,bottom+70,'#0b173000','#0b1730fd'))
   const base=H-bottom+(tall?15:12)
   const message=hearing?'Listen to the shift bells':miss?'Try the highlighted bell':'Play the echo'
   text(c,message,mid,base,tall?38:32,W-55,miss?honey:cream,'center')
   const controls=ctx.touch&&!pad?'Tap the bells in the same order':pad?'Left / right to choose     '+ctx.padLabel('A')+' to ring':'A / D to choose   •   Space to ring   •   Or click a bell'
   text(c,hearing?'Watch the colors and remember the numbers.':controls,mid,base+(tall?42:32),tall?25:21,W-44,'#d2effc','center','Body')
   if(!hearing){
    const fw=tall?298:246,fh=tall?min(75,bottom*.398):44,cy=H-(tall?fh*.5+18:39)
    const hot=tap(mid-fw/2,cy-fh/2,fw,fh,replay)
    rect(c,mid-fw/2,cy-fh/2,fw,fh,hot?honey:glass,fh/2,'#a9e0f270',1.6)
    text(c,'Hear again'+(pad?'   ·   '+ctx.padLabel('X'):ctx.touch?'':'   ·   R'),mid,cy,tall?27:21,fw-29,hot?ink:cream,'center')
   }
   bells.forEach((v,j)=>{
    const hot=tap(v.x-(tall?78:90),v.y-(tall?122:110),tall?156:180,tall?232:213,()=>ring(j))
    const on=(!hearing&&(focus===j||hot))||flash===j&&v.age<.54
    const r=tall?33:25,y=v.y-(tall?101:111)
    if(on)poly(c,[v.x-10,y+r-3,v.x+10,y+r-3,v.x,y+r+12],cream)
    oval(c,v.x,y,r,r,on?colors[j]:glass,0,on?cream:colors[j],on?4:2)
    text(c,j+1,v.x,y+1,r*1.23,2*r,on?ink:cream,'center')
   })
  }else{
   const h=tall?min(370,H*.306):181
   const yy=H-h
   rect(c,0,yy-100,W,h+100,gradient(c,0,yy-100,0,h+100,'#07152e00','#081430ff'))
   const title=finished?'The night watchman':cycle.i===0?'Something heard you.':'It knows the tune.'
   const line1=finished?'He’s been waiting for the morning bell since 1886.':cycle.i===0?'That’s a very big fish for a very small mine.':'Three bells went missing when the station flooded.'
   const benefit=cycle.paid?'+2 pocket slots   •   '+(finished?'Six extra slots for good':ready(b)?'Another echo is ready':'Dig '+(3*(b.songs+1)-b.cuts)+' more seams'):'All three songs restored   •   +6 pocket slots'
   text(c,title,mid,yy+8,tall?43:38,W-42,cream,'center')
   text(c,line1,mid,yy+h*.265,tall?28:23,W-50,'#c3efff','center','Body')
   text(c,benefit,mid,yy+h*.45,tall?28:22,W-47,mint,'center')
   const items=finished?['Play again','Back to mine']:[ready(b)?'Next echo':'Back to mine']
   items.forEach((label,j)=>{
    const primary=j===items.length-1
    const cx=mid+(j-(items.length-1)*.5)*(tall?336:308),cy=yy+h*.75
    const w=tall?318:286,hh=tall?min(92,h*.34):60
    const hot=tap(cx-w/2,cy-hh/2,w,hh,primary?forward:replay)
    rect(c,cx-w/2,cy-hh/2,w,hh,hot?cream:primary?honey:glass,hh/2,'#fff5d339')
    const suffix=pad?'  ·  '+ctx.padLabel(primary?'A':'X'):ctx.touch?'':primary?'   ·   Space':'   ·   R'
    text(c,label+suffix,cx,cy,tall?30:24,w-32,primary||hot?ink:cream,'center')
   })
  }
 }
 layout(ctx.portrait?720:1280,ctx.portrait?ctx.phoneH:720)
 begin()
 if(b.songs===3){phase('festival');fx.breach()}
 else fx.greet()
 update(0)
 function dispose(){
  fx.leave()
  const removed=new Set()
  function free(v){if(v&&!removed.has(v)&&!v.userData?.shared){removed.add(v);v.dispose?.()}}
  scene.traverse(o=>{
   for(const m of [].concat(o.material||[])){
    free(m.map)
    if(m.uniforms)for(const entry of Object.values(m.uniforms))if(entry.value?.isTexture)free(entry.value)
    free(m)
   }
   free(o.geometry);if(o.isInstancedMesh)free(o)
  })
  if(scene.background?.isTexture)free(scene.background)
 }
 return {scene,camera,update,draw,layout,dispose,get mode(){return mode},get focus(){return focus},get progress(){return cycle.index},get notes(){return cycle.notes},get targets(){return bells.map(v=>[v.x,v.y])}}
}
