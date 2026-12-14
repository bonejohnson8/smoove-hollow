// Possum Lanes. The ball and pin bases collide in the lane plane with a fixed clock.
import * as T from 'three'
import {group,box,ball,cyl,rod,ring,shadow,bake,label,lights} from './geo.js'
import {actor} from './actors.js'
import {txt,panel} from './ui.js'
import {bowlPhone} from './bowlPhone.js'
const {sin,cos,min,max,abs,sqrt,PI,exp}=Math, D=1/180, LIMIT=2.23, startZ=1.21, headZ=-7.54, runway=startZ-headZ
const clamp=(x,m=-1,M=1)=>max(m,min(M,x)), settleAt=runway/12.25+.945
const pinSpots=[]
for(let r=0;r<4;r++)for(let j=0;j<=r;j++)pinSpots.push([(j-r/2)*1.02,headZ-r*.878])
function pathX(start,aim,spin,f){return start+(aim-start)*f+spin*f*(f-1)}
function launch(firstMask,aim,spin,timing,start=0){
 const v=12.25-abs(timing)*3.95,to=aim+timing*1.43
 const b={x:start,z:startZ,vx:(to-start-spin)*v/runway,vz:-v,spin:2*spin*(v/runway)**2,r:.414,im:.205,gutter:0}
 const p=pinSpots.map(([x,z],i)=>({x,z,vx:0,vz:0,im:1,r:.252,hidden:!firstMask[i],splat:false,tilt:0,axis:0,hop:0}))
 return {b,p,t:0,hit:0}
}
function topple(p,x,z,speed){
 if(p.im<.9||speed<.59||p.splat)return
 p.splat=true;p.axis=Math.atan2(x,z);p.hop=min(.44,speed*.022);p.r=.314
}
function collide(a,b){
 if(a.hidden||b.hidden||a.gutter)return
 let x=b.x-a.x,z=b.z-a.z,d2=x*x+z*z,r=a.r+b.r
 if(d2>=r*r)return
 let d=sqrt(d2)||.0001;x/=d;z/=d
 const w=a.im+b.im, pen=(r-d)*.988/w
 a.x-=pen*x*a.im;a.z-=pen*z*a.im;b.x+=pen*x*b.im;b.z+=pen*z*b.im
 const speed=(a.vx-b.vx)*x+(a.vz-b.vz)*z
 if(speed<=0)return
 const impulse=speed*(a.im<1?1.4:1.57)/w
 a.vx-=impulse*a.im*x;a.vz-=impulse*a.im*z;b.vx+=impulse*b.im*x;b.vz+=impulse*b.im*z
 topple(b,x,z,impulse*b.im);topple(a,-x,-z,impulse*a.im)
}
function step(q){
 let {b,p}=q;q.t+=D
 if(!b.gutter){b.vx+=b.spin*D;b.x+=b.vx*D;if(abs(b.x)>LIMIT)b.gutter=Math.sign(b.x)}
 if(b.gutter){b.x+=(b.gutter*2.68-b.x)*.112;b.vx=0}
 b.z+=b.vz*D
 for(let a of p)if(!a.hidden){
  let f=exp(-D*(a.splat?2.47:10.5));a.vx*=f;a.vz*=f
  a.x+=D*a.vx;a.z+=D*a.vz
  if(abs(a.x)>2.146){
   if(abs(a.x)>LIMIT+.49){a.vx*=-.62;a.x=Math.sign(a.x)*(LIMIT+.48)}
   topple(a,a.x,0,3)
  }
  if(a.z<=-11.29){a.z=-11.29;a.vz*=(-.34);topple(a,.4,-1,4)}
  if(a.splat)a.tilt=min(1,a.tilt+D*5.5)
  collide(b,a)
 }
 for(let j=0;j<10;j++)for(let k=j+1;k<10;k++)if(p[j].splat||p[k].splat)collide(p[j],p[k])
 q.hit=0
 for(const a of p)if(a.splat)q.hit++
}
const revive=()=>Array(10).fill(true)
function bossRoll(mask,frame,roll,rand){
 const standing=pinSpots.filter((v,i)=>mask[i]);let aim=0
 if(roll&&standing.length)aim=.91*standing.reduce((a,v)=>a+v[0],0)/standing.length
 let hook=(rand()-.5)*2.41
 return [aim,(roll?.58:1)*hook,(rand()-.5)*[1.67,1.48,1.32][frame],-.25]
}
function points(n,throws){return n===10?n+(throws===1?2:1):n}
// END RULES
const wood='#b86236',red='#de4140',sea='#25aea0',lemon='#ffcf52',paper='#fff1cf',sky='#99ffe3'
function alley(scene){
 const base=group(scene),ruby='#a43149',laneY=.007
 box(base,0,7.461,-4,34,.3,25,'#2b2137')
 box(base,0,-.69,-.8,38,.6,31,'#332138')
 box(base,0,3.6,-12.7,39,9,.5,'#38213e')
 for(let i=0;i<33;i++){
  let x=(i-16)*1.135
  box(base,x,3.69,-12.39,1.108,7.65,.144,i%2?'#633050':'#502b46')
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)box(base,s*8,3.26+.53*j,-12.2,17,.526,.05,[red,'#fa8036',lemon][j])
  box(base,s*11,6.14,-12.09,24,.132,.12,'#ffd271')
  for(let j=0;j<4;j++){
   let y=5.55,z=2.77-3.72*j
   for(let k=0;k<2;k++)box(base,s*(3.01+5.81*k),y,z,2.32,.21,.773,'#bd5550',.08)
   box(base,s*3.01,y-.131,z,1.944,.11,.573,'#ffe8ae')
   for(let k of [-1,1])rod(base,[s*3.01+.699*k,y,z],[s*3.01+.699*k,7.4,z],.035,'#ae8669')
  }
 }
 for(let i=-1;i<=1;i++){
  let X=i*9.18
  const board=group(base,X,0,0)
  box(board,0,-.187,-3.848,4.76,.34,18.08,'#ac603c')
  for(let j=-9;j<=9;j++){
   let x=j*.248
   box(board,x,-.017,-3.901,.245,.034,18.21,['#e8a458','#f5be6e','#edb366','#f4bc75','#f8ce79','#e9a568','#f8ca76'][(j+9)%7])
   for(let k=0;k<5;k++){
    const z=3.17-k*3.12-1.529*sin(j*32)
    box(board,x,.0013,z,.24,.002,.021,'#cc884b')
    box(board,x+.086,.001,z+.283,.013,.002,.472,'#d89556')
   }
  }
  box(board,0,laneY,2.043,4.7,.008,.066,'#733e37')
  for(let j=-3;j<=3;j++){
   for(let k of [-1,1])box(board,j*.487+.043*k,laneY,-1.842+.298*abs(j),.048,.008,.243,'#784332').rotation.y=k*.439
   cyl(board,j*.596,laneY,.241,.047,.047,.01,'#793331')
  }
  for(let s of [-1,1]){
   box(board,s*2.656,-.295,-3.91,.65,.253,18.21,'#49324c')
   for(let k of [-1,1])box(board,s*2.656+.234*k,-.144,-3.865,.178,.051,18.26,'#705672').rotation.z=k*.494
   box(board,s*3.01,.021,-3.906,.158,.234,18.282,ruby,.04)
   box(board,s*3.01,.15,-3.906,.076,.039,18.282,'#ffca49')
   box(board,s*3.814,-.16,-3.894,1.514,.25,18.24,'#453255')
   for(let k=0;k<24;k++)box(board,s*3.705,-.026,4.92-.776*k,.234,.014,.234,k%2?'#dc9a47':'#50caba').rotation.y=.78
  }
  box(board,0,.312,-12.174,5.897,2.14,.245,'#241c31')
  box(board,0,1.82,-12.065,6.24,.57,.26,'#d34c46',.115)
  for(let k=-5;k<=5;k++)ball(board,.514*k,1.84,-11.901,.063,.063,.047,paper)
  for(let s of [-1,1]){
   box(board,s*3.062,.778,-11.976,.304,1.784,.499,'#cb5946',.081)
   box(board,s*3.062,.8,-11.7,.151,1.195,.082,'#ffb454',.031)
  }
  box(board,0,2.253,-11.978,1.022,.774,.181,'#ffba52',.123)
  box(board,0,2.278,-11.845,.863,.609,.1,'#322040',.081)
  label(board,'0'+(2+i),0,2.274,-11.763,.76,.521,'#fff6c5')
  if(i){
   for(const [x,z] of pinSpots)pin(board,x,z,false)
   for(let h=0;h<3;h++){
    let frame=group(board,0,3.75,-12)
    frame.rotation.z=h===0?0:PI*.33*h
    box(frame,0,.0,.105,.105,1.8,.11,'#fff2a2')
   }
  }
 }
 box(base,0,3.839,-11.931,9.7,2.196,.334,'#30203c',.23)
 box(base,0,3.852,-11.724,9.39,1.981,.176,'#41cfc1',.214)
 box(base,0,3.86,-11.596,9.127,1.734,.147,'#542649',.197)
 label(base,'Possum Lanes',0,3.773,-11.413,7.7,1.34,'#ce3b60')
 label(base,'Possum Lanes',0,3.855,-11.362,7.67,1.337,'#fff1a1')
 for(const s of [-1,1]){
  box(base,4.088*s,3.83,-11.474,.361,.361,.051,paper).rotation.z=PI/4
  const rack=group(base,4.18*s,0,1.64)
  for(let j of [-1,1])box(rack,j*.524,.29,0,.144,.61,.618,wood,.033)
  for(let k of [-1,1])box(rack,0,.484,.263*k,1.192,.161,.128,'#cc7242',.05)
  for(let k=0;k<3;k++)ball(rack,(k-1)*.393,.661,0,.216,.216,.216,[sea,ruby,lemon][k],14)
 }
 bake(base)
}
function pin(parent,x,z,animated=true){
 const p=group(parent,x,0,z),cream='#fffaf1'
 const shape=[[0,.151],[.056,.182],[.248,.253],[.374,.249],[.627,.122],[.684,.118],[.723,.117],[.781,.112],[.849,.149],[.945,.157],[1.02,.109],[1.055,.014]]
 for(let i=0;i<shape.length-1;i++){
  let [a,r]=shape[i],[b,s]=shape[i+1]
  cyl(p,0,(a+b)/2,0,s,r,b-a,i===4||i===6?red:cream,12)
 }
 if(animated)bake(p);return p
}
function trophyBall(scene,color){
 const g=group(scene)
 ball(g,0,0,0,.414,.414,.414,color,22)
 for(let k=0;k<3;k++){
  let a=(k-1)*.23+.211,y=k===1?.325:.192
  ball(g,sin(a)*.353,y,sqrt(.404*.404-y*y)*cos(a),.053,.054,.053,'#342039')
 }
 ring(g,0,-.101,0,.402,.011,'#fbe19a')
 ring(g,0,-.14,0,.39,.008,'#fbe19a')
 ball(g,-.144,.283,.265,.049,.048,.034,'#fff6cd')
 return bake(g)
}
function materials(scene){
 const dark=new T.MeshBasicMaterial({color:'#7f3e35'})
 const light=new T.MeshBasicMaterial({color:'#28e1cd'})
 const guide=group(scene)
 const dots=Array.from({length:20},(_,i)=>cyl(guide,0,.025,0,.078,.075,.016,i%2?dark:light))
 const cursor=ring(guide,0,.03,0,.316,.052,light)
 const trail=shadow(scene,0,startZ,.619,.521,.39)
 const rolls=[trophyBall(scene,'#178f9b'),trophyBall(scene,'#b43362')]
 const pins=pinSpots.map(([x,z])=>({mesh:pin(scene,x,z),shade:shadow(scene,x,z,.393,.292,.32)}))
 const actors=['theo','boss'].map((name,i)=>{
  const a=actor(name),s=i?1:-1;scene.add(a)
  a.position.set(s*3.35,.017,2.48)
  shadow(scene,s*3.35,2.42,.82,.6,.49,.022)
  return a
 })
 return {guide,dots,cursor,trail,rolls,pins,actors}
}

