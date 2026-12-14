// Copper Falls • short, replayable freight shifts over three continuous rails.
import * as T from 'three'
import {group,box,ball,cyl,rod,gem,ring,label,bake,shadow,lights} from './geo.js'
import {actor} from './actors.js'
import {txt,panel} from './ui.js'
import {cartPhone} from './cartPhone.js'
const {sqrt,min,max,abs,sin,cos,floor,round,PI,atan}=Math
const TAU=2*PI, W=3.21, END=760,quota=24
const ink='#402237',cream='#fff2cc',gold='#ffca4c',mint='#5dedc1',jade='#126d65'
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
function random(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
const X=d=>8.6*sin(d*.034)+5.9*cos(d*.051+1.2)
const Y=d=>.82*sin(d*.077)+2.84*sin(d*.032-1)+1.65*cos(.051*d)
const yaw=d=>atan((X(d+.5)-X(d-.5)))
const slope=d=>atan(Y(d+.5)-Y(d-.5))
function place(m,d,a=0,h=0){
 m.position.set(X(d)+a,Y(d)+h,-d)
 m.rotation.set(slope(d),-yaw(d),0,'YXZ')
 return m
}
const stone='#473648',copper='#cc7444',bronze='#883d30',cream2='#ffe39b',steel='#686178'
const sections=['Sunset Trestle','Amethyst Cut','Copper Falls']
function layout(seed){
 const r=random(0x9911+seed*393),events=[]
 let last=1,centers=0
 for(let i=0;i<25;i++){
  const d=33+29*i
  let lane=i===0?0:i===1?-1:centers<7&&last&&r()<.45?0:r()<.5?-1:1
  if(i>1&&lane===last)lane=lane?-lane:(r()<.5?-1:1)
  last=lane;if(lane===0)centers++
  const jump=i%5===4
  if(i>0){
   const options=[-1,0,1].filter(j=>j!==lane)
   let row=jump?[-1,0,1]:i<5||r()<.33?[options[r()<.5?1:0]]:options
   events.push({d:d+6,row,kind:'gate',jump})
  }
  for(let j=0;j<3;j++)events.push({d:d+j*6,kind:'coal',lane,lift:jump?(j===1?1.67:.75):0})
 }
 return events.sort((a,b)=>a.d-b.d)
}
function start(seed){
 return {d:0,v:12,events:layout(seed),tracks:0,lane:0,goal:0,elapsed:0,score:0,count:0,chain:0,top:0,hits:0,jump:0,hurt:0,auto:0,last:0,buffer:0,done:false,control:0}
}
function move(p,dt,arrow,tap,emit){
 if(p.done)return
 if(arrow!==p.last){p.auto=0;p.last=arrow}
 if(arrow&&p.auto<=0){
  p.goal=clamp(p.goal+arrow,-1,1);p.auto=.339
 }
 p.auto-=dt
 p.jump=max(0,p.jump-dt)
 p.buffer=tap?.165:max(0,p.buffer-dt)
 if(p.buffer&&!p.jump){p.jump=.849;p.buffer=0;emit('spring')}
 p.hurt=max(0,p.hurt-dt);p.elapsed+=dt
 p.v+=min(1,2.8*dt)*((13.52+8.4*p.d/END)-p.v)
 p.d=min(END,p.d+dt*p.v)
 const z=p.goal-p.lane
 p.control=clamp(z*2,-1,1)
 p.lane+=clamp(z,-dt*6.6,dt*6.6)
 for(let e of p.events){
  if(e.passed)continue
  if(e.d>p.d+.07)break
  if(e.kind==='coal'){
   if(abs(p.lane-e.lane)<.59){
    e.taken=true;p.tracks|=1<<(1+e.lane);p.count++;p.chain++;p.top=max(p.chain,p.top)
    const pts=10*min(3,1+floor((p.chain-1)/8));p.score+=pts
    emit('pickup',pts)
   }else if(p.d-e.d<1.36)continue
   else p.chain=0
  }else if(p.jump>.045&&p.jump<.823){
   if(e.jump){p.score+=40;emit('clear',40)}
  }else if(e.row.some(k=>abs(p.lane-k)<.486)){
   p.hits++;p.hurt=.598;p.chain=0;p.v*=.59
   const loss=min(2,p.count);p.count-=loss
   p.score=max(0,p.score-30)
   emit('bump',loss)
  }
  e.passed=true
 }
 p.done=p.d>=END
}
function reward(p){
 if(!(p.tracks&(p.tracks-1)))return {win:false,coal:0,pay:0}
 const win=p.count>=quota
 return {win,coal:min(10,floor(p.count/4)),pay:min(80,floor(p.score/29)+(win?14:0))}
}
// Paint the distant ridges once. The skyline follows the cart but keeps its compass bearing.
function horizon(scene){
 const g=group(scene)
 let cv=document.createElement('canvas');cv.width=1024;cv.height=512
 let c=cv.getContext('2d'),sky=c.createLinearGradient(0,0,0,512)
 ;[[0,'#5a427d'],[.217,'#aa5b9a'],[.461,'#fa8976'],[.533,'#ffb271'],[.6,'#ffe7ac'],[1,'#ed8c8d']].forEach(([k,col])=>sky.addColorStop(k,col))
 c.fillStyle=sky;c.fillRect(0,0,1024,512)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 g.add(new T.Mesh(new T.SphereGeometry(164,42,32),new T.MeshBasicMaterial({side:T.BackSide,map:tex,fog:false,depthWrite:false})))
 const basic=color=>new T.MeshBasicMaterial({color,fog:false})
 let sun=basic('#fff9bd')
 ball(g,-13,21,-113,10,10,10,sun,32)
 let r=random(26)
 for(let i=0;i<3;i++){
  let mountains=group(g)
  for(let j=0;j<29;j++){
   let radius=105-i*16,h=r()*11+(i===0?21:14)-3*i
   let a=TAU*j/29
   let b=cyl(mountains,cos(a)*radius,-23,sin(a)*radius,3.8,33,(h+19)*1.84,'#ffffff',6)
   b.rotation.z=(r()-.5)*.8
  }
  bake(mountains);mountains.children[0].material=basic(['#e58582','#af6580','#764d76'][i])
 }
 const clouds=group(g)
 for(let j=0;j<17;j++){
  let a=j*TAU/17,x=108*cos(a),z=108*sin(a),y=19+17*r()
  for(let k=-2;k<=2;k++)ball(clouds,x+k*5,y+2.1*cos(k),z,9.25,2.175+r()*1.83,5.7,'#ffd7a0',8)
 }
 bake(clouds);clouds.children[0].material=basic('#ffcca7')
 return g
}
function pine(g,x,y,z,h,r){
 let colors=r()<.53?['#17505a','#247064','#3d9070']:['#393c59','#505379','#697495']
 if(r()<.16)colors=['#933851','#c9524a','#fc8549']
 cyl(g,x,y+h*.25,z,.189,h*.09,h*.5,'#784934',5)
 for(let j=0;j<3;j++)cyl(g,x,y+h*(.47+.22*j),z,.076,h*(.39-.067*j),h*.58,colors[j],6)
}
function trestle(g,d){
 const q=place(group(g),d)
 box(q,0,-.5,0,11.55,.58,.471,bronze)
 for(let j of [-1,1]){
  box(q,4.33*j,-9,0,.58,18,.57,bronze)
  box(q,5.54*j,.41,0,.215,1.95,.21,'#89433d')
  box(q,5.54*j,1.416,0,.262,.2,.25,cream2)
  rod(q,[4.32*j,-.58,0],[1.3*j,-5.73,0],.3,copper)
 }
}
function arch(g,d,tunnel=false){
 const q=place(group(g),d)
 for(let s of [-1,1]){
  box(q,s*5.58,3.11,0,.616,6.73,.584,bronze)
  rod(q,[s*5.58,4.54,0],[s*3.72,6.28,0],.327,copper)
  for(let k of [1,4.44]){
   box(q,s*5.58,k,0,.717,.365,.682,stone)
   box(q,s*5.58,k,.368,.162,.16,.071,cream2)
  }
  if(tunnel){
   box(q,s*4.845,3.63,0,.18,.582,.634,steel)
   box(q,s*4.644,3.66,0,.29,.478,.573,'#ffc06e')
  }
 }
 box(q,0,6.34,0,11.97,.694,.783,copper)
 box(q,0,6.5,0,11.87,.178,.879,bronze)
 if(!tunnel){
  for(let k=-6;k<=6;k++){
   let m=cyl(q,k*.793,5.78+.196*abs(k)/7,0,.305,.015,.541,k%2?'#ffcf57':'#f26055',3)
   m.rotation.y=PI/3
  }
 }
}
// Lateral offsets use the same coordinate as gameplay, ensuring rails, tokens and blockers coincide.
function terrain(scene){
 const chunks=[],foam=[],r=random(313)
 for(let i=-1;i<=33;i++){
  let g=group(scene),d=i*24
  const tunnel=i>=9&&i<19,falls=i>=19
  for(let j=0;j<12;j++){
   const t=d+2*j
   let q=place(group(g),t),a=X(t-1),b=X(t+1),dy=Y(t+1)-Y(t-1)
   // Sleepers remain parallel across the switchyard so tracks never cross.
   q.rotation.y=0
   box(q,0,-.236,0,10.89,.271,.67,j%2?'#975034':'#a85c3b')
   if(j%4===0)trestle(g,t)
   for(let offset of [-5.264,-3.94,-2.48,-.74,.74,2.48,3.94,5.264]){
    const side=abs(offset)>5,h=side?1:.045
    const v=box(g,X(t)+offset,Y(t)+h,-t,side?.152:.16,side?.152:.222,sqrt(4+(b-a)**2+dy**2)+.082,side?'#a14b41':'#957a7e')
    v.rotation.set(atan(dy/2),-atan((b-a)/2),0,'YXZ')
    if(!side){let top=box(g,v.position.x,v.position.y+.112,v.position.z,.175,.048,v.scale.z,'#e1c4a4');top.rotation.copy(v.rotation)}
   }
   if(j%4===0){
    let m=box(g,X(t+4),Y(t+4)-.72,-(t+4),10.45,.31,8.673,tunnel?'#514765':'#6e3937')
    m.rotation.set(slope(t+4),-yaw(t+4),0,'YXZ')
   }
  }
  if(!tunnel){
   for(let s of [-1,1]){
    for(let k=0;k<5;k++){
     let t=d+4.8*k,x=X(t)+(11+r()*8)*s,h=-18+r()*13
     if(falls)h-=3
     if(i===0||i<0)h=-14+r()*6
     let radius=4+r()*3
     cyl(g,x,(h-30)/2,-t,radius,radius*1.46,h+30,k%2?'#a75d58':'#975452',7)
     cyl(g,x,h,-t,radius*1.04,radius,.75,falls?'#528565':'#ab9246',7)
     for(let j=0;j<2;j++)pine(g,x+.053+j*2,h+.29,-t+r()*2,4+7*r(),r)
     if(k%2===0){
      let x2=X(t)+(29+5*r())*s,h2=-4+15*r(),col=falls?'#70485a':'#9b5965'
      cyl(g,x2,(h2-28)/2,-t,8.28,14,h2+28,col,8)
      for(let j=0;j<3;j++)pine(g,x2+4*j-5,h2,-t,7+r()*6,r)
      if(falls&&k===2&&i%2===(s===1?1:0)){
       // A plateau above the trestle pours down into the gorge.
       let xx=X(t)+20*s,h=14+r()*6
       box(g,xx,(h-25)/2,-t,12.4,h+25,12.65,'#7a425a')
       box(g,xx,h,-t,12.48,.74,12.72,'#537c62')
       for(let j=0;j<4;j++){
        let x=xx-s*(6.55+.237*j),z=-t+2.54*j-3.81
        box(g,x+2.925*s,h+.315,z,6.91,.83,2.62,'#7ae1dc')
        box(g,x,(h-21)/2,z,1.093,h+21,2.56,j%2?'#62d1e0':'#45adc9')
        ball(g,x,h+.196,z,.64,.811,1.336,'#d7ffda',7)
        for(let v=0;v<2;v++){
         let q=box(scene,x-.611*s,0,z+v-.67,.182,1+3.72*r(),.292,'#bffbea')
         foam.push({q,h,t,offset:r()})
        }
       }
      }
     }
    }
   }
   box(g,X(d+12),-21,-d-12,89,.82,25,'#3c92ae')
   for(let j=0;j<15;j++)box(g,X(d)+40*r()-20,-20.56,-d-24*r(),.16+3*r(),.043,.13,'#98c7da')
   if(i%3===2&&i<30)arch(g,d+6)
  }else{
   for(let j=0;j<3;j++){
    let t=d+8*j,q=place(group(g),t+4)
    arch(g,t,true)
    box(q,0,9.08,0,22,2.7,14,'#3e2d48')
    box(q,0,-2.82,0,22,2.86,14,'#3a2c46')
    for(let s of [-1,1]){
     box(q,s*10.97,2.79,0,6.5,13.94,14,'#30263e')
     for(let v=0;v<4;v++){
      gem(q,s*(7.55+r()*1.018),-1+2.62*v,0,1.879,2.867,6.059,['#46375c','#523467','#423153','#49365f'][floor(r()*4)])
      let m=cyl(q,s*(6.081+r()*.649),.689,-3+v*1.28,.102,.603,2+r()*3.3,v%2?'#69dae3':'#b571e2',5);m.rotation.z=.3*s
     }
    }
   }
  }
  bake(g)
  chunks.push({g,d})
 }
 for(let [d,txt] of [[216,'AMETHYST CUT'],[456,'COPPER FALLS'],[END,'FINISH']]){
  let q=place(group(scene),d)
  if(d!==216){let g=group(scene);arch(g,d,true);bake(g)}
  label(q,txt,0,5.972,.524,6.039,1.332,cream,d===END?'#9a3034':'#343049')
  if(d===END){
   let p=group(q)
   for(let i=0;i<20;i++)for(let j=0;j<2;j++)box(p,(i-9.5)*.53,4.891-.485*j,0,.53,.486,.125,(i+j)%2?cream:stone)
   bake(p)
  }
 }
 return (d,time)=>{
  for(let chunk of chunks)chunk.g.visible=chunk.d<d+99&&chunk.d>d-41
  for(let o of foam){
   o.q.visible=o.t>d-12&&o.t<d+53
   o.q.position.y=o.h-2-(o.h+17)*((time*.47+o.offset)%1)
  }
 }
}
function wagon(scene){
 const root=group(scene),m=group(root),coach=group(m)
 box(coach,0,.457,0,1.79,.234,2.13,stone,.084)
 for(let i=0;i<3;i++){
  const y=.633+i*.234
  box(coach,0,y,0,1.868+.104*i,.246,2.133+.097*i,i===1?'#d54b29':'#e76329',.072)
 }
 box(coach,0,1.25,0,2.223,.147,2.415,'#743846',.046)
 box(coach,0,1.34,0,2.26,.091,2.42,'#ffc15b',.033)
 box(coach,0,1.388,0,2,.023,2.24,'#3a293f')
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   cyl(coach,i*.801,.393,.755*j,.324,.324,.267,stone,12).rotation.z=PI*.5
   cyl(coach,i*.958,.393,.755*j,.184,.184,.081,'#bb8049',10).rotation.z=PI*.5
   box(coach,.932*i,.877,j*1.125,.165,.816,.13,stone).rotation.x=.194*j
   for(let k of [-1,1])ball(coach,.932*i,.866+k*.206,j*(1.215+k*.036),.053,.059,.052,cream2,6)
  }
 }
 box(coach,0,.877,1.16,1.21,.52,.116,stone,.051)
 box(coach,0,.884,1.225,1.084,.409,.039,'#f3a243')
 for(let j of [-1,0,1])for(let k of [-1,1])box(coach,j*.338+k*.073,.909,1.268,.117,.221,.036,stone).rotation.z=k*.68
 bake(coach)
 const star=actor()
 m.add(star);star.position.set(0,.709,0)
 const rat=actor('rat');rat.scale.setScalar(.815);m.add(rat);rat.position.set(.91,1.368,-.336)
 let blob=group(scene);shadow(blob,0,0,1.44,1.767,.65,.156)
 return (p,t,idle)=>{
  const d=p.d,jump=4*(p.jump/.849)*(1-p.jump/.849),lean=p.control
  place(root,d,p.lane*W,2.268*jump+.094*sin(t*54)*p.hurt+.018*sin(t*33))
  place(blob,d,p.lane*W)
  m.rotation.z=-.164*lean+.076*sin(t*38)*p.hurt+.03*sin(t*9)
  m.rotation.x=jump*(p.jump-.426)
  star.tick(t+.34,.156,clamp(.21+p.count/41),.486*jump)
  star.rotation.y=idle?-.478:PI-.156*lean
  star.position.y=idle?.826:.757+.104*jump
  star.parts.head.rotation.x=-.154+.044*cos(t*6)
  rat.tick(t)
  rat.position.z=idle?.431:-.336;rat.position.x=idle?1.073:.91
  rat.position.y=1.33+.258*jump+.103*abs(sin(t*5.14));rat.rotation.y=idle?-.14:PI+.57*cos(t*1.18)
 }
}
function hazards(scene){
 let token=group(null),bar=group(null)
 const ore=group(token);gem(ore,0,0,0,.531,.47,.467,'#342c46');gem(ore,.067,.235,.12,.38,.247,.228,'#655476')
 ring(token,0,0,0,.641,.108,'#ffba12').rotation.x=0
 ring(token,0,0,.038,.622,.054,'#fff5a3').rotation.x=0
 for(let j of [-1,1]){gem(token,j*.619,-j*.352,.037,.12,.267,.096,'#fff4af')}
 bake(token)
 for(let s of [-1,1]){
  box(bar,s*1.09,.82,0,.274,1.53,.318,stone)
  box(bar,s*1.09,1.611,0,.33,.217,.403,'#ffc63b')
 }
 box(bar,0,.995,0,2.808,.983,.347,'#871f39')
 box(bar,0,1,.17,2.744,.77,.134,'#eb4235')
 for(let j=-3;j<=3;j++)box(bar,j*.376,1,.246,.169,.833,.069,cream).rotation.z=-.424
 bake(bar)
 const list=[]
 function object(template,d,lane,a,e){
  const q=template.clone();place(q,d,W*lane,a)
  scene.add(q);list.push({q,e})
 }
 function setup(p){
  for(let {q} of list)q.removeFromParent()
  list.length=0
  p.events.forEach(e=>{
   if(e.kind==='gate')for(let j of e.row)object(bar,e.d,j,0,e)
   else object(token,e.d,e.lane,1.529+e.lift,e)
  })
 }
 function paint(p,t){
  for(let {e,q} of list){
   const gap=e.d-p.d,gate=e.kind==='gate'
   q.visible=!e.taken&&gap> (gate?-.12:-1.41)&&gap<82
   if(q.visible&&!gate){
    q.position.y=Y(e.d)+1.529+e.lift+.109*sin(t*5+e.d)
    q.rotation.z=.374*sin(t*3+e.d)
    q.rotation.y=-yaw(e.d)+.566*sin(t*4)
   }
  }
 }
 return {setup,paint}
}
function progress(c,p,x,y,w){
 panel(c,x,y,w,13,'#784240',cream,8,2)
 let f=Math.max(11,(w-2)*p.d/END)
 c.fillStyle=mint;c.beginPath();c.roundRect(x+1,y+1,f,11,5.5);c.fill()
 for(let t of [216,456,760]){
  c.beginPath();c.arc(x+w*t/END,y+6,7,0,TAU);c.fillStyle=p.d>t?mint:gold;c.fill()
 }
}
export function create(ctx){
 let stats=ctx.state.cart??={}
 for(let k of ['plays','wins','best','lastPrize','lastCoal','lastScore'])stats[k]??=0
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.067,200)
 const {sun,sky,rim}=lights(scene)
 sun.position.set(8,12,9)
 scene.fog=new T.Fog('#f8ab8e',32,89)
 const dusk=new T.Color('#f8ab8e'),night=new T.Color('#392545')
 const distance=horizon(scene),track=terrain(scene),cart=wagon(scene),items=hazards(scene)
 const lead=new T.PointLight(0xffb35f,38,11,1.48)
 scene.add(lead)
 let state='ready',p=start(stats.plays),t=0,age=0,notice='',life=0,col=cream,fresh=false,won=false
 items.setup(p)
 let view=new T.Vector3(),focus=new T.Vector3()
 let bursts=[]
 const screen=new T.Vector3()
 const tone=(hz,len=.12,end=hz,v=.054,type='triangle',delay=0)=>ctx.tone(hz,len,type,v,end,delay)
 function announce(text,color,duration){notice=text;col=color;life=duration}
 function emit(name,pts){
  if(name==='pickup'||name==='bump'){
   screen.set(X(p.d)+p.lane*W,Y(p.d)+1.61,-p.d-.5).project(camera)
   bursts.push({age:0,x:640*(1+screen.x),y:360*(1-screen.y),hit:name==='bump'})
  }
  if(name==='spring')tone(260,.216,847,.076)
  if(name==='pickup'){
   let f=[523,659,784,988,1047,1175][(p.chain-1)%6]
   tone(f,.174,f*1.012,.066,'sine')
   if(!life||col===gold)announce('+'+pts,gold,.403)
  }
  if(name==='bump'){
   tone(156,.221,47,.135,'sawtooth')
   announce(pts?'Spilled '+pts+'!':'Bump!', '#ff9678',.805)
  }
  if(name==='clear'){
   tone(1047,.174,1318,.062,'sine')
   announce('Clean jump!    +40',mint,.742)
  }
 }
 function finish(){
  const take=reward(p)
  won=take.win;fresh=p.score>stats.best
  stats.plays++;if(won)stats.wins++
  stats.lastScore=p.score;stats.best=max(stats.best,p.score);stats.lastPrize=take.pay;stats.lastCoal=take.coal
  ctx.state.money+=take.pay;ctx.state.coal+=take.coal
  ctx.save();state='results';age=0
  ;(won?[523,659,784,1047]:[587,493,392]).forEach((h,i)=>tone(h,.38,h,.081,'triangle',i*.103))
 }
 function update(dt){
  if(ctx.hit('Escape')||(!ctx.touch&&ctx.pointer?.hit&&ctx.pointer.x<109&&ctx.pointer.y<78)){ctx.exit();return}
  t+=dt;age+=dt;life-=dt
  for(let b of bursts)b.age+=dt
  if(bursts.length&&bursts[0].age>.43)bursts.shift()
  const space=ctx.hit('Space')
  if(state==='ready'||state==='results'){
   if(space&&(state==='ready'||age>.678)){
    if(state==='results'){p=start(stats.plays);items.setup(p)}
    state='run';age=0;life=0
    tone(389,.366,989)
   }
  }else{
   let arrow=Number(!!ctx.held('KeyD'))-Number(!!ctx.held('KeyA'))
   if(ctx.hit('KeyD'))arrow=1
   if(ctx.hit('KeyA'))arrow=-1
   // A second tap changes rail immediately, even if there was no empty frame between touches.
   if(ctx.portrait&&(ctx.hit('KeyA')||ctx.hit('KeyD')))p.auto=0
   const n=max(1,Math.ceil(dt*90))
   for(let j=0;j<n;j++)move(p,dt/n,arrow,space&&j===0,emit)
   if(p.done)finish()
  }
  let d=p.d,idle=state==='ready',mist=clamp(min(d-203,469-d)/21)
  scene.fog.color.copy(dusk).lerp(night,mist)
  scene.fog.near=32-16*mist;scene.fog.far=89-28*mist
  sky.intensity=2.011-mist*.649
  sun.intensity=2.151-1.078*mist
  rim.intensity=1.021+mist*.413
  lead.position.set(X(d)+p.lane*W,Y(d)+2.597,-d-1.763);lead.intensity=6+mist*32
  track(d,t);cart(p,t,idle);items.paint(p,t)
  let wobble=sin(t*68)*p.hurt*.174
  let a=X(d-5.88)+p.lane*.594*W
  if(idle){
   view.set(X(d)-3.18+.204*sin(t*.531),Y(d)+2.702+.106*sin(t*1.197),-d+6.684)
   focus.set(X(d)+.226,Y(d)+2.224,-d)
  }else{
   view.set(a+wobble,Y(d)+4.477+wobble,-d+6.254)
   focus.set(X(d+10)+p.lane*.263*W,Y(d+8)+.513,-d-10.126)
  }
  if(ctx.portrait&&!idle){
   view.set(X(d-6.32)+p.lane*.64*W+wobble,Y(d)+4.68+wobble,-d+7.21)
   focus.set(X(d+9)+p.lane*.31*W,Y(d+8)+(ctx.phoneH<1090?.78:1.67),-d-9.2)
  }
  distance.position.copy(view)
  camera.position.copy(view);camera.lookAt(focus)
  camera.rotateZ(.022*p.control+.024*sin(.03*d))
  camera.aspect=ctx.portrait?720/ctx.phoneH:16/9
  camera.fov=ctx.portrait?(idle?clamp(2*atan(.253/camera.aspect)*180/PI,39,67):clamp(2*atan((.476+p.v*.0018)/camera.aspect)*180/PI,62,103)):idle?49:55+p.v*.173
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function draw(c){
  const touch=ctx.touch
  if(state==='run'&&bursts.length){
   c.save()
   for(let b of bursts){
    const f=clamp(b.age/.43)
    c.globalAlpha=.913*(1-f*f)
    for(let j=0;j<12;j++){
     let a=j*TAU/12+.18,s=(j%2?7:12)*(1-f),r=48+98*(1-(1-f)**2)*(j%2?.69:1)
     const x=b.x+cos(a)*r,y=b.y+sin(a)*r+f*f*51
     c.fillStyle=b.hit?(j%3?'#ef714c':'#35273c'):(j%3?'#ffe670':'#fff7da')
     c.beginPath()
     for(let k=0;k<8;k++){
      let v=a+PI*k/4,scale=s*(k%2?.36:1)
      c.lineTo(x+scale*cos(v),y+scale*sin(v))
     }
     c.closePath();c.fill()
    }
   }
   c.restore()
  }
  if(!touch){panel(c,17,24,90,46,cream,ink,23,3);txt(c,'Esc',62,47,24,ink)}
  if(state==='ready'){
   txt(c,'CART RUN',640,87,87,gold,'center','Title',16,ink)
   panel(c,447,127,386,48,ink,gold,24,3)
   txt(c,'Copper Falls    •    Best '+stats.best,640,151,25,cream)
   panel(c,251,534,778,159,cream,ink,32,5)
   txt(c,touch?'Steer with the pad. Tap A to jump.':'A / D   Switch rails       Space   Jump barricades',640,572,29,ink)
   txt(c,'Collect 24 coal across two or more rails to win!',640,608,23,'#874934','center','Body')
   panel(c,491,637,298,49,jade,ink,24,3)
   txt(c,touch?'Tap A to ride':'Space to ride',640,661,26,cream)
   return
  }
  if(state==='results'){
   c.fillStyle='#2c152f70';c.fillRect(0,0,1280,720)
   if(won){
    c.save()
    for(let j=0;j<50;j++){
     let x=(j*301)%1280+sin(age*1.76+j)*43,y=(j*129+age*(69+53*sin(j)))%780-30
     c.save();c.translate(x,y);c.rotate(j+age*2);c.fillStyle=[gold,mint,'#f87557',cream][j%4];c.fillRect(-5,-7,11,17);c.restore()
    }c.restore()
   }
   panel(c,311,89,658,541,cream,ink,44,6)
   txt(c,won?'Special delivery!':'End of the line',640,156,57,ink)
   txt(c,p.count+' / '+quota+' coal     •     '+(won?'Quota met':!(p.tracks&(p.tracks-1))?'Collect on two rails to get paid':'Try collecting 24'),640,212,28,jade)
   let rows=[['Score',p.score],['Best streak',p.top],['Personal best',stats.best+(fresh?'  ★':'')]]
   rows.forEach(([k,v],i)=>{txt(c,k,389,275+i*52,28,'#824633','left','Body');txt(c,String(v),893,275+i*52,34,ink,'right')})
   panel(c,379,421,522,66,gold,ink,16,3)
   txt(c,'+'+stats.lastPrize+' scrip      +'+stats.lastCoal+' coal',640,454,34,ink)
   txt(c,touch?'Tap A to ride again':'Space to ride again',640,538,31,jade)
   txt(c,touch?'X to leave':'Esc to head back to town',640,586,22,ink,'center','Body');return
  }
  panel(c,125,19,272,64,ink,gold,25,3);txt(c,sections[p.d<216?0:p.d<456?1:2],261,52,27,cream)
  panel(c,421,19,436,64,ink,gold,25,3)
  txt(c,Math.floor(p.d)+' / '+END+' m',640,38,21,cream)
  progress(c,p,447,54,383)
  panel(c,880,19,289,64,ink,gold,25,3)
  txt(c,p.count+' / '+quota+' coal',952,52,24,p.count>=quota?mint:gold)
  txt(c,p.score+' pts',1094,52,24,cream)
  if(p.chain>=3)txt(c,p.chain+' in a row!',1030,113,25,mint,'center','Fat',7,ink)
  if(life>0)txt(c,notice,640,337-39*(1-life),39,col,'center','Fat',8,ink)
  let next=p.events.find(e=>e.kind==='gate'&&!e.passed&&e.d>p.d)
  let warn=next?.jump&&next.d-p.d<p.v*.777&&next.d-p.d>p.v*.01
  if(warn)txt(c,touch?'A    JUMP!':'SPACE    JUMP!',640,234+sin(t*16)*4,46,gold,'center','Title',10,ink)
  if(!touch&&age<8)txt(c,'A / D    Switch rails         Space    Jump',640,681,23,cream,'center','Body',6,ink)
 }
 const portrait=cartPhone(ctx,()=>({p,t,state,stats,life,notice,col,fresh,won,bursts,sections,quota,end:END}))
 return {scene,camera,draw,update,portrait,get mode(){return state},get run(){return p}}
}
