// The atlas is a diagram of rail connections rather than a projection of
// world coordinates. Each stop has room for its own name and hit target.
import {sites} from './places.js'
import {oval,rect,line,poly,icon} from './painter.js'
import {txt} from './ui.js'
import {edges,stations,ridgeChart,ridgeDetails,beacon,broadcastHint,districtOf} from './pocket.js'
import {frame,footer,action,tabs,emblem,ink,stone,pine,gold,white,paper,mint,surface,text,copy,arrow,gradient} from './folio.js'

const nodes=[
 [401,291],[261,295],[546,291],[137,293],[696,172],[571,417],[717,420],[153,410],
 [296,415],[342,540],[505,177],[324,172],[157,538],[146,172],[711,293],[707,532],
 [436,337],[282,467],[355,197],[612,209],[511,486],[700,350],[178,278],[708,530],
 [361,244],[538,241],[722,238],[721,429],[162,237],[158,427],[541,436],[357,439],
 [450,238],[221,360],[681,365],
 [453,345],[204,346],[453,510],[701,346],[453,187]
]
const lines=[
 [[13,11,10,4,14,6,15,9,12,7,3,13],[3,1,0,2,14],[7,8,5,6],[11,1,8,9],[10,2,5],[0,8]],
 [[22,18,19,21,23,20,17,22],[16,19],[16,17],[16,18],[16,20],[21,16,22]],
 [[28,24,25,26,27,30,31,29,28],[24,31],[25,30]],
 [[33,32,34,33]]
]
const district=['Smoove Hollow','Copper Falls','Lower Smoove','Sunset Square','Signal Ridge']
const area={x:75,y:122,w:756,h:494}
const ridgeNodes=nodes.slice(35).map(([x,y])=>[x-area.x,y-area.y])
let cached
function landscape(d){
 if(cached?.district===d)return cached.map
 const map=document.createElement('canvas'),{x,y,w,h}=area
 map.width=w;map.height=h
 const c=map.getContext('2d'),dark=d===2,sunset=d===3,day=d<2
 c.lineJoin=c.lineCap='round'
 if(d===4){
  ridgeChart(c,w,h,ridgeNodes)
  cached={district:d,map};return map
 }
 c.translate(-x,-y)
 const [a,b]=[['#a1cf90','#dae39d'],['#afca8d','#efd68d'],['#3b355a','#716289'],['#ff9e80','#ad6b9c']][d]
 rect(c,x,y,w,h,gradient(c,x,y,w,h,a,b))
 let state=30612
 const rng=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296
 function stroke(path,color,size){c.strokeStyle=color;c.lineWidth=size;c.stroke(path)}
 for(let j=0;j<55;j++)oval(c,x+w*rng(),y+h*rng(),25+83*rng(),21+31*rng(),j%2?'#fffad91b':'#585d4f10')
 if(!sunset){
  for(let i=0;i<13;i++){
   let X=77+i*64,Y=137+rng()*51
   const mountain=new Path2D('M-62 0L-11 -68Q0 -84 10 -70L66 0Q14 10 -62 0Z')
   c.save();c.translate(X,Y)
   c.fillStyle=dark?'#27233e':'#7ba899';c.fill(mountain)
   poly(c,[-62,0,-7,-66,4,-53,-18,5],dark?'#544166':'#9bba93')
   poly(c,[-33,-39,-8,-71,5,-72,31,-44,15,-46,5,-39,-8,-49,-16,-42],dark?'#745987':'#f6f1d6')
   c.restore()
  }
 }else{
  for(let j=0;j<3;j++){
   const pts=[40,549]
   for(let i=0;i<18;i++)pts.push(37+i*53,286+j*59+rng()*50)
   poly(c,[...pts,886,542],['#c57583','#ab5e7f','#914d77'][j])
  }
  for(let j=0;j<2;j++){
   const lights=[]
   for(let i=0;i<24;i++)lights.push(48+i*36,124+j*21+Math.sin(i*.53-j)*24)
   line(c,lights,ink,2.5)
   for(let i=0;i<lights.length;i+=2){
    const X=lights[i],Y=lights[i+1]
    line(c,[X,Y,X,Y+9],ink,3);oval(c,X,Y+13,10,10,'#fff29a52')
    oval(c,X,Y+13,4,6,[gold,'#ffffd2','#97eed3'][(i+j)%3])
   }
  }
 }
 if(!dark){
  const coast=new Path2D(sunset?'M41 458Q180 398 379 442T690 464T863 420V660H41Z':'M34 564Q147 545 228 570T415 549T601 537T882 570V720H34Z')
  const pool=new Path2D('M42 230Q180 203 192 283T64 369Z')
  const river=new Path2D('M211 75Q328 171 226 256T234 406T169 628')
  const water=sunset?'#8568ac':'#62bbbc'
  if(day){
   const path=d?river:pool
   for(let [size,co] of [[86,'#f3d997'],[59,paper],[48,'#8bdbd0'],[32,water]])stroke(path,co,d?size:size*.4)
   if(!d){c.fillStyle=water;c.fill(pool)}
  }
  for(let [size,co] of [[46,'#f7d699'],[27,paper],[17,'#a6e4d3']])stroke(coast,co,size)
  c.fillStyle=water;c.fill(coast)
  for(let j=0;j<60;j++){
   let X=x+rng()*w,Y=532+rng()*90
   if(c.isPointInPath(coast,X-x,Y-y))line(c,[X,Y,X+4+rng()*14,Y],j%3?'#d5ffff70':'#683f7542',2.8)
  }
 }else{
  const river=new Path2D('M437 75Q465 193 441 323T487 660')
  for(let [size,co] of [[109,'#32244e'],[88,'#3d7399'],[73,'#419ead']])stroke(river,co,size)
  for(let j=0;j<42;j++){
   const X=437+rng()*18,Y=y+rng()*h
   line(c,[X,Y,X+8,Y],j%2?'#92decf':'#7dcab8',3)
  }
 }
 const paths=lines[d].map(route=>{
  const path=new Path2D()
  route.forEach((i,k)=>{
   const [X,Y]=nodes[i]
   if(!k)path.moveTo(X,Y)
   else{
    const [px,py]=nodes[route[k-1]]
    if(Math.abs(X-px)>Math.abs(Y-py))path.bezierCurveTo((X+px)/2,py,(X+px)/2,Y,X,Y)
    else path.bezierCurveTo(px,(py+Y)/2,X,(py+Y)/2,X,Y)
   }
  })
  return path
 })
 for(let [lw,co] of [[18,day?'#c4945a':'#33213e'],[14,day?'#ffda93':'#d68a78'],[5,'#fff6c2']]){
  c.setLineDash(lw===5?[3,13]:[])
  for(let path of paths)stroke(path,co,lw)
 }
 c.setLineDash([])
 if(dark)for(let Y of [238,439]){
  rect(c,396,Y-11,111,24,'#372343',6)
  for(let j=0;j<11;j++)rect(c,399+9.6*j,Y-9,7,20,'#f2b46f',2)
 }
 c.lineWidth=34
 const group=nodes.slice(edges[d],edges[d+1])
 for(let j=0;j<218;j++){
  let X=x+rng()*w,Y=y+rng()*h,k=.4+rng()*.64
  if(group.some(([a,b])=>Math.abs(X-a)<54&&Math.abs(Y-b-4)<57)||paths.some(p=>c.isPointInStroke(p,X-x,Y-y-18*k)||c.isPointInStroke(p,X-x,Y-y-36*k)))continue
  if(day&&(Y>522||!d&&X<217&&Y<395&&Y>210||d&&Math.abs(X-226)<60))continue
  if(dark&&Math.abs(X-455)<62||sunset&&(Y>430||Y<252))continue
  if(j%3===0){
   icon(c,'star',X,Y,.33*k,dark||sunset?'#ffda90':'#fffad3')
   continue
  }
  c.save();c.translate(X,Y);c.scale(k,k)
  oval(c,0,1,15,6,'#39264e21')
  if(dark){
   poly(c,[-10,1,-15,-16,-6,-36,4,-18,6,1],j%2?'#9ab7de':'#ae90d7')
   poly(c,[-6,-36,5,-19,4,-2,-3,-3],j%2?'#6389b3':'#775ba7')
   poly(c,[3,1,4,-14,15,-23,14,-8,9,1],'#bc86cb')
  }else{
   rect(c,-2,-13,5,15,'#936247',2)
   for(let r of [0,-10]){
    poly(c,[-16,r-7,0,r-35,16,r-7,0,r-4],sunset?'#73365f':'#388b65')
    poly(c,[-16,r-7,0,r-35,-2,r-12],sunset?'#db6371':'#75b46a')
   }
  }
  c.restore()
 }
 cached={district:d,map};return map
}
function sideNote(ctx,c,d){
 const s=ctx.state,q=s.show
 if(d===3){
  rect(c,101,480,704,112,'#29213de8',24)
  text(c,q.premiere?'Premiere complete':q.built?'Ready for the premiere':q.started?'Gus’s work order':'Meet Gus at the forge',453,511,25,600,paper,'center')
  ;[[q.lens,'Lost lens'],[q.reel,'Golden reel'],[q.built||s.coal>=5,q.built?'Coal paid':Math.min(s.coal,5)+' / 5 coal']].forEach(([done,label],j)=>{
   const x=234+j*219
   rect(c,x-99,539,198,37,done?'#187765':'#544867',19)
   if(done)icon(c,'tick',x-72,558,.8,gold)
   text(c,label,x+(done?9:0),558,20,150,white,'center')
  })
 }
 if(d===2){
  rect(c,256,544,394,47,'#271f3bd8',24)
  text(c,s.flags.midnight?'Midnight train in service':'The last shift   •   11:59 PM',453,568,21,358,paper,'center')
 }
}
function selector(ctx,c,x,d,u){
 const on=ctx.button(x-31,144,62,62,()=>{
  u.i=(u.i+sites.length+d)%sites.length;ctx.tone(526,.05)
 })
 oval(c,x,175,25,25,on&&!ctx.touch?mint:'#f3f0e8')
 arrow(c,x,175,d,ink)
}
export function travelMap(ctx,c,u,notes){
 const d=districtOf(u.i),s=ctx.state,p=sites[u.i],{x,y,w,h}=area
 frame(ctx,c,'County rail','station')
 tabs(ctx,c,358,46,763,56,district,d,k=>{u.i=edges[k]},20)
 c.save();c.beginPath();c.roundRect(x,y,w,h,27);c.clip()
 c.drawImage(landscape(d),x,y)
 if(d===4){
  c.save();c.translate(x,y)
  ridgeDetails(ctx,c,w,h,(a,b,r,s,fn)=>ctx.button(x+a,y+b,r,s,fn))
  c.restore()
 }
 let nearest=-1,dist=Infinity
 for(let [i,a] of sites.entries()){
  const r=(a.x-s.x)**2+(a.y-s.z)**2
  if(r<dist){nearest=i;dist=r}
 }
 for(let i=edges[d];i<edges[d+1];i++){
  const [X,Y]=nodes[i],name=stations[i][2],active=i===u.i,k=[.74,1.05,.99,1.32,.96][d],t=Y+39*k+14
  const wide=[124,137,148,204,184][d],hover=ctx.button(X-wide/2,Y-52*k-9,wide,t-Y+52*k+29,()=>{
   if(active)ctx.choose()
   else{u.i=i;ctx.tone(530,.06)}
  })&&!ctx.touch
  const lift=active?Math.sin(ctx.time*3.6)*1.8:hover?3:0
  if(active||hover)oval(c,X,Y-2,54*k,54*k,active?'#ffe997':'#fffcdeb0',0,paper,3)
  else oval(c,X,Y+31*k,40*k,10*k,'#40334b33')
  emblem(c,sites[i].id,X,Y-4-lift,k)
  if(d===4)beacon(ctx,c,sites[i].id,X-35*k,Y-30*k)
  const size=d?22:20
  c.font=size+'px Fat,sans-serif'
  const ww=Math.min(wide+1,c.measureText(name).width+22)
  if(active)rect(c,X-ww/2,t-15,ww,30,ink,15)
  txt(c,name,X,t,size,active||d>1?white:ink,'center','Fat',active?0:5,d>1?ink:paper)
  if(i===nearest||s.visits[sites[i].id]){
   const a=X+35*k,b=Y-30*k
   oval(c,a,b,11,11,i===nearest?'#277bd1':pine,0,white,2.2)
   if(i===nearest)oval(c,a,b,4,4,white)
   else icon(c,'tick',a,b,.6,white)
  }
 }
 sideNote(ctx,c,d)
 c.restore()
 surface(c,855,y,349,h,27)
 selector(ctx,c,906,-1,u);selector(ctx,c,1153,1,u)
 text(c,'Stop '+String(u.i+1).padStart(2,'0')+'  /  '+sites.length,1029,175,22,168,stone,'center','Body')
 oval(c,1029,271,59,59,['#ecf5df','#fbefd5','#efe9f8','#ffebe2','#ffe9c6'][d])
 emblem(c,p.id,1029,270,1.12)
 text(c,p.name,1029,366,34,308,ink,'center')
 copy(c,broadcastHint(s,p.id)||!ctx.touch&&notes[p.id]||stations[u.i][3],1029,399,306,121,22,stone,'center')
 action(ctx,c,879,534,301,62,'Travel here',ctx.choose)
 footer(ctx,c,[['W / S','District'],['A / D','Stop'],['Enter','Travel'],['M','Close']],'Choose a stop, then tap Travel here.',true)
}
