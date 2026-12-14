// Sources stay local to the player's browser. The live site's own player clocks its two decks.
const tv='https://tv.slop.cc/live'
const nativeHost=location.origin==='https://tv.slop.cc'||(location.protocol.startsWith('http')&&['127.0.0.1','localhost'].includes(location.hostname)&&location.pathname.startsWith('/picture-show/'))
const {max,min}=Math
let film
function matinee(){
 if(!film){
  const str=atob(document.getElementById('matinee').textContent.trim())
  let bytes=new Uint8Array(str.length)
  for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
  film=new Blob([bytes],{type:'video/webm'})
 }
 return film
}
// Pause immediately on exit. Some video backends crash if their decoder is
// reset while it is still being created. Retire a pending file on its first
// frame, a load failure or the same timeout used for a stalled projector.
function retire(v,objectURL){
 v.onended=v.onloadeddata=v.onerror=null
 v.pause()
 if(v.srcObject){v.srcObject=null;return}
 let timer
 function release(){
  clearTimeout(timer)
  v.onloadeddata=v.onerror=null
  v.removeAttribute('src')
  v.load()
  if(objectURL)URL.revokeObjectURL(objectURL)
 }
 if(v.readyState>=2||v.error){release();return}
 v.onloadeddata=v.onerror=release
 timer=setTimeout(release,16000)
}
export function sources(ctx,onchange){
 const input=document.getElementById('film')
 let serial=0,source=null,player=null,frame=null,stream=null,url=null,label='',failed='',dead=false,manualPause=false,
     clock=0,stall=0,lastCheck=-1,background=false,sub='',awaitAudio=false
 let recheck=0,lastVideoTime=-1
 const capture=!!navigator.mediaDevices?.getDisplayMedia
 function clean(){
  serial++;source='';failed='';sub='';manualPause=false;label='';awaitAudio=false;stall=clock=0;lastCheck=-1;recheck=0;lastVideoTime=-1
  if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
  if(frame){frame.remove();frame=null}
  else if(player)retire(player,url)
  player=null;url=null
 }
 function error(text){
  if(dead)return
  const local=source==='file'||source==='short'
  clean();failed=text;onchange(local?'film-error':'error')
 }
 function play(p=player,n=serial){
  if(!p||dead||n!==serial||manualPause||background)return
  const promise=p.play()
  promise?.then(()=>{if(serial===n&&p===player)awaitAudio=false}).catch(e=>{
   if(dead||serial!==n||p!==player||e.name==='AbortError')return
   if(e.name==='NotAllowedError'){
    awaitAudio=true;p.muted=true;p.play().catch(()=>{});return
   }
   if(source==='air'){error('Channel 1 is unavailable. Try sharing its tab.');return}
   error('This video could not play. Try a WebM or MP4 file.')
  })
 }
 function start(v,type,name){
  player=v;source=type;label=name;v.playsInline=true;v.loop=type==='short'
  v.muted=type==='tab'||ctx.state.muted
  const n=serial
  v.onended=()=>{if(serial===n&&type!=='tab'){manualPause=true;onchange('ended')}}
  v.onerror=()=>{if(serial===n)error('Could not read the film. Try another WebM or MP4.')}
  onchange('movie')
  if(type==='tab'||v.readyState>=2)play(v,n)
  else{
   v.preload='auto'
   v.onloadeddata=()=>{v.onloadeddata=null;play(v,n)}
  }
 }
 function loadFile(file,type='file'){
  if(!file||dead)return
  clean();let p=document.createElement('video')
  url=URL.createObjectURL(file);p.src=url
  start(p,type,type==='short'?'It’s Over':file.name.replace(/\.[^.]*$/,''))
 }
 input.onchange=()=>{if(input.files[0])loadFile(input.files[0]);input.value=''}
 function tune(){
  clean()
  if(!nativeHost){onchange('connect');return}
  source='air';label='Slop TV   •   Channel 1'
  const n=serial,fr=frame=document.createElement('iframe')
  fr.title='Slop TV • On air';fr.allow='autoplay';fr.tabIndex=-1
  fr.className='station'
  // The WebGL auditorium is opaque. Only the film is composited into the proscenium.
  fr.src='/live'
  fr.onerror=()=>{if(n===serial)error('Could not load Channel 1. Try the tab player.')}
  document.querySelector('main').prepend(fr)
  onchange('movie')
 }
 async function connect(){
  if(!capture||dead)return
  clean();let n=serial
  try{
   const s=await navigator.mediaDevices.getDisplayMedia({
    video:{displaySurface:'browser',frameRate:{ideal:30,max:60}},audio:true,preferCurrentTab:false,
    selfBrowserSurface:'exclude',surfaceSwitching:'exclude',systemAudio:'exclude',monitorTypeSurfaces:'exclude'})
   if(dead||n!==serial){s.getTracks().forEach(t=>t.stop());return}
   const track=s.getVideoTracks()[0],kind=track?.getSettings().displaySurface
   if(!track||kind!=='browser'){
    s.getTracks().forEach(t=>t.stop());error('Select the Slop TV browser tab only.');return
   }
   track.onended=()=>{if(n===serial)error('Tab sharing stopped.')}
   stream=s
   const v=document.createElement('video');v.srcObject=s
   start(v,'tab','Slop TV   •   Shared tab')
   if(!s.getAudioTracks().length)sub='No shared audio. Enable tab audio when sharing.'
   else{awaitAudio=!ctx.state.muted;unmute()}
  }catch(e){if(!dead&&serial===n)error(e.name==='NotAllowedError'?'Tab sharing was cancelled.':'Your browser could not share this tab.')}
 }
 function unmute(){
  if(!player)return
  awaitAudio=false;player.muted=ctx.state.muted;play()
 }
 function update(dt){
  clock+=dt
  if(!source||background)return
  if(frame&&clock-lastCheck>.19){
   lastCheck=clock
   try{
    let doc=frame.contentDocument
    let videos=[...doc?.querySelectorAll('video.lv-video, .onair video')||[]]
    let active=videos.find(v=>!v.hidden&&v.readyState>=2&&!v.paused)||videos.find(v=>!v.hidden)
    for(let v of videos)if(v!==active)v.muted=true
    if(active&&active!==player){
     player=active;stall=0;lastVideoTime=-1
     active.muted=ctx.state.muted
     play(active)
    }
    if(!active)player=null
   }catch{error('Channel 1 is unavailable here. Try sharing its tab.');return}
  }
  if(player&&player.muted!==ctx.state.muted&&!awaitAudio)player.muted=ctx.state.muted
  if(!manualPause){
   if(player&&player.readyState>=2&&player.currentTime!==lastVideoTime){stall=0;lastVideoTime=player.currentTime}
   else stall+=dt
   if(stall>16)error(source==='tab'?'No video from this tab. Try sharing it again.':source==='air'?'Channel 1 isn’t responding. Try sharing its tab.':'The film stalled. Try another video.')
  }
 }
 return {
  update,nativeHost,capture,tune,connect,unmute,close:clean,
  tab(){window.open(tv,'_blank','noopener,noreferrer')},
  local(){input.value='';input.click()},short(){
   const path=document.getElementById('matinee').dataset.src
   if(!path){loadFile(matinee(),'short');return}
   clean();const p=document.createElement('video');p.src=path;start(p,'short','It’s Over')
  },
  toggle(){
   if(!player)return
   if(awaitAudio){unmute();return}
   if(source==='air'||source==='tab'){ctx.mute();player.muted=ctx.state.muted;return}
   if(player.paused||player.ended){if(player.ended)player.currentTime=0;manualPause=false;play()}
   else{manualPause=true;player.pause()}
  },
  visibility(hidden){
   background=hidden
   if(!player)return
   if(hidden&&source!=='air'){player.pause()}
   if(!hidden&&!manualPause){if(source==='tab'&&player.seekable.length)player.currentTime=player.seekable.end(0);play()}
  },
  dispose(){dead=true;clean();input.onchange=null},
  get kind(){return source},get video(){return player},get label(){return label},get error(){return failed},
  get subtitle(){return sub},get awaiting(){return awaitAudio},
  get live(){return source==='air'||source==='tab'}
 }
}
