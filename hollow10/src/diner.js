// The Copper Falls lunch counter. All recipes are read top to bottom.
import * as T from 'three'
import {group,box,ball,cyl,rod,ring,shadow,label,bake,lights} from './geo.js'
import {actor} from './actors.js'
import {newFriend} from './newfolk.js'
import {txt} from './ui.js'
import {shade,mark} from './touchart.js'
import {line} from './painter.js'
import {slate,control,milk,glass,jade,ticking,mist} from './cabinetHud.js'
const {sin,cos,PI,max,min,abs}=Math,TAU=2*PI
const ink='#482434',paper='#fff4d6',mint='#2b9479',red='#c3423c',gold='#ffd356',chrome='#c6dfd9'
const foods=['Patty','Cheese','Tomato','Lettuce'],colors=['#8f4329','#feb526','#ee453a','#7ec833']
const clients=[['pup','Dewey'],['bear','Old Lou'],['cat','Wally'],['coon','Earl'],['boss','Mr. Peck'],['theo','Theo'],['bunny','Clover'],['fox','Red'],['owl','Opal'],['otter','Mabel']]
const compliments=['All aboard!','I’ll take six.','No coal!','Runs like a V8!','Paid leave!','Smoove!','Worth the trip!','On schedule!','A masterpiece!','Chef approved!']
const recipes=[
 ['Day Shift',[0,1,3]],['The Meltdown',[0,1,0,1]],['Garden Route',[3,0,2,3]],
 ['Double Trouble',[0,2,1,0,3]],['The Union',[3,0,1,2,0]],['Overtime',[0,1,3,0,1,2]],
 ['Coal Stack',[0,1,2]],['The Locomotive',[0,3,1,2]],['Lift Ticket',[2,0,1,3]],
 ['Brass Button',[0,1,2,1,3]],['The Foreman',[2,0,3,0,1]],['Triple Shift',[0,1,0,2,0,3]]
]
const ramp=x=>max(0,min(1,x))
const stations=[340,540,740,940]
function round(c,x,y,w,h,k,r=13){
 c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function oval(c,x,y,w,h,k){
 c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
}
function ingredient(c,x,y,k,size){
 c.save();c.translate(x,y);c.scale(size,size)
 if(k===0){
  oval(c,0,3,20,12,'#642d20');oval(c,0,-2,20,12,'#b05026')
  for(let m=-1;m<=1;m++)line(c,[-3+8*m,-9,3+8*m,4],'#6a271b',3.6)
 }else if(k===1){
  round(c,-17,-11,34,26,'#db8720',4);round(c,-17,-14,34,25,'#ffbf2f',4)
  for(let m=-1;m<=1;m++)oval(c,m*10,-2+5*sin(m*2),3.1,3.1,'#da7616')
 }else if(k===2){
  oval(c,0,1,19,14,'#df3b28');oval(c,0,-2,14,10,'#ff7952')
  for(let m=-1;m<=1;m++)oval(c,7*m,-3+m*m*3,2.2,2.2,paper)
 }else{
  for(let m=-1;m<=1;m++)oval(c,m*11,m*m*3,10,12,m?colors[k]:'#56902c')
  for(let m=-1;m<=1;m++)line(c,[0,13,m*11,-4+4*abs(m)],'#adce5f',2.5)
 }
 c.restore()
}
function makeIngredient(k){
 let q=group(null)
 if(k===0){
  cyl(q,0,.1,0,.77,.76,.18,'#632e24',18)
  for(let i=0;i<16;i++){
   const a=i*TAU/16
   ball(q,.71*sin(a),.097,.71*cos(a),.127,.094,.124,i%3?'#8a3b22':'#a24724',7)
  }
  cyl(q,0,.173,0,.77,.8,.066,'#9d4b2d',18)
  for(let j=-2;j<=2;j++)box(q,0,.206,.211*j,1.304-.091*abs(j),.017,.064,'#5f271c',.007)
 }else if(k===1){
  box(q,0,.05,0,1.402,.108,1.402,'#ffbf22',.05)
  box(q,0,.101,0,1.35,.024,1.35,'#ffdb51')
  for(let [x,z] of [[-.44,.248],[-.23,-.364],[.373,.316],[.294,-.432],[.006,.139]]){
   cyl(q,x,.115,z,.082,.082,.017,'#f59922',8)
  }
  for(let x of [-1,1])ball(q,x*.615,-.001,.61,.098,.105,.1,'#ffb225')
 }else if(k===2){
  for(let j=0;j<3;j++){
   let a=j*TAU/3+.4,x=sin(a)*.41,z=cos(a)*.41
   cyl(q,x,.062,z,.476,.456,.138,'#dc3026',13)
   cyl(q,x,.131,z,.407,.428,.029,'#ff6350',13)
   for(let i=0;i<6;i++){
    let b=TAU*i/6
    ball(q,x+.286*sin(b),.146,z+.287*cos(b),.03,.014,.065,'#ffcf80',7).rotation.y=b
   }
  }
 }else if(k===3){
  cyl(q,0,.062,0,.683,.672,.126,'#6cb33a')
  for(let i=0;i<13;i++){
   let a=i*TAU/13
   let p=group(q,.658*sin(a),.07,.658*cos(a));p.rotation.y=a
   ball(p,0,.013,0,.263,.099,.264,i%2?'#7eb32c':'#98ce2c',7).rotation.z=.335
   ball(p,.013,.042,.039,.168,.096,.22,'#b6de35',7).rotation.z=.307
  }
 }else if(k===4){
  cyl(q,0,.13,0,.87,.806,.2,'#e98632',21)
  cyl(q,0,.239,0,.831,.874,.053,'#ffbe64',21)
  ring(q,0,.157,0,.798,.088,'#efa049')
 }else{
  ball(q,0,.101,0,.911,.458,.911,'#ef9138',22)
  cyl(q,0,.062,0,.886,.907,.107,'#ffb957',22)
  for(let j=0;j<31;j++){
   const a=j*2.4,r=.75*Math.sqrt(j/31),h=.112+.454*Math.sqrt(1-(r/.913)**2)
   let g=group(q,sin(a)*r,h,cos(a)*r)
   g.rotation.y=a;g.rotation.x=.55*r
   ball(g,0,.002,0,.024,.018,.057,'#fff2b0',7).rotation.y=j*3.287
  }
 }
 return bake(q)
}
function bottle(p,x,z,k){
 const q=group(p,x,0,z)
 cyl(q,0,.353,0,.166,.185,.711,k)
 cyl(q,0,.773,0,.111,.166,.144,k)
 cyl(q,0,.887,0,.136,.136,.088,paper)
 cyl(q,0,1.041,0,.031,.088,.217,k)
 ball(q,0,.369,.164,.106,.153,.036,paper)
}
function fries(p,x,z){
 const g=group(p,x,0,z)
 for(let j=0;j<12;j++){
  let f=box(g,.134*(j%4-1.5),.606+.096*cos(j*5),.117*(Math.floor(j/4)-1),.097,.746+.114*sin(j),.111,j%2?'#ffda5d':'#ffb737',.014)
  f.rotation.z=(1.5-j%4)*.168+.13*sin(j)
 }
 box(g,0,.286,0,.718,.576,.476,'#c62a36',.054)
 box(g,0,.54,0,.728,.062,.484,'#fff5c5')
 ball(g,0,.284,.241,.169,.16,.031,'#ffcc43')
 for(let j=-1;j<2;j++)box(g,j*.066,.296,.273,.031,.148,.032,'#bb402b')
}
function shake(p,x,z){
 const g=group(p,x,0,z)
 cyl(g,0,.429,0,.299,.203,.841,'#ffefd3',15)
 for(let j=0;j<4;j++)cyl(g,0,j*.217+.097,0,.225+j*.025,.213+j*.025,.118,'#ec6584',15)
 cyl(g,0,.85,0,.317,.317,.097,'#fff5da',16)
 for(let i=0;i<10;i++)ball(g,.18*sin(i*TAU/10),.96,.18*cos(i*TAU/10),.115,.153,.116,'#ffe7b7',7)
 ball(g,0,1.021,0,.199,.185,.207,paper)
 ball(g,0,1.219,.012,.108,.112,.107,red)
 rod(g,[0,1.224,0],[.084,1.426,0],.021,'#598427')
 rod(g,[.165,.913,-.012],[.283,1.401,-.015],.038,'#cd3046')
}
function kitchen(scene,ingredients){
 const g=group(scene),trim='#a03838',dark='#723342',sea='#238079',butter='#f9bd56'
 // Checker-tile backsplash, cherry red booths and the last light over Copper Falls.
 box(g,0,-1.5,-4.668,15,6.8,.22,'#ffc486')
 for(let i=0;i<5;i++)box(g,0,2.12-i*.448,-4.422,14,.453,.13,['#403065','#804268','#c35460','#fb8053','#ffb256'][i])
 ball(g,3.76,.915,-4.294,.476,.474,.068,'#fff2a4',21)
 for(let i=-7;i<=7;i++){
  let x=i*.782,h=.92+.34*cos(i*3.52)
  cyl(g,x,-.258,-4.207,.001,1.074,h*1.55,'#904259',5)
  cyl(g,x+.335,-.338,-4.043,.001,.538,h*.99,'#573454',6)
 }
 for(let j=-2;j<=2;j++){
  let x=j*2.4
  box(g,x,1,-3.924,.126,6,.116,sea)
  box(g,x+.093,1,-3.935,.057,6,.098,chrome)
 }
 box(g,0,.481,-4.054,13,.054,.063,'#ffe7a9')
 box(g,0,-.054,-3.913,12,.126,.151,paper)
 box(g,0,-1.17,-3.686,13,1.99,.419,trim,.18)
 for(let i=-9;i<=9;i++)box(g,i*.574,-1.206,-3.595,.567,1.854,.52,i%2?'#dc4540':'#d4393e',.152)
 box(g,0,-.234,-3.483,12,.075,.093,'#ffdc98')
 for(let i=0;i<2;i++)for(let j=-14;j<14;j++)
  box(g,(j+.5)*.392,1.939-i*.393,-3.834,.389,.389,.177,(i+j)%2?sea:'#f9e1ae')
 // Extend the tiled wall above the window for the taller framing.
 box(g,0,4.69,-3.89,13,5.1,.22,'#462843')
 box(g,0,2.19,-3.71,13,.14,.16,'#cf8b48')
 for(let i=-10;i<=10;i++){
  const x=i*.55
  box(g,x,4.69,-3.71,.536,4.8,.13,i%2?'#692b3d':'#763043')
  ball(g,x,2.5,-3.61,.069,.069,.044,'#ffe69a',7)
 }
 // Enamel neon sign with light bulbs.
 box(g,0,.889,-3.517,4.029,.709,.213,red,.16)
 box(g,0,.895,-3.393,3.922,.65,.143,gold,.151)
 box(g,0,.891,-3.323,3.87,.588,.102,dark,.123)
 const sign=label(g,"Crumbs’ Diner",0,.887,-3.247,3.152,.544,'#fff7ce')
 const phoneSign=label(g,"Copper Falls",0,.887,-3.247,2.754,.544,'#fff7ce')
 phoneSign.visible=false
 for(let i of [-1,1]){
  for(let j=-1;j<=1;j++)ball(g,i*1.731,.886+j*.154,-3.252,.043,.043,.049,gold)
  // Pendant lamps.
  let x=i*3.974
  cyl(g,x,1.86,-2.728,.04,.04,1.89,ink)
  cyl(g,x,1.143,-2.728,.177,.405,.279,trim,13)
  cyl(g,x,1.031,-2.728,.406,.426,.098,butter,13)
  ball(g,x,.994,-2.728,.178,.169,.177,'#fff5bc')
 }
 // Mahogany worktop with an inlaid maple panel.
 box(g,0,-.386,2.269,14,.724,8.176,'#8d3e2e')
 for(let i=0;i<16;i++){
  let z=-1.681+i*.516
  box(g,0,-.041,z,13,.066,.512,i%2?'#d2814d':'#d88a4d')
  for(let j=0;j<8;j++){
   let x=5.32*sin(i*33+j*86)
   ball(g,x,-.005,z+.151*sin(i-j),.308,.006,.013,'#c47043',6)
  }
 }
 for(let s of [-1,1])box(g,0,.018,1.947+.05*s,13,.052,.04,s===1?paper:trim)
 // Checkered table runner and chrome edge at the front.
 for(let i=0;i<2;i++)for(let j=-16;j<=15;j++)box(g,(j+.5)*.328,.017,4.886+i*.328,.328,.047,.328,(i+j)%2?paper:trim)
 box(g,0,.035,4.691,14,.079,.102,chrome)
 box(g,0,.031,5.412,14,.103,.109,chrome)
 // A small plate of fries, strawberry shake, counter bell and condiments.
 fries(g,3.014,.341);shake(g,3.798,.127)
 bottle(g,-3.489,-.162,'#c63128');bottle(g,-3.074,-.136,'#ffab13')
 cyl(g,2.067,.062,-.148,.35,.383,.122,ink,14)
 ball(g,2.067,.134,-.148,.314,.24,.314,'#f9b52a',14)
 cyl(g,2.067,.361,-.148,.072,.045,.094,'#ca6925',12)
 cyl(g,2.067,.439,-.148,.116,.127,.062,chrome,12)
 // Stacked porcelain plates and napkins.
 for(let i=0;i<4;i++)cyl(g,4.308,.067+i*.078,1.754,.555,.432,.104,i%2?'#7caaa8':paper,19)
 for(let i=0;i<2;i++)box(g,-4.332,.149*i+.113,1.324,.988,.134,.872,paper,.065).rotation.y=i*.067
 // Main dish.
 cyl(g,0,.071,.375,1.263,1.136,.139,'#709da3',24)
 cyl(g,0,.136,.375,1.243,1.247,.082,paper,24)
 ring(g,0,.18,.375,1.121,.026,'#db4c46')
 // Crumbs' little grill.
 box(g,-2,.116,.448,1.381,.253,1.06,ink,.033)
 box(g,-2,.254,.448,1.413,.077,1.106,chrome,.019)
 box(g,-2,.299,.448,1.331,.053,1.04,'#47313d')
 for(let j=0;j<9;j++)box(g,-2.57+j*.142,.33,.448,.064,.055,.926,'#67475a')
 for(let i of [-1,0,1])ball(g,-2+.286*i,.125,.978,.062,.061,.064,i===0?butter:trim)
 const trays=group(scene)
 // Trays with rolled rims. Baked food is static on the ingredient rail.
 for(let i=0;i<4;i++){
  let x=(stations[i]-640)/128
  box(trays,x,.054,3.492,1.474,.125,2.147,'#45616b',.071)
  box(trays,x,.129,3.492,1.457,.106,2.117,chrome,.054)
  box(trays,x,.184,3.492,1.326,.028,1.987,sea,.055)
  for(let j=0;j<2;j++){
   let f=ingredients[i].clone()
   f.scale.setScalar(.671);f.rotation.y=(i===1?.075:.19)+.149*j
   f.position.set(x-.069+j*.124,.201+j*.103,3.312-.154*j)
   trays.add(f)
  }
 }
 bake(trays)
 bake(g)
 for(let [x,z,w,d,y] of [[0,.358,1.635,1.707,.024],[-2,.493,.977,.976,.02],[2.067,-.148,.493,.433,.025],[3.014,.341,.617,.428,.024],[3.798,.127,.507,.458,.018],[4.308,1.754,.76,.78,.024],[-3.252,-.136,.774,.384,.018]]){
  shadow(g,x,z,w,d,.547,y)
 }
 const cook=actor('rat')
 scene.add(cook);cook.position.set(-1.836,.149,-1.391);cook.scale.setScalar(1.255);cook.rotation.y=.494
 // A tiny spatula and a flipping patty.
 const spat=group(scene,-1.651,.676,-.932)
 box(spat,0,0,.269,.097,.082,.681,'#5d2c33',.034)
 box(spat,0,0,.705,.087,.047,.35,chrome)
 box(spat,0,0,1.089,.551,.062,.461,chrome,.031)
 for(let i of [-1,0,1])box(spat,.121*i,.034,1.07,.067,.01,.286,'#5e6d7a')
 bake(spat);spat.rotation.y=-.23
 let pan=ingredients[0].clone();scene.add(pan);pan.scale.setScalar(.511)
 shadow(g,-2,.448,.58,.568,.672,.365)
 const smoke=Array.from({length:4},()=>ball(scene,-2,.5,.43,.075,.1,.075,'#ffe8bf',7))
 const diners=clients.map(([kind])=>{
  let a=['bunny','fox','owl','otter'].includes(kind)?newFriend(kind):actor(kind);scene.add(a);a.position.set(2.221,-1.029,-1.887);a.rotation.y=-.445
  return a
 })
 return {cook,spat,pan,smoke,diners,trays,sign,phoneSign}
}
const heights=[.185,.094,.133,.143,.234,.386]
const closeTo=(p,x,y,w,h)=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,2.8125,-2.8125,.1,68)
 const elev=.432
 camera.position.set(0,.48+16*sin(elev),16*cos(elev));camera.lookAt(0,.48,0)
 scene.background=new T.Color('#7c3a4b')
 const lighting=lights(scene);lighting.sun.intensity=1.955
 const pieces=[0,1,2,3,4,5].map(makeIngredient)
 const {cook,spat,pan,smoke,diners,trays,sign,phoneSign}=kitchen(scene,pieces)
 const stats=ctx.state.diner??={}
 for(let k of ['plays','served','best','lastPrize'])stats[k]??=0
 const stack=group(scene,0,0,.375)
 // Reuse meshes across tickets, including repeats in the same burger.
 const supply=pieces.map((p,i)=>Array.from({length:i<4?3:1},()=>{const obj=p.clone();stack.add(obj);return obj}))
 const layers=[],stars=Array.from({length:12},(_,i)=>box(scene,0,0,0,.059,.119,.068,i%2?gold:paper))
 let t=0,age=0,phase='intro',ticket=0,guest=0,index=0,choice=0,clock=0,limit=0,needle=0
 let wrong=-1,ouch=0,cool=0,flash=0,comment='',tier=0,deduction=0,clean=true,grilled=0
 let score=0,streak=0,bestChain=0,served=0,tips=0,newBest=false,height=0,turn=0
 let cards=[],guests=[],name='',order=[]
 const sound=(f,d=.123,k='sine',v=.067,end=f,delay=0)=>ctx.tone(f,d,k,v,end,delay)
 const chime=(notes)=>notes.forEach((n,j)=>sound(n,.207,'triangle',.081,n,j*.082))
 function change(v){phase=v;age=0}
 function tell(text,color=0){comment=text;flash=.786;tier=color}
 function add(k,instant=false){
  let n=layers.filter(a=>a.k===k).length,view=supply[k][n]
  const y=height
  height+=heights[k]
  layers.push({k,y,view,at:t-(instant?1:0),tilt:k===1?(n?.588:-.363):k<4?layers.length*1.636:0})
  view.visible=true
 }
 function plate(){
  for(let set of supply)for(let g of set)g.visible=false
  layers.length=0;height=.19;stack.rotation.set(0,0,0);stack.position.set(0,0,.375)
  add(4,true)
 }
 function shuffle(n){
  let a=Array.from({length:n},(_,j)=>j)
  for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function next(){
  plate()
  ;[name,order]=recipes[cards[ticket]]
  guest=guests[ticket]
  index=0;turn=0;wrong=-1;cool=ouch=flash=0;grilled=deduction=0;clean=true
  limit=12-.65*ticket
  clock=limit
  change('play')
 }
 function start(){
  score=ticket=streak=bestChain=served=tips=choice=0;newBest=false
  const menu=[0,...shuffle(2).map(i=>i+1),...shuffle(2).map(i=>i+3),5]
  cards=menu.map(i=>i+(Math.random()<.5&&(stats.plays||i>0)?6:0))
  guests=shuffle(clients.length)
  chime([494,659,784]);next()
 }
 function finish(){
  change('result')
  const pay=Math.min(90,tips)
  newBest=score>stats.best
  stats.best=max(stats.best,score);stats.plays++;stats.served+=served;stats.lastPrize=pay
  ctx.state.money+=pay;ctx.save()
  chime(served>=5?[523,659,784,1046]:[493,392,329])
 }
 function miss(){
  streak=0
  tell(deduction>=3?'Three mistakes!':'Missed the lunch rush!',2)
  sound(221,.394,'triangle',.139,86)
  change('miss')
 }
 function serve(){
  add(5)
  served++
  if(clean)streak++
  else streak=0
  bestChain=max(streak,bestChain)
  const earned=100+Math.ceil(clock/limit*45)+grilled*16+streak*12-deduction*25
  score+=earned
  tips+=max(2,13-5*deduction)+Math.min(3,2*grilled)
  tell((clean?compliments[guest]:'Served!')+'   +'+earned,1)
  chime(clean?[523.25,659.26,784]:[440,587.33])
  change('served')
 }
 function choose(k){choice=k;sound(284+k*79,.056,'triangle',.045,366+k*78)}
 function press(k){
  if(cool>0)return
  if(k!==order[index]){
    wrong=k;ouch=.42;cool=.191;deduction++;clock=Math.max(0,clock-1.5)
    clean=false;streak=0;tell(deduction===2?'Last chance!  −1.5s':'Wrong tray!  −1.5s',2)
    if(deduction>=3)clock=0
    sound(182,.112,'triangle',.109,74)
   return
  }
  add(k);index++;cool=.107;ouch=0;wrong=-1;turn=1
  if(k===0&&abs(needle)<.362){
   grilled++;tell('Golden sear!  +16',1)
   chime([740,988])
  }else{
   if(tier===2)flash=0
   sound(271+index*42,.106,'sine',.125,475+index*60)
   sound(168,.079,'triangle',.117,92,.095)
  }
  if(index===order.length)change('crown')
 }
 plate()
 for(let i of [0,1,2,3,0,1,5])add(i,true)
 function update(dt){
  t+=dt;age+=dt
  let p=ctx.pointer||{},key=k=>ctx.hit(k)
  if(ctx.hit('Escape')||(!ctx.touch&&p.hit&&closeTo(p,10,13,102,64))){ctx.exit();return}
  cool=max(0,cool-dt);ouch=max(0,ouch-dt);flash=max(0,flash-dt);turn=max(0,turn-dt*2.5)
  if(phase==='intro'||phase==='result'){
   if((key('Space')||!ctx.portrait&&p.hit&&closeTo(p,239,468,804,232))&&age>(phase==='intro'?.092:.62))start()
  }else if(phase==='play'){
   clock=max(0,clock-dt)
   if(clock<=0)miss()
   else{
    if(p.hit&&!ctx.portrait){
     if(closeTo(p,240,482,800,162)){
      let i=min(3,Math.floor((p.x-240)/200))
      choice=i;press(i)
     }
    }else{
     if(key('KeyA')||key('KeyW'))choose((choice+3)%4)
     if(key('KeyD')||key('KeyS'))choose((choice+1)%4)
     if(key('Space'))press(choice)
    }
    if(phase==='play'&&clock<=0)miss()
   }
  }else if(phase==='crown'&&age>.203)serve()
  else if((phase==='served'||phase==='miss')&&age>1.171){
   if(ticket===5)finish()
   else{ticket++;next()}
  }
  // The grill timer reflects the last displayed frame when tapped.
  needle=sin(t*2.924-.82)
  const won=phase==='served',lost=phase==='miss'
  for(let [i,a] of diners.entries()){
   a.visible=guest===i
   if(!a.visible)continue
   const bounce=won?abs(sin(age*TAU*1.219))*.229:0
   const walk=phase==='play'?Math.pow(1-ramp(age/.328),2):0
   a.position.x=2.331+walk*3.1
   a.position.y=-1.019+bounce+.052*sin(t*2.6)-(i===6?.253:i===9?.114:0)
   a.rotation.z=(lost||ouch>0)?.111*sin(t*29):.013*cos(t*3)
   a.rotation.y=-.554+.085*cos(t*1.71)
   a.tick(t,walk*.605,0,won?age%1:0)
   if(won)for(let side of [-1,1])a.parts['arm'+side].rotation.z=side*(1.611+.592*sin(age*15))
  }
  cook.tick(t);cook.position.y=.126+.034*sin(t*4)+sin(turn*PI)*.109
  cook.rotation.y=.51+.117*cos(t*2.865)
  let flip=ramp((t%2.532-.357)*1.233),arc=sin(PI*flip)
  spat.rotation.x=.473-.43*arc;spat.position.y=.786
  pan.position.set(-2,.383+.687*arc,.465+.029*arc)
  pan.rotation.x=TAU*flip
  for(let i=0;i<4;i++){
   const k=(t*1.01+i*.245)%1
   smoke[i].position.set(-2.31+.19*i+.136*sin(10*k+i),.436+.546*k,.375)
   smoke[i].scale.setScalar(.041*sin(PI*k))
  }
  const send=won?ramp((age-.748)*2.4):lost?ramp((age-.576)*1.815):0
  stack.position.set((lost?-3.8:2.36)*send*send,.182*sin(send*PI),.375-(lost?-.564:1.873)*send)
  stack.rotation.y=.068*sin(t*1.258)+.531*send
  stack.rotation.z=(lost||ouch>0)?.046*sin(t*44):.018*sin(t*3.294)
  stack.scale.setScalar(1-.751*send*send)
  for(let [i,l] of layers.entries()){
   let z=ramp((t-l.at)/.243),a=1-z,peak=sin(PI*z)
   let x=l.k<4?(stations[l.k]-640)/128:0
   const drop=l.k===5?1.038:0
   l.view.position.set(a*x,l.y*z+(.312+drop)*a+.715*peak,l.k<4?2.867*a:0)
   l.view.rotation.y=l.tilt+peak*.595
   l.view.rotation.z=.302*peak
   l.view.scale.setScalar(.683+.317*z)
  }
  for(let [i,a] of stars.entries()){
   a.visible=won&&age<.821
   if(!a.visible)continue
   const j=i*TAU/12,r=.739+1.304*age
   a.position.set(r*cos(j),1.024+r*sin(j)+age*(1.31-age*1.88),.671)
   a.rotation.z=t*6+i*.088;let s=1.9*(1-age/.839);a.scale.set(.062*s,.143*s,.053*s)
  }
 }
 // On phones, a single row of ingredients reads like a kitchen ticket.
 // Match the four large tiles to the icons on that ticket.
 let H=0,deck=0,header=0,tiny=false
 function layout(w,h){
  if(H===h)return
  H=h;trays.visible=sign.visible=w!==720;phoneSign.visible=w===720
  if(w===1280){
   camera.left=-5;camera.right=5;camera.top=2.8125;camera.bottom=-2.8125
  }else{
   tiny=h<1040
   deck=min(534,h*.344)
   header=tiny?224:min(370,h*.254)
   const scale=min(111,(H-deck-header)/3.85)
   const cy=(H-deck+header)/2+scale*.472
   camera.left=-360/scale;camera.right=-camera.left
   camera.top=cy/scale;camera.bottom=(cy-H)/scale
  }
  camera.updateProjectionMatrix()
 }
 function touch(c,tap){
  c.save();c.lineCap=c.lineJoin='round'
  const intro=phase==='intro',end=phase==='result',active=phase==='play'
  const low=H-deck,short=H<1260
  shade(c,0,header+90,'#21162df7','#21162d00')
  if(intro||end){
   shade(c,low-66,deck+66,'#21162d00','#21162def')
   const y=low-deck*.045,h=deck*.95
   slate(c,36,y,648,h,milk,min(45,h*.146))
   const title=intro?'Six hungry regulars':newBest?'New diner record!':served===6?'Six happy customers!':served?'That’s a wrap!':'One tough lunch rush'
   const sub=intro?'Stack the ingredients from left to right.':score+' points    •    '+served+' / 6 served    •    '+bestChain+' combo'
   const tip=intro?'Tap a patty on gold for a bonus.':'+'+stats.lastPrize+' scrip    •    '+stats.served+' served in total'
   txt(c,title,360,y+h*.172,min(53,h*.148),ink)
   txt(c,sub,360,y+h*.35,min(31,h*.09),ink,'center','Body')
   txt(c,tip,360,y+h*.486,min(29,h*.085),jade,'center','Body')
   const b=y+h*.642,bh=h*.259
   control(c,90,b,540,bh,intro?'Start shift':'Cook again')
   tap(70,b-10,580,bh+20,'Space')
   const a=header*.62
   if(!tiny){
    slate(c,176,a-32,368,64,glass)
    txt(c,'Best score   '+stats.best,360,a+1,30,milk)
   }
   c.restore();return
  }
  const top=tiny?109:125,lh=header-top
  const y=top+lh*.267
  slate(c,32,top,656,lh,milk,min(44,lh*.214))
  txt(c,(ticket+1)+' / 6',68,y,short?26:31,jade,'left')
  txt(c,name,331,y,short?30:39,ink)
  const right=618
  if(active){
   const hot=clock<3
   ticking(c,right,y,min(40,lh*.201),clock/limit,hot?red:jade)
   txt(c,Math.ceil(clock),right,y+1,min(33,.244*lh),hot?red:ink)
  }else txt(c,phase==='miss'?'Miss':'Done',right,y,26,phase==='miss'?red:jade)
  const ry=top+lh*.704,w=min(98,lh*.41),gap=tiny?77:100
  for(let i=0;i<order.length;i++){
   const x=360+(i-(order.length-1)*.5)*gap,done=i<index,now=index===i
   const r=w*.427
   round(c,x-r,ry-r,2*r,2*r,done?'#d7eedc':now?gold:'#f3eada',r*.55)
   if(done)line(c,[x-r*.39,ry,x-r*.068,ry+r*.28,x+r*.4,ry-r*.318],jade,6)
   else ingredient(c,x,ry,order[i],r*.0307)
   if(i<order.length-1&&r<gap*.378)mark(c,'next',x+gap/2,ry,22,mist)
  }
  shade(c,low-66,deck+66,'#21162d00','#21162def')
  slate(c,22,low,676,deck*.94,glass,min(43,deck*.13))
  const heat=active&&order[index]===0
  const msg=flash||phase==='served'||phase==='miss'?comment:heat?'Patty bonus':foods[order[index]]?'Next up   '+foods[order[index]]:'Finishing up…'
  const mid=low+deck*.11
  if(heat&&!flash){
   txt(c,msg,64,mid,min(31,deck*.081),milk,'left')
   const x=466,width=352
   line(c,[x-width/2,mid,x+width/2,mid],'#785467',17)
   round(c,x-width*.181,mid-9,width*.362,18,gold,6)
   round(c,x+needle*width/2-6,mid-21,12,42,milk,6)
  }else txt(c,msg,360,mid,min(34,deck*.1),flash?tier===2?'#ffb199':gold:milk)
  for(let i=0;i<4;i++){
   const x=43+324*(i%2),y=low+deck*(.212+.285*Math.floor(i/2)),h=deck*.251
   const chosen=i===choice&&(ouch||cool||ctx.held?.('Space'))
   const color=ouch&&wrong===i?'#ffac90':chosen?gold:milk
   round(c,x,y,310,h,color,min(32,h*.33))
   const r=min(52,h*.418)
   oval(c,x+71,y+h/2,r,r,'#f1e5d6')
   ingredient(c,x+71,y+h/2,i,r*.0348)
   txt(c,foods[i],x+138,y+h/2+1,min(37,h*.48),ink,'left')
   if(active)tap(x-6,y-4,322,h+8,()=>{if(phase==='play'){choice=i;press(i)}})
  }
  const hint=deduction?3-deduction+' '+(deduction===2?'try':'tries')+' left':'Streak  '+streak
  txt(c,score+' pts',68,low+deck*.84,min(29,deck*.084),milk,'left')
  txt(c,clients[guest][1],360,low+deck*.84,min(29,deck*.084),gold)
  txt(c,hint,647,low+deck*.84,min(29,deck*.084),deduction?'#ffb199':milk,'right')
  c.restore()
 }
 function badge(c,text,x,y,w,bg=ink,fg=paper,h=47,size=24){
  slate(c,x-w/2,y-h/2,w,h,bg===paper?milk:bg===ink?glass:bg,Math.min(h*.5,24))
  txt(c,text,x,y+1,size,fg)
 }
 function receipt(c){
  const x=28,y=97,w=276,dy=42
  slate(c,x,y,w,103+dy*order.length,milk,26)
  round(c,x+7,y+7,w-14,44,red,17)
  txt(c,name,x+w*.5,y+28,26,paper)
  txt(c,clients[guest][1]+'’s order',x+w*.5,y+72,22,ink,'center','Body')
  for(let j=0;j<order.length;j++){
   let Y=y+114+j*dy,k=order[j],done=j<index,active=j===index
   if(active)round(c,x+9,Y-20,w-18,39,gold,11)
   c.globalAlpha=done?.62:1
   ingredient(c,x+39,Y,k,.92)
   txt(c,foods[k],x+74,Y+1,25,done?mint:ink,'left')
   if(active)txt(c,'‹',x+w-32,Y-2,33,ink)
   if(done){
    c.beginPath();c.moveTo(x+w-46,Y-1);c.lineTo(x+w-39,Y+6);c.lineTo(x+w-26,Y-8);c.lineWidth=4;c.strokeStyle=mint;c.stroke()
   }
   c.globalAlpha=1
  }
 }
 function draw(c){
  c.save();c.lineJoin=c.lineCap='round'
  if(!ctx.touch)badge(c,'Esc  Exit',66,45,102,paper,ink,46,21)
  if(phase==='intro'||phase==='result'){
   const first=phase==='intro'
   badge(c,'Best  '+stats.best,1026,48,255)
   badge(c,'Copper Falls',237,45,206,mint,paper,49,25)
   slate(c,238,473,804,222,milk,36)
   if(first){
    txt(c,'Six hungry regulars',640,508,37,red)
    txt(c,ctx.touch?'Tap a tray to add a layer. Three mistakes lose an order.':'A / D   Pick a tray      Space   Add a layer      or click a tray',640,557,25,ink)
    txt(c,'Follow the ticket from the top. Time patties on gold for tips.',640,594,23,'#87513e','center','Body')
    badge(c,ctx.touch?'Tap to start your shift':'Space    Start your shift',640,647,359,mint,paper,57,28)
   }else{
    txt(c,newBest?'New diner record!':served===6?'Six happy customers!':served?'That’s a wrap!':'The lunch rush got away.',640,509,38,red)
    txt(c,score+' points      •      '+served+' / 6 served      •      '+bestChain+' combo',640,559,27,ink)
    txt(c,'+'+stats.lastPrize+' scrip    •    '+stats.served+' served in total',640,596,23,mint,'center','Body')
    badge(c,ctx.touch?'Tap for another shift':'Space    Another shift',640,647,359,mint,paper,55,27)
   }
   c.restore();return
  }
  badge(c,'Order  '+(ticket+1)+' / 6',228,45,189,mint,paper)
  badge(c,'Score  '+score,949,47,187)
  badge(c,'×'+streak,1112,47,105,streak>1?gold:paper,ink)
  receipt(c)
  if(phase==='play'||phase==='crown'){
   const urgent=clock<=3
   slate(c,913,364,270,78,milk,26)
   txt(c,'Patience',935,388,23,ink,'left')
   txt(c,clock.toFixed(1)+'s',1162,388,23,urgent?red:ink,'right')
   round(c,934,407,228,17,ink,9)
   round(c,937,410,max(0,222*clock/limit),11,urgent?red:mint,6)
   if(deduction>0)badge(c,3-deduction===1?'One try left':'Two tries left',1046,467,184,red,paper,38,21)
   if(order[index]===0){
    slate(c,412,445,456,49,glass,25)
    txt(c,'Sear',466,470,22,paper)
    round(c,511,461,330,17,'#8e483c',8);round(c,616.27,461,119.46,17,gold,6)
    round(c,671+needle*165,453,10,33,paper,5)
   }
  }else if(phase==='miss')badge(c,'Too late!',1041,383,219,red,paper,55,28)
  else badge(c,'Served  '+served+' / 6',1041,382,219,mint,paper,55,28)
  for(let i=0;i<4;i++){
   const x=stations[i],active=i===choice,col=ouch&&wrong===i?'#f25747':gold
   if(active){
    c.beginPath();c.roundRect(x-95,508,190,112,19)
    c.strokeStyle=ink;c.lineWidth=7;c.stroke()
    c.strokeStyle=col;c.lineWidth=4;c.stroke()
   }
   badge(c,foods[i],x,607,164,active?col:paper,ink,43,25)
  }
  const msg=phase==='served'?'Order '+(ticket+1)+' served     •     '+min(tips,90)+' scrip due at shift end':ctx.touch?'Tap trays in order. Time patties on gold.':'A / D   Pick tray     Space   Add     •     Time patties on gold'
  badge(c,msg,640,671,ctx.touch?670:758,ink,paper,49,23)
  if(phase==='served'||phase==='miss'||flash>0){
   const k=tier===2?red:mint
   badge(c,comment,640,188+2*sin(t*10),336,k,paper,51,25)
  }
  c.restore()
 }
 return {scene,camera,update,draw,portrait:{layout,draw:touch},serveItem(i){if(phase==='play'){choice=i;press(i)}},get phase(){return phase},get nextFood(){return order[index]},get grill(){return needle},get ticket(){return ticket},get tray(){return choice}}
}
