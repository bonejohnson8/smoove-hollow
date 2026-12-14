import {grandTour} from './tour.js'
import ticket from './tourSave.json'
import {create as porch} from './porch.js'
import {validPorch} from './porchBook.mjs'
import * as T from 'three'
import {valid as validBell} from './bellSong.mjs'
import {station,freshSignal,validateSignal} from './broadcast.js'
import {create as glide} from './glide.js'
import {create as stars} from './stars.js'
import {create as vinyl} from './vinyl.js'
import {create as onAir} from './onAir.js'
import records from './records.json'
import {gamepads} from './gamepad.js'
import {createMusic} from './music.js'
import {outside} from './world.js'
import {site,sites,villagers,START,zone} from './places.js'
import {txt} from './ui.js'
import {splash,soundButton,rect,oval} from './painter.js'
import {menu,actions,goal,badges,shopSelect} from './menus.js'
import {create as mining} from './mining.js'
import {create as fishing} from './fishing.js'
import {create as racing} from './racing.js'
import {create as bowling} from './bowling.js'
import {create as karaoke} from './karaoke.js'
import {create as lumber} from './lumber.js'
import {create as aquarium} from './aquarium.js'
import {create as home} from './home.js'
import {create as cart} from './cart.js'
import {create as hall} from './hall.js'
import {create as diner} from './diner.js'
import {create as spa} from './spa.js'
import {create as leisure} from './leisure.js'
import {meet,fund,projects} from './county.js'
import {newLook} from './fashion.js'
import {create as golf} from './golf.js'
import {create as freight} from './freight.js'
import {create as pinball} from './pinball.js'
import {create as rescue} from './rescue.js'
import {create as stageShow} from './theater.js'
import {create as foundry,clock,gears} from './clock.js'
import {photoUI} from './photo.js'
import {create as cinema} from './cinema.js'
import {create as smith} from './smith.js'
import {create as popcorn} from './popcorn.js'
import {create as flight} from './flight.js'
import {create as guide,fireData,checkFire} from './guide.js'
import {mark,disk} from './touchart.js'
import {hud,controls} from './hud.js'
import {fullMenu} from './pocket.js'
import {handheld} from './mobile.js'
import {create as vale} from './vale.js'
const modes={porch:[porch,'silent'],glide:[glide,'flight'],stars:[stars,'night'],vinyl:[vinyl,'arcade'],onAir:[onAir,'reunion'],vale:[vale,'vale'],guide:[guide,'firefly'],flight:[flight,'flight'],cinema:[cinema,'silent'],smith:[smith,'matinee'],popcorn:[popcorn,'arcade'],golf:[golf,'coast'],pinball:[pinball,'arcade'],freight:[freight,'falls'],rescue:[rescue,'home'],stage:[stageShow,'reunion'],clock:[clock,'lower'],foundry:[foundry,'mine'],cart:[cart,'race'],diner:[diner,'arcade'],hall:[hall,'home'],market:[leisure,'arcade','market'],lodge:[spa,'lake','lodge'],wheel:[leisure,'night','wheel'],mine:[mining,'mine'],fish:[fishing,'lake','lake'],coast:[fishing,'coast','coast'],deep:[fishing,'mine','deep'],race:[racing,'race'],bowl:[bowling,'arcade'],grove:[lumber,'town'],fair:[karaoke,'silent'],museum:[aquarium,'lake'],home:[home,'home']}
const by=id=>document.getElementById(id),canvas=by('hud'),c=canvas.getContext('2d'),music=createMusic(records)
const old='smoove.hollow.county.1',previous='smoove.hollow.county.2',nightKey='smoove.hollow.county.3',pictureKey='smoove.hollow.county.4',key='smoove.hollow.county.5'
const additions=()=>({version:3,moonstone:0,moonTotal:0,forge:{},pets:{},pinball:{},golf:{},freight:{}})
const extras=()=>({version:2,diner:{},cart:{},relics:{},hall:{},projects:{},apples:[],buddy:'',bathDay:0,hat:0,hats:[0],favors:{},besties:{}})
const fresh=()=>({broadcast:freshSignal(),vale:{wins:0,best:0,crown:false},...extras(),...additions(),version:5,show:{},fire:fireData(),...START,money:80,day:1,hour:8,muted:false,coal:0,gems:0,pick:0,rod:0,motor:0,fish:{},mine:{},race:{},home:{},karaoke:{},lumber:{},bowling:{},friends:{},flags:{},visits:{},cache:[],crops:[]})
const s=fresh()
function checked(record){
 let n=JSON.parse(record)
 if(n?.version===1)n={...n,...extras()}
 if(n?.version===2)n={...n,...additions()}
 if(n?.version===3)n={...n,version:4,show:{}}
 if(n?.version===4)n={...n,version:5,fire:fireData()}
 if(n?.version!==5)throw Error('Different version')
 // A compatible extension of the version 5 journal. Older players can
 // transfer their existing saves without changing the storage slot.
 if(n.broadcast===undefined)n.broadcast=freshSignal()
 validateSignal(n.broadcast)
 if(!validPorch(n.porch,n.broadcast.live))throw Error('Invalid porch journal')
 if(n.vale===undefined)n.vale=fresh().vale
 const v=n.vale
 if(!v||!Number.isSafeInteger(v.wins)||v.wins<0||!Number.isFinite(v.best)||v.best<0||typeof v.crown!=='boolean'||!v.wins&&(v.crown||v.best)||v.wins&&!v.best)throw Error('Invalid Cinder Vale record')
 for(let [k,v] of Object.entries(fresh())){
  if(typeof v!==typeof n[k]||n[k]===null||Array.isArray(n[k])!==Array.isArray(v)||typeof v==='number'&&!Number.isFinite(n[k]))throw Error('Invalid field')
 }
 if([n.pick,n.rod,n.motor].some(x=>!Number.isInteger(x)||x<0||x>3)||n.hour>=24||n.hour<0||n.day<1)throw Error('Invalid counters')
 if(!validBell(n.mine.bell))throw Error('Invalid Bellwater journal')
 if(n.mine.depth!=null&&(!Number.isInteger(n.mine.depth)||n.mine.depth<0||n.mine.depth>1000000||!Array.isArray(n.mine.cut)))throw Error('Invalid mine')
 if(n.fish.book&&Object.keys(n.fish.book).some(x=>!Number.isInteger(+x)||x<0||x>=144||!n.fish.book[x]?.count))throw Error('Invalid record')
 if(n.pets.owned!==undefined&&(!Array.isArray(n.pets.owned)||new Set(n.pets.owned).size!==n.pets.owned.length||n.pets.owned.some(id=>!Number.isInteger(id)||id<0||id>3)))throw Error('Invalid rescue list')
 if(n.pets.active!=null&&(!Number.isInteger(n.pets.active)||n.pets.active<0||n.pets.active>3||!n.pets.owned?.includes(n.pets.active)))throw Error('Invalid pet')
 if([n.moonstone,n.moonTotal].some(v=>!Number.isSafeInteger(v)||v<0)||n.moonTotal<n.moonstone)throw Error('Invalid moonstones')
 for(let k of ['seat','style'])if(n.show[k]!=null&&![0,1,2].includes(n.show[k]))throw Error('Invalid projector')
 for(let k of ['started','lens','reel','built','premiere'])if(n.show[k]!=null&&typeof n.show[k]!=='boolean')throw Error('Invalid quest')
 for(let k of ['finishes','popcornBest','popcornPlays','popcornPrize','popcornWins','premiereDay'])
  if(n.show[k]!=null&&(!Number.isSafeInteger(n.show[k])||n.show[k]<0))throw Error('Invalid show record')
 if(n.show.built&&!(n.show.lens&&n.show.reel)||n.show.premiere&&!n.show.built)throw Error('Invalid premiere')
 checkFire(n.fire)
 if(n.buddy&&!villagers.some(v=>v.kind===n.buddy))throw Error('Invalid companion')
 if(!Number.isInteger(n.hat)||n.hat<0||n.hat>7||!n.hats.includes(n.hat)||n.hats.some(k=>!Number.isInteger(k)||k<0||k>7))throw Error('Invalid hat')
 return Object.fromEntries(Object.keys(fresh()).concat(n.porch?["porch"]:[]).map(k=>[k,n[k]]))
}
let hasSave=false
try{let raw=localStorage.getItem(key)||localStorage.getItem(pictureKey)||localStorage.getItem(nightKey)||localStorage.getItem(previous)||localStorage.getItem(old);if(raw){Object.assign(s,checked(raw));hasSave=true}}catch{}
let hit=new Set(),down=new Set(),pointers=new Map(),buttons=[],renderer,world,stage,activity='',exiting=false,frameId=0,flash=null,transition=0,saveTime=0,tune='',blocked=false
const ptr={x:-500,y:-500,hit:false,down:false}
let next='',progress=0,phone,stickAxis=null
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)')
let ctx={
 menuOpacity(){
  if(prefersStill.matches||ctx.modal?.opened==null)return 1
  return 1-.36*Math.pow(1-Math.min(1,(ctx.time-ctx.modal.opened)/.14),3)
 },
 get axis(){return stickAxis||controller.axis},set axis(v){stickAxis=v},
 portrait:false,phoneH:1280,get activity(){return activity},get stage(){return stage},
 get quality(){return phone?.quality||'Auto'},qualityNext(){phone?.qualityNext()},
 get radioOpen(){return radio.active||tour.open},
 get tourOpen(){return tour.open},get inTour(){return !!saved},
 tour(){if(ctx.intro&&!radio.active&&!stage){reset();tour.show()}},
 radio(page=0){if(!activity){if(ctx.modal)close();reset();radio.open(page)}},
 beacon(bit){radio.beacon(bit)},program(id){if(id!==tune){music.tune(id);tune=id}},
 transmit(){return radio.transmit()},
 vale(){if(ctx.modal)close();ctx.enter('vale')},
 enter(id){
  if(ctx.modal||activity||stage)return
  if(ctx.intro)start()
  act({id})
 },
 press(k){hit.add(k)},switchStage(id){next='mode-'+id;exiting=true},
 
 homeCinema(){if(activity==='home'&&s.show.premiere){next='homeCinema';exiting=true}},
 cinema(){if(stage||activity||ctx.modal)return;if(ctx.intro)start();world.warp('cinema');act({id:'cinema'})},
 theaterMusic(active){sound(active?'matinee':'silent')},
 descend(){next='lift';exiting=true},ride(id){next=id;exiting=true},
 photo(){flash=null;ctx.modal={name:'photo',i:0,yaw:0,zoom:1,pose:0,frame:true}},
 state:s,music,actions,world,leaveCabinet,time:0,intro:true,modal:null,storage:true,hasSave,
 touch:matchMedia('(pointer: coarse)').matches,pointer:ptr,
 hit:k=>hit.has(k),held:k=>hit.has(k)||down.has(k)||controller.held(k)||[...pointers.values()].some(a=>a.includes(k)),
 save,exit:()=>exiting=true,tone:(...args)=>music.tone(...args),
 toast(text,hint=false){flash={text,ttl:2.64,hint}},
 mute(){s.muted=!s.muted;music.mute(s.muted);save()},
 jingle(){[523,659,784,1046].forEach((a,i)=>music.tone(a,.18,'sine',.06,a,i*.077))},
 elapse(t){s.hour+=t;if(s.hour>=24){s.hour-=24;s.day++}},
 goal:()=>radio.task()||goal(s),open,close,choose,act,start,download,upload:()=>by('import').click(),
 button(x,y,w,h,on){buttons.push({x,y,w,h,on});return !ctx.touch&&ptr.x>=x&&ptr.x<=x+w&&ptr.y>=y&&ptr.y<=y+h}
}
let saved=null
const controller=gamepads(ctx),radio=station(ctx)
const tour=grandTour(ctx,visit,()=>{reset();transition=.14;ctx.tone(397)})
function visit(id){
 // Keep the campaign's object graph out of the activity. Never serialize a trial.
 if(!ctx.intro||stage||saved)return
 const sample=checked(JSON.stringify(ticket))
 saved={...s}
 delete s.porch
 Object.assign(s,sample,{muted:s.muted})
 if(id==='mine')s.mine={}
 if(id==='bell')s.mine.bell.songs=2
 if(id==='onAir')s.broadcast.live=false
 ctx.intro=false
 act({id:id==='bell'?'mine':id})
 if(id==='bell'){hit.add('KeyL');stage.update(0);hit.clear()}
}
function returnTicket(){
 for(const k of Object.keys(s))if(!(k in saved))delete s[k]
 Object.assign(s,saved);saved=null
 ctx.intro=true;ctx.modal=null;ctx.padFocus=0
 newLook(s.hat);music.mute(s.muted);next='';flash=null
 sound('firefly');tour.returned()
}
music.mute(s.muted)
function save(){
 if(ctx.intro||saved)return
 try{localStorage.setItem(key,JSON.stringify(s));ctx.storage=true}
 catch{if(ctx.storage)ctx.toast('Autosave blocked. Use Save file in your journal.');ctx.storage=false}
}
function download(){
 const file=new Blob([JSON.stringify(s)],{type:'application/json'}),url=URL.createObjectURL(file)
 let a=document.createElement('a');a.href=url;a.download='Smoove-Hollow-Day-'+s.day+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
by('import').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value=''
 try{
  if(f.size>1000000)throw Error()
  let n=checked(await f.text())
  if((hasSave||!ctx.intro)&&!confirm('Replace the current game with your save from day '+n.day+'?'))return
  delete s.porch;Object.assign(s,n);hasSave=ctx.hasSave=true;ctx.intro=false;newLook(s.hat);world.warp();music.mute(s.muted);radio.remember();close();ctx.toast('Game loaded.')
 }catch{ctx.toast('Choose a Smoove Hollow save file.')}
}
function sound(name){
 ctx.program(radio.resolve(name))
}
function open(name,i=0){if(name==='neighbors')i=Math.min(9,i);ctx.modal={name,i,opened:ctx.time,night:name==='journal'&&s.x>200};ctx.tone(537,.09,'sine',.04,740)}
function close(){ctx.modal=null;save();ctx.tone(450,.08,'sine',.04,280)}
function chat(title,text,done){ctx.modal={name:'chat',opened:ctx.time,i:0,title,text,done};ctx.tone(440,.1,'triangle',.04,665)}
function choose(){
 let u=ctx.modal
 if(!u)return
 if(u.name==='map'){
  let a=sites[u.i];close();world.warp(a.id);ctx.elapse(.18);transition=.255;ctx.jingle();s.visits[a.id]=true;save();return
 }
 if(u.name==='projects'){fund(ctx,u.i,chat);return}
 if(u.name==='neighbors'){
  let a=villagers[u.i]
  if(s.besties[a.kind]){
   s.buddy=s.buddy===a.kind?'':a.kind
   close();ctx.jingle();ctx.toast(s.buddy?a.name+' joined you for a stroll.':a.name+' headed back to work.')
  }else open('map',sites.indexOf(site(a.home)))
  return
 }
 if(u.name==='shop'){shopSelect(ctx,u.i);return}
 close();u.done?.()
}
function start(){
 if(!ctx.intro)return
 ctx.intro=false;transition=.34;ctx.jingle();world.warp();save()

}
function openCabinet(){
 activity='arcade';sound('silent');reset();by('cab').style.display='block'
 let f=document.createElement('iframe');f.title='Bootyhole First'
 f.onload=()=>{
  if(!f.isConnected)return
  f.contentWindow.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();leaveCabinet()}},true)
  f.focus()
 }
 if(window.CABINET)f.srcdoc=window.CABINET;else f.src='./runner.html';by('cab').appendChild(f);s.flags.arcade=true;save()
}
function leaveCabinet(){
 if(activity!=='arcade')return
 by('cab').querySelector('iframe')?.remove();by('cab').style.display='none';activity='';ctx.time=0;ctx.elapse(.5);transition=.2;reset();save();window.focus()
}
by('back').onclick=leaveCabinet
function act(n){
 if(stage||ctx.modal||activity||ctx.intro||!n)return
 let {id,kind,extra:i}=n
 if(id==='porch'&&!s.broadcast.live)return
 if(kind==='villager'){
  meet(ctx,villagers[i],chat);return
 }
 if(id==='apple'){
  if(s.apples[i]!==s.day&&s.projects.orchard){s.apples[i]=s.day;s.money+=18;s.flags.apple=true;ctx.jingle();ctx.toast('Market delivery!  +18 scrip');save()}
  else ctx.toast('New apples tomorrow.')
  return
 }
 if(id==='cache'){
  if(!s.cache[i]){
   s.cache[i]=true;s.money+=45;ctx.jingle();ctx.toast('Lost lunchbox  '+s.cache.filter(Boolean).length+' / 8     +45 scrip')
  }
  save();return
 }
 if(id==='crop'){
  if(!s.crops[i]){s.crops[i]=s.day;ctx.toast('Turnips planted. Ready tomorrow.')}
  else if(s.crops[i]<s.day){s.crops[i]=0;s.money+=25;s.flags.harvest=true;ctx.jingle();ctx.toast('Turnips sold!   +25 scrip')}
  else ctx.toast('Still growing. Sleep at home to start the next day.')
  save();return
 }
 s.visits[id]=true
 if(id==='radio'){ctx.radio(1)}
 else if(id==='tram'){world.warp('station');ctx.elapse(.18);transition=.26;ctx.jingle();ctx.toast('Welcome back to Smoove Hollow.')}
 else if(id==='lift'){world.warp('mine');transition=.26;ctx.jingle();ctx.toast('Back on the surface at Mine No. 1.')}
 else if(id==='union')open('projects')
 else if(id==='falls'){
  if(!s.flags.falls){
   s.flags.falls=true;s.money+=25
   chat('Under the railing','You find a pay envelope nailed to the bridge. “Buy yourself something nice. The only clothes you own are getting smaller.”   (+25 scrip)')
  }else chat('Copper Falls','Under the roar of the water you hear a second train, exactly one whistle behind the first.')
 }
 else if(id==='wheel'&&!s.projects.wheel)chat('Jubilee Pier','The old wheel closed after the night shift stopped coming home. Help rebuild it at Union Hall.',()=>open('map',16))
 else if(id==='lodge'&&!s.projects.bath)chat('Cedar Springs','The boiler needs 9 coal and 90 scrip. Visit Union Hall to fire it up and earn six extra mining slots after a soak.',()=>open('map',16))
 else if(id==='shop')open('shop')
 else if(id==='station'){
  let num=badges(s).filter(a=>a[1]).length
  if(num>=8&&!s.flags.deed){
   s.flags.deed=true;s.money+=300;ctx.jingle()
   chat('Dewey','Eight union stamps! You own your home outright. Old Lou baked a cake with your name on it. Crumbs ate the name.   (+300 scrip)')
  }else chat('Dewey',s.flags.deed?'A lifetime pass for the pride of the Hollow. Where to?':'Your journal has '+num+' union stamps. Bring me eight and I’ll give you the deed to the cabin. Where are we heading?',()=>open('map'))
 }else if(id==='forest'){
  if(s.flags.lou)chat('Old Lou','I released those fish into the aquarium. Don’t tell anybody I have a key.')
  else if((s.fish.total||0)>=3){s.flags.lou=true;s.money+=85;ctx.jingle();chat('Old Lou','Three fish! More than I caught all last year. Here’s my tournament money.   (+85 scrip)')}
  else chat('Old Lou','Catch any three fish and I’ll sponsor you. You’ve got '+(s.fish.total||0)+' so far. Start at Blackwater Lake. You’ll hear the bite.')
 }else if(id==='farm'){
  chat('Turnip co-op','The four plots to the right are yours. Walk to a plot to plant. Sleep at home, then return to each plot for 25 scrip.')
 }else if(id==='light'){
  if(!s.flags.timecard)chat('Lantern Point','The keeper’s ledger is open to 1886. Every name has been crossed out except yours. Find your time card in the fourth gallery.')
  else if(!s.flags.light){s.flags.light=true;s.money+=265;ctx.jingle();chat('The keeper','The lamp flares to life. Far below you, another coastline lights up in reply. The county owes you 140 years of overtime.   (+265 scrip)')}
  else chat('The keeper','I see you in the window of the other lighthouse. You’re wearing a very nice pair of pants.')
 }else if(id==='deep'&&!s.flags.deep)chat('Sunken Pit','A chain blocks the path. Ride the first lift down in Mine No. 1 to drain this shaft and open the fishing spot.')
 else if(id==='arcade')openCabinet()
 else if(modes[id]){
  const [factory,track,spot]=modes[id]
  progress=gears(s);activity=id;radio.begin(id);sound(track);ctx.time=0;flash=null;transition=.19;reset()
  newLook(s.hat);stage=factory(ctx,{spot});stage.update(.001)
 }
 save()
}
function dispose(scene){
 let seen=new Set()
 function release(o){if(!o||seen.has(o)||o.userData?.shared)return;seen.add(o);o.dispose?.()}
 scene.traverse(o=>{
  if(o.isMesh||o.isPoints||o.isSprite||o.isLine){
   release(o.geometry)
   for(let m of [].concat(o.material||[])){if(m?.map)release(m.map);release(m)}
  }
 })
 release(scene.background?.isTexture?scene.background:null)
}
function exit(){
 exiting=false
 if(!stage)return
 if(activity==='mine'&&(s.coal||s.gems||s.flags.deep))s.flags.dug=true
 if(activity!=='home'&&activity!=='guide'&&activity!=='vale')ctx.elapse(.536)
 stage.leave?.();radio.finish(activity);newLook(s.hat);dispose(stage.scene)
 stage=null;activity='';tune='';ctx.time=0;transition=.225;reset()
 if(saved){returnTicket();return}
 if(next.startsWith('mode-')){const id=next.slice(5);next='';act({id});return}
 if(next==='homeCinema'){next='';act({id:'cinema'});return}
 if(next){world.warp(next);s.visits[next]=true;next='';ctx.jingle()}
 if(gears(s)>progress){ctx.jingle();ctx.toast('Brass gear found!    '+gears(s)+' / 3    •    Last Punch Clock')}
 save()
}
const alias={ArrowUp:'KeyW',ArrowLeft:'KeyA',ArrowDown:'KeyS',ArrowRight:'KeyD',Enter:'Space',NumpadEnter:'Space',KeyE:'Space',Tab:'KeyI'}
function reset(){controller.clear();phone?.clear();hit.clear();down.clear();pointers.clear();buttons=[];ptr.down=false;ptr.hit=false}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=alias[e.code]||e.code
 if(activity==='arcade'){if(k==='Escape')leaveCabinet();return}
 if(!['KeyG','KeyC','KeyT','KeyH','KeyR','KeyV','KeyL','KeyB','KeyP','KeyM','KeyI','KeyQ','KeyW','KeyA','KeyD','KeyS','Space','Escape','KeyF','ShiftLeft','ShiftRight'].includes(k))return
 e.preventDefault();if(e.repeat||controller.manual())return
 music.unlock()
 if(k==='KeyV'&&e.shiftKey&&!activity&&!ctx.modal&&!radio.active){ctx.qualityNext();return}
 if(k==='KeyF'&&activity==='cinema'){stage.fullscreen();return}
 if(k==='KeyF'&&ctx.modal?.name!=='photo'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 hit.add(k);down.add(k)
})
window.addEventListener('keyup',e=>down.delete(alias[e.code]||e.code))
window.addEventListener('focus',controller.focus)
window.addEventListener('blur',()=>{controller.blur();stage?.visibility?.(true);reset();save()})
document.addEventListener('visibilitychange',()=>{
 stage?.visibility?.(document.hidden)
 blocked=document.hidden;prev=performance.now()
 music.suspend(blocked||controller.paused);if(blocked){controller.blur();reset();save()}else if(document.hasFocus())controller.focus()
})
window.addEventListener('pagehide',save)
function locate(e){if(ctx.portrait){phone.locate(e);return}let b=canvas.getBoundingClientRect();ptr.x=(e.clientX-b.left)*1280/b.width;ptr.y=(e.clientY-b.top)*720/b.height}
function pad(){
 let d=ptr.x-119,z=ptr.y-586,a=[]
 if(Math.abs(d)>Math.max(13,Math.abs(z)*.43))a.push(d>0?'KeyD':'KeyA')
 if(Math.abs(z)>Math.max(13,Math.abs(d)*.43))a.push(z>0?'KeyS':'KeyW')
 return a
}
function pointerMove(e){
 if(controller.paused)return
 if(e.movementX||e.movementY)controller.manual()
 locate(e);stage?.move?.();if(phone?.move(e))return
 if(pointers.get(e.pointerId)?.includes('pad')){
  let k=pad();for(let key of k)if(!pointers.get(e.pointerId).includes(key))hit.add(key)
  pointers.set(e.pointerId,['pad',...k])
 }
}
canvas.onpointermove=pointerMove
canvas.onpointerdown=e=>{
 if(e.button>0)return
 if(controller.manual())return
 e.preventDefault();music.unlock();locate(e);stage?.press?.()
 if(e.pointerType==='touch')ctx.touch=true
 canvas.setPointerCapture(e.pointerId)
 if(!radio.active&&!tour.open&&phone?.press(e))return
 for(let j=buttons.length-1;j>=0;j--){
  let {x,y,w,h,on}=buttons[j]
  if(ptr.x>=x&&ptr.x<x+w&&ptr.y>=y&&ptr.y<y+h){buttons=[];on();return}
 }
 if(radio.active||tour.open)return
 if(ctx.intro){start();return}
 if(ctx.modal)return
 let keys=[]
 if(stage?.water||['glide','stars','vinyl','porch','onAir','flight','guide','cinema','popcorn','smith','clock','foundry'].includes(activity)){ptr.hit=ptr.down=true;return}
 else if(ctx.touch&&!ctx.portrait&&ptr.x<88&&ptr.y<88)keys=['Escape']
 else if(ctx.touch&&!ctx.portrait&&Math.hypot(ptr.x-119,ptr.y-586)<124)keys=['pad',...pad()]
 else if(!ctx.touch||!ctx.portrait&&Math.hypot(ptr.x-1163,ptr.y-585)<89)keys=['Space']
 for(let k of keys)hit.add(k)
 if(!ctx.touch||!keys.length){ptr.hit=ptr.down=true}
 pointers.set(e.pointerId,keys)
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{phone?.release(e);pointers.delete(e.pointerId);ptr.down=false}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{if(!stage&&!ctx.modal&&!ctx.intro&&!ctx.radioOpen){controller.manual();e.preventDefault();world.setZoom(.06*Math.sign(e.deltaY),true)}}
function touchUI(){
 if(phone.owns())return
 if(!ctx.touch||ctx.portrait||ctx.modal||ctx.intro||stage?.water||stage?.amber)return
 if(['glide','stars','vinyl','porch','onAir','flight','guide','clock','foundry','cinema','popcorn','smith','vale','golf'].includes(activity))return
 c.save()
 disk(c,44,44,33,'back','#fffaf0eb')
 oval(c,119,586,99,99,'#211b348c',0,'#fffae68c',3)
 for(let [i,k] of ['KeyD','KeyS','KeyA','KeyW'].entries()){
  c.save();c.translate(119,586);c.rotate(i*Math.PI/2)
  mark(c,'next',69,0,39,ctx.held(k)?'#ffce6b':'#fffaf0')
  c.restore()
 }
 const x=+ctx.held('KeyD')-ctx.held('KeyA'),y=+ctx.held('KeyS')-ctx.held('KeyW')
 const r=39/Math.max(1,Math.hypot(x,y))
 oval(c,119+x*r,586+y*r,36,36,x||y?'#ffce6b':'#fff8e2dc',0,'#fff6dcaf',1.8)
 const down=ctx.held('Space')
 oval(c,1163,585,down?60:67,down?60:67,down?'#8ee3c3':'#ffda78',0,'#ffffff8c',2.2)
 txt(c,'A',1163,586,48,'#272336');c.restore()
}
function worldKeys(){
 if(ctx.intro&&hit.has('KeyT')){ctx.tour();return}
 if(hit.has('KeyR')&&!ctx.modal){ctx.radio();return}
 if((!ctx.modal||['map','journal','controls','pocket'].includes(ctx.modal.name))&&hit.has('KeyV')){ctx.vale();return}
 if(!ctx.modal&&hit.has('KeyG')){ctx.enter('guide');return}
 if(!ctx.modal&&hit.has('KeyL')){ctx.enter('flight');return}
 if(!ctx.modal&&hit.has('KeyC')){ctx.cinema();return}
 if(ctx.intro){if(hit.has('Space'))start();else if(hit.has('KeyI'))ctx.upload();return}
 let u=ctx.modal
 if(u?.name==='photo'){
  if(hit.has('Escape')||hit.has('KeyP'))close()
  else {
   u.yaw=Math.max(-1.35,Math.min(1.35,u.yaw+.033*(ctx.held('KeyD')-ctx.held('KeyA'))))
   u.zoom=Math.min(1.75,Math.max(.67,u.zoom+.02*(ctx.held('KeyS')-ctx.held('KeyW'))))
   if(hit.has('KeyQ'))u.pose=(u.pose+1)%4
   if(hit.has('Space'))u.snap=true
  }
  return
 }
 if((!ctx.touch||ctx.padActive&&!ctx.portrait)&&hit.has('KeyH')){u?.name==='controls'?close():open('controls');return}
 if(!u&&hit.has('KeyP')){ctx.photo();return}
 if(hit.has('Escape')){u?close():open('journal');return}
 for(let [k,name] of [['KeyI','journal'],['KeyM','map'],['KeyQ','neighbors']]){
  if(hit.has(k)){u?.name===name?close():open(name,name==='map'&&s.x>=56?s.x>600?35:s.x>400?32:s.x>200?24:16:0);return}
 }
 if(!u)return
 if(u.name==='map'&&(hit.has('KeyW')||hit.has('KeyS'))){u.i=[0,16,24,32,35][((u.i<16?0:u.i<24?1:u.i<32?2:u.i<35?3:4)+(hit.has('KeyS')?1:4))%5];ctx.tone(447);return}
 if(u.name==='journal'&&(hit.has('KeyA')||hit.has('KeyD'))){u.night=hit.has('KeyD');return}
 let dir=(hit.has('KeyW')||hit.has('KeyA')?-1:0)+(hit.has('KeyS')||hit.has('KeyD')?1:0)
 if(dir){let n=u.name==='map'?sites.length:u.name==='neighbors'?10:4;u.i=(u.i+dir+n)%n;ctx.tone(378,.051,'triangle',.056,450)}
 if(hit.has('Space'))choose()
}
let prev=0
function step(dt,render=true){
 if(blocked)return
 phone?.measure()
 controller.poll(dt)
 if(activity==='arcade')return
 if(!controller.paused)ctx.time+=dt
 if(tour.open)tour.update()
 else if(radio.active)radio.update(dt)
 else if(stage){if(!controller.paused)stage.update(dt);if(exiting)exit()}
 else {
  let was=ctx.modal||ctx.intro;worldKeys()
  if(!stage&&!radio.active)world.update(dt,!!(ctx.modal||was))
  if(!stage&&!radio.active&&activity!=='arcade'){
   let a=world.zone
   sound(ctx.intro?'firefly':s.x>600?'coast':s.x>400?'sunset':s.x>200?'lower':s.hour>19||s.hour<6?'night':a==='Blackwater Lake'?'lake':a==='Saltwhistle Coast'?'coast':a==='Possum City'||a==='Market Row'?'arcade':s.x>56?'falls':'town')
  }
 }
 if(!ctx.intro&&(saveTime+=dt)>6){save();saveTime=0}
 if(flash&&((flash.ttl-=dt)<=0||world.catchNote&&flash.hint))flash=null
 transition=Math.max(0,transition-dt)
 if(render&&activity!=='arcade'){
  const view=stage||world
  phone.layout()
  const screenMenu=ctx.portrait&&fullMenu(ctx.modal?.name)
  if(!screenMenu&&!radio.active&&!tour.open)renderer.render(view.scene,view.camera)
  buttons=[];c.clearRect(0,0,canvas.width,canvas.height);c.save();c.lineCap=c.lineJoin='round'
  if(tour.open)tour.draw(c)
  else if(radio.active){radio.draw(c)}else{
  if(ctx.portrait)phone.begin(c)
  if(stage){if(!phone.owns()||ctx.portrait&&!stage.portrait)stage.draw(c)}
  else if(ctx.intro){if(!ctx.portrait)splash(ctx,c)}
  else if(!ctx.modal&&!phone.owns()){hud(ctx,c)}
  if(ctx.modal&&!screenMenu&&!(ctx.portrait&&ctx.modal.name==='chat')){buttons=[];if(ctx.modal.name==='controls')controls(ctx,c);else if(ctx.modal.name==='photo')photoUI(ctx,c,renderer.domElement);else {c.save();c.globalAlpha=ctx.menuOpacity();menu(ctx,c);c.restore()}}
  if(stage&&!stage.water&&!ctx.modal&&!phone.owns()&&!['glide','stars','vinyl','porch','onAir','cinema','flight','vale'].includes(activity))soundButton(ctx,c)
  touchUI()
  if(flash&&!phone.owns()&&!flash.hint){
   c.font='23px Fat';let w=c.measureText(flash.text).width+45
   const y=ctx.modal?651:128
   c.save();c.globalAlpha=Math.min(1,flash.ttl*5)
   rect(c,640-w/2,y-25,w,50,'#221e34f7',25,'#ffffff52',1.5);txt(c,flash.text,640,y,23,'#fffaf0');c.restore()
  }
  if(phone.owns()){c.restore();c.save();c.lineCap=c.lineJoin='round';phone.draw(c,flash)}
  }
  controller.draw(c)
  if(transition)rect(c,0,0,canvas.width,canvas.height,'rgba(48,29,48,'+Math.min(.94,transition*4)+')')
  c.restore()
  canvas.style.cursor=buttons.some(({x,y,w,h})=>ptr.x>=x&&ptr.x<=x+w&&ptr.y>=y&&ptr.y<=y+h)?'pointer':'default'
 }
 hit.clear();ptr.hit=false;frameId++
}
function loop(now){
 if(!blocked&&activity!=='arcade')phone.pace((now-prev)/1000)
 let dt=Math.min(.07,Math.max(.0005,(now-prev)/1000));prev=now
 step(dt);requestAnimationFrame(loop)
}
async function main(){
 await Promise.all(['Fat','Title','Body'].map(n=>document.fonts.load('27px '+n)))
 let qa=location.hash==='#qa'
 let probe=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'})
 if(!probe)throw Error('WebGL 2 unavailable.')
 let driver=probe.getExtension('WEBGL_debug_renderer_info')
 const cpu=driver&&/SwiftShader|llvmpipe/i.test(probe.getParameter(driver.UNMASKED_RENDERER_WEBGL))
 probe.getExtension('WEBGL_lose_context')?.loseContext()
 renderer=new T.WebGLRenderer({canvas:by('world'),antialias:qa||!cpu,preserveDrawingBuffer:qa,powerPreference:'high-performance'})

 const autoWidth=()=>qa?1280:cpu?768:ctx.touch?960:Math.min(1920,Math.max(1280,Math.ceil(canvas.clientWidth*devicePixelRatio/16)*16))
 phone=handheld(ctx,renderer,autoWidth,canvas,pointers,hit,reset)
 phone.measure()
 newLook(s.hat);world=ctx.world=outside(ctx)
 if(qa)window.game={s,world,ctx,step,renderer,sites,act,save,get stage(){return stage},get mode(){return activity},get frame(){return frameId},hit:k=>hit.add(k),hold:k=>down.add(k),up:k=>down.delete(k),reset}
 by('loading').style.display='none'
 prev=performance.now()
 if(qa)step(.016);else requestAnimationFrame(loop)
 if(location.hash==='#tour')ctx.tour()
 if(location.hash==='#radio')ctx.radio()
 if(location.hash==='#ridge'){start();world.warp('radio');save()}
 if(location.hash==='#vale')ctx.vale()
 if(location.hash==='#cinema')ctx.cinema()
}
main().catch(e=>{
 console.error(e)
 by('loading').classList.add('error')
 by('loading').querySelector('span').textContent='Could not start the 3D scene. Use Chrome or Edge with graphics acceleration enabled. '+e.message
})
