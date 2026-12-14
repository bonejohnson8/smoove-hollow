import * as T from 'three'
import {group,box,cyl,rod,gem,ball,ring,bake,shadow,lights} from './geo.js'
import {actor} from './actors.js'
import {txt,panel} from './ui.js'

// Each column exchanges adjacent lanes. 'B' contains two independent points.
// Matching digits share the same mechanical lever in the last three yards.
export function buildYards(){return [
 ['First whistle','10','0','1',0,20],
 ['The milk run','120','01','12',0,25],
 ['Coal shuffle','120','1010','1234',1,30],
 ['Fourth shift','0231','012','123',1,35],
 ['Cinder twist','3012','01B1B','1234567',6,40],
 ['Double duty','3120','B1B1','123145',18,45],
 ['High trestle','3201','B1B1B','12314536',18,50],
 ['The midnight special','2310','B1B1B1','123415637',34,60],
].map(([name,order,plan,wiring,start,reward])=>{
 const count=Math.max(...wiring),cols=[]
 let index=0
 for(let col of plan)cols.push((col==='B'?[0,2]:[+col]).map(row=>({row,lever:+wiring[index++]-1})))
 const target=Array.from(order,Number)
 const solutions=[]
 for(let mask=0;mask<1<<count;mask++){
  const ends=routes({target,cols},mask)
  if(target.every((t,j)=>ends[t].at(-1)===j))solutions.push(mask)
 }
 return {name,target,cols,count,start,reward,solutions,par:nearest(solutions,start).n}
})}
function nearest(solutions,mask){
 let n=Infinity,diff=0
 for(const target of solutions){
  const d=target^mask,bits=d.toString(2).split('1').length-1
  if(bits<n){n=bits;diff=d}
 }
 return {n,diff}
}
function routes(yard,bits){
 return yard.target.map((_,i)=>{
  const route=[i]
  for(const col of yard.cols){
   for(const {row,lever} of col)if(bits&(1<<lever)){
    if(i===row)i++
    else if(i===row+1)i--
   }
   route.push(i)
  }
  return route
 })
}
const ink='#392234',cream='#fff1cd',gold='#ffca51',brass='#f1ae51',bronze='#995431',slate='#363249'
const colors=['#ff595c','#45bdff','#ffd23a','#5ce4a9']
const enamel=['#e83744','#2186d9','#ffab16','#10b484']
const PX=50,PZ=37.5,PY=Math.sqrt(PX*PX-PZ*PZ),rail=.2,extent=6.45,from=-8.6,to=8.67
const sx=x=>640+x*PX,sy=(z,y=rail)=>360+z*PZ-y*PY
const TAU=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x))
const ease=t=>t*t*(3-2*t)
function train(parent,i){
 const t=group(parent),m=group(t),paint=enamel[i],trim=colors[i],dark='#28253e'
 t.name='freight-engine-'+i
 shadow(t,0,0,1.75,1,.7,-.16)
 box(m,0,.47,0,2.27,.21,1.04,dark,.06)
 box(m,0,.61,0,2.36,.12,1.12,brass,.04)
 // Hand-painted cab and wraparound roof.
 box(m,-.62,1.01,0,.95,.85,.94,paint,.09)
 for(let s of [-1,1]){
  for(let x of [-.82,-.42]){
   box(m,x,1.11,s*.48,.33,.46,.052,brass,.04)
   box(m,x,1.11,s*.5,.24,.36,.038,'#392e4d',.04)
   box(m,x,1.15,s*.526,.17,.18,.025,'#ffe68f')
  }
  box(m,-.12,1.14,s*.24,.055,.36,.31,'#ffdfa1')
 }
 box(m,-.63,1.5,0,1.22,.16,1.21,dark,.08)
 box(m,-.63,1.58,0,1.18,.14,1.17,paint,.06)
 box(m,-.63,1.66,0,.94,.04,.93,trim,.02)
 rod(m,[-.15,.93,0],[1,.93,0],.42,paint,.42,14)
 for(let x of [.01,.83])rod(m,[x,.93,0],[x+.08,.93,0],.436,brass,.436,14)
 rod(m,[.96,.93,0],[1.11,.93,0],.39,dark,.385,14)
 rod(m,[1.1,.93,0],[1.19,.93,0],.24,brass,.2,14)
 ball(m,1.2,.94,0,.1,.169,.169,'#fff5aa')
 cyl(m,.73,1.5,0,.23,.14,.52,dark)
 cyl(m,.73,1.76,0,.26,.26,.12,brass)
 cyl(m,.73,1.83,0,.19,.19,.04,dark)
 ball(m,.17,1.33,0,.16,.19,.16,'#ffe187')
 for(let s of [-1,1]){
  for(let x of [-.77,-.07,.66]){
   rod(m,[x,.29,.37*s],[x,.29,.6*s],.31,dark,.31,12)
   rod(m,[x,.29,.6*s],[x,.29,.64*s],.232,paint,.232,12)
   rod(m,[x,.29,.64*s],[x,.29,.68*s],.096,brass)
  }
  box(m,-.04,.32,s*.69,1.55,.079,.06,'#ffe5ac')
  box(m,1.12,.29,s*.43,.22,.21,.19,paint,.04)
 }
 bake(m)
 return {t,m}
}
function yardScenery(scene){
 const g=group(scene)
 box(g,0,-2,0,34,1,36,'#282135')
 // Rosy coal seams and scattered crystals outside the platform.
 for(let j=0;j<36;j++)for(let sign of [-1,1]){
  const x=j<22?(j-10.5)*1.35:sign*(12.82+.46*Math.sin(47*j))
  const z=j<22?sign*(9.4+.6*Math.cos(4*j)):(j-28)*1.27
  gem(g,x,-.55,z,1.6,1.1+Math.cos(j)*.38,1.47,['#484259','#51465e','#433e55'][j%3])
  if(j%4===2)for(let p=-1;p<=1;p++){
   cyl(g,x+p*.29,.36,z+p*.21,.19,.285,1-Math.abs(p)*.28,p?'#6873aa':'#59b2ba',5).rotation.z=-p*.28
   cyl(g,x+p*.43,1.05-Math.abs(p)*.16,z+p*.21,0,.19,.41,p?'#989aea':'#89e5cf',5).rotation.z=-p*.28
  }
 }
 for(let sign of [-1,1]){
  const x=11.86*sign
  rod(g,[x,-.04,-9],[x,-.04,9],.31,bronze)
  for(let z=-9;z<=9;z+=1.6)rod(g,[x,-.04,z],[x,-.04,z+.14],.375,brass)
  rod(g,[-12,0,7.1*sign],[12,0,7.1*sign],.43,'#a75837')
  for(let x=-11.5;x<=11.5;x+=1.5)rod(g,[x,.02,7.1*sign],[x+.11,.02,7.1*sign],.477,brass)
  // Wall lamps and high-pressure tanks.
  for(let k of [-1,1]){
   const z=6.96*k
   cyl(g,x,-.3,z,1.04,1.12,2.2,slate,14)
   cyl(g,x,.68,z,.95,1.03,.34,bronze,14)
   ring(g,x,.82,z,.87,.08,brass)
   cyl(g,x,1.11,z,.33,.4,.6,'#ffca51')
   cyl(g,x,1.5,z,.08,.61,.36,bronze)
   ball(g,x,1.73,z,.11,.14,.11,brass)
  }
 }
 box(g,0,-.67,-.29,23.15,1,13.03,ink,.21)
 box(g,0,-.33,-.29,23.1,.18,13,brass,.09)
 box(g,0,-.2,-.29,22.85,.25,12.8,'#985635',.11)
 for(let i=0;i<21;i++){
  const x=(i-10)*1.06
  box(g,x,-.073,-.29,1.055,.14,12.28,['#885141','#7f493c','#844b3b','#89513f'][i%4],.031)
  for(let s of [-1,1])cyl(g,x,.003,-.29+s*5.85,.057,.064,.026,brass,6)
 }
 box(g,0,-.06,-.29,14.34,.16,11.08,'#382e44',.1)
 box(g,0,.028,-.29,14.09,.035,10.88,'#524656')
 for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++)
  cyl(g,i,.053,j-.29,.024,.024,.02,'#887285',6)
 for(let k of [-1,1]){
  for(let v of [-1,1])box(g,7.08*k,.035,-.29+v*4.97,.08,.09,.84,brass)
  for(let i=0;i<7;i++){
   let x=-8.65+i*2.88,z=k<0?-6.19:5.69
   box(g,x,.12,z,2.71,.23,.27,'#60353a',.06)
   box(g,x,.25,z,2.66,.05,.2,'#d58b45')
   box(g,x-1.4,.22,z,.23,.47,.42,bronze,.05)
   ball(g,x-1.4,.49,z,.15,.175,.15,'#ffe182')
  }
 }
 // A little signal platform for the night crew.
 box(g,-11.47,.37,1.16,2.9,.3,3.16,ink,.12)
 for(let k=0;k<6;k++)box(g,-11.47,.54,-.1+k*.52,2.89,.22,.51,k%2?'#b86e40':'#c7794a',.035)
 box(g,-11.47,.45,2.76,2.93,.22,.11,brass)
 for(let k of [-12.55,-10.34]){
  cyl(g,k,.85,2.62,.067,.088,.54,bronze)
  ball(g,k,1.16,2.62,.108,.13,.108,brass)
 }
 rod(g,[-12.55,1.04,2.62],[-10.34,1.04,2.62],.062,brass)
 // Strands of lights at the far edge of the cavern.
 for(let side of [-1,1]){
  let last
  for(let i=0;i<17;i++){
   const p=[side*(.02+i*.715),1.88-1.25*Math.sin(i*Math.PI/16),-6.58]
   if(last)rod(g,last,p,.038,ink)
   last=p
   cyl(g,p[0],p[1]-.08,p[2],.08,.1,.16,bronze)
   ball(g,p[0],p[1]-.24,p[2],.119,.156,.12,['#ffda7d','#ffad78','#fff19c'][i%3])
  }
 }
 bake(g)
}
function cog(scene,x,z,r){
 const g=group(scene,x,.07,z)
 ring(g,0,0,0,r*.865,r*.128,'#916043')
 for(let i=0;i<12;i++){
  const a=i*TAU/12
  const tooth=box(g,r*Math.sin(a),0,r*Math.cos(a),r*.235,.15,r*.24,'#ba7942')
  tooth.rotation.y=a
  if(i%3===0)rod(g,[0,0,0],[r*.82*Math.sin(a),0,r*.82*Math.cos(a)],.092,bronze)
 }
 cyl(g,0,0,0,r*.28,r*.42,.26,'#b27c46',8)
 cyl(g,0,.17,0,r*.17,r*.17,.14,brass,6)
 return bake(g)
}
function rails(g,x0,x1,z0,z1){
 const dx=x1-x0,dz=z1-z0
 const at=(u,r,y)=>{
  const a=Math.atan2(dz*6*u*(1-u),dx)
  return [x0+u*dx-Math.sin(a)*r,y,z0+ease(u)*dz+Math.cos(a)*r]
 }
 const count=Math.ceil(Math.hypot(dx,dz)/.55)
 for(let i=0;i<count;i++){
  const u=(i+.5)/count,[x,y,z]=at(u,0,.096)
  const t=box(g,x,y,z,.188,.082,1.25,i%2?'#9a6350':'#ae7354')
  t.rotation.y=-Math.atan2(dz*6*u*(1-u),dx)
 }
 for(let r of [-.4,.4]){
  const n=dz?14:1
  for(let i=0;i<n;i++)rod(g,at(i/n,r,.165),at((i+1)/n,r,.165),.071,'#dcc2a4',.071,6)
 }
}
function disc(c,x,y,r,fill,border=ink,w=3){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()
 if(border&&w){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
}
function badge(c,x,y,i,size){
 c.save();c.translate(x,y);c.scale(size,size)
 disc(c,0,0,1.05,colors[i],ink,.15)
 disc(c,0,0,.91,colors[i],cream,.077)
 c.beginPath()
 if(i===0){
  c.moveTo(0,.56);c.bezierCurveTo(-1,.03,-.45,-.78,0,-.31);c.bezierCurveTo(.45,-.78,1,.03,0,.56)
 }else if(i===1){
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5,r=j%2?.32:.63
   c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
  }
 }else if(i===2){
  c.moveTo(0,-.61);c.lineTo(.5,0);c.lineTo(0,.61);c.lineTo(-.5,0)
 }else c.arc(0,0,.44,0,TAU)
 c.closePath();c.fillStyle=ink;c.fill();c.restore()
}
function check(c,x,y){
 disc(c,x,y,14,'#23966f',ink,2.8)
 c.beginPath();c.moveTo(x-6,y);c.lineTo(x-1,y+5);c.lineTo(x+7,y-5)
 c.strokeStyle=cream;c.lineWidth=4;c.lineJoin='round';c.lineCap='round';c.stroke()
}

