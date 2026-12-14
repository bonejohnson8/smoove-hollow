// Bellwater. The four buoy bells outline D major. The low strings and
// water drops stay out of the bells' octave while the player listens.
const buoy=[62,66,69,74]
const tides=[
 [38,45,52,57,66,64],[35,42,50,57,62,66],
 [31,43,50,59,64,62],[33,45,52,59,62,64],
 [38,45,54,61,64,69],[35,47,54,57,62,64],
 [31,38,50,54,59,57],[33,40,52,55,59,61]
]
const hz=n=>440*2**((n-69)/12)
export function bellSound(ctx){
 let ac,main,dry,water,done=false,greeting=false,theme=false,beat=0,next=0,quiet=0,last=-1,level=.57
 const sources=new Set(),delays=[]
 function route(audio,out){
  ac=audio
  main=ac.createGain();main.connect(out)
  dry=ac.createGain();dry.connect(main)
  water=ac.createGain();water.gain.value=.57;water.connect(dry)
  // Two unequal submerged reflections, both low-pass filtered.
  for(const side of [-1,1]){
   const delay=ac.createDelay(.5),filter=ac.createBiquadFilter(),feedback=ac.createGain(),pan=ac.createStereoPanner()
   delays.push(delay)
   delay.delayTime.value=side<0?.224:.329
   filter.frequency.value=1540;feedback.gain.value=.27;pan.pan.value=side*.75
   dry.connect(delay).connect(filter).connect(feedback)
   feedback.connect(delay);feedback.connect(pan).connect(main)
  }
  next=ac.currentTime+.024
 }
 function play(fn){
  if(done)return
  ctx.music?.effectVoice?.((audio,out)=>{
   if(!ac)route(audio,out)
   fn(ac.currentTime+.005)
  })
 }
 // Frequency and envelope curves share one clock, so a low frame rate
 // doesn't stair-step the call or shift the attack against its harmonics.
 function voice(out,t,f,level,len,attack,pan,curve=null){
  const src=ac.createOscillator(),amp=ac.createGain(),p=ac.createStereoPanner()
  src.frequency.value=f
  if(curve)src.frequency.setValueCurveAtTime(curve,t,len)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(level,t+attack)
  if(attack>.08){
   amp.gain.linearRampToValueAtTime(level*.79,t+len*.54)
   amp.gain.linearRampToValueAtTime(0,t+len)
  }else amp.gain.exponentialRampToValueAtTime(.00001,t+len)
  p.pan.value=pan
  src.connect(amp).connect(p).connect(out)
  sources.add(src);src.onended=()=>sources.delete(src)
  src.start(t);src.stop(t+len+.006)
 }
 function peal(t,n,level,pan){
  // Hum, prime, gently beating second, upper partials, clapper.
  const f=hz(n)
  for(const [ratio,weight,len] of [[.5,.36,2.12],[1,1,2.66],[1.004,.39,1.77],[2.01,.45,1.4],[2.995,.23,.94],[4.17,.12,.421],[6.43,.1,.09]])
   voice(dry,t,f*ratio,level*weight,len,.005,pan)
 }
 function call(t,n,level,away=false){
  const root=hz(n),length=away?2.54:1.94
  const path=away?[1.35,1.48,1.5,1.49,1.31,1.06,1,.94,.74]:[.69,.81,.97,1,1.01,1,1.09,1.14,1.125]
  const curve=new Float32Array(181)
  for(let i=0;i<curve.length;i++){
   const u=i/180,x=u*(path.length-1),j=Math.min(path.length-2,Math.floor(x))
   const rise=(1-Math.cos(Math.PI*(x-j)))*.5
   curve[i]=root*(path[j]+(path[j+1]-path[j])*rise)*(1+.009*Math.sin(42*u+1.2*Math.sin(u*8))+.003*Math.cos(88*u))
  }
  for(const [ratio,v,side] of [[1,1,-.22],[2,.46,.18],[3,.18,-.1],[1.007,.26,.36]]){
   voice(dry,t,root*ratio,level*v,length,.42,side,curve.map(f=>f*ratio))
  }
 }
 function hush(t,length){
  quiet=Math.max(quiet,t+length)
  level=.24
  water.gain.cancelScheduledValues(t)
  water.gain.setTargetAtTime(.24,t,.033)
 }
 function strike(i){
  if(!Number.isInteger(i)||!buoy[i])return
  if(!ctx.music?.effectVoice){ctx.tone(hz(buoy[i]),1.44,'sine',.14);return}
  play(t=>{
   if(t-last<.04)return
   last=t;hush(t,.69)
   peal(t,buoy[i],.116,(i-1.5)*.351)
  })
 }
 function greet(){
  if(greeting)return
  play(t=>{
   greeting=true
   call(t+.06,50,.052)
  })
 }
 function solved(round){
  play(t=>{
   hush(t,.89)
   const pitch=[50,47,43][round-1]||50
   voice(dry,t+.06,hz(pitch-12),.069,1.88,.146,0)
   for(const [i,k] of [74,81,86].entries())peal(t+.11+i*.115,k,.03+.007*i,.45*i-.45)
  })
 }
 function breach(){
  if(theme||done)return
  theme=true
  play(t=>{
   next=t+.017;beat=0;quiet=t
   call(t,50,.079,true)
   call(t+2.35,57,.051)
   // A high reflection of the four bells leads back into the tide.
   for(const [i,n] of [74,81,78,81,86,85,81,76,74].entries())
    peal(t+.31+i*.315,n,i===4?.051:.037,.44*Math.sin(i*1.33))
  })
 }
 function tick(dt,glow=0){
  if(done)return
  if(!greeting&&!theme)greet()
  play(t=>{
   const g=Math.max(0,Math.min(1,glow||0))
   const desired=(theme?.76:.55)+.12*g
   if(t>quiet&&Math.abs(desired-level)>.012){
    level=desired
    water.gain.setTargetAtTime(level,t,.29)
   }
   // Skip missed steps on a delayed frame instead of firing a burst.
   const step=theme?.315:.435
   if(next<t-.06)next=t
   while(next<t+.097){
    const bar=Math.floor(beat/12)%8,slot=beat%12,ch=tides[bar],time=Math.max(t,next)
    if(slot===0){
     for(const [i,n] of ch.slice(0,4).entries()){
      voice(water,time+i*.038,hz(n),i===0?.063:.028,step*12.6,.73,i*.28-.42)
     }
    }
    if([0,4,7,10].includes(slot)){
     const i=slot===0?1:slot===4?2:slot===7?3:bar%2?2:4
     const f=hz(ch[i]),x=Math.sin(beat*.711)*.63
     voice(water,time,f,.045,1.64,.018,x)
     voice(water,time,f*2,.014,.95,.009,x)
    }
    if(theme&&[2,5,8].includes(slot)){
     const n=ch[slot===2?4:slot===5?5:3]+12
     voice(water,time,hz(n),.034,1.29,.017,.39)
    }
    beat++;next+=step
   }
  })
 }
 function leave(){
  if(done)return
  done=true
  if(!ac)return
  const t=ac.currentTime
  main.gain.setTargetAtTime(0,t,.026)
  for(const source of sources)source.stop(t+.18)
  const bus=main
  setTimeout(()=>{bus.disconnect();for(const echo of delays)echo.disconnect()},320)
 }
 return {strike,greet,solved,breach,tick,leave}
}
