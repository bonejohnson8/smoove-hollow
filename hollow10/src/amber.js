// Mine No. 1 • The five seams. A hidden matching can always be recovered by
// crossing off solved rows and columns. No guess or timer is required.
import * as T from 'three'
import {group,box,ball,cyl,rod,gem,bake} from './geo.js'
import {txt,panel} from './ui.js'
import {slabLayout} from './minePhone.js'
const {PI,sin,cos,min,max,floor}=Math,tau=2*PI
const dark='#291932',gold='#ffcc53',cream='#fff1cd',teal='#72ebcc'
const index=i=>floor(i/5)
const posX=i=>265+i%5*95,posY=i=>193+index(i)*95
export const fossilNames=['Honeywing','Crown Stag','Rose Moth','Clockwork Cicada']
const notes=['Kept a little honey for the trip.','The first foreman to wear a crown.','Still dressed for the spring dance.','Still ticking after a million years.']
export function slab(seed){
 let k=seed^0x425649
 const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)
 const shuffle=()=>{
  let a=[0,1,2,3,4]
  for(let i=4;i>0;i--){let j=floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const rows=shuffle(),cols=shuffle(),open=new Set(),answer=new Set()
 // Permute a lower triangular matrix with a populated diagonal. The
 // earliest remaining row has only its diagonal entry available.
 for(let r=0;r<5;r++){
  const i=rows[r]*5+cols[r]
  open.add(i);answer.add(i)
  for(let j=0;j<r;j++)if(j===r-1||rand()<.61)open.add(rows[r]*5+cols[j])
 }
 const safe=()=>{
  for(const i of open){
   let row=0,col=0
   for(let j of open){row+=index(j)===index(i);col+=j%5===i%5}
   if(row===1||col===1)return i
  }
  return -1
 }
 function chip(i){
  if(!open.has(i))return 0
  if(!answer.has(i)){open.delete(i);return -1}
  for(const j of open)if(index(i)===index(j)||i%5===j%5)open.delete(j)
  return 1
 }
 return {open,answer,safe,chip}
}
function face(g,x,y,z,r,h,col,n=24){
 const a=cyl(g,x,y,z,r,r,h,col,n);a.rotation.x=PI/2;return a
}
function fossil(type){
 const g=group(),b=group(g),edge='#442037',darkWing='#54213a'
 const tone=['#ffb023','#39cbaa','#ff72a3','#54cef4'][type]
 const shade=['#d45221','#145464','#a7315e','#34559a'][type]
 const wing=(d,x,y,w,h,z,a,co)=>{const f=ball(b,x*d,y,z,w,h,8,co,16);f.rotation.z=-a*d}
 const bead=(x,y,z,r,c)=>ball(b,x,y,z,r,r,r,c,10)
 const line=(d,a,z,r,c)=>rod(b,[a[0]*d,a[1],a[2]],[z[0]*d,z[1],z[2]],r,c)
 for(let d of [-1,1]){
  for(let j=0;j<3;j++){
   let y=13-j*19
   line(d,[12,y,5],[39,y+7,3],3.3,edge)
   line(d,[39,y+7,3],[47,y+17-j*14,2],2.8,edge)
   bead(47*d,y+17-j*14,3,4.6,edge)
  }
  if(type===1){
   line(d,[12,31,5],[32,53,4],7,edge)
   line(d,[32,53,4],[23,74,2],5.6,edge)
   line(d,[23,74,2],[11,80,3],4,edge)
   line(d,[28,51,5],[13,59,5],3.5,edge)
   bead(d*13,59,6,4.5,gold)
  }else{
   line(d,[d*3,36,7],[d*3+22,62,6],2.4,edge)
   bead(22*d+3,62,7,5.2,tone)
  }
 }
 ball(b,0,-10,11,type===1?36:23,51,23,edge,18)
 if(type===0){
  for(let j=0;j<3;j++)ball(b,0,6-j*19,17,j===2?20:23,9,21,tone,16)
  ball(b,0,-49,8,7,20,10,edge)
 }
 for(let d of [-1,1]){
  if(type===0){
   wing(d,43,17,21,38,15,.86,edge)
   wing(d,43,17,17,34,18,.86,'#a9f5ec')
   wing(d,51,24,7,20,22,.86,cream)
   wing(d,36,-13,13,22,12,-1.14,'#68cee5')
  }else if(type===1){
   wing(d,17,-14,20,41,28,.07,shade)
   wing(d,17,-11,16,36,30,.07,tone)
   wing(d,22,0,6,19,33,.14,'#a3ffbe')
   for(let j=0;j<3;j++)bead(d*16,-13-j*10,38,3.7,gold)
  }else if(type===2){
   for(let layer=0;layer<2;layer++){
    let top=layer===0,y=top?17:-28,w=top?29:24,h=top?48:33,a=top?.8:-.85
    wing(d,43,y,w,h,11,a,darkWing)
    wing(d,43,y,w-5,h-5,17,a,top?tone:shade)
    wing(d,50,y+3,w*.65,h*.65,20,a,top?shade:tone)
    bead(d*53,y+5,26,top?10:6,gold)
    bead(d*53,y+6,32,4.4,cream)
   }
  }else{
   if(d===1)for(let j=0;j<3;j++)ball(b,0,-14-j*14,21,21-j*3,6,17,gold)
   wing(d,30,-14,20,53,20,-.48,shade)
   wing(d,30,-14,16,47,22,-.48,tone)
   for(let j=0;j<3;j++)line(d,[13,11,29],[37+j*5,-48+j*16,30],1.5,'#b2ffe0')
   face(b,d*31,-13,33,12,4,edge)
   face(b,d*31,-13,36,9,4,gold)
   face(b,d*31,-13,39,4,4,edge)
  }
 }
 ball(b,0,28,29,26,21,20,edge,18)
 for(let d of [-1,1]){
  bead(d*13,34,44,8,cream);bead(d*12,34,49,5,edge);bead(d*12-1,36,53,2.2,cream)
  bead(d*18,24,44,3.4,'#ff8161')
 }
 if(type===2)for(let j=0;j<3;j++)ball(b,0,-5-15*j,32,11-j*1.7,13,10,gold)
 bake(b)
 return g
}
function amberCut(key){
 const g=group()
 box(g,0,-2,-9,90,90,20,'#21172b',12)
 box(g,0,-2,-1,86,86,21,'#57344c',10)
 box(g,0,3,2,83,83,15,['#905143','#a55d45','#9f573f'][key%3],9)
 const dye='#ffb53b',light='#ffe792'
 for(let side of [-1,1]){
  let a=(key*7%11-5)*side
  rod(g,[side*41,side*(21+a),10],[side*24,side*11,11],2.1,dye)
  rod(g,[side*24,side*11,11],[side*11,side*7,11],2.2,light)
  rod(g,[side*29,side*14,11],[side*15,side*34,11],1.5,dye)
  gem(g,-side*24,side*24,11,4,3,2,'#e89a60')
 }
 let a=face(g,0,1,10,20,6,'#5d2b3c',6);a.rotation.y=PI/2
 gem(g,0,3,16,15,19,8,dye)
 gem(g,-3,7,20,8,10,6,light)
 return bake(g)
}
function burstGem(){
 const g=group()
 face(g,0,0,3,38,9,'#74352b',8)
 face(g,0,0,8,34,6,'#d97425',8)
 gem(g,0,2,17,32,36,15,'#ffa817').rotation.z=.28
 gem(g,-5,6,23,20,23,12,'#ffdf4f').rotation.z=.28
 gem(g,-9,11,29,9,12,10,'#fff59f')
 return bake(g)
}
function background(scene){
 const cv=document.createElement('canvas');cv.width=1280;cv.height=720
 const c=cv.getContext('2d')
 const r=c.createRadialGradient(780,309,24,714,314,818)
 r.addColorStop(0,'#854039');r.addColorStop(.62,'#46263d');r.addColorStop(1,'#21182e')
 c.fillStyle=r;c.fillRect(0,0,1280,720)
 for(let j=-2;j<=11;j++){
  c.fillStyle='#0c062028';c.beginPath();c.moveTo(j*143,0);c.lineTo(j*143-136,720);c.lineTo(j*143-130,720);c.lineTo(j*143+6,0);c.fill()
 }
 for(let j=0;j<265;j++){
  c.fillStyle=j%5?'#ffa76329':'#ffe8a252'
  c.beginPath();c.arc(j*107%1273,j*433%717,1+j%3,0,tau);c.fill()
 }
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;scene.background=map
}
export function amberPocket(ctx){
 const s=ctx.state,m=s.mine,depth=m.depth,type=depth%4,journal=s.fire.amber
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1280,720,0,1,1530)
 camera.position.z=900
 const sky=new T.HemisphereLight(0xfff2de,0xffbcb7,1.69),sun=new T.DirectionalLight(0xffefdb,1.69)
 sun.position.set(-4,6,6);scene.add(sky,sun);background(scene)
 const tray=group(scene,455,337,-45)
 box(tray,0,-5,-5,539,539,26,'#1c1327',12)
 box(tray,0,0,-3,535,535,26,'#a65b36',12)
 box(tray,0,0,0,525,525,24,'#ffc65c',12)
 box(tray,0,0,5,515,515,21,'#452032',10)
 box(tray,0,0,10,504,504,20,'#261b31',9)
 for(let d of [-1,1])for(let e of [-1,1])face(tray,248*d,248*e,25,6,5,gold)
 const offset=974,base=group(scene,offset,720-294,0)
 const disk=group(base)
 face(disk,0,0,-15,161,17,'#24162d',40)
 face(disk,0,0,-2,156,14,'#bb6130',40)
 face(disk,0,0,7,149,12,'#ffca5b',40)
 face(disk,0,0,16,144,12,'#742c28',40)
 face(disk,0,0,25,131,10,'#e77626',12)
 face(disk,0,0,32,118,9,'#ffb438',12)
 for(let j=0;j<24;j++){
  let x=137*cos(tau*j/24),y=137*sin(tau*j/24)
  ball(disk,x,y,25,j%3?2.5:5,j%3?2.5:5,4,j%3?gold:cream,7)
 }
 bake(disk)
 const specimen=fossil(type)
 specimen.position.z=42;base.add(specimen)
 const rings=[]
 for(let j=0;j<5;j++){
  const g=group(base),angle=tau*j/5+PI/2
  for(let i=0;i<4;i++){
   const a=angle+(i-1.5)*tau/20
   let f=gem(g,cos(a)*55,sin(a)*55,81,73,30,29,i%2?'#af4c24':'#df7022')
   f.rotation.z=a
  }
  bake(g);rings.push(g)
 }
 const spot=new T.PointLight(0xffcb51,21400,476,1.53)
 spot.position.set(offset,458,260);scene.add(spot)
 const slabCell=group()
 box(slabCell,0,-3,-8,90,90,20,'#1a1228',10)
 box(slabCell,0,-1,-4,86,86,17,'#493144',8)
 box(slabCell,0,1,0,83,83,14,'#634458',7)
 for(let j=0;j<3;j++)gem(slabCell,j*21-21,-7+j*6,8,6,3,3,'#482b45')
 bake(slabCell)
 const bright=Array.from({length:3},(_,j)=>amberCut(j)),picked=burstGem()
 const cells=Array.from({length:25},(_,i)=>{
  let x=posX(i),y=720-posY(i)
  const ground=slabCell.clone(),stone=bright[i%3].clone(),amber=picked.clone()
  for(let obj of [ground,stone,amber]){scene.add(obj);obj.position.set(x,y,0)}
  return {ground,stone,amber,age:100}
 })
 bake(tray)
 const spark=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),48)
 scene.add(spark);spark.frustumCulled=false
 // Keep the desktop model coordinates local to the tray, including
 // its particle burst, then fit both props to the portrait view.
 const board=group(scene),coin=group(scene)
 board.add(tray,spark)
 for(const cell of cells)board.add(cell.ground,cell.stone,cell.amber)
 coin.add(base,spot)
 let fitted=null
 function layout(W,H){
  camera.right=W;camera.top=H;camera.updateProjectionMatrix()
  fitted=ctx.portrait?slabLayout(H):null
  // Scaling the lens display should not change its brightness.
  const lensSize=fitted?fitted.diameter/322:1
  spot.intensity=(18900+sin(t*3.1)*3160)*lensSize**1.53
  spot.distance=476*lensSize
  if(!fitted){
   for(const node of [board,coin]){node.scale.setScalar(1);node.position.set(0,0,0)}
   return
  }
  const {top,scale,x,y,board:size}=fitted,k=lensSize
  board.position.set(W/2-455*scale,H-top-size/2-337*scale,0)
  board.scale.setScalar(scale)
  coin.position.set(x-offset*k,H-y-426*k,0)
  coin.scale.setScalar(k)
 }
 const tmp=new T.Object3D()
 let t=0,age=0,selected=0,mode='play',game=null,broken=new Set(),revealed=new Set(),mistakes=0,prize=0,fail=0,advice=0,pending='',tried=false,burst=3,fx=0,fy=0,lastHit=-1
 const speak=(pitch,delay=0,end=pitch)=>ctx.tone(pitch,.18,'triangle',.075,end,delay)
 function begin(){
  mode='play';age=mistakes=fail=advice=0;tried=false
  game=slab(depth*83+journal.plays*197+13);selected=game.safe()
  revealed.clear();broken.clear()
  for(let i=0;i<25;i++)cells[i].age=100
  if(depth<=journal.lastDepth){
   mode='claimed'
   for(let i of game.answer)revealed.add(i)
   game.open.clear()
  }
 }
 begin()
 function chisel(i){
  if(!game.open.has(i)){advice=2.1;return}
  if(!tried){journal.plays++;tried=true;ctx.save()}
  const good=game.chip(i)===1
  cells[i].age=burst=age=advice=0;lastHit=i;fx=posX(i);fy=720-posY(i)
  speak(178,0,61)
  if(good){
   revealed.add(i)
   const note=[392,494,587,784,988][revealed.size-1]
   speak(note,.055);speak(note*1.5,.136)
   if(revealed.size===5){
    mode='won'
    if(depth>journal.lastDepth){
     prize=45+(mistakes===0?15:0)
     journal.lastDepth=depth;journal.wins++;journal.mask|=1<<type
     s.money+=prize;ctx.save();ctx.jingle?.()
    }
   }
  }else{
   broken.add(i);fail=.4;mistakes++;speak(156,.034,91)
   if(mistakes>=3)mode='lost'
  }
 }
 function update(dt){
  t+=dt;age+=dt;burst+=dt;fail=max(0,fail-dt);advice=max(0,advice-dt)
  const action=pending;pending=''
  if(ctx.hit('Escape')||action==='back')return false
  if(mode==='play'){
   let dx=Number(ctx.hit('KeyD'))-Number(ctx.hit('KeyA')),dy=Number(ctx.hit('KeyS'))-Number(ctx.hit('KeyW'))
   if(dx||dy){
    selected=(index(selected)+dy+5)%5*5+(selected%5+dx+5)%5
    speak(366)
   }
   if((dt>0&&ctx.hit('KeyR'))||action==='hint'){
    selected=game.safe();advice=2.8;speak(721)
   }else if(typeof action==='number'||ctx.hit('Space')){
    if(typeof action==='number')selected=action
    chisel(selected)
   }
  }else if((ctx.hit('Space')||action==='next')&&age>.34){
   if(mode==='lost')begin()
   else return false
  }
  camera.position.x=sin(t*92)*fail*7
  for(let i=0;i<25;i++){
   const v=cells[i]
   v.age+=dt
   v.stone.visible=game.open.has(i)
   v.ground.visible=!v.stone.visible
   v.amber.visible=revealed.has(i)
   const p=min(1,v.age*2.6)
   v.amber.scale.setScalar(.7+.3*p+.45*sin(p*PI))
   v.amber.rotation.z=sin(t*2.8+i)*.11+.82*(1-p)
   v.stone.position.y=720-posY(i)+(selected===i?2.9+sin(t*5)*1.7:0)
  }
  for(let j=0;j<5;j++){
   const a=rings[j]
   a.visible=j>=revealed.size
  }
  specimen.scale.setScalar((revealed.size===5?1.13:1)+.12*Math.sin(min(age*2.51,1)*PI))
  specimen.rotation.y=.225*sin(t*1.52)
  disk.rotation.z=t*.061
  base.position.y=426+sin(t*2.3)*3.5
  spot.intensity=18900+sin(t*3.1)*3160
  spark.count=burst<.52?48:0
  for(let j=0;j<spark.count;j++){
   const a=j*2.398,r=43+burst*(111+j*13%195)
   tmp.position.set(fx+r*cos(a),fy+r*sin(a)+136*burst-593*burst*burst,107)
   tmp.rotation.set(j+burst*7,a,burst*7)
   tmp.scale.setScalar((2+j%6)*(1-burst/.52));tmp.updateMatrix()
   spark.setMatrixAt(j,tmp.matrix);spark.setColorAt(j,new T.Color(broken.has(lastHit)?'#f77867':j%2?gold:cream))
  }
  spark.instanceMatrix.needsUpdate=true
  if(spark.instanceColor)spark.instanceColor.needsUpdate=true
  return true
 }
 function draw(c){
  c.save();c.lineJoin=c.lineCap='round'
  const button=(x,y,w,caption,key,on=false)=>{
   const hot=ctx.button?.(x,y,w,49,()=>{pending=key})
   panel(c,x,y,w,49,hot?cream:on?gold:dark,gold,24,2)
   txt(c,caption,x+w/2,y+25,22,hot||on?dark:cream)
  }
  // Capture taps outside the board so a mouse click cannot strike a tile.
  ctx.button?.(0,0,1280,720,()=>{})
  if(ctx.touch)button(98,24,92,'Mine','back')
  else button(25,24,144,'Esc    Mine','back')
  txt(c,'AMBER POCKET',454,57,59,gold,'center','Title',7,dark)
  txt(c,'Gallery '+(depth+1)+'     •     Fossils  '+(journal.mask.toString(2).split('1').length-1)+' / 4',454,97,21,cream)
  const solved=mode==='won'||mode==='claimed'
  for(let i=0;i<25;i++){
   let x=posX(i),y=posY(i)
   if(mode==='play'){
    let hover=ctx.button?.(x-47,y-47,94,94,()=>{pending=i})
    if(selected===i||hover){
     c.beginPath();c.roundRect(x-45,y-46,90,90,13)
     c.strokeStyle=hover?cream:gold;c.lineWidth=4.6;c.stroke()
    }
   }
   if(revealed.has(i)){
    for(let [u,v] of [[x,125],[196,y]]){c.beginPath();c.arc(u,v,5,0,tau);c.fillStyle=teal;c.fill()}
   }
   if(broken.has(i))txt(c,'×',x,y,53,'#ff8a7a')
  }
  panel(c,757,48,435,69,dark,'#e99447',27,3)
  txt(c,solved?fossilNames[type]:mode==='lost'?'Slab cracked':'Shards    '+revealed.size+' / 5',solved||mode==='lost'?974:874,83,solved?33:28,gold)
  if(mode==='play')for(let j=0;j<3;j++){
   let x=1020+j*52
   c.beginPath();c.moveTo(x,65);c.lineTo(x+14,83);c.lineTo(x,100);c.lineTo(x-14,83);c.closePath()
   c.fillStyle=j<3-mistakes?'#ff8964':'#623346';c.fill();c.strokeStyle='#ffbe96';c.lineWidth=2;c.stroke()
  }
  if(mode==='play'){
   txt(c,'One shard in every row',974,487,28,cream)
   txt(c,'and every column.',974,518,28,cream)
   txt(c,fail?'Shale! Watch the cracks.':advice?'Try the last gold tile in a line.':'Look for a single gold tile.',974,563,23,fail?'#ff9681':teal)
   button(874,595,200,ctx.touch?'Show a clue':'R    Show a clue','hint')
  }else{
   txt(c,solved?notes[type]:'The fossil is still in there!',974,491,24,cream)
   const msg=mode==='won'?'Fossil saved    +'+prize+' scrip':mode==='claimed'?'Next find is one floor down':'No charge to try again'
   txt(c,msg,974,542,24,teal)
   button(850,586,248,mode==='lost'?'Try again':'Back to mine','next',true)
  }
  const instructions=mode==='play'?(ctx.touch?'Tap a gold crack to chisel':'WASD  Move       Space  Chisel'):(mode==='lost'?'Retry the pocket':'All five shards recovered')
  txt(c,instructions,455,678,24,cream)
  c.restore()
 }
 return {scene,camera,update,draw,dispose:()=>spark.dispose(),
  layout,phoneCell:i=>fitted?.cell(i)??[posX(i),posY(i)],get advice(){return advice>0},
  tile:i=>revealed.has(i)?'shard':broken.has(i)?'broken':game.open.has(i)?'vein':'stone',
  tap:i=>{if(mode==='play')pending=i},
  get prize(){return prize},get name(){return fossilNames[type]},get mode(){return mode},get selected(){return selected},get pieces(){return revealed.size},get mistakes(){return mistakes},get safe(){return game.safe()}}
}
