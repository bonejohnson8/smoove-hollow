// Both contestants get the same object and deadline. An incorrect
// press sends the chick fluttering away and costs points.
import * as T from 'three'
import {actor} from './actors.js'
import {mat,group,box,cyl,ball,gem,ring,rod,bake,shadow,lights} from './geo.js'
import {txt,panel} from './ui.js'

const tau=Math.PI*2, clamp=x=>Math.min(1,Math.max(0,x))
const cocoa='#4c2936',shell='#fff2cd',sun='#ffcd45',mint='#53e7bf',red='#ff705b'
const oak='#964c32',bark='#6f362d',pine='#c2713c',cut='#ffc37a'
const sides=[-1,1]
function dice(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function cabin(g){
 for(let i=0;i<12;i++){
  for(const k of sides)rod(g,[k*3.625,.2+.36*i,-8.2],[k*3.625,.2+.36*i,-5.554],.216,i%2?bark:oak)
  rod(g,[-4,.308+i*.36,-5.946],[4,.308+i*.36,-5.946],.235,i%2?oak:pine)
 }
 for(const k of sides){
  const x=k*2.412
  box(g,x,1.975,-5.621,1.43,1.568,.142,bark,.056)
  box(g,x,1.975,-5.535,1.195,1.33,.13,'#ffc256')
  box(g,x,2.311,-5.431,1.186,.659,.089,'#ffe289')
  box(g,x,1.95,-5.38,1.301,.086,.093,bark)
  box(g,x,1.962,-5.373,.119,1.441,.094,bark)
  box(g,x,1.16,-5.471,1.621,.164,.432,bark,.046)
  box(g,x,1.159,-5.101,1.638,.172,.251,bark)
  for(let j=0;j<7;j++){
   const xx=x+(j-3)*.199
   gem(g,xx,1.353,-5.075,.18,.178,.184,j%2?'#578646':'#598d41')
   if(j%2)ball(g,xx,1.485,-4.98,.103,.099,.102,j%3?'#fff1a3':'#ff735f',7)
  }
  for(let j=0;j<3;j++)box(g,x+.82*k,1.502+j*.427,-5.653,.342,.389,.136,'#27796b')
 }
 box(g,0,1.37,-5.623,2.287,2.787,.268,bark,.139)
 for(let j=-3;j<4;j++)box(g,j*.269,1.322,-5.44,.257,2.588,.15,j%2?'#236664':'#266e68')
 box(g,0,2.104,-5.31,1.36,.57,.15,'#ffc563',.067)
 for(let x of [-.341,0,.341])box(g,x,2.11,-5.19,.071,.626,.092,'#276561')
 ball(g,.668,1.07,-5.286,.115,.115,.114,sun)
 for(let j=0;j<3;j++)box(g,0,.089+j*.113,-4.489-j*.331,3.2-j*.146,.176,.531,pine,.04)
 box(g,0,3.443,-5.154,4.065,.885,.298,bark,.076)
 box(g,0,3.43,-4.961,3.911,.734,.163,'#953e2c',.067)

 box(g,0,4.185,-5.218,9.046,.311,1.357,bark)
 for(let j=0;j<8;j++)box(g,0,4.391+j*.249,-4.72-j*.433,8.989,.31,.665,j%2?'#257973':'#2f8680').rotation.x=.49
 for(const k of sides)for(let j=0;j<6;j++){
  const x=k*(4.09+j*.653),y=.897+(j%2)*.11,z=-3.43+j*.347
  box(g,x,y*.5,z,.477,y,.201,j%2?pine:'#d89457',.064)
  if(j<5)rod(g,[x,.533,z+.032],[x+k*.784,.533,z+.473],.112,bark)
 }
}
function firewood(g,x,z){
 for(let j=0;j<3;j++)for(let n=0;n<4-j;n++){
  const r=.289,x1=x+.581*(n-(3-j)/2),y=.367+j*.497,z1=z+.15*Math.sin(j*2+n)
  rod(g,[x1,y,z1-1.287],[x1,y,z1],r,j%2?bark:oak)
  rod(g,[x1,y,z1],[x1,y,z1+.021],r*.813,cut)
  rod(g,[x1,y,z1+.023],[x1,y,z1+.031],r*.422,pine)
 }
 shadow(g,x,z-.456,2.1,1.3,.36)
}
function stump(g,x,z){
 shadow(g,x,z,1.511,1.173,.53,.074)
 cyl(g,x,.466,z,.836,.913,.934,oak,16)
 for(let j=0;j<16;j++){
  const a=j*tau/16,u=Math.cos(a),v=Math.sin(a)
  rod(g,[x+.868*u,.037,z+.868*v],[x+.747*u,.91,z+.747*v],.166,j%3?oak:pine,.111)
  if(j%3===0)rod(g,[x+1.054*u,.055,z+1.054*v],[x+.767*u,.481,z+.767*v],.173,bark,.117)
 }
 cyl(g,x,.917,z,.862,.868,.122,bark,16)
 cyl(g,x,.966,z,.788,.782,.061,cut,16)
 for(let r of [.17,.348,.581])ring(g,x,.997,z,r,.014,'#d58548')
}
function woods(scene){
 const g=group(scene),r=dice(547)
 box(g,0,-.313,0,48,.614,36,'#74ae50')
 cyl(g,0,.004,.78,6.92,6.914,.041,'#c68a51',28).scale.z=.71
 cyl(g,0,.025,.78,6.535,6.541,.046,'#edb96c',28).scale.z=.67
 cabin(g)
 for(const k of sides){
  firewood(g,k*5.792,-1.534)
  for(let n=0;n<11;n++){
   const x=k*(4.842+r()*4.54),z=r()*7.666-10.63,h=4.02+r()*5.32
   cyl(g,x,h*.214,z,.211,.419,h*.481,bark)
   for(let i=0;i<3;i++)cyl(g,x,h*(.469+.172*i),z,.086,h*(.262-.045*i),h*.413,['#246355','#308064','#5ca451'][i],8)
  }
  for(let n=0;n<11;n++)gem(g,k*(5.47+r()*2.717),r()*.873,-.418+r()*4.4,1.066,.82,.967,n%2?'#518d39':'#82b440')
  for(let n=0;n<17;n++){
   const x=k*(5.436+r()*1.772),y=.424+r()*.77,z=1.711+r()*2.122
   rod(g,[x,.081,z],[x,y,z],.041,'#409344')
   const c=['#ff7851','#fff7d3','#ffcb21'][n%3]
   for(let j=0;j<5;j++)gem(g,x+.097*Math.cos(j*tau/5),y+.097*Math.sin(j*tau/5),z,.101,.106,.062,c)
   ball(g,x,y,z+.068,.069,.065,.057,'#ffbd36',7)
  }
  for(let n=0;n<5;n++)ball(g,k*(3.88+r()*3.061),.127,6.13+r()*1.973,.96,.44,.79,n%2?'#599a3e':'#75a43a')
  shadow(g,k*4.088,.884,1.351,1.093,.58,.065)
  stump(g,k*2.113,1.476)
 }
 for(let j=0;j<173;j++){
  const a=r()*tau,d=r()*6.13
  gem(g,Math.cos(a)*d,.044,.85+Math.sin(a)*d*.64,.031+.128*r(),.018,.073,['#e4a15a','#ffd18c','#dca060'][j%3])
 }
 // Tufts, blossoms and little blades on the grass.
 for(const k of sides){
  for(let n=0;n<53;n++){
   const x=k*(2.982+4.33*r()),z=4.408+r()*5.031
   for(let j=-1;j<=1;j++){
    const h=.086+r()*.256
    cyl(g,x+.071*j,h*.427,z,.004,.046,h,n%2?'#537f28':'#99b93e',4).rotation.z=-j*.332
   }
   if(n%4===0)ball(g,x,.273,z,.087,.078,.085,n%3?'#ffe682':'#fff2ab',7)
  }
 }
 for(let n=0;n<47;n++){
  const x=(r()-.5)*10,z=-1.113-r()*2.848
  gem(g,x,.049,z,.076+r()*.137,.035,.072,n%3?'#91bb4d':'#699e42')
 }
 for(let n=0;n<3;n++){
  cyl(g,.129*Math.sin(n*3),.064,-3.417+n*.798,1.069,1.068,.097,'#b0a484',9).scale.z=.35
 }
 // Sawdust and the little festoon over both halves of the yard.
 for(let k of sides){
  for(let j=0;j<57;j++){
   let a=r()*tau,d=1.05+r()*1.46
   box(g,k*2.113+d*Math.cos(a),.069,1.476+.739*d*Math.sin(a),.039+r()*.133,.043,.066,j%3?cut:pine).rotation.y=r()*tau
  }
  let last
  for(let j=0;j<13;j++){
   let x=k*(1.27+.528*j),y=3.97-.548*Math.sin(Math.PI*j/12)+.046*j,z=-4.73+.12*j
   let here=[x,y,z]
   if(last)rod(g,last,here,.032,cocoa)
   last=here
   if(j>1)cyl(g,x,y-.191,z,.229,.015,.398,[sun,'#f75f47','#65c68f',shell][j%4],4).rotation.y=.117
  }
 }
 bake(g)
}
function chick(){
 const q=group(null)
 ball(q,0,.424,0,.531,.435,.442,'#ffbe16',14)
 ball(q,0,.816,0,.493,.426,.442,'#ffda3b',14)
 ball(q,0,.369,.256,.353,.298,.206,'#ffedab')
 for(let k of sides){
  ball(q,k*.216,.869,.408,.055,.088,.055,'#301e29')
  ball(q,k*.209,.902,.451,.019,.022,.018,'#ffffff')
  ball(q,k*.327,.731,.344,.086,.047,.056,'#ff8a51')
  ball(q,k*.177,.075,.132,.166,.071,.221,'#ff8127')
  ball(q,k*.481,.488,0,.146,.223,.242,'#ff9f12').rotation.z=k*.48
  ball(q,k*.065,1.191,0,.093,.204,.069,'#ffbd16').rotation.z=-k*.535
 }
 cyl(q,0,.778,.514,.076,.148,.188,'#f67420',5).rotation.x=Math.PI*.5
 return bake(q)
}
function log(gold){
 const q=group(null),color=gold?'#f29218':'#a54c26'
 cyl(q,0,.661,0,.48,.495,1.305,color,12)
 for(let j=0;j<12;j++){
  const a=j*tau/12
  box(q,.464*Math.sin(a),.651,.464*Math.cos(a),.19,1.276,.063,gold?['#ffc934','#f4a111'][j%2]:[bark,pine,oak][j%3]).rotation.y=a
 }
 for(let y of [.165,1.116])cyl(q,0,y,0,.522,.522,.105,gold?'#ffe746':oak,12)
 cyl(q,0,1.323,0,.46,.46,.034,gold?'#fff5a9':cut,12)
 ring(q,0,1.342,0,.303,.023,gold?sun:pine)
 ring(q,0,1.342,0,.137,.018,gold?sun:pine)
 if(gold){
  for(let j=0;j<5;j++){
   const a=j*tau/5
   rod(q,[0,.661,.53],[.364*Math.sin(a),.661+.364*Math.cos(a),.553],.154,'#ffffd2',.006,5)
  }
 }
 return bake(q)
}
function tool(){
 const q=group(null)
 cyl(q,0,.513,0,.063,.07,1.372,pine)
 cyl(q,0,-.134,0,.092,.09,.126,bark)


 box(q,0,1.049,.377,.106,.517,.113,'#ece7de',.039)
 for(let k of sides)ball(q,k*.124,1.153,0,.029,.066,.073,sun)
 bake(q)
 q.hub=box(q,0,1.136,0,.242,.332,.337,'#516172',.043)
 q.trim=box(q,0,1.073,.217,.179,.452,.269,'#8e9db2',.046)
 return q
}
function rankTool(q,best){
 const [base,edge]=best>=30?['#e58a15','#ffd53a']:best>=23?['#7c87ad','#bed6f6']:best>=15?['#99523d','#d7824b']:['#516172','#8e9db2']
 q.hub.material=mat(base);q.trim.material=mat(edge)
}
// A sawn face and a semicircle of bark pivot from the center of each split log.
function halfLog(gold){
 const g=group(null)
 for(let j=0;j<8;j++){
  const a=(j+.5)*Math.PI/8
  box(g,.434*Math.sin(a),0,.434*Math.cos(a),.096,1.282,.198,
   gold?(j%2?sun:'#ff9a22'):(j%2?oak:pine)).rotation.y=a
 }
 box(g,.057,0,0,.123,1.27,.902,gold?'#fff4ad':cut)
 for(let j=0;j<5;j++){
  const x=.041+j*.089
  box(g,x,0,0,.092,1.253,Math.sqrt(.205-x*x)*2,gold?'#fff299':cut)
 }
 return bake(g)
}
function contestant(scene,k){
 const body=actor(k===-1?'theo':'bear')
 body.scale.setScalar(1.219)
 body.position.set(k*4.023,.05,.566)
 body.rotation.y=-k*.804
 scene.add(body)
 const handle=tool()
 body.add(handle)
 handle.position.set(-k*.425,.991,.51)
 const posts=[log(false),log(true),chick()]
 const halves=[0,1].map(g=>sides.map(k=>{
  const half=halfLog(g);scene.add(half);return half
 }))
 const pieces=[]
 for(const o of posts)scene.add(o)
 for(let j=0;j<20;j++){
  const splinter=box(scene,0,0,0,.074,.132,.061,j%2?pine:cut)
  splinter.visible=false;pieces.push(splinter)
 }
 return {k,body,posts,halves,handle,pieces,score:0,swing:2,hit:false,float:0,text:'',color:shell}
}
function pose(p,t,object,age,victor){
 const {body,k,posts,handle,swing}=p
 const bounce=victor?.377*Math.abs(Math.sin(t*6)):0
 const wind=clamp(swing/.127)
 const bird=object===2
 const arc=bird?-.311*Math.sin(Math.PI*clamp(swing/.341)):
  swing<.127?wind*wind:1-clamp((swing-.127)/.41)**.62
 body.tick(t+k*.523,0,k===-1?.37:0,0)
 body.position.y=.05-.11*arc+bounce
 body.rotation.z=k*arc*.095
 body.rotation.y=-k*(.841+.19*arc)
 handle.rotation.x=.33+.068*Math.sin(t*5)+1.44*arc
 handle.rotation.z=k*.26*(1-arc)
 handle.position.y=1.103+.123*(1-arc)
 for(const d of sides){
  body.parts['arm'+d].rotation.x=-.95-.35*(1-arc)+(d===k?.339:0)
  body.parts['arm'+d].rotation.z=-d*.33
 }
 body.parts.head.rotation.x+=.18*arc
 const cracked=p.hit&&swing>.111
 for(let j=0;j<3;j++){
  const o=posts[j]
  o.visible=j===object&&(!cracked||bird)
  if(!o.visible)continue
  const rise=clamp(age/.127)
  const flutter=bird&&p.hit?swing:0
  o.scale.setScalar(.08+.92*rise)
  o.position.set(k*2.113-k*2.141*flutter,1+.124*Math.sin(Math.PI*rise)+
    (bird?.072*Math.abs(Math.sin(5*t)):0)+flutter*4,1.476+flutter)
  o.rotation.z=bird?-.167*Math.sin(5*t+k)-k*flutter:.066*(1-rise)
  o.rotation.y=bird?-.16*k+.16*Math.cos(2*t):0
 }
 for(let g=0;g<2;g++)for(let j=0;j<2;j++){
  const piece=p.halves[g][j],a=swing-.111,d=sides[j]
  piece.visible=p.hit&&object===g&&a>0&&a<.672
  if(!piece.visible)continue
  piece.position.set(k*2.113+d*a*2.484,1.632+a*2.879-a*a*7.91,1.476+a*(j?2.211:-1.74))
  piece.rotation.set(a*3*d,(1-j)*Math.PI+a*1.2,-d*a*4.87)
  piece.scale.setScalar(clamp((.672-a)*5.004))
 }
 for(let j=0;j<p.pieces.length;j++){
  const o=p.pieces[j],a=swing-.101
  o.visible=p.hit&&!bird&&a>0&&a<.602
  if(!o.visible)continue
  const ang=j*2.453,v=1.17+.112*j
  o.position.set(k*2.113+a*v*Math.sin(ang),1.774+a*(1.121+.183*j)-a*a*9.3,1.476+a*v*Math.cos(ang))
  o.rotation.set(j+a*15,a*8,j-a*7)
  o.scale.set(.055,.134,.073).multiplyScalar((1-a/.61)*(j%4===0?1.56:1.15))
 }
}
const count=18
function match(r){
 // The first log is a free read. Every match has the same available score.
 // Spread the chicks over three waves so mashing cannot dodge all the penalties.
 const deck=[0]
 for(let wave=0;wave<3;wave++){
  const batch=wave===0?[0,0,0,1,2]:[0,0,0,1,2,2]
  for(let i=batch.length-1;i>0;i--){
   const j=Math.floor(r()*(i+1)),x=batch[i];batch[i]=batch[j];batch[j]=x
  }
  if(deck.at(-1)===2&&batch[0]===2)batch.reverse()
  deck.push(...batch)
 }
 const missed=deck.map((n,j)=>n===0?j:-1).filter(j=>j>0)[Math.floor(r()*9)]
 let fooled=false
 return deck.map((kind,index)=>{
  const delay=.268+r()*.274,limit=1.253-.61*index/(count-1)
  const reacts=kind===2?(!fooled&&r()<.104):index!==missed
  if(kind===2&&reacts)fooled=true
  return {kind,delay,limit,lou:reacts?.274+r()*.396:Infinity}
 })
}
const resultRank=points=>points>=30?'Gold axe':points>=23?'Silver axe':points>=15?'Bronze axe':'Apprentice'
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-7.1,7.1,3.99375,-3.99375,.1,75)
 scene.background=new T.Color('#ffe7af')
 scene.fog=new T.Fog('#fecc84',27.749,40.32)
 camera.position.set(0,8,22);camera.lookAt(0,1.605,0)
 lights(scene);woods(scene)
 const folks=sides.map(k=>contestant(scene,k)),[you,lou]=folks
 const record=ctx.state.lumber ??= {}
 for(const k of ['plays','wins','best'])record[k]??=0
 rankTool(you.handle,record.best)
 let phase='idle',t=0,index=0,age=0,plan=[],prize=0,newBest=false
 const r=dice((Date.now()^((record.plays+1)*3769))>>>0)
 const tone=(f,d=.1,type='sine',v=.058,end=f,delay=0)=>ctx.tone(f,d,type,v,end,delay)
 const chime=notes=>notes.forEach((n,i)=>tone(n,.172,'triangle',.062,n,.074*i))
 const feedback=(p,text,color)=>{p.float=.555;p.text=text;p.color=color}
 function go(){
  phase='ready';index=0;age=0;plan=match(r)
  for(const p of folks){p.hit=false;p.score=0;p.float=0;p.swing=1}
  chime([330,392,494])
 }
 function finish(){
  phase='done';age=0
  for(const p of folks){p.hit=false;p.float=0;p.swing=1}
  const won=you.score>lou.score
  newBest=you.score>record.best
  record.plays++;if(won)record.wins++
  record.best=Math.max(record.best,you.score)
  rankTool(you.handle,record.best)
  prize=won?(you.score>=30?60:you.score>=24?50:40):
   you.score===0?0:you.score===lou.score?25:you.score>=15?20:10
  record.lastPrize=prize;ctx.state.money+=prize
  ctx.save()
  chime(won?[523,659,784,1047]:[440,392,330])
 }
 function strike(p,object,when){
  p.hit=true;p.swing=0
  if(object===2){
   // A startled flinch and a flyaway replace the chopping animation.
   p.score=Math.max(0,p.score-5);feedback(p,'Oops!  −5',red)
   if(p===you)tone(738,.224,'triangle',.083,161)
  }else{
   const fast=when<=.424,n=(object?3:1)+(fast?1:0)
   p.score+=n
   if(p===you){
    tone(159,.119,'triangle',.154,46,.081)
    tone(fast?786:550,.131,'sine',.079,fast?991:654,.114)
    if(object===1)tone(1210,.139,'sine',.089,1260,.202)
   }else tone(111,.109,'triangle',.085,43,.089)
   feedback(p,(fast?'Quick!  ':'')+'+'+n,object===1?sun:mint)
  }
 }
 function update(dt){
  if(ctx.hit('Escape')){ctx.exit();return}
  t+=dt;age+=dt
  for(const p of folks){p.float-=dt;p.swing+=dt}
  const tap=ctx.hit('Space')
  if(phase==='idle'||phase==='done'){
   if(tap&&age>(phase==='idle'?.119:.474))go()
  }else if(phase==='ready'){
   if(age>=1.031){phase='play';age=0}
  }else if(phase==='play'){
   const q=plan[index]
   if(age>=q.limit){
    phase='between';age=0
    if(!you.hit&&q.kind!==2)feedback(you,'Miss!',red)
   }else{
    if(!you.hit&&tap)strike(you,q.kind,age)
    if(!lou.hit&&age>=q.lou)strike(lou,q.kind,q.lou)
   }
  }else if(phase==='between'&&age>=plan[index].delay){
   if(index===count-1)finish()
   else{
    index++;phase='play';age=0
    for(const p of folks){p.hit=false;p.swing=1}
    if(plan[index].kind===2)tone(951,.071,'sine',.043,1365)
   }
  }
  for(const p of folks){
   const object=phase==='idle'?(p===you?0:2):phase==='play'?plan[index].kind:phase==='done'?2:-1
   pose(p,t,object,phase==='idle'?1:age,phase==='done'&&p.score>(p===you?lou:you).score)
  }
 }
 function draw(c){
  c.save()
  const shade=c.createRadialGradient(640,366,250,640,366,797)
  shade.addColorStop(0,'#53223c00');shade.addColorStop(1,'#501e305d')
  c.fillStyle=shade;c.fillRect(0,0,1280,720)
  const word=(s,x,y,f,col=shell)=>txt(c,s,x,y,f,col,'center','Fat',6,cocoa)
  const action=ctx.touch?'Tap A':'Space',leave=ctx.touch?'X to leave':'Esc to leave'
  const ribbon=(x,y,w,h)=>panel(c,x,y,w,h,cocoa,'#eaa455',19,4)
  const score=(x,name,p,col)=>{
   ribbon(x,24,294,74)
   txt(c,name,x+26,61,32,col,'left')
   txt(c,''+p.score,x+269,61,45,shell,'right')
  }
  if(phase==='idle'){
   word('Chop or Stop',640,72,66,sun)
   word('Theo',286,183,31,mint)
   word('Old Lou',994,183,31,sun)
   word('Chop!',479,267,29,mint)
   word('Wait!',803,267,29,sun)
   ribbon(248,532,784,165)
   txt(c,'Beat Old Lou in 18 rounds',640,561,30,sun)
   txt(c,'Logs +1   •   Gold +3   •   Quick bonus +1   •   Chicks −5',640,598,23,shell,'center','Body')
   txt(c,action+' to start     •     '+leave,640,637,26,mint)
   txt(c,'Best '+record.best+'     •     '+resultRank(record.best)+'     •     '+record.wins+' wins',640,673,21,shell,'center','Body')
  }else{
   score(103,'Theo',you,mint);score(883,'Old Lou',lou,sun)
   word(phase==='done'?'Final score':'Round '+(index+1)+' / '+count,640,72,36)
   for(const p of folks)if(p.float>0)
    word(p.text,640+190*p.k,245+p.float*80,32,p.color)
   if(phase==='done'){
    if(you.score>lou.score){
     for(let i=0;i<44;i++){
      const q=(age*.522+i*.773252)%1
      const x=(i%2?968:35)+(i*121.583)%242+22*Math.sin(11*q+i)
      c.save();c.translate(x,731*q-6);c.rotate(i*.652+q*9)
      c.fillStyle=[sun,'#f78b45',mint,'#fc6380',shell][i%5];c.fillRect(-5,-2,11,5)
      c.restore()
     }
    }
    const title=you.score>lou.score?'You win!':you.score===lou.score?'A tie!':'Old Lou wins!'
    ribbon(455,121,370,187)
    txt(c,title,640,155,39,sun)
    txt(c,resultRank(you.score)+'     •     +'+prize+' scrip',640,201,24,shell)
    txt(c,newBest?'New best!  '+record.best:'Best  '+record.best,640,242,26,mint)
    txt(c,action+' to replay     •     '+leave,640,280,22,shell,'center','Body')
   }else{
    ribbon(300,548,680,140)
    const q=plan[index],live=phase==='play'
    const a=live?(you.hit?(q.kind===2?'He flew away!':'Nice chop!'):['Chop!','Gold log!','Wait!'][q.kind]):phase==='ready'?'Get ready…':'Next up…'
    txt(c,a,640,577,33,live&&q.kind===2?sun:mint)
    panel(c,349,608,582,22,'#301d29','#97604a',11,2)
    if(live){
     const n=clamp(1-age/q.limit)
     c.fillStyle=age<.424?sun:'#4bd8b3';c.beginPath();c.roundRect(353,612,574*n,14,7);c.fill()
    }
    txt(c,action+' to chop    •    Skip chicks    •    '+leave,640,656,23,shell,'center','Body')
   }
  }
  c.restore()
 }
 update(0)
 return {scene,camera,update,draw}
}
