// Input adapter for the browser's Standard Gamepad layout. A controller has
// its own held state. Releasing it never releases a matching keyboard key,
// pointer contact or a button on another controller.
import {setBindingLabels} from './ui.js'
import {platform,bindingLabel,pauseSheet,readyChip,touchTip} from './padPrompts.js'
const A=0,B=1,X=2,Y=3,LB=4,RB=5,LT=6,RT=7,VIEW=8,MENU=9,L3=10,R3=11,UP=12,DOWN=13,LEFT=14,RIGHT=15
const directions=['KeyW','KeyS','KeyA','KeyD']
const browsing=new Set(['tour','shop','projects','map','neighbors','journal','radio','guide','museum','home','rescue','smith','clock','diner','market','freight','hall','amber','title'])
const sides=new Set(['porch','bellwater','pinball','cart','bowl','race','freight','golf','fish','coast','deep','cinema','diner','popcorn','guide','home','rescue','market','wheel','hall','museum','stage','clock','foundry','smith','radio','vinyl','onAir'])
const button=(mask,index)=>!!(mask&(1<<index))
const clamp=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0
function stick(pad,i,active){
 const x=clamp(pad.axes?.[i]),z=clamp(pad.axes?.[i+1]),length=Math.hypot(x,z)
 if(length<(active?.16:.22))return null
 const gain=Math.min(1,(length-.15)/.81)/length
 return {x:x*gain,z:z*gain}
}
function buttons(pad,prev){
 let mask=0
 for(let j=0;j<16;j++){
  const v=pad.buttons[j]
  if(v&&(v.pressed||(v.value??v)>(button(prev,j)?.32:.54)))mask|=1<<j
 }
 return mask
}
function read(pad,old){
 const fresh=!old||pad.id!==old.id
 const state=fresh?{id:pad.id,index:pad.index,mask:0,ignore:0}:old
 const left=stick(pad,0,state.left),right=stick(pad,2,state.right)
 const mask=buttons(pad,state.mask)
 // Safari and Chromium may first expose the controller while a face button
 // is already down. Require its release before accepting gameplay actions.
 if(fresh||state.rearm){
  state.ignore=mask;state.waitL=!!left;state.waitR=!!right;state.rearm=false
 }
 state.ignore&=mask
 if(!left)state.waitL=false
 if(!right)state.waitR=false
 state.edge=mask&~state.mask&~state.ignore
 state.started=!!(state.edge||left&&!state.left&&!state.waitL||right&&!state.right&&!state.waitR)
 state.engaged=!!(fresh&&(mask||left||right))
 state.mask=mask;state.left=left;state.right=right
 state.pad=pad
 return state
}
function block(s){
 if(!s)return
 s.ignore=s.mask;s.waitL=!!s.left;s.waitR=!!s.right
}
function locationKey(ctx){
 if(ctx.tourOpen)return 'tour'
 if(ctx.radioOpen)return 'radio'
 if(ctx.intro)return 'title'
 if(ctx.modal)return ctx.modal.name
 if(ctx.activity==='mine'&&ctx.stage?.water)return 'bellwater'
 if(ctx.activity==='mine'&&ctx.stage?.amber)return 'amber'
 return ctx.activity||'town'
}