export function create(ctx) {
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,16/9,.08,95)
 const C=ctx.state,stats=C.bowling??={}
 for(const field of ['plays','best','wins','strikes','lastPrize'])stats[field]??=0
 scene.background=new T.Color('#412139')
 lights(scene)
 alley(scene)
 const m=materials(scene)
 let frame,who,roll,mask,shots,pointsNow,strikes,aim,spin,phase,elapsed,needle,toss,total,pinsDown,caption,carry,cameraT,flash,prize,bossError,isStrike
 let seed=((C.day|0)*5131943+(stats.plays|0)*106701+301)>>>0
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const settleCamera=new T.Vector3()
 const portrait=bowlPhone(ctx,camera,()=>({phase,who,shots,frame,roll,total,pointsNow,stats,aim,spin,needle,elapsed,caption,pinsDown,prize,cameraT,flash,toss}), (lane,hook)=>{
  if(lane!==null)aim=lane
  if(hook!==null)spin=hook
 })
 const chime=(hz,tm=.081,vol=.082,pitch=1,wait=0,shape='triangle')=>ctx.tone(hz,tm,shape,vol,hz*pitch,wait)
 function prepare(){
  phase=who?'boss':'aim';elapsed=0;needle=-.9;toss=null;caption='';isStrike=false
  mask=roll?mask:revive()
  if(who)[aim,spin,bossError]=bossRoll(mask,frame,roll,random)
  else{aim=roll?0:.201;spin=0}
  for(let i=0;i<10;i++){
   let a=m.pins[i];a.shade.visible=a.mesh.visible=mask[i]
   a.mesh.position.set(pinSpots[i][0],0,pinSpots[i][1]);a.mesh.rotation.set(0,0,0)
   a.shade.position.set(pinSpots[i][0],.012,pinSpots[i][1])
  }
 }
 function reset(){
  frame=who=roll=strikes=pointsNow=elapsed=flash=cameraT=pinsDown=0
  shots=[[],[]];total=[0,0];prepare()
 }
 function fire(error){
  phase='roll';elapsed=0;flash=0;pinsDown=0;carry=0
  const fixedError=who?error:Math.sign(error)*max(0,abs(error)-.185)*1.315
  toss=launch(mask,aim,spin,fixedError,who?-.25:.196)
  if(!who)caption=abs(error)<.187?'Sweet spot!':error<0?'Pulled left':'Pulled right'
  chime(172,.147,.108,.322);chime(118,.281,.089,.47,.103)
 }
 function knock(){
  phase='stop';elapsed=0
  const add=toss.hit
  pointsNow+=add
  mask=toss.p.map(p=>!p.hidden&&!p.splat)
  isStrike=pointsNow===10&&!roll
  if(!who&&isStrike)strikes++
  const value=points(pointsNow,roll+1)
  const label=isStrike?'Strike!':pointsNow===10?'Spare!':add?add+' down':toss.b.gutter?'Gutter ball':'Miss!'
  caption=label+(pointsNow===10?'  +'+value:'')
  if(pointsNow===10){
   for(let i=0;i<4;i++)chime([392,494,587,784][i],.167,.074,1,i*.065)
  }else if(!add){chime(280,.31,.091,.5)}
  if(pointsNow===10||roll){shots[who].push(value);total[who]+=value}
 }
 function finish(){
  phase='done';elapsed=0
  const won=total[0]>total[1],tied=total[0]===total[1]
  prize=(won?75+(stats.wins?0:45):tied?35:15)+strikes*5
  stats.plays++;stats.strikes+=strikes;if(won)stats.wins++
  stats.lastPrize=prize;stats.best=max(stats.best,total[0]);C.money+=prize;ctx.save()
  for(let j=0;j<5;j++)chime((won?[330,392,494,587,784]:[392,370,330,294,262])[j],.164,.073,1,j*.121)
 }
 function next(){
  if(pointsNow<10&&!roll){roll=1;prepare();return}
  if(who===1&&frame===2){finish();return}
  frame+=who;who=1-who;roll=pointsNow=0;prepare()
 }
 function update(dt){
  const ptr=ctx.pointer
  if(ctx.hit('Escape')||(!ctx.touch&&ptr?.hit&&ptr.x<107&&ptr.y>105&&ptr.y<157)){ctx.exit();return}
  const speed=who&&phase!=='done'?1.47:1
  elapsed+=dt*speed
  if(phase==='done'){
   if(elapsed>.7&&ctx.hit('Space'))reset()
  }else if(phase==='aim'){
   let horizontal=Number(!!ctx.held('KeyD'))-Number(!!ctx.held('KeyA'))
   let bend=Number(!!ctx.held('KeyW'))-Number(!!ctx.held('KeyS'))
   aim=clamp(aim+2.13*dt*horizontal,-2.097,2.097)
   spin=clamp(spin+dt*2.054*bend,-2.5,2.5)
   if(ctx.portrait)portrait.input()
   needle=sin(elapsed*3.711-.964)
   if(ctx.hit('Space')&&elapsed>.100)fire(needle)
  }else if(phase==='boss'){
   if(elapsed>.78)fire(bossError)
  }else if(phase==='roll'){
   carry+=dt*speed
   while(carry>=D&&toss.t<settleAt){step(toss);carry-=D}
   if(toss.hit>pinsDown){
    flash=1
    let n=min(3,toss.hit-pinsDown)
    for(let i=0;i<n;i++){
     const f=496+((pinsDown+i)*59)%380
     chime(f,.053,.092,.63,i*.017);chime(f*.547,.074,.087,.527,.012+i*.019)
    }
    pinsDown=toss.hit
   }
   if(toss.t>=settleAt)knock()
  }else if(phase==='stop'&&elapsed>(pointsNow===10?.985:.725))next()
  flash=max(0,flash-dt*6.9)
  paint(dt)
 }
 function paint(dt){
  const time=ctx.time,go=phase==='roll'||phase==='stop'
  let u=go?clamp(toss.t*1.032,0,1):0
  let desired=u*u*(3-2*u)
  cameraT+=(desired-cameraT)*(1-exp(-dt*(go?14:8)))
  if(cameraT<.001)cameraT=0
  let t=cameraT
  const follow=go?.336*clamp(toss.b.x,-2,2)*t:0
  camera.position.set(follow,3.49+.13*t+.039*sin(107*time)*flash,8.866-11.882*t)
  settleCamera.set(follow*.54,.94-.448*t,-1.64-7.05*t)
  camera.lookAt(settleCamera)
  const b=go?toss.b:null
  let x=b?b.x:who?-.25:.196,z=b?b.z:startZ,y=b&&b.gutter?.262:.414
  const seen=z> -11.84&&phase!=='done'
  for(let id of [0,1]){
   const t=m.actors[id],own=who===id&&phase!=='done'
   const celebrate=own&&phase==='stop'&&isStrike
   const push=own&&go?min(1,toss.t*2.878):0
   const lively=celebrate?abs(sin(time*11))*.386:own&&phase==='aim'?.032*cos(8*time):0
   t.position.y=lively-.038
   t.rotation.y=(id?-1:1)*(.561+(own?.315:.013)+push*.91)
   t.tick(time+id,0,0,celebrate?.5:push)
   let sphere=m.rolls[id];sphere.visible=id===who&&seen
   if(sphere.visible){
    sphere.position.set(x,y,z)
    sphere.rotation.set((z-startZ)*2.42,0,-x*.85)
   }
  }
  m.trail.visible=seen;m.trail.position.set(x,.017,z)
  m.guide.visible=phase==='aim'
  if(m.guide.visible){
   for(let j=0;j<m.dots.length;j++){
    let d=m.dots[j],f=(j+1+((time*3)%1))*.047
    d.position.set(pathX(.196,aim,spin,f),.023,startZ-f*runway)
    d.scale.y=.017
   }
   m.cursor.position.set(aim,.027,headZ+.203)
  }
  if(go)for(let i=0;i<10;i++){
    let a=toss.p[i],o=m.pins[i]
    if(a.hidden)continue
    let r=a.tilt
    o.mesh.position.set(a.x,.24*r+sin(PI*r)*a.hop,a.z)
    o.mesh.rotation.set(PI*r*.495,a.axis,0,'YXZ')
    o.shade.position.set(a.x,.016,a.z)
  }
 }
 const ink='#412434',amber='#ffde72',milk='#fff7d9'
 function scores(c,i){
  const x=i?848:106,y=26,bg=i?'#a63750':'#157f7c'
  panel(c,x,y,326,75,bg,ink,17,4)
  txt(c,i?'Boss':'Theo',x+51,y+37,30,milk)
  for(let j=0;j<3;j++){
   const marked=frame===j&&who===i&&phase!=='done'
   const q=shots[i][j]??(marked&&pointsNow?pointsNow:'–')
   panel(c,x+98+51*j,y+13,46,44,marked?amber:'#fff1c8',ink,10,2)
   txt(c,q,x+121+51*j,y+37,26,ink)
  }
  const partial=who===i&&shots[i].length===frame?pointsNow:0
  txt(c,total[i]+partial,x+284,y+37,40,amber,'center','Fat',5,ink)
 }
 function draw(c){
  scores(c,0);scores(c,1)
  if(!ctx.touch){panel(c,13,110,90,42,ink,amber,13,2);txt(c,'Esc  Exit',58,132,21,paper)}
  if(phase==='done'){
   const win=total[0]>total[1],tie=total[0]===total[1]
   c.save();c.fillStyle='#2c172869';c.fillRect(0,121,1280,599);c.restore()
   panel(c,294,192,692,349,milk,ink,31,6)
   txt(c,win?'You beat the boss!':tie?'A dead heat!':'Boss takes it!',640,252,50,ink)
   txt(c,total[0]+'  –  '+total[1],640,328,78,amber,'center','Fat',7,ink)
   txt(c,'+'+prize+' scrip     •     Best  '+stats.best+' / 36',640,396,33,'#167062')
   txt(c,win?'“Beginner’s luck. Back to the mine.”':tie?'“This never happened.”':'“Unacceptable.”',640,459,26,ink,'center','Body')
   txt(c,ctx.touch?'Action to bowl again   •   Back to town':'Space to bowl again   •   Esc to leave',640,596,28,milk,'center','Fat',6,ink)
   return
  }
  const top=who?'Boss roll':'Your roll',left=who?857:115
  panel(c,left,96,308,44,ink,'#ffcc72',15,3)
  txt(c,'Frame '+(frame+1)+'/3   •   '+top+' '+(roll+1),left+154,118,24,milk)
  if(phase==='aim'){
   const n=ctx.touch?'Action':'Space'
   panel(c,857,96,308,44,ink,amber,15,3)
   txt(c,'Strike  12    •    Spare  11',1011,118,23,milk)
   panel(c,282,554,716,143,ink,'#ffc35d',26,4)
   txt(c,n+' in the green to roll',640,578,26,milk)
   panel(c,364,603,552,26,'#de5e57',ink,15,1)
   panel(c,502,603,276,26,'#f9b643',ink,0,0)
   panel(c,591,602,98,28,'#35c68e',ink,0,0)
   const px=640+263*needle
   panel(c,px-7,595,14,42,'#fffde0',ink,6,2)
   let tag=abs(spin)<.1?'Straight':(spin>0?'Right ':'Left ')+roundPct(spin)+'%'
   txt(c,(ctx.touch?'Left / right':'A / D')+'  Aim     •     '+(ctx.touch?'Up / down':'W / S')+'  Spin     •     '+tag,640,664,25,milk,'center','Body')
  }else{
   let mes=phase==='boss'?'The boss lines up…':caption||'Here it comes…'
   if(phase==='roll'&&!who&&elapsed>.51)mes=pinsDown?pinsDown+' down':toss.b.gutter?'Gutter!':'Rolling…'
   panel(c,408,566,464,85,ink,'#ffc35d',30,4)
   txt(c,mes,640,610,39,milk)
   if(phase==='stop'&&pointsNow===10)for(let i=0;i<26;i++){
    let x=640+sin(i*2.399)*(137+277*elapsed),y=387+cos(i*1.7)*41-(i%8)*77*elapsed+208*elapsed*elapsed
    if(y>543&&abs(x-640)<244)continue
    c.save();c.translate(x,y);c.rotate(elapsed*7+i);c.fillStyle=[lemon,sky,paper,'#ff7881'][i%4];c.fillRect(-6,-8,12,16);c.restore()
   }
  }
 }
 function roundPct(v){return Math.round(abs(v)*40)}
 reset();paint(0)
 return {scene,camera,draw,update,portrait}
}
