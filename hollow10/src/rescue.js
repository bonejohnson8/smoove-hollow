import * as T from 'three'
import {group,ball,box,gem,ring,rod,cyl,bake,shadow,lights} from './geo.js'
import {txt,panel} from './ui.js'

export const petNames=['Pip','Velvet','Spud','Peach']
const species=['Canary','Little brown bat','Star-nosed mole','Cave salamander']
const colors=['#ffce4a','#b6a2ee','#eeac79','#ff9d99']
const stories=[
 ['Pip used to ride the cage lift','and whistle at every stop. Now','she knows the tune by heart.'],
 ['Velvet slept in a work boot for','three straight shifts. She likes','cave walks and warm socks.'],
 ['Spud dug through a pantry on','his way to the mine. He still','smells like cinnamon rolls.'],
 ['Peach floated out of a spring','in a lunch pail. He thinks the','whole county is his bathtub.']
]
const secrets=[
 'Pip whistles your footsteps back.',
 'Velvet tucks a wing around you.',
 'Spud saved you the middle bite.',
 'Peach brings you a shiny pebble.'
]
const dark='#392138', cream='#fff3d0', gold='#ffca45', teal='#26877e'
const sides=[-1,1]

// Origin is on the trail. Animate only the children so the world owns position and heading.
export function petModel(id){
 const root=group(), pivot=group(root), body=group(pivot), face=group(pivot), eyes=group(face), tail=group(pivot)
 const bird=id===0,bat=id===1,mole=id===2,newt=id===3
 const fur=['#ffd435','#674370','#764535','#ff9571'][id]
 const pale=['#fff1b5','#dba9c9','#ffca98','#ffe99e'][id]
 const contrast=['#ff8e1a','#d879a7','#ee9275','#ed4b46'][id]
 const toes=['#fd8116','#ad6e92','#f5a68a','#eb5c48'][id]
 const feet=[],arms=[]
 ball(body,0,newt?.245:.31,-.045,.29,newt?.19:.28,.295,fur,16)
 ball(body,0,newt?.22:.3,.105,.231,.195,.175,pale,16)
 face.position.y=newt?.435:bat?.49:.59
 face.position.z=newt?.13:.06
 const w=newt?.411:mole?.37:.347,h=newt?.249:.31
 ball(face,0,0,0,w,h,.32,fur,20)
 if(bird){
  for(let i=0;i<3;i++) ball(face,(i-1)*.052,.292,-.055,.045,.106-i*.017,.053,i===1?fur:'#ffaf1d').rotation.z=.33
  for(let i=-1;i<=1;i++)ball(tail,.084*i,.32,-.337,.091,.074,.222,i?contrast:fur).rotation.x=.5
  ball(face,0,-.057,.317,.084,.055,.086,'#f27212',14)
  ball(face,0,-.024,.321,.099,.055,.095,'#ffa50b',14)
 }else if(bat){
  ball(face,0,-.07,.268,.155,.098,.081,pale,16)
  ball(face,0,-.035,.343,.063,.04,.038,'#512349',12)
  for(let j of sides)cyl(face,.065*j,-.134,.323,.022,.004,.057,'#fffbe5')
 }else if(mole){
  for(let j=-1;j<=1;j++)ball(face,j*.061,.256,-.08,.068,.083,.07,'#663a2e').rotation.z=-.5
  ball(face,0,-.076,.255,.198,.131,.12,pale,16)
  for(let i=0;i<8;i++){
   let a=i*Math.PI/4
   ball(face,.056*Math.cos(a),-.046+.043*Math.sin(a),.382,.042,.021,.026,'#ef7074',10).rotation.z=a
  }
  ball(face,0,-.046,.399,.06,.042,.034,'#8c394a')
 }else{
  for(let j=-1;j<=1;j++)ball(face,.064*j,.154-Math.abs(j)*.024,.246,.018,.019,.022,'#cc5142')
  for(let j of sides)rod(face,[0,-.057,.313],[j*.068,-.033,.317],.009,'#a43735')
  tail.position.set(0,.204,-.244)
  rod(tail,[0,0,0],[.234,.006,-.237],.14,fur,.096)
  rod(tail,[.234,.006,-.237],[.438,.113,-.348],.095,contrast,.06)
  ball(tail,.463,.163,-.363,.098,.14,.052,contrast).rotation.z=-.5
 }
 for(let j of sides){
  const foot=group(pivot,j*.15,0,.098),arm=group(pivot,j*.236,newt?.267:.361,0)
  feet.push(foot);arms.push(arm)
  ball(foot,0,.063,0,.105,.064,.127,toes,12)
  if(newt||mole)for(let k=-1;k<=1;k++)ball(foot,k*.056,.04,.091,.035,.035,.054,pale)
  if(bat){
   const ear=group(face,j*.215,.198,-.024)
   ear.rotation.z=-j*.38
   ball(ear,0,.04,0,.117,.202,.087,fur,14)
   ball(ear,0,.069,.038,.074,.141,.056,contrast,14)
   // Scalloped fruit-bat wings, swept upward at the tips.
   rod(arm,[0,0,0],[.191*j,.16,0],.055,fur,.049)
   rod(arm,[.191*j,.16,0],[.394*j,.182,0],.049,fur,.012)
   for(let k=0;k<=2;k++){
    ball(arm,j*(.095+k*.089),.02+k*.033,0,.093,.157-.018*k,.046,k===1?'#995987':'#865182',12).rotation.z=-.41*j
   }
  }else{
   ball(arm,.049*j,-.053,.044,.091,.157,.106,bird?'#ffac13':fur,14).rotation.z=.49*j
   if(mole||newt){
    ball(arm,.08*j,-.152,.117,.094,.071,.093,toes,12)
    for(let k=-1;k<=1;k++)ball(arm,.084*j+.041*k,-.166,.186,.023,.031,.046,pale)
   }
   if(newt){
    for(let k=-1;k<=1;k++){
     const fin=group(face,.32*j,0,-.058)
     fin.rotation.z=j*k*.73
     ball(fin,.112*j,0,0,.129,.054,.047,contrast,12)
     ball(fin,.193*j,0,0,.045,.046,.049,'#ff7461')
    }
   }
  }
  if(bat){
   ball(face,.152*j,.007,.21,.129,.144,.091,'#996188',16)
  }
  const eyeX=(newt?.201:mole?.153:.148)*j
  ball(eyes,eyeX,0,.281,.049,.061,.038,'#301b30',16)
  ball(eyes,eyeX-.012,.024,.312,.016,.017,.011,'#fffcf3')
  ball(face,(newt?.26:.209)*j,-.071,.233,.052,.028,.029,bat?'#ee7798':'#ff7c60',12)
 }
 for(const p of [body,eyes,face,tail,...arms,...feet]){
  // Face's eyelids live on their own pivot.
  if(p===face)face.remove(eyes)
  bake(p)
  if(p===face)face.add(eyes)
 }
 root.tick=(t,walk=0)=>{
  const step=t*11,bounce=Math.sin(step),breathe=Math.sin(3.25*t+id)
  eyes.scale.y=(t+id*.7)%3.1<.103?.072:1
  pivot.position.y=bat?.104+.049*breathe:.011*(1+breathe)+walk*Math.abs(bounce)*.071
  pivot.rotation.z=.018*Math.sin(t*2.3)+walk*.089*bounce
  face.rotation.z=.061*Math.sin(2.13*t+id)+.074*walk*Math.cos(step)
  face.rotation.y=.117*Math.sin(t*1.9+id)
  face.rotation.x=-.097+.038*breathe+.052*walk*bounce
  tail.rotation.y=.36*Math.sin(t*(5+walk*4))
  for(let i=0;i<2;i++){
   const m=sides[i]
   feet[i].position.z=.098+m*.083*walk*Math.cos(step)
   feet[i].position.y=Math.max(0,m*bounce)*walk*.072
   arms[i].rotation.x=m*bounce*.32*walk
   arms[i].rotation.z=m*(bat?.41*Math.sin(9*t)+.06:bird?.103*breathe+walk*(.57+.51*bounce):.044*breathe)
  }
 }
 root.tick(.5)
 return root
}