export function gamepads(ctx){
 const devices=new Map(),held=new Set(),cabKeys=new Set()
 let current=null,axis=null,route='',paused=false,reason='',focused=true,lastDir=0,repeat=0
 let row=1,notice=0,joyTime=0,nextBuzz=0,lastHp=0,lastMode='',lastNote=null
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 ctx.padActive=false;ctx.padLabel=platform('');ctx.padFocus=0
 const labels=s=>bindingLabel(ctx,s)
 function unstick(){
  held.clear();axis=null;lastDir=0;repeat=0
  if(cabKeys.size)cabinetKeys([])
 }
 function clear(){
  unstick();block(current)
 }
 function pause(flag,message=''){
  if(paused===flag)return
  clear();paused=flag;reason=message
  ctx.music.suspend(flag||document.hidden)
 }
 function manual(){
  const consumed=paused
  notice=0
  if(paused)pause(false)
  if(ctx.padActive){
   clear();ctx.padActive=false;ctx.padFocus=0;row=1;notice=0;setBindingLabels(null)
  }
  return consumed
 }
 function stop(why){
  if(!ctx.padActive||!ctx.stage||ctx.radioOpen||ctx.activity==='cinema')return
  if(ctx.activity==='vale'||ctx.activity==='glide'){ctx.stage.visibility?.(true);return}
  pause(true,why)
 }
 function blur(){
  if(ctx.activity==='arcade'&&document.hasFocus()&&!document.hidden)return
  stop('Game paused while away');focused=false;clear()
  for(const state of devices.values())state.rearm=true
 }
 function focus(){
  focused=true
 }
 function activate(s){
  if(s!==current){clear();current=s}
  notice=0
  ctx.padLabel=platform(s.id)
  ctx.padActive=true;setBindingLabels(labels)
  if(!ctx.pointer.down){ctx.pointer.x=-500;ctx.pointer.y=-500}
 }
 function scan(){
  let list
  try{list=navigator.getGamepads?.()}catch{}
  let acquired=null,candidate=null
  for(let i=0;i<(list?.length||0);i++){
   const pad=list[i]
   if(!pad||pad.connected===false||!pad.buttons?.length)continue
   const state=read(pad,devices.get(i));state.index=i
   devices.set(i,state)
   if(state.started)acquired=state
   if(state.engaged)candidate=state
  }
  for(const [i,state] of devices){
   if(!list?.[i]||list[i].connected===false||!list[i].buttons?.length)devices.delete(i)
  }
  if(current&&devices.get(current.index)!==current){
   if(ctx.padActive){
    stop('Controller disconnected');ctx.padActive=false;setBindingLabels(null)
    ctx.padFocus=0;notice=2.4
   }
   unstick();current=null
  }
  if(acquired)activate(acquired)
  else if(candidate&&!current)activate(candidate)
  return ctx.padActive?current:null
 }
 // Secondary arcade runs in the game's own same-origin iframe. It has its
 // own input loop. Relay edges and releases only while that cabinet is open.
 function cabinetKeys(next){
  let w=document.querySelector('#cab iframe')?.contentWindow
  const dispatch=(type,code)=>w?.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))
  for(const key of cabKeys)if(!next.includes(key)){dispatch('keyup',key);cabKeys.delete(key)}
  for(const key of next)if(!cabKeys.has(key)){
   cabKeys.add(key);dispatch('keydown',key)
   if(ctx.activity!=='arcade')break
  }
 }
 function cabinet(mask,dir){
  const on=i=>button(mask,i),keys=[]
  // Back must work even during the first few frames while srcdoc loads.
  if(on(B)){cabinetKeys([]);ctx.leaveCabinet();return}
  if(on(A)||on(RT))keys.push('Space')
  if(on(LB)||dir&4)keys.push('ArrowLeft')
  if(on(RB)||dir&8)keys.push('ArrowRight')
  if(dir&2)keys.push('ArrowDown')
  if(on(MENU))keys.push('KeyP')
  if(on(X))keys.push('KeyH')
  if(on(Y))keys.push('KeyR')
  if(on(VIEW))keys.push('KeyM')
  cabinetKeys(keys)
 }
 function buzz(intensity,time=46){
  if(reduced.matches||joyTime<nextBuzz)return
  const actuator=current?.pad?.vibrationActuator
  if(!actuator?.playEffect)return
  nextBuzz=joyTime+.12
  try{
   actuator.playEffect('dual-rumble',{startDelay:0,duration:time,weakMagnitude:intensity,strongMagnitude:intensity*.48})?.catch(()=>{})
  }catch{}
 }
 function feedback(k){
  const note=ctx.world?.catchNote,mode=ctx.stage?.phase||ctx.stage?.mode
  const hp=k==='vale'?ctx.stage.run?.p.hp:0
  if(k==='town'&&note&&note!==lastNote)buzz(.22)
  if(k==='vale'&&hp<lastHp)buzz(.56,105)
  if(mode!==lastMode&&(mode==='bite'||mode==='won'||mode==='landed'))buzz(.35,85)
  lastHp=hp;lastMode=mode;lastNote=note
 }
 function title(edge,move){
  const old=ctx.padFocus
  if(move&1)ctx.padFocus=old===4?row:0
  if(move&2)ctx.padFocus=!old?row:4
  if(move&12)ctx.padFocus=old>=1&&old<=3?(old+(move&8?0:1))%3+1:move&8?1:3
  if(ctx.padFocus>0&&ctx.padFocus<4)row=ctx.padFocus
  if(old!==ctx.padFocus)ctx.tone(583,.062,'sine',.03)
  if(button(edge,VIEW))ctx.press('KeyT')
  else if(button(edge,B))ctx.padFocus=0
  else if(button(edge,A)||button(edge,RT))ctx.press(['Space','KeyV','KeyL','KeyC','KeyI'][ctx.padFocus])
  else if(button(edge,X))ctx.press('KeyV')
  else if(button(edge,Y))ctx.press('KeyL')
  else if(button(edge,RB))ctx.press('KeyC')
  else if(button(edge,LB))ctx.press('KeyG')
  else if(button(edge,LT))ctx.qualityNext?.()
 }
 function poll(dt){
  joyTime+=dt;notice=Math.max(0,notice-dt)
  if(!focused&&document.hasFocus())focus()
  if(!focused||document.hidden)return
  held.clear();axis=null
  const s=scan()
  if(!s)return
  const k=locationKey(ctx),edge=s.edge
  if(route!==k){
   // A fresh press on this frame is valid. A held action from the last
   // screen cannot start a second activity or confirm a purchase.
   s.ignore|=s.mask&~edge
   lastDir=repeat=0;route=k
   if(!s.started&&s.left)s.waitL=true
   if(paused)pause(false)
  }
  const mask=s.mask&~s.ignore
  const on=i=>button(mask,i),tap=i=>button(edge,i)
  const l=s.waitL?null:s.left,r=s.waitR?null:s.right
  if(edge)ctx.music.unlock()
  feedback(k)
  if(paused){
   if(tap(A)||tap(MENU)||tap(B)||tap(R3))pause(false)
   return
  }
  const dpad=mask>>>12
  let dx=+on(RIGHT)-on(LEFT),dz=+on(DOWN)-on(UP)
  if(!dpad&&l){dx=l.x;dz=l.z}
  const ax=Math.abs(dx),az=Math.abs(dz),grid=browsing.has(k)
  const horizontal=grid?ax>=az:ax>az*.41
  const vertical=grid?az>ax:az>ax*.41
  const dir=(ax&&horizontal?(dx<0?4:8):0)|(az&&vertical?(dz<0?1:2):0)
  let move=dir&~lastDir
  if(dir!==lastDir)repeat=.375
  else if(dir&&grid&&(repeat-=dt)<=0){move=dir;repeat=.121}
  lastDir=dir
  if(k==='arcade'){cabinet(mask,dir);return}
  if(k==='town'||k==='title'){
   if(tap(MENU)){if(ctx.radio)ctx.radio();else ctx.press('KeyR');return}
   if(k==='title'){title(edge,move);return}
  }
  if(k==='radio'&&(tap(MENU)||tap(B))){ctx.press('Escape');return}
  if((k==='vale'||k==='glide')&&tap(MENU)){ctx.press('Escape');return}
  if(ctx.stage&&k!=='vale'&&k!=='glide'&&k!=='cinema'&&(tap(MENU)||tap(R3))){pause(true);return}
  if(k==='controls'){
   if(tap(X)&&ctx.state.vale.wins){ctx.state.vale.crown=!ctx.state.vale.crown;ctx.tone(656,.1);ctx.save()}
   if(tap(A))ctx.press('KeyV')
   if(tap(R3)||tap(B))ctx.press('Escape')
   return
  }
  if(k==='town'){
   if(tap(R3)&&!ctx.portrait){ctx.press('KeyH');return}
   if(tap(VIEW)||tap(B)){ctx.press('KeyI');return}
   if(tap(Y)){ctx.press('KeyM');return}
   if(tap(LB)){ctx.press('KeyG');return}
   if(tap(LT)){ctx.press('KeyP');return}
   if(tap(L3)){ctx.press('KeyQ');return}
   if(r)ctx.world.setZoom(r.z*dt*.78,true)
  }
  const push=(index,key)=>{
   if(on(index))held.add(key)
   if(tap(index))ctx.press(key)
  }
  if(k==='vale'){
   const state=ctx.stage.mode
   if(state==='paused'){if(tap(B))ctx.press('KeyV');else if(tap(A))ctx.press('Space');return}
   if(state==='won'||state==='lost'){
    if(tap(B))ctx.press('Escape')
    else if(tap(A))ctx.press('Space')
    else if(tap(Y))ctx.press('KeyR')
    else if(tap(X)&&state==='won'){ctx.state.vale.crown=!ctx.state.vale.crown;ctx.tone(656,.1);ctx.save()}
    return
   }
   push(B,'ShiftLeft');push(RB,'ShiftRight')
  }else if(k!=='town'&&tap(B)){ctx.press('Escape');return}
  if(!dpad&&l)axis=l
  for(let i=0;i<4;i++){
   if(dir&(1<<i))held.add(directions[i])
   if(move&(1<<i))ctx.press(directions[i])
  }
  if(sides.has(k)){
   push(LB,'KeyA');push(RB,'KeyD')
  }
  push(A,'Space')
  if(k==='pinball'){push(LT,'KeyA');push(RT,'KeyD')}
  else if(!ctx.modal)push(RT,'Space')
  if(k==='town'){push(RB,'ShiftLeft');push(X,'KeyB')}
  else if(k==='stars'){push(X,'KeyQ');push(Y,'KeyR')}
  else if(k==='radio')push(X,'KeyQ')
  else if(k==='vinyl')push(X,'KeyD')
  else if(k==='photo'){push(X,'KeyQ');push(Y,'KeyF')}
  else if(ctx.modal){
   if(k==='journal'||k==='map')push(RB,'KeyV')
   push(Y,'KeyM');push(X,'KeyQ');push(VIEW,'KeyI')
  }else if(k==='guide'){push(X,'KeyB');push(Y,'KeyL')}
  else if(k==='mine'||k==='amber'||k==='bellwater'){push(X,'KeyR');if(k==='mine')push(Y,'KeyL')}
  else if(k==='cinema'){
   push(X,'KeyB');push(Y,ctx.stage.mode==='movie'?'KeyC':'KeyT')
   push(LT,'KeyV');push(VIEW,'KeyM');push(MENU,'KeyH')
  }else if(k==='home')push(X,'KeyC')
 }
 function draw(c){
  if(paused){pauseSheet(ctx,c,reason);return}
  if(ctx.radioOpen)return
  if(ctx.intro&&ctx.padActive&&!ctx.portrait)readyChip(ctx,c,true)
  else if(ctx.padActive&&ctx.touch&&!ctx.activity&&!ctx.modal&&!ctx.intro)touchTip(ctx,c)
  else if(notice>0)readyChip(ctx,c,false)
 }
 return {poll,draw,focus,blur,clear,manual,get paused(){return paused},held:k=>held.has(k),get axis(){return axis}}
}
