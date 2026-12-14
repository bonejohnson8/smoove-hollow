import * as T from 'three'
import {group,ball,gem,ring,cyl,lights,bake} from './geo.js'
import {bugs,insect,halo} from './insects.js'
import {site} from './places.js'
import {rect,line,oval,icon} from './painter.js'
import {txt} from './ui.js'
import {ink,pine,mint,white,stone,rule,text,copy,arrow,action,gradient,surface,emblem} from './folio.js'
const {sin,cos,min,max,PI}=Math
export const count=f=>f.book.filter(Boolean).length
export function fireData(){
 return {book:Array(16).fill(0),last:0,follow:false,flight:{best:0,plays:0,wins:0},amber:{mask:0,plays:0,wins:0,lastDepth:-1}}
}
export function checkFire(f){
 const int=(n,m=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=m
 if(!Array.isArray(f.book)||f.book.length!==16||f.book.some(v=>!int(v))||!int(f.last,15)||typeof f.follow!=='boolean')throw Error('Invalid field guide')
 for(const r of [f.flight,f.amber])if(!r||!int(r.plays)||!int(r.wins,r.plays))throw Error('Invalid attempts')
 if(!int(f.flight.best)||!int(f.amber.mask,15)||!int(f.amber.lastDepth+1))throw Error('Invalid festival record')
}
export function record(ctx,id){
 let s=ctx.state,f=s.fire,b=bugs[id],fresh=!f.book[id]
 f.last=id;f.book[id]++
 const n=count(f),unlock=fresh&&n===3
 if(unlock)f.follow=true
 let prize=fresh?(b.night?40:20):2
 if(n===16&&fresh)prize+=300
 s.money+=prize;ctx.save()
 ;(fresh?[622,784,932,1245]:[587,880]).forEach((v,i)=>ctx.tone(v,.21,'triangle',.087,v*1.012,i*.069))
 return {ttl:unlock||n===16?4:2.55,id,n,fresh,prize,unlock}
}
export function companion(scene){
 let w=group(scene),g=group(w),cap=group(w),trail=[]
 const honey=new T.MeshBasicMaterial({color:0xffe36b})
 ball(g,0,0,0,.246,.3,.246,honey)
 for(let y of [-.26,.26]){cyl(g,0,y,0,.171,.171,.086,0xc66633);ring(g,0,y,0,.166,.033,0xffc448)}
 ring(g,0,.371,0,.124,.03,0xffae4a).rotation.x=0
 for(let d of [-1,1]){ball(g,d*.087,.018,.224,.028,.046,.022,0x402938);ball(g,d*.129,-.031,.196,.032,.017,.029,0xfc7335)}
 ball(g,0,-.075,.237,.037,.016,.016,0x774231)
 const h=halo('#ffc031',.59);h.scale.setScalar(1.44);g.add(h)
 for(let d of [-1,1])ball(cap,d*.32,.16,0,.176,.081,.086,0xffeff6).rotation.z=d*.62
 bake(g);bake(cap)
 for(let j=0;j<7;j++)trail.push(gem(w,0,0,0,.03,.03,.03,honey))
 return (pos,t,s,pic)=>{
  const f=s.fire
  w.visible=f.follow&&count(f)>=3
  if(!w.visible)return
  const yaw=pic?.yaw||0
  w.position.set(pos.x+1.23*cos(yaw),pos.y+2.38+.14*sin(t*2.8),pos.z-1.23*sin(yaw)-.22)
  w.rotation.y=yaw+sin(t*2.22)*.18
  cap.visible=!!f.flight.wins;cap.scale.y=1+.4*sin(t*9)
  honey.color.set(f.amber.mask===15?0x81fff2:0xffe36b)
  for(let [i,p] of trail.entries()){
   const a=t*1.18+i*PI*2/7;p.visible=i<3||count(f)===16
   p.position.set(.466*cos(a),.497*sin(a+.35),.23*cos(a+.3));p.scale.setScalar(.025+.018*sin(3*t+i))
  }
 }
}
// The phone book is a painted meadow above a sheet of specimen paper. The
// paper is a scene background so the collection and larger animal stay in 3D.
const pageInk='#28213d',moss='#147162',ivory='#fff6de'
function fieldLayout(H){
 const tall=H>=1176
 const dy=tall?min(145,(H-320)*.12):min(131,max(76,(H-255)*.14))
 const grid=H-149-4*dy,edge=tall?grid-245:grid-16
 const middle=(115+edge)*.5,big=tall?min(250,(edge-115)*.48):min(143,(edge-115)*.49)
 return {p:true,W:720,H,tall,dy,col:162,start:grid+dy*.5,edge,middle,big}
}
function moon(c,x,y,r,color){
 c.save();c.translate(x,y);c.rotate(-.3);c.scale(r,r)
 c.beginPath();c.arc(0,0,1,.25*PI,1.53*PI)
 c.bezierCurveTo(-.52,-.37,-.22,.63,.707,.707)
 c.fillStyle=color;c.fill();c.restore()
}
function bloom(c,x,y,k,col){
 c.save();c.translate(x,y);c.rotate(x*.012);c.scale(k,k)
 for(let i=0;i<6;i++){c.rotate(PI/3);oval(c,0,-11,7,10,col)}
 oval(c,0,0,8,8,'#ffbd42');oval(c,-1,-2,5,4,'#ffe576')
 c.restore()
}
function pressedLeaf(c,x,y,arc,h,col){
 c.save();c.translate(x,y);c.rotate(arc);c.scale(h,h)
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.34,-.2,-.29,-.78,0,-1)
 c.bezierCurveTo(.29,-.68,.29,-.18,0,0)
 c.fillStyle=col;c.fill()
 line(c,[0,-.06,0,-.74],'#fffbdd48',.025)
 c.restore()
}
function fieldPaper(layout,night){
 const {H,edge,tall,dy,start,col}=layout,cv=document.createElement('canvas')
 cv.width=720;cv.height=H
 const c=cv.getContext('2d')
 c.lineCap=c.lineJoin='round'
 const sky=c.createLinearGradient(0,0,0,edge)
 const clouds=night?['#27254d','#484187','#8974ae']:['#95dbc8','#dbf1ce','#ffdf91']
 sky.addColorStop(0,clouds[0]);sky.addColorStop(.7,clouds[1]);sky.addColorStop(1,clouds[2])
 rect(c,0,0,720,H,sky)
 // Translucent printed rays behind the mounted specimen.
 const focus=tall?360:176,horizon=edge-4
 const glow=c.createRadialGradient(focus,horizon-63,0,focus,horizon-63,edge*.62)
 glow.addColorStop(0,night?'#d1a2ef8c':'#fffcdaee');glow.addColorStop(1,'#fffaeb00')
 rect(c,0,0,720,H,glow)
 for(let i=0;i<26;i++){
  const x=(i*493+20)%723,y=116+(i*179+20)%(edge-116)
  if(!tall&&x>331)continue
  if(i%3===0)icon(c,'star',x,y,.32+.24*sin(i*83),night?'#ffefb7':'#ffffef')
  else oval(c,x,y,2,2,night?'#ffefd5ae':'#fff9d6b5')
 }
 if(tall){
  // A pale lane curves into the distance between the hills.
  const depth=min(1,(edge-116)/410)
  c.save();c.translate(0,edge);c.scale(1,depth)
  oval(c,257,69,353,132,night?'#967dad':'#e2de99',.09)
  oval(c,448,74,308,120,night?'#5e6592':'#b4d58c',-.02)
  const lane=night?'#c693ad':'#ffe2a4'
  c.beginPath();c.moveTo(398,-42);c.bezierCurveTo(285,-42,487,-19,294,12)
  c.lineTo(455,12);c.bezierCurveTo(418,-12,388,-40,398,-42);c.fillStyle=lane;c.fill()
  c.restore()
  if(night)moon(c,607,edge*.39,35,'#fff2c1')
  else{
   for(let x of [32,677]){
    const y=edge*(x<50?.51:.37)
    oval(c,x,y,89,11,'#ffffef93');oval(c,x-25,y-11,36,25,'#ffffef93');oval(c,x+21,y-9,31,17,'#ffffef8a')
   }
  }
 }
 for(let d of [-1,1]){
  c.save();c.translate(d<0?0:720,edge);c.scale(-d,1)
  const dense=tall||d<0,scale=dense?min(1,(edge-116)/350)*(d<0?1:.86):.27
  c.scale(scale,scale)
  const meadow=night?['#9687af','#5f628e','#464974','#393968']:['#d6e495','#a0cf93','#70b582','#439d79']
  for(let j=0;j<3;j++)oval(c,45,42+j*15,326-j*42,160-j*19,meadow[j],.065*d)
  for(let j=0;j<13;j++){
   const x=j*16,y=-8-68*cos(x/152),h=14+4*sin(j*38)
   oval(c,x,y,h,h,meadow[3]);oval(c,x,y,h*.6,h*.6,meadow[2])
  }
  // Pressed leaves and a small spray of wildflowers at each page edge.
  const leaves=night?['#233657','#425579','#719797','#768fc0']:['#20795d','#349476','#7db765','#92c659']
  for(let j=0;j<7;j++)pressedLeaf(c,5+j*17,3,(-.4+.37*(j%4))+j*.08,63+111*(1-j/8)+20*cos(j*2),leaves[j%4])
  for(let j=0;j<4;j++){
   const x=36+j*41,y=-90+j*18+23*sin(j*4+d)
   line(c,[x-13,-8,x,y],leaves[0],5)
   bloom(c,x,y,.67+.26*cos(21*j),j===1?'#ff9470':night?'#c5bdff':'#fff7df')
  }
  c.restore()
 }
 // A light binding curve separates the scene from the collection.
 const paper=c.createLinearGradient(0,edge,0,H)
 paper.addColorStop(0,'#fffaeb');paper.addColorStop(1,'#fbeed1')
 c.beginPath();c.moveTo(0,edge+9);c.quadraticCurveTo(360,edge-23,720,edge+9)
 c.lineTo(720,H);c.lineTo(0,H);c.closePath();c.fillStyle=paper;c.fill()
 for(let j=0;j<16;j++){
  const x=117+(j%4)*col,y=start+Math.floor(j/4)*dy
  const w=col-12,h=dy-11,r=min(27,h*.24)
  rect(c,x-w/2,y-h/2+3,w,h,'#af803819',r)
  rect(c,x-w/2,y-h/2,w,h,'#fffdf3',r,'#ecdfbd',1.8)
 }
 // Fixed-seed paper fibres. The page is only repainted on aspect or sky changes.
 let seed=1357
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 c.fillStyle='#8044120a'
 for(let j=0;j<H*4;j++)c.fillRect(rnd()*720,rnd()*H,rnd()*3+.35,1.2)
 return cv
}
function centeredNote(c,text,x,y,width,size,color){
 c.font=size+'px Body'
 let line='',lines=[]
 for(let word of text.split(' ')){
  if(c.measureText(line+' '+word).width>width){lines.push(line);line=''}
  line+=(line?' ':'')+word
 }
 lines.push(line)
 lines.forEach((s,i)=>txt(c,s,x,y+(i-(lines.length-1)/2)*size*1.16,size,color,'center','Body'))
}
function fieldPage(c,layout,ctx,i,pick,visit,equip,fly,records,showRecords){
 const {H,tall,edge,dy,col,start,middle}=layout
 const f=ctx.state.fire,b=bugs[i],n=count(f),night=b.night
 const label=night?ivory:pageInk,found=f.book[i]
 const canVisit=ctx.state.hour>=18||ctx.state.hour<6||!night
 const place=site(b.site).name
 ctx.button(18,21,95,94,ctx.exit)
 oval(c,66,71,39,39,'#603f5020');oval(c,66,68,39,39,'#fff9e8')
 line(c,[71,53,56,68,71,83],pageInk,7)
 txt(c,'Field guide',135,68,48,label,'left')
 ctx.button(474,22,225,92,showRecords)
 rect(c,487,37,203,62,'#fff9e8',32)
 pressedLeaf(c,516,81,.62,36,'#24876a')
 txt(c,n+' / 16',589,68,30,moss)
 line(c,[642,64,652,74,662,64],moss,5)
 const info=found?'Caught '+found:'Uncaught'
 if(tall){
  txt(c,b.name,360,edge+40,55,pageInk)
  const meta=place+'   ·   '+(night?'After 6 PM':'Any time')+'   ·   '+info
  txt(c,meta,360,edge+99,min(29,1360/meta.length),moss)
  centeredNote(c,b.note,360,edge+171,605,29,'#6c544c')
 }else{
  const x=509,r=edge-115
  txt(c,b.name,x,middle-r*.31,46,label)
  txt(c,place,x,middle-r*.31+47,29,label)
  txt(c,(night?'After 6 PM':'Any time')+'   ·   '+info,x,middle-r*.31+88,26,night?'#ffe395':moss)
  if(r>285)centeredNote(c,b.note,x,middle+r*.22,325,25,label)
 }
 for(let j=0;j<16;j++){
  const x=117+(j%4)*col,y=start+Math.floor(j/4)*dy,w=col-12,h=dy-11,r=min(27,h*.24)
  ctx.button(x-col/2,y-dy/2,col,dy,()=>pick(j))
  if(i===j){
   rect(c,x-w/2,y-h/2,w,h,'#ffffff00',r,'#268568',5)
  }else if(!f.book[j]){
   rect(c,x-w/2,y-h/2,w,h,'#f6edda67',r)
  }
  if(f.book[j]){
   const l=x-w/2+21,ty=y-h/2+21
   oval(c,l,ty,15,15,moss)
   icon(c,'tick',l,ty,.84,'#fffbe0')
  }
  if(bugs[j].night)moon(c,x+w/2-20,y-h/2+20,11,'#8273ac')
 }
 const fy=H-77
 ctx.button(20,fy-52,154,104,n<3?showRecords:equip)
 ctx.button(182,fy-52,151,104,fly)
 ctx.button(345,fy-51,350,102,visit)
 const locked=n<3,on=f.follow&&!locked
 const bud=locked?'Buddy '+n+'/3':on?'Buddy on':'Buddy off'
 const fill=locked?'#976a50':on?moss:pageInk
 // A tiny winged lantern and a striped festival balloon mark the two shortcuts.
 for(let d of [-1,1])oval(c,97+23*d,fy-26,14,9,'#72c5b2',d*-.5)
 oval(c,97,fy-22,18,21,on?'#fff6aa':'#ffcc64',0,'#d18e47',3)
 for(let d of [-1,1])oval(c,97+d*6,fy-24,2.5,3,pageInk)
 rect(c,87,fy-47,20,7,'#bd7c44',3)
 txt(c,bud,97,fy+28,25,fill)
 const bx=257
 line(c,[bx-10,fy-20,bx-7,fy-1,bx+7,fy-1,bx+10,fy-20],'#a35b44',3)
 rect(c,bx-9,fy-6,18,10,'#9a5236',3)
 oval(c,bx,fy-29,21,20,'#e77856');oval(c,bx,fy-29,9,20,'#ffcc65')
 txt(c,'Flight',bx,fy+28,25,pageInk)
 rect(c,345,fy-43,350,94,'#77402b24',47)
 rect(c,345,fy-47,350,94,moss,47)
 txt(c,canVisit?'Visit habitat':'Travel at dusk',503,fy,34,'#fffbec')
 line(c,[641,fy-10,652,fy,641,fy+10],'#fffbec',5)
 if(records){
  const y=H/2-220
  const amber=f.amber.mask.toString(2).split('1').length-1
  rect(c,0,0,720,H,'#211d3b80')
  rect(c,57,y+9,606,440,'#40283c29',41)
  rect(c,57,y,606,440,ivory,41)
  txt(c,'Field notes',99,y+64,45,pageInk,'left')
  oval(c,595,y+63,33,33,'#eddcb9')
  icon(c,'x',595,y+63,1.3,pageInk)
  const list=[['Species caught',n,16],['Amber fossils',amber,4],['Best flight',f.flight.best,24]]
  for(let j=0;j<list.length;j++){
   const [name,score,total]=list[j],cy=y+150+j*72
   txt(c,name,99,cy,32,pageInk,'left')
   txt(c,score+' / '+total,620,cy,32,moss,'right')
   rect(c,99,cy+28,522,7,'#e7daba',4)
   if(score)rect(c,99,cy+28,522*min(1,score/total),7,moss,4)
  }
  const clue=n<3?'Catch 3 species for a glow buddy.':!f.flight.wins?'Fly through 12 hoops to earn wings.':amber<4?'Collect 4 fossils for a turquoise glow.':n<16?'Catch every species for a trail of stars.':'You found every glow buddy upgrade!'
  txt(c,clue,360,y+380,26,pageInk,'center','Body')
  ctx.button(0,0,720,H,showRecords)
 }
}
// For a wide screen, lay out a specimen tray on the left and the painted
// habitat on the right. Keep both behind the live three-dimensional models.
function widePaper(page,night){
 const {start,dy,col}=page,cv=document.createElement('canvas')
 cv.width=1280;cv.height=720
 const c=cv.getContext('2d')
 c.lineCap=c.lineJoin='round'
 rect(c,0,0,1280,720,gradient(c,0,0,0,720,'#fffcf4','#f9f2e4'))
 for(let j=0;j<16;j++){
  const x=117+j%4*col,y=start+Math.floor(j/4)*dy
  surface(c,x-col/2+6,y-dy/2+6,col-12,dy-12,22,white,.7,'#f0e9db')
 }
 surface(c,661,104,577,570,31,white,1)
 c.save();c.beginPath();c.roundRect(661,104,577,570,31);c.clip()
 // Reuse the portrait painter. Crop out its binding and specimen tray.
 const sky=fieldPaper({H:480,edge:436,tall:true,start:600,dy:128,col:160},night)
 c.drawImage(sky,0,67,720,375,661,104,577,296)
 c.beginPath();c.moveTo(661,388);c.quadraticCurveTo(949,411,1238,388)
 c.lineTo(1238,419);c.lineTo(661,419);c.closePath();c.fillStyle=white;c.fill()
 c.restore()
 return cv
}
function widePage(c,page,ctx,i,pick,visit,equip,fly,buddyHint){
 const {start,dy,col}=page
 const s=ctx.state,f=s.fire,b=bugs[i],n=count(f),caught=f.book[i],night=b.night
 const amber=f.amber.mask.toString(2).split('1').length-1
 const close=ctx.button(17,18,74,74,ctx.exit)
 oval(c,54,54,27,27,close&&!ctx.touch?mint:'#efe9dd')
 arrow(c,53,54,-1,ink,1.17)
 text(c,'Field guide',107,55,42,258)
 text(c,n+' / 16 species',634,43,24,223,pine,'right')
 rect(c,437,67,197,8,'#ede7d9',5)
 if(n)rect(c,437,67,197*n/16,8,pine,5)
 // Journal records, with the upper-right corner left for the audio control.
 const amberInk='#bf7145'
 oval(c,743,54,15,18,'#ffcb61',.48,amberInk,2.4)
 pressedLeaf(c,739,62,.44,19,amberInk)
 text(c,'Amber  '+amber+' / 4',773,55,22,165,stone,'left','Body')
 line(c,[928,41,928,67],rule,2)
 balloon(c,972,52,.75)
 text(c,'Best flight  '+f.flight.best,1000,55,22,179,stone,'left','Body')
 for(let j=0;j<16;j++){
  const x=117+j%4*col,y=start+Math.floor(j/4)*dy,w=col-12,h=dy-12
  const over=ctx.button(x-col/2,y-dy/2,col,dy,()=>pick(j))&&!ctx.touch
  const selected=j===i,found=!!f.book[j]
  const fill=selected?'#ffffff00':over?'#a3e9d121':found?'#ffffff00':'#f0e6cb54'
  rect(c,x-w/2,y-h/2,w,h,fill,22,selected?pine:over?'#75baa2':null,selected?4:2)
  if(found){
   oval(c,x-w/2+20,y-h/2+20,13,13,pine)
   icon(c,'tick',x-w/2+20,y-h/2+20,.7,white)
  }
  if(bugs[j].night)moon(c,x+w/2-20,y-h/2+20,11,'#7967a8')
 }
 const color=night?'#fff6d5':'#3b594c'
 rect(c,683,127,127,38,night?'#28244599':'#fffdf0b5',20)
 text(c,caught?'Caught  × '+caught:'Uncaught',746,147,20,106,color,'center')
 text(c,b.name,950,436,41,500,ink,'center')
 const where=site(b.site).name,when=night?'After 6 PM':'Any time'
 const label=where+'   ·   '+when
 c.font='22px Fat,sans-serif'
 const width=min(440,c.measureText(label).width)
 emblem(c,b.site,932-width*.5,481,.39)
 text(c,label,973,482,22,440,pine,'center')
 copy(c,b.note,950,505,489,67,23,stone,'center',true)
 const wait=night&&s.hour>=6&&s.hour<18
 action(ctx,c,695,586,509,62,wait?'Travel at dusk':'Visit habitat',visit,'primary',26)
 // A locked buddy explains its requirement, then becomes a toggle.
 const over=ctx.button(47,623,293,57,equip)&&!ctx.touch
 const ready=n>=3
 rect(c,47,623,293,57,ready?(over?'#c7e8d3':mint):'#efe8d9',29)
 for(let d of [-1,1])oval(c,86+d*16,644,9,6,'#72c5b2',d*-.5)
 oval(c,86,652,13,15,ready&&f.follow?'#fff6aa':'#ffcc64',0,'#d18e47',2)
 for(let d of [-1,1])oval(c,86+d*4,651,1.65,2,ink)
 rect(c,79,635,14,5,'#bd7c44',2)
 const labelBuddy=ready?f.follow?'Send buddy home':'Bring glow buddy':buddyHint||over?'Catch 3 species':'Glow buddy  '+n+' / 3'
 text(c,labelBuddy,214,653,22,211,ready?pine:stone,'center')
 const flyOver=ctx.button(354,623,283,57,fly)&&!ctx.touch
 rect(c,354,623,283,57,flyOver?'#ffcd68':'#ffe4a8',29)
 balloon(c,400,649,.8)
 text(c,'Lantern Flight',520,653,23,185,ink,'center')
 const hints=ctx.touch?'Choose a critter to see its habitat.':'Arrows   Browse       Enter   Travel       B   Buddy       L   Flight'
 text(c,hints,341,700,17,571,stone,'center','Body')
}
function balloon(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 line(c,[-10,4,-7,23,7,23,10,4],'#a35b44',3)
 rect(c,-9,18,18,10,'#9a5236',3)
 oval(c,0,-5,21,20,'#e77856');oval(c,0,-5,9,20,'#ffcc65')
 c.restore()
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1280,720,0,1,1600)
 const s=ctx.state,f=s.fire
 let i=f.last,time=0,turn=0,records=false,buddyHint=0
 const showRecords=()=>{records=!records;ctx.tone(records?715:540,.067)}
 let backdrop=''
 camera.position.z=910;const rig=lights(scene);rig.sun.intensity=1.7
 const figures=bugs.map((_,i)=>{const a=insect(i);scene.add(a);return a})
 const detail=bugs.map((_,i)=>{const a=insect(i);scene.add(a);return a})
 function pick(j){i=(j+16)%16;turn=.16;ctx.tone(590+20*i,.088,'sine',.045,740)}
 function visit(){
  if(bugs[i].night&&s.hour>=6&&s.hour<18)s.hour=18.8
  f.last=i;ctx.ride(bugs[i].site)
 }
 const fly=()=>ctx.switchStage('flight')
 function equip(){
  if(count(f)<3){
   if(!ctx.portrait){buddyHint=time+2;ctx.tone(510,.07)}
   return
  }
  f.follow=!f.follow;ctx.save();ctx.tone(725,.18,'sine',.07,963)
 }
 function update(dt){
  time+=dt;turn=max(0,turn-dt)
  const h=ctx.hit
  if(records&&(!ctx.portrait||h('Escape')||h('Space'))){records=false;return}
  if(records)return
  if(h('Escape')||h('KeyG'))return ctx.exit()
  if(h('KeyL'))return fly()
  if(h('KeyB'))return equip()
  if(h('KeyD'))pick(i+1);if(h('KeyA'))pick(i-1);if(h('KeyW'))pick(i-4);if(h('KeyS'))pick(i+4)
  if(h('Space'))visit()
 }
 function layout(){
  return ctx.portrait?fieldLayout(ctx.phoneH):
   {p:false,W:1280,H:720,start:166,dy:126,col:150,middle:248,big:148}
 }
 function position(){
  const page=layout(),{p,W,H,start,dy,col,middle,big,tall}=page
  const key=(p?H:'desktop')+'/'+bugs[i].night
  if(key!==backdrop){
   scene.background?.dispose()
   scene.background=new T.CanvasTexture((p?fieldPaper:widePaper)(page,bugs[i].night))
   scene.background.colorSpace=T.SRGBColorSpace
   backdrop=key
  }
  camera.right=W;camera.top=H;camera.updateProjectionMatrix()
  for(let j=0;j<16;j++){
   let model=figures[j],large=detail[j]
   model.position.set(117+(j%4)*col,H-start-Math.floor(j/4)*dy,0)
   model.scale.setScalar((p?min(63,dy*.429):51)*(i===j?1.06:.94))
   model.tick(time)
   large.visible=j===i
   if(j===i){
    large.position.set(p?(tall?360:176):950,H-middle+5*sin(time*1.6),0)
    large.rotation.y=.29*sin(time*1.65)+turn*2.3
    large.scale.setScalar(big*(1-.66*turn));large.tick(time)
   }
  }
 }
 function draw(c){
  const page=layout()
  if(page.p)return fieldPage(c,page,ctx,i,pick,visit,equip,fly,records,showRecords)
  widePage(c,page,ctx,i,pick,visit,equip,fly,buddyHint>time)
 }
 position()
 return {scene,camera,update,draw,position,get selected(){return i},get mode(){return 'book'}}
}