function shelter(scene){
 const decor=group(scene), wood='#894839', light='#e29850',mid='#ad6247',night='#344066'
 const lamp=new T.MeshBasicMaterial({color:'#ffdc77'})
 const paleGlow=new T.MeshBasicMaterial({color:'#fff4af'})
 const cx=-1.527
 for(let i=0;i<19;i++){
  box(decor,0,-.107,-2.84+i*.4,11,.2,.407,[wood,mid,'#a45b43','#925039'][i%4],.021)
  box(decor,-4.92+i*.554,1.7,-2.25,.562,3.5,.23,i%2?'#22505b':'#1f4a56',.028)
 }
 box(decor,0,.224,-2.098,11,.448,.209,wood,.033)
 box(decor,0,.46,-2.013,11,.08,.171,light,.024)
 box(decor,0,2.75,-2.053,11,.242,.254,wood,.04)
 for(let j of sides){
  const x=cx+2.184*j
  box(decor,x,1.45,-2.05,.28,3.18,.36,wood,.044)
  for(let i=0;i<3;i++)box(decor,x,.41+i*1.17,-2.01,.313,.14,.38,light,.034)
  for(let k=-2;k<=2;k++)gem(decor,x+j*(.73+.21*k),.73,-1.7,.72,.79-Math.abs(k)*.11,.69,night)
  // A suspended brass oil lamp beside each timber.
  let a=x-.248*j
  rod(decor,[a,2.3,-.94],[a,3.35,-.94],.019,wood)
  cyl(decor,a,1.956,-.94,.163,.184,.416,lamp,10)
  for(let y of [1.74,2.16])cyl(decor,a,y,-.94,.204,.218,.086,'#672f36',10)
  cyl(decor,a,2.25,-.94,.068,.23,.136,'#db8637')
  for(let i=-2;i<3;i++){
   const b=i*Math.PI/3
   rod(decor,[a+.169*Math.sin(b),2.17,-.94+.169*Math.cos(b)],[a+.19*Math.sin(b),1.74,-.94+.19*Math.cos(b)],.017,wood)
  }
  let glow=new T.PointLight(0xff9743,2.05,3.24,1.5)
  glow.position.set(a,1.95,-.69)
  scene.add(glow)
  // Handmade shelves with old paperbacks and pottery.
  const sx=cx+1.54*j
  box(decor,sx,.435,-1.63,.98,.89,.755,wood,.087)
  box(decor,sx,.919,-1.63,1.076,.129,.797,light,.051)
  box(decor,sx,.505,-1.253,.84,.465,.119,mid,.04)
  ball(decor,sx,.51,-1.15,.061,.061,.058,gold)
  for(let k=0;k<3;k++){
   const bx=sx+j*(.046+k*.131),h=.284+.158*Math.sin(k+1.7*j)
   box(decor,bx,.992+h/2,-1.51,.121,h,.344,[teal,'#ed7454',gold][k],.023)
   box(decor,bx,1.016,-1.51,.125,.026,.346,cream)
  }
  cyl(decor,sx-.247*j,1.086,-1.46,.135,.115,.22,j<0?'#f89968':'#82cbca')
  for(let k=-2;k<=2;k++){
   ball(decor,sx-.247*j+k*.072,1.306-.041*Math.abs(k),-1.445+.04*Math.cos(k*3),.078,.202,.074,k%2?'#80b850':'#49ae74',12).rotation.z=-.586*k
  }
  // Swooping strings of warm lights.
  let prev
  for(let i=0;i<=15;i++){
   const t=i/15,xyz=[cx+j*3.45*t,2.491-.462*Math.sin(Math.PI*t),-1.755]
   if(prev)rod(decor,prev,xyz,.013,'#381f30')
   if(i>1)ball(decor,...xyz,.048,.066,.049,i%3?lamp:paleGlow)
   prev=xyz
  }
 }
 // Rescue seal, with a pressed paw print.
 for(let i=0;i<3;i++)cyl(decor,cx,2.176,-1.862+i*.075,.426-.055*i,.426-.055*i,.102,[wood,light,'#166c71'][i],32).rotation.x=Math.PI/2
 ball(decor,cx,2.105,-1.637,.154,.114,.043,cream,16)
 for(let i=-1;i<=1;i++)ball(decor,cx+i*.137,2.306-.036*Math.abs(i),-1.635,.055,.071,.032,cream,12).rotation.z=-.37*i
 // Round blanket and a thick, scalloped teal basket with a velvet pillow.
 cyl(decor,cx,.018,.26,1.965,1.98,.047,'#f1a854',44)
 cyl(decor,cx,.047,.26,1.863,1.87,.019,'#d65745',44)
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  box(decor,cx+1.802*Math.cos(a),.058,.26+1.802*Math.sin(a),.035,.018,.125,cream,.007).rotation.y=-a
 }
 cyl(decor,cx,.139,.247,1.327,1.236,.167,'#195962',36)
 for(let i=0;i<30;i++){
  let a=i*Math.PI/15
  ball(decor,cx+1.246*Math.cos(a),.227,.247+1.246*Math.sin(a),.166,.152,.162,i%2?'#4aafa0':'#339b8c')
 }
 ring(decor,cx,.116,.247,1.256,.043,gold)
 ball(decor,cx,.186,.24,1.189,.204,1.18,'#ffcb8a',40)
 for(let i=0;i<16;i++){
  let a=i*Math.PI/8
  ball(decor,cx+.966*Math.cos(a),.307,.247+.966*Math.sin(a),.053,.023,.054,'#d68751')
 }
 shadow(decor,cx,.246,1.76,1.78,.47,.058)
 shadow(decor,cx,.26,.845,.625,.39,.396)
 // Foreground ball of yarn and a bowl of biscuits.
 ball(decor,-3.466,.225,1.31,.235,.235,.235,'#e84e65',16)
 for(let i=-1;i<=1;i++)ring(decor,-3.466,.225,1.31,.23,.015,'#ff8d95').rotation.x=.84+i*.23
 cyl(decor,.112,.143,1.12,.279,.308,.254,'#f37955',20)
 ring(decor,.112,.257,1.12,.275,.034,cream)
 for(let k=0;k<8;k++){
  ball(decor,.112+.154*Math.cos(k),.248+.028*Math.sin(k*3),1.12+.154*Math.sin(k),.076,.057,.076,k%2?'#b97131':'#96502f')
 }
 // A little crystal garden where the tunnel opens on the far side of the room.
 for(let i=0;i<6;i++){
  const px=3.034+.229*i
  gem(decor,px,.195,-1.023,.48,.35,.407,i%2?night:'#485177')
  const h=.903+.41*Math.sin(i*2.25)
  rod(decor,[px,.25,-1.05],[px+.15*Math.sin(i),h,-1.05],.143,i%2?'#3d999e':'#4597c8',.103,5)
  cyl(decor,px+.15*Math.sin(i),h+.11,-1.05,.001,.109,.235,i%2?'#87ecd0':'#9bdbef',5)
 }
 for(let i=0;i<4;i++){
  const px=3.321+.293*i,py=2.32+.183*Math.cos(2*i)
  rod(decor,[px,3.14,-1.954],[px,py,-1.954],.013,light)
  gem(decor,px,py,-1.954,.058,.089,.054,lamp)
 }
 bake(decor)
 return cx
}

