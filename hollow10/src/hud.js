import {radioMark} from './airArt.js'
import {mark,face,honey,paper,mint} from './touchart.js'
import {txt} from './ui.js'
import {rect,poly,line,icon,oval} from './painter.js'
import {bugs} from './insects.js'
import {sites,site} from './places.js'
import {forecast} from './weather.js'
import {text} from './folio.js'
const {min,max,sin}=Math
const glass='#221e34db',ivory='#fffbf0f6',ink='#272336',pine='#116a58'
function chip(c,x,y,w,h,fill=ivory,r=h/2){
 face(c,x,y,w,h,fill,r,4)
 rect(c,x+.65,y+.65,w-1.3,h-1.3,'transparent',r-.65,'#ffffff4f',1.3)
}
export function coalie(c,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let d of [-1,1]){
  oval(c,d*8,-15,6,11,d>0?'#81eac2':'#55bd8a',d*.85)
  oval(c,d*12,13,7,7,'#50355c')
  oval(c,d*15,-5,7,8,ink)
 }
 oval(c,0,2,19,17,ink)
 oval(c,0,-1,16,12,'#493958')
 oval(c,0,4,14,11,ink)
 for(let d of [-1,1]){
  oval(c,d*7,1,4.8,6.8,paper);oval(c,d*7,3,2.7,3.7,ink)
  oval(c,d*12,8,3.6,1.8,'#ff8a5e')
 }
 oval(c,0,8,2,2,honey);c.restore()
}
export function controls(ctx,c){
 const v=ctx.state.vale
 rect(c,0,0,1280,720,'#120e26a1')
 chip(c,308,66,664,590,ivory,40)
 txt(c,ctx.padActive?'Controller':'Controls',357,125,42,ink,'left')
 const close=ctx.button(868,87,74,74,ctx.close)
 oval(c,908,123,26,26,close?honey:'#ede8de');mark(c,'close',908,123,33)
 const items=ctx.padActive?[
  ['LS','Move'],['RB','Run'],['A','Interact'],['X','Swing net'],['LB','Field guide'],['Y','Map'],
  ['View','Journal'],['L3','Friends'],['LT','Camera'],['Menu','Radio'],['RS','Zoom'],['R3','Controls']
 ].map(([key,action])=>[ctx.padLabel(key),action]):[['WASD','Move'],['Shift','Run'],['E','Interact'],['B','Swing net'],['G','Field guide'],['M','Map'],['I','Journal'],['Q','Friends'],['P','Camera'],['C','Cinema'],['L','Flight'],['F','Fullscreen']]
 items.forEach(([k,name],i)=>{
  const x=358+(i%2)*302,y=197+Math.floor(i/2)*54
  rect(c,x,y-19,79,37,'#eae5d9',11);txt(c,k,x+39,y,18,ink)
  txt(c,name,x+97,y,21,ink,'left','Body')
 })
 const hot=ctx.button(352,513,576,97,ctx.vale)
 rect(c,352,513,576,97,hot?'#306e65':ink,27)
 coalie(c,399,562,1.37)
 txt(c,'Cinder Vale',449,544,26,paper,'left')
 txt(c,v.wins?'Best time   '+v.best.toFixed(1)+'s     ·     '+v.wins+(v.wins===1?' win':' wins'):ctx.padActive?ctx.padLabel('A')+' to pulse   ·   '+ctx.padLabel('B')+' to dodge':'Space to pulse   ·   Shift to dodge',449,578,20,mint,'left','Body')
 rect(c,847,541,44,41,'#ffffff29',13);txt(c,ctx.padActive?ctx.padLabel('A'):'V',869,562,22,honey)
 if(v.wins){
  const hot=ctx.button(466,611,348,44,()=>{v.crown=!v.crown;ctx.save()})
  txt(c,(ctx.padActive?ctx.padLabel('X')+'   ':'')+(v.crown?'Remove ember crown':'Wear ember crown'),640,631,21,hot?ink:pine)
 }
}
export function hud(ctx,c){
 const s=ctx.state,w=ctx.world,n=w.near,h=s.hour,t=w.time
 const time=(Math.floor(h)%12||12)+':'+String(Math.floor(h*60)%60).padStart(2,'0')+(h<12?' AM':' PM')
 const forecastText=forecast(s.day,h),outside=s.x<200||s.x>600
 const card=ctx.button(24,22,263,80,()=>ctx.open('journal'))
 chip(c,24,22,263,80,card?'#ffefbc':ivory,31)
 mark(c,/rain|shower/.test(forecastText)?'rain':!outside||h>=19||h<6?'moon':'sun',62,62,43)
 text(c,w.zone,96,48,26,172)
 text(c,'Day '+s.day+'   ·   '+time,96,78,19,171,'#635864','left','Body')
 let tooltip=card&&[158,113,'Journal   ·   I'+(outside?'     '+forecastText:'')]
 function hot(x,y,txt){tooltip=[x,y,txt]}
 const fm=ctx.button(597,19,154,63,()=>ctx.radio())
 chip(c,600,22,148,57,fm?honey:ivory)
 radioMark(c,632,50,.8)
 text(c,ctx.padActive?'Radio':'Radio  ·  R',655,51,20,81)
 if(fm)hot(672,92,'Hollow Radio   ·   Signal Ridge')
 const bag=ctx.button(758,22,232,57,()=>ctx.open('journal'))
 chip(c,758,22,232,57,bag?'#ffefbc':ivory)
 if(bag)hot(878,93,'Scrip, coal and gems')
 for(const [id,num,x,size] of [['scrip',s.money,785,54],['coal',s.coal,877,34],['gem',s.gems,941,29]]){
  icon(c,id,x,50,.87)
  text(c,num,x+19,51,21,size)
 }
 const worldMap=()=>ctx.open('map',s.x>600?35:s.x>400?32:s.x>200?24:s.x>=56?16:0)
 for(let [x,id,label,fn] of [[1025,'camera','Camera   ·   P',ctx.photo],[1094,'map','Map   ·   M',worldMap],[1163,'journal','Journal   ·   I',()=>ctx.open('journal')],[1232,s.muted?'mute':'sound',s.muted?'Sound on':'Mute',ctx.mute]]){
  const over=ctx.button(x-32,19,64,63,fn)
  chip(c,x-28,22,56,56,over?honey:ivory)
  mark(c,id,x,50,35)
  if(over)hot(x,92,label)
 }
 const [task,id]=ctx.goal(),p=site(id)
 c.font='20px Body';let width=min(321,c.measureText(task).width+61)
 const focus=ctx.button(24,114,width,42,()=>ctx.open('map',sites.indexOf(p)))
 chip(c,24,114,width,42,focus?pine:glass)
 c.save();c.translate(46,135);c.rotate(Math.atan2(p.y-s.z,p.x-s.x));poly(c,[10,0,-8,-8,-5,0,-8,8],honey);c.restore()
 text(c,task,65,135,20,width-55,paper,'left','Body')
 for(let v of w.folk){
  const pos=v.n.position
  if(!v.n.visible||Math.hypot(pos.x-s.x,pos.z-s.z)>5.35||v.kind===n?.id)continue
  let {x,y,inside}=w.project(pos.x,v.kind==='rat'?1.48:3.12,pos.z)
  if(!inside||y<115||y>610||x<318&&y<175)continue
  c.font='18px Fat';let width=c.measureText(v.name).width+25
  rect(c,x-width/2,y-14,width,28,glass,14)
  txt(c,v.name,x,y,18,s.favors[v.kind]?honey:paper)
 }
 const z=ctx.button(25,636,58,62,()=>ctx.open('controls'))
 chip(c,25,638,56,56,z?honey:ivory)
 txt(c,ctx.padActive?'R3':'?',53,667,ctx.padActive?20:30,ink)
 if(z)hot(105,578,'Controls   ·   H')
 const vale=ctx.button(92,636,176,61,ctx.vale)
 chip(c,93,638,172,56,vale?'#366258':glass)
 coalie(c,124,666,.89)
 txt(c,'Cinder Vale',148,667,20,paper,'left')
 if(vale)hot(185,578,'Combat   ·   V')
 const guide=ctx.button(1003,636,180,61,()=>ctx.enter('guide'))
 chip(c,1007,638,176,56,guide?honey:ivory)
 mark(c,'butterfly',1037,666,37)
 txt(c,'Field guide',1064,667,21,ink,'left')
 if(guide)hot(1083,578,s.fire.book.filter(Boolean).length+' of 16   ·   G')
 const target=w.net.target,net=ctx.button(1192,629,69,73,()=>ctx.press('KeyB'))
 if(target){
  const r=38+4*sin(6*t)
  oval(c,1225,666,r,r,'#ffe98977')
  const a=w.project(target.x,target.y+.86,target.z)
  if(a.inside&&a.y>179&&a.y<574){
   let label=bugs[target.id].name,x=max(133,min(1140,a.x)),y=a.y-27
   c.font='19px Fat'
   const length=c.measureText(label).width+61
   chip(c,x-length/2,y-19,length,38,glass)
   mark(c,'net',x-length/2+23,y,26,paper)
   txt(c,label,x+11,y,19,paper)
   ctx.button(x-length/2,y-20,length,67,()=>ctx.press('KeyB'))
  }
 }
 chip(c,1194,635,62,62,target||net?honey:ivory);mark(c,'net',1225,666,39)
 if(net)hot(1174,578,'Swing net   ·   B')
 if(n){
  let a=w.project(n.a,n.kind==='villager'?(n.id==='rat'?1.51:2.92):n.kind==='site'?3.34:1.48,n.b)
  if(a.inside&&a.y>119&&a.y<581){
   let x=a.x,y=a.y-13+sin(t*4)*3
   line(c,[x-8,y-4,x,y+3,x+8,y-4],ink,10);line(c,[x-8,y-4,x,y+3,x+8,y-4],honey,5.5)
  }
  c.font='26px Fat'
  let width=c.measureText(n.text).width+94,x=640-width/2
  let over=ctx.button(x,628,width,68,()=>ctx.act(n))
  chip(c,x,632,width,62,over?'#ffe193':honey)
  rect(c,x+13,645,36,36,ink,11);txt(c,ctx.padActive?ctx.padLabel('A'):'E',x+31,664,21,paper)
  txt(c,n.text,657,664,26,ink)
 }else if((t<10||ctx.padActive)&&!w.catchNote){
  const over=ctx.button(467,641,346,51,()=>ctx.open('controls'))
  chip(c,467,641,346,51,over?pine:glass)
  const note=ctx.padActive?ctx.padLabel('Y')+'  Map     '+ctx.padLabel('X')+'  Net     '+ctx.padLabel('Menu')+'  Radio':'WASD   Move     Shift   Run     E   Use'
  text(c,note,640,667,19,317,paper,'center','Body')
 }
 if(w.catchNote){
  const a=w.catchNote,name=bugs[a.id].name
  c.save();c.globalAlpha=min(1,a.ttl/.25)
  chip(c,468,95,344,79,glass,30)
  mark(c,'butterfly',504,135,41)
  text(c,(a.fresh?'New   ':'')+name,537,119,23,184,paper)
  text(c,'+'+a.prize,784,119,21,75,honey,'right')
  text(c,a.unlock?'Glow buddy unlocked!':a.n+' of 16   ·   Open field guide',537,150,19,246,mint,'left','Body')
  ctx.button(468,95,344,79,()=>ctx.enter('guide'))
  c.restore()
 }
 if(tooltip){
  let [x,y,txt1]=tooltip
  c.font='19px Fat';const width=c.measureText(txt1).width+37
  x=min(1256-width,max(24,x-width/2))
  chip(c,x,y,width,42,glass);txt(c,txt1,x+width/2,y+21,19,paper)
 }
}
