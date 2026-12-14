// "The Last Train Home" • Porchlight, 100 bpm. Eight swung eighths per bar.
// Root, alternating bass and three guitar strings.
const D=[38,45,57,62,66],G=[43,38,59,62,67],A=[33,40,57,61,67]
const Bm=[35,42,54,59,62],Em=[40,47,55,59,64]
const changes=[D,G,D,A,Bm,G,A,D,G,G,D,D,Em,G,A,D]
// [eighth, key, duration in eighths]. The first five notes are the last
// shift bells from Bellwater, later answered in thirds by the train whistle.
const fiddle=[
 [[0,62,2],[2,69,1],[3,66,1],[4,69,2],[6,74,2]],
 [[0,71,2],[2,69,1],[3,67,1],[4,62,3],[7,64,1]],
 [[0,66,1],[1,69,2],[3,71,1],[4,69,1],[5,66,1],[6,62,1],[7,66,1]],
 [[0,64,3],[3,61,1],[4,57,2],[6,61,1],[7,64,1]],
 [[0,66,2],[2,71,2],[4,74,1],[5,73,1],[6,71,2]],
 [[0,67,1],[1,71,2],[3,74,1],[4,76,2],[6,74,1],[7,71,1]],
 [[0,69,2],[2,67,1],[3,66,1],[4,64,2],[6,61,2]],
 [[0,62,4],[5,66,1],[6,69,1],[7,74,1]],
 [[0,79,2],[2,78,1],[3,76,1],[4,74,2],[6,71,2]],
 [[0,67,1],[1,71,1],[2,74,2],[4,79,3],[7,78,1]],
 [[0,76,1],[1,74,2],[3,73,1],[4,74,2],[6,69,1],[7,66,1]],
 [[0,62,3],[4,69,1],[5,71,1],[6,74,2]],
 [[0,76,2],[2,79,1],[3,78,1],[4,76,2],[6,71,2]],
 [[0,74,2],[2,71,1],[3,67,1],[4,62,1],[5,67,1],[6,71,2]],
 [[0,69,2],[2,73,2],[4,76,1],[5,74,1],[6,73,1],[7,69,1]],
 [[0,74,4],[5,69,1],[6,66,1],[7,64,1]]
]
const answers=[
 [[0,74,3],[5,69,1],[6,66,2]],[[0,67,3],[4,71,2],[6,74,2]],
 [[1,69,2],[4,66,2],[6,62,2]],[[0,64,3],[5,67,1],[6,69,2]],
 [[0,71,2],[2,74,2],[4,78,3]],[[0,79,2],[2,76,2],[4,74,3]],
 [[0,73,3],[4,69,2],[6,67,2]],[[0,66,3],[4,62,3]]
]
const pulse=.3,shuffle=.051
const at=i=>i*pulse+(i%2)*shuffle
const span=(i,n)=>at(i+n)-at(i)
const pitch=n=>440*2**((n-69)/12)
const waves={
 guitar:[1,.48,.18,.09,.12,.035,.051],
 bass:[1,.76,.21,.09,.035],
 whistle:[1,.1,.024],
 fiddle:[1,.43,.31,.44,.17,.19,.08,.065,.041]
}
export function porchTune(ctx){
 let ac,main,next,step=0,live=false,done=false,ending=-1
 const active=new Set(),pans=new Map(),shapes={}
 function route(audio,out){
  ac=audio
  main=ac.createGain();main.connect(out)
  for(const [name,harmonics] of Object.entries(waves)){
   const imag=new Float32Array([0,...harmonics])
   shapes[name]=ac.createPeriodicWave(new Float32Array(imag.length),imag)
  }
  next=ac.currentTime+.025
 }
 function on(fn){
  if(done)return
  ctx.music?.effectVoice?.((audio,out)=>{
   if(!ac)route(audio,out)
   fn(ac.currentTime+.005)
  })
 }
 function send(src,t,len,attack,level,side,decay){
  if(!pans.has(side)){
   const pan=ac.createStereoPanner()
   pan.pan.value=side;pan.connect(main);pans.set(side,pan)
  }
  const amp=ac.createGain(),a=amp.gain
  a.setValueAtTime(0,t);a.linearRampToValueAtTime(level,t+attack)
  if(decay)a.exponentialRampToValueAtTime(level*decay,t+len*.84)
  else a.linearRampToValueAtTime(level*.79,t+len*.83)
  a.linearRampToValueAtTime(0,t+len)
  src.connect(amp).connect(pans.get(side))
  active.add(src);src.onended=()=>active.delete(src)
  src.start(t);src.stop(t+len+.005)
 }
 function note(kind,t,key,len,amp){
  const src=ac.createOscillator(),f=pitch(key)
  src.setPeriodicWave(shapes[kind]);src.frequency.value=f
  if(kind==='guitar'||kind==='bass'){
   const low=kind==='bass'
   src.frequency.setValueAtTime(f*1.012,t)
   src.frequency.exponentialRampToValueAtTime(f,t+.028)
   send(src,t,len,.006,amp,low?0:-.28,low?.105:.038)
  }else{
   const reed=kind==='whistle'
   // Scoop into accented notes and let the bow wobble on held tones.
   src.detune.setValueAtTime(reed?-23:-48,t)
   src.detune.linearRampToValueAtTime(0,t+.048)
   for(let j=1;j*.045<len-.12;j++)
    src.detune.linearRampToValueAtTime((j%2?1:-1)*(reed?5:12),t+.09+j*.045)
   send(src,t,len,.036,amp,reed?.39:.07)
  }
 }
 const chose=i=>!!(ctx.state?.porch?.replies&(1<<i))
 function spoons(t,soft=false,helmet=chose(0)){
  for(const r of [1,1.77,2.32]){
   const src=ac.createOscillator()
   // Damped metal shell or bright porcelain.
   src.frequency.value=(helmet?(soft?413:522):(soft?1114:1388))*r
   send(src,t,(helmet?.245:.134)/r,.002,(soft?.027:.049)/r,-.53,.002)
  }
 }
 function stomp(t){
  const src=ac.createOscillator()
  src.frequency.setValueAtTime(127,t);src.frequency.exponentialRampToValueAtTime(52,t+.083)
  send(src,t,.198,.003,.102,0,.004)
 }
 function strum(t,keys,len,gain){
  keys.forEach((k,j)=>note('guitar',t+j*.012,k,len,gain))
 }
 function schedule(t,mask){
  const i=step%8,b=Math.floor(step/8)%16
  const [root,alt,...chord]=changes[b]
  if(i===0||i===4)note('guitar',t,(i?alt:root)+12,.75,.082)
  if(i===2||i===6)strum(t,chord,live?.31:.63,live?.068:.046)
  if(i===1||i===5||i===7)note('guitar',t,chord[i===1?1:i===5?2:0],.39,.044)
  if(mask&1){
   if(i===2||i===6)spoons(t)
   if(i===7||i===3&&b%2)spoons(t,true)
  }
  if(mask&2){
   // Night shift gets a walking bass. The rowboats get two slow pulses.
   if(i===0||i===4)note('bass',t,i?alt:root,chose(1)?.62:1.01,.146)
   if(chose(1)&&(i===2||i===6))note('bass',t,chord[i===2?0:1]-12,.42,.076)
   if(i===7&&b%2)note('bass',t,changes[(b+1)%16][0]-1,.205,.079)
  }
  if(mask&4){
   if(!live||b%4===3){
    // The whistle takes a short solo in the breaks at each turnaround.
    for(const [k,n,len] of answers[b%8])if(k===i)note('whistle',t,n,span(i,len)*.88,live?.063:.089)
   }else if(i===2||i===6){
    if(chose(2))note('whistle',t,chord[1]+12,.51,.043)
    else for(const offset of [0,.23])note('whistle',t+offset,chord[1]+12,.159,.042)
   }
  }
  if(live){
   if(i===0||i===4)stomp(t)
   for(const [k,n,len] of fiddle[b])if(k===i)note('fiddle',t,n,span(i,len)*.928,.121)
  }
 }
 function tick(dt,mask,party){
  on(t=>{
   if(ending>t)return
   if(live!==!!party){
    live=!!party;next=t+.015;step=0;ending=-1
   }
   // A resumed tab skips overdue attacks. Never queue a backlog of notes.
   if(next<t-.09)next=t
   while(next<t+.118){
    schedule(Math.max(t,next),mask)
    next+=span(step%8,1);step++
   }
  })
 }
 const last=[-1,-1,-1]
 function join(i,side=chose(i)){
  if(!Number.isInteger(i)||i<0||i>2)return
  on(t=>{
   if(t-last[i]<.4)return
   last[i]=t
   if(i===0){spoons(t,false,side);spoons(t+.092,true,side);spoons(t+.193,false,side)}
   else if(i===1){note('bass',t,38,.34,.162);note('bass',t+.159,side?42:45,.49,.133)}
   else if(side)note('whistle',t,74,.691,.113)
   else{note('whistle',t,69,.141,.1);note('whistle',t+.214,74,.184,.113)}
  })
 }
 function finish(){
  on(t=>{
   if(ending>t)return
   ending=next=t+1.8;step=0
   note('bass',t,38,1.43,.151);strum(t,[50,57,62,66],1.62,.072)
   for(const [j,n] of [62,69,66,69,74].entries())note('fiddle',t+.149*j,n,j===4?.97:.14,.13)
   note('whistle',t+.59,78,.94,.084)
  })
 }
 function leave(){
  if(done)return
  done=true
  if(!ac)return
  main.gain.setTargetAtTime(0,ac.currentTime,.023)
  for(const src of active)src.stop(ac.currentTime+.15)
  setTimeout(()=>main.disconnect(),240)
 }
 return {tick,join,finish,leave}
}