function heart(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);c.beginPath()
 c.moveTo(0,1);c.bezierCurveTo(-.51,.45,-1,.121,-1,-.394)
 c.bezierCurveTo(-1,-.944,-.293,-1.13,0,-.57)
 c.bezierCurveTo(.293,-1.13,1,-.944,1,-.394)
 c.bezierCurveTo(1,.121,.51,.45,0,1);c.fillStyle=color;c.fill();c.restore()
}

export function create(ctx){
 const s=ctx.state, p=s.pets??={}
 p.owned??=[];p.active??=null;p.bond??=[];p.fed??=[];p.played??=[]
 let id=p.active??p.owned[0]??0,t=0,choice=0,age=9,effect=0,message='',arrival=0
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-4.25,4.25,2.390625,-2.390625,.1,40)
 camera.position.set(0,4.25,10);camera.lookAt(0,1.072,0)
 scene.background=new T.Color('#25485a')
 lights(scene)
 const x=shelter(scene)
 const pets=petNames.map((_,i)=>{
  const a=petModel(i)
  scene.add(a);a.visible=i===id
  return a
 })
 const berry=group(scene),toy=group(scene)
 ball(berry,0,0,0,.122,.128,.124,'#ff473e',14)
 ball(berry,.053,.156,0,.045,.087,.05,'#59c260').rotation.z=-.8
 rod(berry,[0,.112,0],[0,.18,0],.012,'#714133')
 ball(toy,0,0,0,.167,.167,.167,'#ee5339',16)
 ring(toy,0,0,0,.156,.023,cream)
 bake(berry);bake(toy)
 const owns=()=>p.owned.includes(id), bond=()=>p.bond[id]||0
 const inside=(x,y,w,h)=>{
  const pt=ctx.pointer
  return pt.x>=x&&pt.x<x+w&&pt.y>=y&&pt.y<y+h
 }
 function change(i){
  pets[id].visible=false;id=(i+4)%4;pets[id].visible=true
  choice=0;age=9;arrival=0
  ctx.tone(411+id*52,.082,'triangle',.072,579)
 }
 function action(which){
  if(which&&!owns())return
  const name=petNames[id]
  let gained=false
  if(!which){
   if(!owns()){
    p.owned.push(id);p.bond[id]=1;p.active=id
    message=name+' is coming with you!'
    gained=true
   }else if(p.active===id){
    p.active=null;message=name+' will wait at home.'
   }else{
    p.active=id;message=name+' tags along!'
   }
  }else{
   const log=which===1?p.fed:p.played
   if(log[id]!==s.day){
    gained=bond()<5
    p.bond[id]=Math.min(5,bond()+1);log[id]=s.day
   }
   message=bond()===5?secrets[id]:gained?
    which===1?name+' loves the berries!':name+' wants another round!':
    which===1?name+' saved a berry for you.':name+' almost caught it!'
  }
  age=0;effect=which;choice=which
  ctx.save()
  const base=[704,488,300,567][id]
  for(let i=0;i<(gained?4:2);i++){
   const f=base*[1,1.25,1.5,2][i]
   ctx.tone(f,.113,'sine',.06,f*1.06,.091*i)
  }
 }
 function input(){
  if(ctx.hit('Escape'))return ctx.exit()
  if(ctx.pointer?.hit){
   if(!ctx.touch&&inside(22,22,160,50))return ctx.exit()
   for(let i=0;i<4;i++)if(inside(248+111*i,581,106,55))return change(i)
   if(inside(104,294,74,74))return change(id-1)
   if(inside(626,294,74,74))return change(id+1)
   for(let i=0;i<3;i++)if(inside(748,349+68*i,315,56))return action(i)
   // A pat is always safe, even when the highlighted menu action would switch companions.
   if(inside(218,185,362,316)){
    age=0;effect=3
    message=owns()&&bond()===5?secrets[id]:petNames[id]+' leans into your hand.'
    ctx.tone(580,.128,'sine',.074,833)
   }
   return
  }
  if(ctx.hit('KeyA'))return change(id-1)
  if(ctx.hit('KeyD'))return change(id+1)
  if(owns()&&(ctx.hit('KeyW')||ctx.hit('KeyS'))){
   choice=(choice+(ctx.hit('KeyW')?2:1))%3
   ctx.tone(412,.076,'sine',.07,486)
  }
  if(ctx.hit('Space'))action(choice)
 }
 function update(dt){
  t+=dt;age+=dt;arrival+=dt
  if(dt>0)input()
  const a=pets[id],u=Math.min(1,age/1.19),jump=Math.sin(u*Math.PI)
  const play=effect===2?jump:0, eating=effect===1?jump:0
  a.scale.setScalar((id===3?1.936:1.784)*(1-.102*Math.max(0,1-arrival*5)))
  a.position.set(x+.15*play*Math.sin(u*6.28),.391+.137*jump+.197*play,.242)
  a.rotation.y=.199*Math.sin(t*1.3)-.19+Math.PI*2*(effect===2?u:0)
  a.rotation.x=eating*.17-.1*jump
  a.tick(t,jump)
  toy.visible=play>.001
  toy.position.set(x+1.096*Math.cos(u*6.28),.62+.716*Math.abs(Math.sin(u*9.424)),.24+1.13*Math.sin(u*6.28))
  toy.rotation.z=u*11
  berry.visible=eating>.001
  berry.position.set(x+1.122*(1-u),.657+.927*jump,1.205)
  berry.scale.setScalar(Math.min(1,(1-u)*3))
 }
 function draw(c){
  c.save()
  if(!ctx.touch){
   panel(c,22,22,160,50,cream,dark,21,3)
   txt(c,'Esc   ·   Leave',102,48,23,dark)
  }
  for(let j of sides){
   const xx=j===1?663:141
   panel(c,xx-30,301,60,60,cream,dark,30,4)
   c.beginPath();c.moveTo(xx-j*5,318);c.lineTo(xx+j*8,331);c.lineTo(xx-j*5,344)
   c.lineWidth=7;c.lineJoin=c.lineCap='round';c.strokeStyle=dark;c.stroke()
  }
  panel(c,716,76,379,564,cream,dark,28,5)
  panel(c,748,41,315,63,teal,dark,23,4)
  txt(c,'Lantern Rescue',906,75,34,cream)
  const mine=owns(),full=bond()>=5
  txt(c,petNames[id],906,147,54,dark)
  txt(c,species[id],906,188,24,'#8c4a42','center','Body')
  for(let i=0;i<3;i++)txt(c,stories[id][i],906,224+i*26,22,dark,'center','Body')
  for(let i=0;i<5;i++)heart(c,820+i*43,317,i===bond()-1&&age<.55?15+3*Math.sin(age*5.7):15,i<bond()?'#de475a':'#dcbfa1')
  if(!mine){
   panel(c,748,349,315,56,gold,dark,19,3)
   txt(c,'Adopt for free',906,378,27,dark)
   txt(c,'Bring a friend along',906,456,26,teal)
   txt(c,'One pal can follow you.',906,492,22,dark,'center','Body')
   txt(c,'The rest stay at home.',906,519,22,dark,'center','Body')
   txt(c,'Adopted   '+p.owned.length+' / 4',906,595,24,dark)
  }else{
   const labels=[p.active===id?'Wait at home':'Come with me','Give a snack','Play fetch']
   for(let i=0;i<3;i++){
    const yy=349+68*i,sel=choice===i
    const done=i&&(i===1?p.fed:p.played)[id]===s.day
    panel(c,748,yy,315,56,sel?gold:'#f4d9a6',sel?dark:'#cc9e6d',19,sel?3:2)
    if(sel)txt(c,'›',773,yy+27,33,dark)
    txt(c,labels[i],788,yy+30,24,dark,'left')
    if(i)txt(c,done?'Done':full?'Free':'+1',1042,yy+30,22,done?'#24564f':'#983641','right')
   }
   txt(c,full?'Best friends':p.active===id?'Walking with you':'At home',906,572,24,teal)
   txt(c,full?'Give your pal a pat.':'New hearts each day!',906,603,21,dark,'center','Body')
  }
  for(let i=0;i<4;i++){
   const xx=248+111*i
   panel(c,xx,581,106,55,id===i?colors[i]:cream,dark,18,id===i?5:3)
   txt(c,petNames[i],xx+53,610,24,dark)
   if(p.owned.includes(i))heart(c,xx+91,585,11,p.active===i?'#e53e4c':'#bb856d')
  }
  if(age<2.23){
   if(age<1.24){
    for(let k=0;k<5;k++){
     const v=age/1.24
     heart(c,403+Math.sin(k*4.3)*137,243+Math.cos(k*4.3)*37-94*v,13*Math.sin(Math.PI*v),'#ff5c77')
    }
   }
   panel(c,212,501,394,53,cream,dark,23,3)
   txt(c,message,409,529,22,dark)
  }
  const hint=ctx.touch?'Tap a name or use the arrows   ·   A to choose':'A / D   Browse       W / S   Choose       Space   Confirm'
  txt(c,hint,641,679,23,cream,'center','Fat',6,dark)
  c.restore()
 }
 update(0)
 return {scene,camera,update,draw}
}