export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-12.8,12.8,7.2,-7.2,.1,100)
 camera.position.set(0,30*PZ/PX,30*PY/PX);camera.lookAt(0,0,0)
 scene.background=new T.Color('#292035')
 lights(scene)
 yardScenery(scene)
 const trains=colors.map((_,i)=>train(scene,i))
 const dispatcher=actor('pup'),helper=actor('rat')
 scene.add(dispatcher,helper)
 dispatcher.position.set(-10.74,.652,.92);dispatcher.rotation.y=.55;dispatcher.scale.setScalar(1.03)
 helper.position.set(-11.97,.652,1.57);helper.rotation.y=.57;helper.scale.setScalar(1.48)
 shadow(scene,-10.74,.92,1,.74,.44,.663)
 shadow(scene,-11.97,1.57,.92,.64,.44,.663)
 const state=ctx.state,s=state.freight??={},yards=buildYards()
 if(!Array.isArray(s.best))s.best=[]
 const solved=()=>yards.reduce((n,_,i)=>n+(Number.isInteger(s.best[i])&&s.best[i]>0?1:0),0)
 s.solved=solved()
 let index,yard,bits,flips,matches,paths,points,mode,clock,selected,replay,alarm,failures,paid
 let width,half,rows,floor,gears,smoke=[],nextPuff=[],particles=[]
 const travel=3.1,lag=.66
 function locate(i,x){
  const r=paths[i]
  if(x<=-half)return [rows[i],0]
  if(x>=half)return [rows[r.at(-1)],0]
  const t=(x+half)/width,k=Math.min(yard.cols.length-1,Math.floor(t)),u=t-k
  const z=rows[r[k]],dz=rows[r[k+1]]-z
  return [z+dz*ease(u),-Math.atan2(dz*6*u*(1-u),width)]
 }
 function track(){
  for(let p of points){
   p.straight.visible=!(bits&(1<<p.lever))
   p.cross.visible=!p.straight.visible
  }
  paths=routes(yard,bits)
  matches=paths.filter((r,i)=>yard.target[r.at(-1)]===i).length
 }
 function load(level){
  index=s.level=level;yard=yards[index];bits=yard.start
  flips=0;mode='plan';clock=0;selected=0;alarm=failures=paid=0;replay=false
  smoke=[];particles=[];points=[];nextPuff=[0,0,0,0]
  if(floor){
   floor.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})
   scene.remove(floor)
  }
  floor=group(scene)
  gears=yard.target.length===2?[
   cog(floor,-5.61,-4.55,.87),cog(floor,-4.21,-4.13,.52),
   cog(floor,5.69,3.88,.86),cog(floor,4.29,4.05,.52)
  ]:[]
  const lines=group(floor),n=yard.target.length
  width=Math.min(4.65,2*extent/yard.cols.length);half=width*yard.cols.length/2
  rows=yard.target.map((_,i)=>(i-(n-1)/2)*[0,0,4.64,3.62,2.66][n]-.28)
  trains.forEach(({t},i)=>{t.visible=i<n})
  for(const [i,z] of rows.entries()){
   rails(lines,-9.86,-half,z,z);rails(lines,half,10.52,z,z)
   for(let x of [-9.94,10.57]){
    box(lines,x,.31,z,.21,.42,1.32,ink,.035)
    box(lines,x,.59,z,.29,.21,1.48,bronze,.04)
    for(let a of [-1,1])box(lines,x,.68,z+a*.46,.32,.09,.26,gold)
   }
   const color=enamel[yard.target[i]]
   box(lines,10.68,.51,z,.97,.47,1.43,color,.09)
   box(lines,10.68,.94,z,1.08,.58,1.51,ink,.13)
   box(lines,10.68,1.19,z,1.21,.21,1.63,color,.08)
   for(const side of [-1,1]){
    box(lines,8.77,.1,z+side*.91,2.6,.16,.23,ink,.047)
    box(lines,8.77,.19,z+side*.91,2.48,.04,.134,color)
   }
  }
  yard.cols.forEach((col,j)=>{
   const x=-half+width*j
   rows.forEach((z,k)=>{
    if(!col.some(p=>p.row===k||p.row+1===k))rails(lines,x,x+width,z,z)
   })
   for(const {row,lever} of col){
    const a=rows[row],b=rows[row+1],z=(a+b)/2
    const straight=group(floor),cross=group(floor)
    for(let r of [a,b]){
     rails(straight,x,x+width,r,r)
     rails(cross,x,x+width,r,r===a?b:a)
    }
    bake(straight);bake(cross)
    const X=x+width/2
    cyl(lines,X,.108,z,.72,.75,.08,'#392638',16)
    ring(lines,X,.157,z,.656,.046,bronze)
    points.push({lever,straight,cross,x:sx(X),y:sy(z),pulse:0})
   }
  })
  for(let p of points)p.paired=points.some(q=>p!==q&&p.lever===q.lever)
  bake(lines);track()
 }
 load(Number.isInteger(s.level)&&s.level>=0&&s.level<=s.solved&&s.level<yards.length?s.level:Math.min(s.solved,yards.length-1))
 function ringBell(f,time=0){
  ctx.tone(f,.21,'sine',.066,f,time);ctx.tone(f*2.01,.13,'sine',.024,f*2,time)
 }
 function flip(i){
  bits^=1<<i;flips++;alarm=0
  for(const p of points)if(p.lever===i)p.pulse=.22
  ctx.tone(215,.058,'triangle',.12,74)
  ctx.tone(421,.046,'triangle',.095,310,.044)
  track()
  if(matches===rows.length){ringBell(784,.06);ringBell(988,.18)}
 }
 function send(){
  if(matches!==rows.length){
   alarm=2.8;failures++
   ctx.tone(275,.22,'triangle',.085,155)
   return
  }
  mode='ride';clock=0
  ctx.tone(595,.47,'triangle',.06,785)
  ctx.tone(771,.48,'sine',.056,1047)
 }
 function finish(){
  mode='win';clock=0
  paid=s.best[index]?5:yard.reward
  s.best[index]=Math.min(s.best[index]||Infinity,flips)
  s.solved=solved();s.level=Math.min(index+1,yards.length-1)
  state.money+=paid
  ctx.save()
  ;[523,659,784,1046].forEach((f,i)=>ringBell(f,i*.085))
 }
 function spray(x,y,i){
  for(let j=0;j<21;j++)particles.push({x,y,vx:Math.cos(j*2.4)*(70+j*6),vy:-60-(j*47%175),life:1,color:[cream,gold,colors[i]][j%3]})
 }
 function needsHint(){return failures>=2||flips>=yard.par+5}
 const mouse=ctx.pointer
 const near=(x,y,r)=>Math.hypot(mouse.x-x,mouse.y-y)<r
 const inside=(x,y,w,h)=>mouse.x>=x&&mouse.x<=x+w&&mouse.y>=y&&mouse.y<=y+h
 const dispatch=()=>inside(818,602,204,76)
 const back=()=>!ctx.touch&&inside(15,16,82,56)
 const hover=p=>near(p.x,p.y,43)
 function input(){
  const tap=mouse.hit,act=!tap&&ctx.hit('Space')
  if(ctx.hit('Escape')||(tap&&back()))return ctx.exit()
  if(mode==='ride')return
  const left=ctx.hit('KeyA'),right=ctx.hit('KeyD')
  if(mode==='win'){
   if(clock<.35)return
   if(left||right)replay=!replay
   if(tap){
    if(inside(329,554,245,72))replay=true
    else if(inside(589,554,362,72))replay=false
    else return
   }
   if(tap||act)load(replay?index:(index+1)%yards.length)
   return
  }
  if(tap){
   if(dispatch())return send()
   const p=points.find(hover)
   if(p){selected=p.lever;flip(selected)}
   return
  }
  if(left||right){
   selected=(selected+(right?1:yard.count))%(yard.count+1)
   ctx.tone(442,.045,'sine',.05,566)
  }
  if(ctx.hit('KeyW'))selected=0
  if(ctx.hit('KeyS'))selected=yard.count
  if(act){if(selected===yard.count)send();else flip(selected)}
 }
 function update(dt){
  input()
  clock+=dt;alarm=Math.max(0,alarm-dt)
  for(let p of points)p.pulse=Math.max(0,p.pulse-dt)
  const t=ctx.time
  const done=mode==='win',moving=mode==='ride'
  if(moving&&Math.floor(clock/.28)>Math.floor((clock-dt)/.28)){
   ctx.tone(183,.092,'triangle',.039,55)
   ctx.tone(285,.083,'triangle',.026,77,.082)
  }
  dispatcher.tick(t,done?.28:0,0,moving||done?.5+.45*Math.sin(t*7):0)
  helper.tick(2*t)
  helper.position.y=.652+(done?.34*Math.abs(Math.sin(6*t)):0)
  for(let [i,gear] of gears.entries())gear.rotation.y=(i%2?-1.65:1)*(.28*t+(moving?clock:0))
  for(let i=0;i<rows.length;i++){
   const {t:train,m}=trains[i]
   const time=clock-lag*i,u=done?1:moving?clamp(time/travel):0
   const x=from+(to-from)*u,[z,a]=locate(i,x)
   train.position.set(x,rail,z)
   train.rotation.y=a
   const rolling=u>0&&u<1
   m.position.y=rolling?.038*Math.abs(Math.sin(time*25)):.011*Math.sin(t*4+i)
   m.rotation.z=rolling?.014*Math.sin(time*24):0
   if(moving&&time-dt<travel&&time>=travel){
    spray(sx(to),sy(z,.72),i);ringBell([523,659,784,988][i])
   }
   nextPuff[i]-=dt
   if(nextPuff[i]<=0){
    const f=x+.73*Math.cos(a),d=z-.73*Math.sin(a)
    smoke.push({x:sx(f),y:sy(d,2.1),life:0,v:rolling?46:18})
    nextPuff[i]=rolling?.105:.73+i*.051
   }
  }
  for(const p of smoke){p.life+=dt*1.25;p.x-=dt*p.v;p.y-=dt*42}
  smoke=smoke.filter(p=>p.life<1)
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=390*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0)
  if(moving&&clock>travel+(rows.length-1)*lag+.27)finish()
 }
 function draw(c){
  c.save()
  const ready=matches===rows.length,t=ctx.time
  for(let i=0;i<rows.length;i++){
   const z=rows[i]
   if(mode==='plan'){
    // Follow the rails with colored running lights before launching.
    for(let j=0;j<35;j++){
     const x=-7.14+((j+t*2.4)%35)*.423,[h,a]=locate(i,x)
     c.save();c.translate(sx(x),sy(h));c.rotate(-a)
     if(j%5===1){
      c.beginPath();c.moveTo(-5,-6);c.lineTo(6,0);c.lineTo(-5,6);c.closePath()
      c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=3;c.stroke()
      c.fillStyle=colors[i];c.fill()
     }else disc(c,0,0,4.25,colors[i],ink,1.7)
     c.restore()
    }
   }
   const match=paths[yard.target[i]].at(-1)===i
   const x=sx(10.55),y=sy(z,.94)
   badge(c,x+(alarm>2.27&&!match?Math.sin(t*54)*4:0),y,yard.target[i],26)
   if(match&&(mode!=='ride'||clock>travel+lag*yard.target[i]))check(c,x-23,y+20)
   const {position,rotation}=trains[i].t
   badge(c,sx(position.x-.62*Math.cos(rotation.y)),sy(position.z+.62*Math.sin(rotation.y),1.69),i,18)
  }
  if(mode==='plan'){
   const mask=needsHint()?nearest(yard.solutions,bits).diff:0
   for(let p of points){
    let active=p.lever===selected||hover(p),glow=(mask&-mask)===(1<<p.lever)
    let r=25+Math.sin(Math.PI*p.pulse/.22)*5
    if(active||glow){
     disc(c,p.x,p.y,r+5+Math.sin(t*5)*1.5,glow?'#aef9aa':cream,ink,3)
    }
    disc(c,p.x,p.y+2,r+1,ink)
    disc(c,p.x,p.y,r,p.paired?'#eba3ff':active?gold:'#ffe8a9')
    disc(c,p.x,p.y,r-5,'transparent',p.paired?'#915488':'#c2813c',1.8)
    txt(c,p.lever+1,p.x,p.y+1,27,ink)
   }
  }
  for(const p of smoke){
   c.globalAlpha=.76*(1-p.life);disc(c,p.x+3*Math.sin(7*p.life),p.y,3+p.life*12,'#ffedda',null)
  }
  c.globalAlpha=1
  // Brass plates stay clear of the sound switch and the mobile thumb pads.
  if(!ctx.touch){
   panel(c,17,18,77,52,cream,ink,14)
   txt(c,'Esc',55,45,25,ink)
  }
  panel(c,108,15,312,64,'#512f35',ink,18)
  for(let x of [125,403])disc(c,x,47,5,brass,ink,2)
  txt(c,'Midnight Freight',264,49,33,cream)
  panel(c,437,15,437,64,cream,ink,18)
  panel(c,447,24,82,45,'#28796d',ink,11,3)
  txt(c,(index+1)+' / '+yards.length,488,48,24,cream)
  txt(c,yard.name,698,49,29,ink)
  panel(c,891,15,274,64,'#512f35',ink,18)
  txt(c,flips+(flips===1?' flip':' flips'),957,48,26,cream)
  txt(c,'Par '+yard.par,1095,48,26,gold)
  disc(c,1029,47,4,brass,null)
  if(mode==='plan'){
   const linked=points.some(p=>p.paired)
   panel(c,253,598,546,85,cream,ink,20)
   let subtitle='Match each train to its stop on the right.'
   if(ready)subtitle='All lined up! Send the trains.'
   else if(needsHint())subtitle='Try the switch with the green ring.'
   else if(alarm>0)subtitle='Check the unmarked stops and try again.'
   else if(!index)subtitle='Flip switch 1 to match the trains to their stops.'
   else if(linked)subtitle='Pink switches with the same number move together.'
   txt(c,subtitle,526,625,linked&&!ready&&alarm<=0?22:24,ink)
   const keys=ctx.touch?'Tap a switch to flip it. Tap Send to depart.':ready?'Down to select Send   •   Space to depart':'Arrows to select   •   Space to flip or send'
   txt(c,keys,526,659,21,'#805541','center','Body')
   const active=selected===yard.count||dispatch()
   panel(c,818,602,204,76,ready?'#249875':'#573644',active?gold:ink,21,active?6:4)
   txt(c,'Send',881,641,33,cream)
   panel(c,934,618,75,44,ready?cream:gold,ink,14,3)
   txt(c,matches+'/'+rows.length,971,641,24,ink)
  }else if(mode==='ride'){
   panel(c,436,605,408,64,'#442d3a',ink,18)
   txt(c,'All aboard!',640,640,32,cream)
   for(let x of [466,814])disc(c,x,637,7,Math.cos(t*11)>0?gold:'#cc7342',ink,2)
  }else{
   const perfect=flips===yard.par,last=index===yards.length-1
   panel(c,329,494,622,140,'#522d36',ink,21)
   txt(c,last?'All eight yards!':perfect?'Perfect run!':'Freight delivered!',486,527,30,cream)
   txt(c,'+'+paid+' scrip',737,527,28,gold)
   txt(c,'Best '+s.best[index],873,527,23,cream)
   panel(c,339,556,227,65,cream,replay?gold:ink,15,replay?5:3)
   txt(c,'Replay',451,590,28,ink)
   panel(c,586,556,354,65,'#258e7a',replay?ink:gold,15,replay?3:5)
   txt(c,index+1<yards.length?'Next yard':'Back to yard 1',762,590,28,cream)
   if(!ctx.touch)txt(c,'Arrows to choose   •   Space to continue',640,667,22,cream,'center','Body',5,ink)
  }
  for(let p of particles){
   c.save();c.globalAlpha=clamp(3*p.life);c.translate(p.x,p.y);c.rotate(p.life*10)
   c.fillStyle=p.color;c.fillRect(-4,-2,8,5);c.restore()
  }
  c.restore()
 }
 return {scene,camera,update,draw,get mode(){return mode},get matched(){return matches}}
}
