import {requestPay} from './porchBook.mjs'
import records from './records.json'
import {sites} from './places.js'
import {radioScreen} from './radioScreen.js'
const programs=['zone','pin','classic']
const bits=[1,2,4]
const titles=['Needle Drop','Cloudline','Starfall']
const legacy='smoove.radio.mix.1'
const ids=['vinyl','glide','stars','radio']
export function freshSignal(){
 return {mode:'zone',disc:6,mask:0,started:false,live:false,stars:{},glide:{},vinyl:{},day:0,letters:0}
}
export function validateSignal(b){
 const int=(v,limit=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=limit
 if(!b||!programs.includes(b.mode)||!int(b.disc,7)||!int(b.mask,7)||typeof b.started!=='boolean'||typeof b.live!=='boolean'||b.live&&b.mask!==7||!int(b.day)||!int(b.letters))throw Error('Invalid station')
 for(let obj of [b.stars,b.glide,b.vinyl]){
  if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.values(obj).some(v=>!int(v)))throw Error('Invalid score')
 }
 if(!int(b.stars.mask??0,255)||!int(b.stars.index??0,7)||!int(b.vinyl.mask??0,255)||!int(b.glide.medal??0,3))throw Error('Invalid album')
}
const programsByStage={mine:7,fish:3,coast:3,deep:4,bowl:0,race:2,cart:1,diner:2,grove:7,home:6,smith:6,golf:4,freight:1,market:0,rescue:3,glide:5,stars:4,flight:5,foundry:7,lodge:5,wheel:0}
function area(ctx){
 const s=ctx.state
 if(ctx.intro)return 6
 if(s.x>600)return s.z< -14?4:s.x>715?5:s.x<684?0:6
 if(s.x>400)return 2
 if(s.x>200)return 4
 if(s.hour>=19||s.hour<6)return 5
 const a=ctx.world.zone
 if(a==='Blackwater Lake'||a==='Saltwhistle Coast')return 3
 if(a==='Possum City'||a==='Hog Mountain')return 1
 if(s.x>56)return 2
 if(a==='The Boondocks'||a==='Old Testament Woods')return 7
 return 0
}
// A new dedication for each in-game day. Only progress made in the requested
// activity counts. The show tells the player which record the caller wants.
const callers=[
 ['Mr. Peck','Bank three coal','mine',7,s=>s.coal,3],
 ['Mabel','Serve two orders','diner',2,s=>s.diner.served||0,2],
 ['Old Lou','Catch a fish','fish',3,s=>s.fish.total||0,1],
 ['Red','Finish a cart ride','cart',1,s=>s.cart.plays||0,1],
 ['Clover','Fly through six signals','glide',5,s=>s.broadcast.glide.wins||0,1],
 ['Wally','Sink one putt','golf',4,s=>s.golf.holes||0,1],
 ['Crumbs','Play a record','vinyl',0,s=>s.broadcast.vinyl.wins||0,1]
]
export function station(ctx){
 const s=ctx.state
 let sheet=null,session=null,spark=0,wasNew=0
 try{
  const pref=JSON.parse(localStorage.getItem(legacy))
  if(programs.includes(pref?.mode)&&records[pref.disc]&&Number.isInteger(pref.disc))Object.assign(s.broadcast,{mode:pref.mode,disc:pref.disc})
 }catch{}
 const request=()=>callers[(Math.floor(s.day)-1)%callers.length]
 function task(){
  const b=s.broadcast,r=request()
  if(b.live&&b.mode==='pin'&&b.disc===r[3]&&b.day!==s.day)return [r[0]+'  •  '+r[1],r[2]]
  if(b.live&&!s.porch?.shows)return ['Porchlight  •  Radio by your door','home']
 }
 function remember(){
  if(ctx.inTour)return
  const {mode,disc}=s.broadcast
  try{localStorage.setItem(legacy,JSON.stringify({mode,disc}))}catch{}
  ctx.save()
 }
 function resolve(name){
  const b=s.broadcast,a=ctx.activity
  // Arcade, movies and rhythm games own their sound clocks.
  if(name==='silent'||['cinema','arcade','fair','stage'].includes(a))return name
  if(a==='onAir'||a==='vinyl')return 'disc'+b.disc
  if(b.mode==='pin')return 'disc'+b.disc
  if(b.mode==='classic')return name
  if(a)return programsByStage[a]!=null?'disc'+programsByStage[a]:name
  return 'disc'+area(ctx)
 }
 function current(){
  const b=s.broadcast
  return b.mode==='zone'?area(ctx):b.mode==='pin'?b.disc:-1
 }
 function refresh(){
  const i=current()
  ctx.program(i<0?(ctx.intro?'firefly':s.x>600?'coast':s.x>400?'sunset':s.x>200?'lower':'town'):'disc'+i)
 }
 function open(page){
  if(sheet){close();return}
  const b=s.broadcast
  if(page===1&&!ctx.intro&&s.x>600){b.started=true;ctx.save()}
  sheet={page:page===1?1:0,idx:b.mode==='pin'?b.disc:b.mode==='zone'?8:9,mission:b.live?+(b.day===s.day):next(),time:0}
  spark=0;refresh()
 }
 function next(){
  const i=bits.findIndex(bit=>!(s.broadcast.mask&bit))
  return i<0?3:i
 }
 function close(){sheet=null;remember()}
 function pick(i){
  const b=s.broadcast
  sheet.idx=i
  if(i<8){b.disc=i;b.mode='pin'}
  else b.mode=i===8?'zone':'classic'
  if(s.muted)ctx.mute()
  ctx.music.unlock();refresh();remember();spark=.33
 }
 function page(i){
  if(i===sheet.page)return
  sheet.page=i;sheet.time=0;ctx.tone(613,.082,'sine',.038,776)
 }
 function travel(id){
  if(ctx.intro)ctx.start()
  const i=sites.findIndex(p=>p.id===id)
  if(i<0)return
  ctx.open('map',i);ctx.choose()
 }
 function mission(i){
  let b=s.broadcast
  const atTower=!ctx.intro&&s.x>600&&Math.hypot(s.x-700,s.z+1.76)<2.8
  b.started=true
  if(b.live){
   if(i===0){
    if(b.day===s.day)return
    // The train takes 11 game minutes. Retune if we cross midnight.
    const r=request()
    close();travel(r[2])
    const now=request()
    if(now!==r){ctx.world.warp(now[2]);s.visits[now[2]]=true}
    b.mode='pin';b.disc=now[3]
    if(s.muted)ctx.mute()
    ctx.music.unlock();refresh();remember()
    ctx.toast('Request from '+now[0]+'   ·   '+now[1]);return
   }
   if(i===2){page(0);return}
   if(i===3){close();travel('home');ctx.enter('porch');return}
   i=3
  }
  const id=ids[i]
  if(i===3&&b.mask!==7){sheet.mission=next();mission(sheet.mission);return}
  close()
  if(i===3){
   if(!atTower)travel('radio')
   ctx.enter('onAir');return
  }
  travel(id)
 }
 function update(dt){
  if(!sheet)return
  sheet.time+=dt;spark=Math.max(0,spark-dt)
  const h=ctx.hit,b=s.broadcast
  if(h('Escape')||h('KeyR'))return close()
  if(h('KeyA')||h('KeyD')){page(1-sheet.page);return}
  if(h('KeyQ')){page(0);pick(b.mode==='zone'?9:8);return}
  const dir=+h('KeyS')-h('KeyW')
  if(dir){
   if(sheet.page===0)sheet.idx=(sheet.idx+dir+10)%10
   else{const n=4;sheet.mission=(sheet.mission+dir+n)%n}
   ctx.tone(475,.046,'sine',.023,567)
  }
  if(h('Space')){if(sheet.page)mission(sheet.mission);else pick(sheet.idx)}
 }
 function draw(c){
  radioScreen(ctx,c,sheet,{current:current(),page,pick,close,mission,spark,request:request()})
 }
 function beacon(bit){
  if(!bits.includes(bit))return false
  const b=s.broadcast
  if(b.mask&bit)return false
  b.mask|=bit;b.started=true;wasNew=bit;ctx.save()
  return true
 }
 function transmit(){
  const b=s.broadcast
  if(ctx.activity!=='onAir'||b.mask!==7||b.live)return false
  b.live=true;b.started=true;s.money+=250;ctx.save()
  return true
 }
 function begin(id){
  const b=s.broadcast,req=request();wasNew=0
  session=b.live&&b.day!==s.day&&req[2]===id&&b.mode==='pin'&&b.disc===req[3]?{day:s.day,req,start:req[4](s)}:null
 }
 function finish(id){
  if(id==='vinyl'||id==='onAir')remember()
  if(id==='onAir'&&s.broadcast.live&&!s.porch?.shows)ctx.toast('Porchlight   •   Open Signal Ridge on the radio')
  const b=s.broadcast
  if(wasNew){
   ctx.jingle()
   ctx.toast(b.mask===7?'All three signals! Return to Signal Tower.':titles[bits.indexOf(wasNew)]+' beacon lit   ·   '+bits.filter(k=>b.mask&k).length+' / 3')
   wasNew=0
  }
  if(session&&session.day===s.day&&b.day!==s.day&&b.disc===session.req[3]&&session.req[2]===id&&session.req[4](s)>=session.start+session.req[5]){
   b.day=s.day;b.letters++;s.money+=requestPay(s);ctx.save();ctx.jingle()
   ctx.toast('Request for '+session.req[0]+'   ·   +'+requestPay(s)+' scrip')
  }
  session=null
 }
 return {get active(){return !!sheet},get page(){return sheet?.page},update,draw,open,beacon,resolve,begin,finish,transmit,remember,task}
}
