import * as T from 'three'
import {group,box,ball,gem,cyl,rod,ring,shadow,bake,label,lights} from './geo.js'
import {actor} from './actors.js'
import {txt} from './ui.js'
import {rect,oval,line,poly} from './painter.js'
import {shade,mark} from './touchart.js'
import {ink,milk,gold,jade,mist,glass,slate,control,ticking,stars,top} from './cabinetHud.js'

// Half a dozen cogs and a borrowed ore cart. Open late on Sunset Square.
// Simulate the catches separately from the cabinet and audio for repeatable runs.
const {abs,hypot,min,max,sin,cos,PI,exp,sqrt,floor,round}=Math
const dt=1/120,goal=18,duration=24,rim=1.802,bound=7.13,gravity=16.8
const clamp=(n,a,b)=>max(a,min(n,b))
const speed=14.8
function shift(seed=1){
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const schedule=[]
 // Each hopper tosses its own fan of kernels. Give the first two away.
 let last=0,t=.22
 for(let i=0;t<duration-1.45;i++){
  let butter=i>0&&i%6===4,coal=i>0&&i%8===6&&!butter
  let aim=i===0?0:i===1?(rand()>.5?1:-1)*2.27:clamp(last+(rand()<.51?-1:1)*(2.7+rand()*4.04),-6.69,6.69)
  if(abs(aim-last)<1.47)aim*=.321
  if(i>1&&abs(aim)<2.5&&i%5!==3)aim=(last>0?-1:1)*(2.998+rand()*1.84)
  if(i===4)aim=-4.127
  let hopper=clamp(round(aim/4.6+(rand()-.5)*1.18),-1,1),x=hopper*4.64
  if(i<2)hopper=x=0
  const y=6.748,vy=2.77+rand()*1.21
  const flight=(vy+sqrt(vy**2+2*gravity*(y-rim)))/gravity
  // Occasional deliberate bank against the rail.
  let dest=aim
  if(abs(aim)>4.9&&rand()<.55)dest=Math.sign(aim)*2*bound-aim
  schedule.push({x,y,aim,hopper,vy,vx:(dest-x)/flight,flight,at:t,spin:(rand()-.5)*9,kind:butter?3:coal?0:1,age:0,bounced:false})
  if(!coal)last=aim
  t+=i<3?1.063:t<16?.696:.443
 }
 return {x:0,v:0,anchor:0,park:0,time:0,target:null,score:0,caught:0,combo:0,best:0,missed:0,goal,done:false,schedule,pieces:[],index:0}
}
function step(g,dir,emit){
 if(g.done)return
 g.time+=dt
 let want=dir*speed
 if(g.target!=null)want=clamp((g.target-g.x)*10,-speed,speed)
 const bias=dir||g.target!=null?15:21
 g.v+=(want-g.v)*(1-exp(-dt*bias));g.x+=g.v*dt
 if(abs(g.x)>bound){g.x=Math.sign(g.x)*bound;g.v*=-.29}
 if(abs(g.x-g.anchor)>1.81){g.park=0;g.anchor=g.x}
 else g.park+=dt
 if(g.time>=duration-1e-7){g.done=true;g.time=duration;return}
 if(g.index<g.schedule.length&&g.time>=g.schedule[g.index].at){
  const p=g.schedule[g.index++]
  // Slide the next toss away from a parked cart. Every incoming piece
  // still follows its launch arc and gets an honest landing marker.
  if(g.park>1.81&&g.score>=5&&p.kind&&abs(p.aim-g.x)<3.39){
   p.aim=g.x>0?-3.172:3.172
   p.vx=(p.aim-p.x)/p.flight
  }
  g.pieces.push(p);emit('pop',p)
 }
 for(let j=g.pieces.length-1;j>=0;j--){
  const p=g.pieces[j],h=p.y
  p.age+=dt;p.x+=dt*p.vx;p.y+=dt*(p.vy-.5*gravity*dt);p.vy-=gravity*dt
  if(abs(p.x)>bound){p.x=Math.sign(p.x)*(2*bound-abs(p.x));p.vx*=-1}
  if(h>=rim&&p.y<rim){
   let buffer=g.time>14&&g.score<goal?.37:0
   const radius=p.kind===0?1.129:1.86+buffer+min(.24,abs(g.v)*.018)
   if(abs(g.x-p.x)<radius){
    g.pieces.splice(j,1)
    if(p.kind){
     g.caught++;g.score+=p.kind;g.best=max(g.best,++g.combo)
     emit('catch',p)
    }else{g.combo=0;emit('coal',p)}
    continue
   }
  }
  if(p.y<.29){
   if(!p.bounced&&p.kind){
    p.bounced=true;p.y=.29;p.vy=8.53;p.vx=clamp((p.x>0?1:-1)*abs(p.vx)*.58,-3.4,3.4)
    emit('bounce',p)
   }else{
    if(p.kind){g.missed++;g.combo=0}
    g.pieces.splice(j,1)
   }
  }
 }
}
function prize(g){
 // A customer pays when the order is filled. No unattended farming.
 return g.score>=goal?min(55,g.score+floor(g.best/3)+7):0
}

// Art direction. Lacquered cherry, speckled enamel, brushed brass.
const cream='#fff1cc'
const cherry=0xd62c3c,red=0xf03f3a,wine=0x7a2535,mahogany=0x703238,plum=0x33253e
const brass=0xf29438,butter=0xffce5a,ivory=0xffecc0,mint=0x81ddd1,turquoise=0x248b90,teal=0x165264
const both=[-1,1],tau=PI*2
function disc(p,x,y,z,r,d,c,n=28){rod(p,[x,y,z-d*.5],[x,y,z+d*.5],r,c,r,n)}
function bevel(p,x,y,z,r,t,c){ring(p,x,y,z,r,t,c).rotation.x=0}
function star(p,x,y,z,r,c){
 let points=[]
 for(let i=0;i<10;i++){
  const h=i%2?r*.45:r
  points.push(new T.Vector2(h*sin(i*PI/5),h*cos(i*PI/5)))
 }
 const path=new T.Shape(points),geo=new T.ExtrudeGeometry(path,{depth:.034,bevelEnabled:false})
 const obj=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));obj.position.set(x,y,z);p.add(obj)
 return obj
}
function bulb(p,x,y,z,r=.065){ball(p,x,y,z,r,r,r,0xffed9f,7)}
function glow(p){
 bake(p)
 for(let o of p.children)if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true})
}
function face(p,y,z,r=1){
 for(let d of both){
  ball(p,d*.128*r,y,z,.046*r,.064*r,.037*r,plum,10)
  ball(p,d*.128*r-.012*r,y+.026*r,z+.032*r,.012*r,.011*r,.011*r,0xffffff,6)
  ball(p,d*.215*r,y-.075*r,z-.011*r,.059*r,.028*r,.026*r,0xff8770,8)
  rod(p,[d*.041*r,y-.034*r,z+.011*r],[0,y-.071*r,z+.015*r],.0135*r,plum)
 }
}
function kernel(p,k=1){
 if(k===0){
  gem(p,0,0,0,.464,.412,.41,plum)
  gem(p,.056,.071,.212,.346,.371,.212,0x53435a)
  for(let d of both){
   rod(p,[.136,.149*d,.45],[-.136,-.149*d,.45],.041,0xff685b)
   gem(p,d*.294,.16,0,.119,.157,.105,0x3a3851)
  }
 }else{
  let a=k===1?0xfff7da:0xffba1f,b=k===1?0xffe8a2:0xf48b1b
  for(let i=0;i<5;i++){
   const h=tau*i/5
   ball(p,.241*sin(h),.209*cos(h),-.038,.209,.215,.235,i===4||!i?a:b,9)
  }
  ball(p,0,-.025,.121,.342,.294,.27,a,12)
  ball(p,.115,.205,.052,.237,.23,.228,a,10)
  ball(p,-.111,.249,.042,.225,.256,.216,a,10)
  if(k===3){
   star(p,0,-.003,.4,.255,0xfff7ba)
   for(let d of both)star(p,d*.47,.345,.03,.11,butter)
  }else face(p,.007,.372,1)
 }
 return p
}
function kiosk(scene){
 const desktop=group(scene),g=group(desktop),lit=group(desktop),boards=group(scene),footlights=group(scene)
 const {sky,sun,rim}=lights(scene)
 sky.color.setHex(0xffefed);sky.groundColor.setHex(0xd09691);sky.intensity=1.873
 sun.intensity=2.18;rim.intensity=1.03
 scene.background=new T.Color(0x712d40)
 box(g,0,4,-3.3,24,14,1,0x191f3b)
 for(let i=-10;i<=10;i++)box(g,i*.808,3.6,-2.73,.789,9,.12,i%2?0x1b5267:0x224861)
 for(let j=0;j<4;j++){
  let x=6.72-j*.214
  for(let d of both){
   box(g,d*x,4.9,-2.58,.049,6,.036,0x47737c)
   rod(g,[d*x,1.9,-2.58],[d*(x-.55),1.35,-2.58],.026,0x47737c)
  }
 }
 for(let i=-6;i<=6;i++)for(let j=0;j<3;j++){
  let x=i*.85+(j%2?0:.41)
  if(abs(x)<2.72&&j===1)continue
  if((i+j)%2===0)star(g,x,2.184+j*1.61,-2.536,.128,.5>cos(i+.91*j)?0x497782:0x3a6974)
  else disc(g,x,2.263+j*1.61,-2.559,.049,.04,0x458690,6)
 }
 // Behind the transparent cabinet, a painted film reel and radiating pinstripes.
 for(let i=0;i<24;i++){
  let a=i*tau/24
  rod(g,[1.16*sin(a),3.66+1.16*cos(a),-2.453],[1.83*sin(a),3.66+1.83*cos(a),-2.453],.026,0x367286,.015)
 }
 disc(g,0,3.66,-2.489,1.109,.082,0x397483)
 bevel(g,0,3.66,-2.427,1.093,.05,0x49818f)
 for(let i=0;i<5;i++)disc(g,.647*sin(i*tau/5),3.66+.647*cos(i*tau/5),-2.424,.259,.06,0x20516b,14)
 disc(g,0,3.66,-2.412,.156,.063,0x20516b,12)
 for(let d of both){
  for(let j=0;j<9;j++)cyl(g,d*(7.61+j*.315),4.66,-2.356,.279,.184,10.58,j%2?0x971739:0xc6233d)
  for(let x of [7.423,9.69]){
   cyl(g,d*x,4.089,-.882,.216,.218,9.6,wine)
   cyl(g,d*x,4,-.653,.067,.067,9.6,brass)
   for(let y of [.34,.54,2.27,2.46,6.89,7.14,8.1])cyl(g,d*x,y,-.882,.273,.272,.116,butter)
  }
  for(let j=0;j<13;j++)bulb(lit,d*7.43,.49+j*.622,-.528,.063)
  // Gumball cupboards flanking the machine.
  const x=8.61*d
  box(g,x,.6,-.475,2.24,3.36,1.65,mahogany,.096)
  box(g,x,1.18,.273,1.708,1.56,.323,cherry,.082)
  box(g,x,2.184,-.368,2.22,.26,1.79,brass,.097)
  box(g,x,2.333,-.36,2.28,.12,1.874,ivory,.066)
  disc(g,x,1.18,.492,.579,.108,butter)
  disc(g,x,1.18,.579,.427,.101,wine)
  star(g,x,1.18,.65,.369,ivory)
  let sign=group(g,x,6.105,-.84)
  disc(sign,0,0,0,1.033,.276,brass)
  disc(sign,0,0,.144,.911,.21,teal)
  bevel(sign,0,0,.273,.856,.04,turquoise)
  for(let j=0;j<16;j++)bulb(lit,x+.94*sin(j*PI/8),6.105+.94*cos(j*PI/8),-.557,.039)
  const bauble=group(sign,0,0,.439);kernel(bauble,d===1?3:1)
  bauble.scale.setScalar(d===1?1.315:1.113)
  label(desktop,d===1?'+3':'+1',x,5.105,.194,1.164,.613,d===1?'#ffd34a':cream,ink)
 }
 const mouse=actor('rat');mouse.position.set(-8.596,2.44,-.087);mouse.scale.setScalar(1.45);desktop.add(mouse)
 shadow(desktop,-8.595,-.008,.756,.739,.55,2.406)
 const a=group(g,8.619,2.37,-.117)
 cyl(a,0,.189,0,.52,.608,.432,cherry)
 cyl(a,0,.433,0,.567,.536,.112,brass)
 cyl(a,0,1.91,0,.388,.64,.173,cherry)
 ball(a,0,2.103,0,.126,.137,.138,butter)
 const sweets=[red,turquoise,ivory,butter,0xff74a6]
 for(let j=0;j<77;j++){
  const t=j*2.39996,y=(j/76-.5)*1.655,r=sqrt(1-y*y)*.621
  ball(a,r*cos(t),1.154+y*.73,r*sin(t),.141,.14,.141,sweets[(j*7+floor(j/7))%5],8)
 }
 disc(a,0,.259,.612,.176,.127,plum,12)
 disc(a,0,.259,.685,.134,.091,brass,12)
 box(a,0,.259,.746,.182,.072,.063,ivory).rotation.z=-.392
 ball(desktop,8.619,3.52,-.117,.795,.874,.795,new T.MeshBasicMaterial({color:0x8eeaff,opacity:.29,transparent:true,depthWrite:false}),16)
 rod(g,[9.053,3.802,.607],[8.872,4.018,.554],.043,0xffffff)
 ball(g,9.118,3.671,.595,.052,.054,.049,0xffffff)
 // Cherry canopy, brass edge and scalloped fringe.
 box(g,0,9.15,-1.897,22,1.65,2.673,cherry)
 for(let i=-12;i<=12;i++){
  let s=i%2?cherry:ivory
  box(g,i*.84,8.828,-.228,.842,1.734,.322,s)
  ball(g,i*.84,7.983,-.23,.424,.293,.172,s)
 }
 for(let y of [7.988,9.289])box(g,0,y,-.037,21,.104,.155,butter)
 const hoppers=[]
 for(let i=-1;i<=1;i++){
  const x=i*4.64,h=group(scene,x,7.165,0)
  // Riveted brass mascot hoppers.
  for(let d of both){
   cyl(h,d*.894,.249,-.225,.102,.102,1.506,brass)
   cyl(h,d*.894,.554,-.225,.153,.153,.118,plum)
   ball(h,d*1.156,.183,0,.168,.204,.199,plum)
   ball(h,d*1.161,.183,.093,.112,.107,.133,butter)
  }
  cyl(h,0,.023,0,1.13,.793,.854,i===0?red:turquoise,24)
  cyl(h,0,.436,0,1.244,1.192,.135,butter,24)
  cyl(h,0,.347,0,1.154,1.132,.07,ivory,24)
  cyl(h,0,-.399,0,.895,.879,.115,brass,24)
  cyl(h,0,-.505,0,.513,.52,.19,plum,20)
  cyl(h,0,-.577,0,.606,.627,.089,butter,20)
  const faceplate=group(h,0,.026,.956);faceplate.rotation.x=.252
  face(faceplate,0,.047,2.26)
  bake(h);hoppers.push(h)
 }
 for(let j=-8;j<=8;j++){
  let x=j*.948
  for(let d of both)box(boards,x,.025,d*.465,.537,.101,.46,butter,.031)
 }
 // Painted boards, toe kick and raised cart tracks.
 box(boards,0,-.746,0,23,1.43,5.424,mahogany)
 for(let i=-12;i<=12;i++)box(boards,i*.91,-.031,0,.89,.093,5.211,i%2?0xbf6f3a:0xcc7540)
 for(let z of [-.52,.67]){
  box(boards,0,.063,z,16.134,.092,.189,plum)
  box(boards,0,.095,z,16.134,.047,.147,0xcda476)
 }
 for(let i=-16;i<=16;i++)box(boards,i*.593,-.72,2.697,.578,1.291,.16,i%2?wine:cherry)
 for(let y of [-.124,-1.067])box(boards,0,y,2.813,21,.112,.115,butter)
 for(let i=-11;i<=11;i++)bulb(footlights,i*.856,-.592,2.831,.089)
 bake(g);glow(lit);bake(boards);glow(footlights)
 return {mouse,hoppers,desktop}
}
// One tall cabinet, baked once. The canopy slides to meet the top of the
// visible playfield when the browser toolbar changes the viewport height.
function portraitBooth(scene){
 const root=group(scene),wall=group(root),lit=group(root),top=group(root)
 box(wall,0,24,-3,20,50,.4,0x172a40)
 for(let j=-10;j<=10;j++){
  box(wall,j*.82,24,-2.65,.81,50,.2,j%2?0x1b4a5e:0x1e5063)
 }
 for(let d of both){
  for(let j=0;j<3;j++)box(wall,d*(7.82+j*.32),24,-1,.35,50,1,j%2?0xa71939:0xc52f3e)
  box(wall,d*7.53,24,-.61,.39,49,1,wine)
  box(wall,d*7.53,24,-.096,.196,49,.04,brass)
  for(let j=1;j<54;j++)bulb(lit,d*7.53,j*.74,0,.112)
  for(let j=0;j<3;j++){
   const x=6.82-.17*j
   box(wall,d*x,25,-2.29,.035,47,.09,0x477481)
   rod(wall,[d*x,1.5,-2.29],[d*(x-.54),.96,-2.29],.025,0x477481)
  }
 }
 for(let j=0;j<68;j++){
  let x=(j*397%125)*.1-6.2,y=.659*j+.81
  if(j%3)star(wall,x,y,-2.28,.07+(j%4)*.046,0x366176)
  else disc(wall,x,y,-2.32,.071,.095,0x3a6a7e)
 }
 for(let i=0;i<3;i++){
  const y=6.21+i*9.74
  for(let k=0;k<32;k++){
   const a=k*tau/32
   rod(wall,[1.63*sin(a),y+1.63*cos(a),-2.1],[(2.56+k%2*.4)*sin(a),y+(2.56+k%2*.4)*cos(a),-2.1],.041,0x27596f,.021)
  }
  disc(wall,0,y,-2.15,1.56,.18,0x296077)
  bevel(wall,0,y,-2.04,1.55,.057,0x366b81)
  for(let k=0;k<5;k++)disc(wall,.93*sin(k*tau/5),y+.93*cos(k*tau/5),-2.033,.33,.124,0x1c4b60,18)
  disc(wall,0,y,-2.033,.153,.124,0x1c4b60)
 }
 for(let i=-9;i<=9;i++){
  const color=i%2?cherry:ivory
  box(top,i*.944,4.821,-.2,.945,8,.52,color)
  ball(top,i*.944,.821,-.185,.473,.31,.263,color)
 }
 box(top,0,.858,.063,17.82,.101,.19,butter)
 bake(wall);glow(lit);bake(top)
 return {root,top}
}
function cart(scene){
 const root=group(scene),chassis=group(root),wheels=[],bucket=group(root,0,.598,.038),g=group(bucket)
 for(let d of both){
  const wheel=group(root,d*.89,.36,.719)
  disc(wheel,0,0,0,.267,.274,plum,18)
  disc(wheel,0,0,.141,.197,.09,brass,18)
  disc(wheel,0,0,.218,.086,.056,wine,12)
  box(wheel,0,.129,.217,.04,.095,.04,ivory)
  wheels.push(bake(wheel))
 }
 box(chassis,0,.446,0,2.539,.202,1.5,0x421f39,.054)
 box(chassis,0,.592,0,2.664,.158,1.523,brass,.058)
 bake(chassis);shadow(root,0,0,1.959,.912,.601,.082)
 // One wide, oblong, fluted paper tub. Each panel is its own red or cream stripe.
 for(let j=0;j<26;j++){
  const ang=tau*j/26,a=ang-PI/26,b=ang+PI/26
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([1.281*sin(a),0,.786*cos(a),1.57*sin(a),1.227,.954*cos(a),1.57*sin(b),1.227,.954*cos(b),1.281*sin(b),0,.786*cos(b)],3))
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
  g.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:j%2?ivory:cherry})))
 }
 for(let [y,r,col] of [[.068,1.321,red],[.123,1.328,butter],[1.166,1.599,cherry],[1.221,1.624,ivory]]){
  cyl(g,0,y,0,r,r,.081,col,28).scale.z=.616
 }
 cyl(g,0,1.268,0,1.483,1.483,.018,wine,28).scale.z=.6
 const logo=group(g,0,.614,.916);logo.rotation.x=.135
 disc(logo,0,0,0,.553,.117,plum,24)
 disc(logo,0,0,.071,.504,.08,butter,24)
 disc(logo,0,0,.126,.437,.076,teal,24)
 star(logo,0,.016,.19,.381,ivory)
 for(let d of both){
  rod(g,[1.48*d,.746,.038],[1.73*d,.746,.038],.121,brass)
  ball(g,1.722*d,.746,.038,.134,.141,.157,red)
 }
 bake(g)
 const fill=[]
 for(let j=0;j<3;j++){
  let p=group(bucket,0,1.237+j*.139,0)
  let n=8-j*2
  for(let i=0;i<n;i++){
   let x=(i-(n-1)*.5)*.354
   ball(p,x,.081*cos(9*i+j),.241*sin(i*4-j),.229,.187,.225,i%2?0xffdf9c:0xffeecf,7)
   ball(p,x-.058,.029+.113*cos(4*i-j),.238,.115,.146,.123,i%2?0xfff4da:0xffd279,7)
  }
  fill.push(bake(p))
 }
 return {root,wheels,bucket,fill}
}
function spark(c,x,y,rad,col){
 c.beginPath()
 for(let i=0;i<8;i++){let r=rad*(i%2?.27:1);c.lineTo(x+r*sin(i*PI/4),y-r*cos(i*PI/4))}
 c.closePath();c.fillStyle=col;c.fill()
}
function cap(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
export function create(ctx){
 const s=ctx.state,d=s.show??={}
 for(let k of ['popcornBest','popcornPlays','popcornWins','popcornPrize'])d[k]??=0
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,5.625,-5.625,.1,90)
 camera.position.set(0,7.913,28);camera.lookAt(0,4.355,0)
 const {mouse,hoppers,desktop}=kiosk(scene),{root,wheels,bucket,fill}=cart(scene)
 const pops=[0,1,3].map(k=>bake(kernel(group(),k)))
 const model=k=>pops[k===3?2:k]
 const live=new Map(),jump=[0,0,0],flares=[],words=[]
 const lamps=hoppers.map(h=>ball(h,0,.43,1.177,.101,.094,.074,new T.MeshBasicMaterial({color:0xfff386}),8))
 let mode='ready',age=0,t=0,accum=0,g=shift(),squash=0,celebrate=0,newReel=false,win=false,wasBest=false,stinger=0
 // The phone booth has a taller drop and a wider drag area for the thumb.
 // Keep the original launch, bounce, catch and points timeline at 120 Hz.
 let W=1280,H=720,phone=false,unit=64,ground=636,roof=0,head=0,foot=0,extra=0,cab
 const tilt=28/hypot(28,3.558)
 const high=y=>y+extra*max(0,(y-rim)/(6.748-rim))
 const screenY=y=>ground-high(y)*unit*tilt+unit*.135
 const screenX=x=>W/2+x*unit
 function layout(w,h){
  if(w===W&&h===H)return
  W=w;H=h;phone=w===720
  unit=phone?W/16.15:64
  foot=phone?min(240,h*.176):84
  head=phone?min(332,h*.25):0
  ground=H-foot
  roof=head+16
  extra=phone?(ground-roof)/(unit*tilt)-7.165:0
  desktop.visible=!phone
  if(phone&&!cab)cab=portraitBooth(scene)
  if(cab){
   cab.root.visible=phone
   cab.top.position.y=7.165+extra
  }
  camera.left=-W/(unit*2);camera.right=-camera.left
  camera.top=phone?ground/unit-4.355*tilt:5.625
  camera.bottom=camera.top-H/unit;camera.updateProjectionMatrix()
  placeModels()
 }
 function placeModels(){
  hoppers.forEach((h,i)=>{
   h.position.y=7.165+extra+(h.userData.jump||0)
  })
  for(let [p,mesh] of live)mesh.position.y=high(p.y)
 }
 let noise=41526
 const rand=()=>((noise=Math.imul(noise,1664525)+1013904223>>>0)/4294967296)
 const tone=(freq,sec=.087,w='sine',gain=.05,last=freq,delay=0)=>ctx.tone(freq,sec,w,gain,last,delay)
 const colors=[gold,'#fe6c63',cream,'#76eed4','#eb84f3']
 function burst(x,y,qty,k){
  for(let j=0;j<qty;j++){
   const theta=tau*rand(),v=48+rand()*163
   flares.push({x,y,vx:v*sin(theta),vy:v*cos(theta)-84,age:0,len:.315+rand()*.346,col:k===0?'#dba8ca':colors[j%5],r:3+rand()*10})
  }
 }
 function emit(ev,p){
  let x=screenX(p.x),y=screenY(rim)
  const bonus=p.kind===3
  if(ev==='pop'){
   jump[1+p.hopper]=.208
   const freq=bonus?662:240+80*rand()
   tone(freq,.099,'sine',.043,bonus?1142:539)
   burst(x,screenY(6.748),4,p.kind)
  }
  if(ev==='bounce')tone(175,.055,'triangle',.036,217)
  if(ev==='catch'||ev==='coal'){
   squash=.24
   if(p.kind){
    const f=[392,440,523,587,659,784,880,1046][min(g.combo-1,7)]
    tone(f,.125,'triangle',.063)
    if(bonus)tone(1046,.171,'triangle',.055,1319,.094)
    if(g.score>=goal&&g.score-p.kind<goal){
     celebrate=1.2
     for(let j=0;j<3;j++)tone([659,784,1046][j],.174,'sine',.065,undefined,j*.072)
    }
   }else tone(173,.23,'triangle',.077,65)
   burst(x,y,bonus?29:12,p.kind)
   words.push({x,y:y-43,t:0,text:p.kind?bonus?'+3':'+1':'Streak lost',ink:bonus?gold:p.kind?cream:'#ff8a73'})
  }
 }
 function start(){
  if(mode==='play'||mode==='results'&&age<.53)return
  g=shift((d.popcornPlays+1)*217+(s.day||1)*4013)
  mode='play';age=accum=stinger=squash=celebrate=0
  flares.length=words.length=0;jump.fill(0)
  tone(392,.136,'sine',.064,784)
 }
 function finish(){
  if(mode!=='play')return
  mode='results';age=0
  win=g.score>=goal;newReel=win&&!d.reel
  wasBest=g.score>d.popcornBest
  d.popcornBest=max(d.popcornBest,g.score);d.popcornPrize=prize(g);d.popcornPlays++
  s.money+=d.popcornPrize
  if(win){d.popcornWins++;d.reel=true}
  ctx.save()
  const notes=win?[392,523,659,784,1046]:[523,440,330]
  notes.forEach((f,j)=>tone(f,.224,'triangle',.075,f,j*.114))
  if(win)for(let d of both)burst(W/2+d*W*.294,phone?H*.43:308,58,3)
 }
 function ride(){
  if(mode==='results'&&age>.53&&d.reel&&!d.built)ctx.ride('smith')
 }
 function leave(){
  // Include off-screen prototypes in the host's geometry disposal.
  for(let mesh of pops)scene.add(mesh)
 }
 function back(){
  if(mode==='play'&&g.score>=goal){
   finish()
   ctx.toast?.(newReel?'Golden reel saved!   •   Visit Gus at the forge.':'Shift complete!    +'+d.popcornPrize+' scrip')
  }
  ctx.exit()
 }
 function update(delta){
  if(ctx.hit('Escape'))return back()
  t+=delta;age+=delta
  const ptr=ctx.pointer||{},direct=ptr.hit||ptr.down
  let startKey=ctx.hit('Space')&&!ptr.hit
  if(mode==='ready'){
   if(startKey)start()
  }else if(mode==='results'){
   if(age>.53){
    if(startKey)(d.reel&&!d.built?ride:start)()
    else if(ctx.hit('KeyD'))start()
   }
  }else{
   const dir=Number(!!ctx.held('KeyD'))-Number(!!ctx.held('KeyA'))
   if(direct&&Number.isFinite(ptr.x))g.target=clamp((ptr.x-W/2)/unit,-bound,bound)
   else if(dir||!ctx.touch)g.target=null
   accum+=min(delta,.1)
   while(accum+1e-10>=dt&&!g.done){step(g,dir,emit);accum-=dt}
   const countdown=Math.ceil(duration-g.time)
   if(countdown>0&&countdown<=3&&stinger!==countdown){stinger=countdown;tone(571,.132,'triangle',.038,313)}
   if(g.done)finish()
  }
  squash=max(0,squash-delta);celebrate=max(0,celebrate-delta)
  for(let i=0;i<3;i++){
   jump[i]=max(0,jump[i]-delta)
   const next=g.schedule[g.index],active=mode==='play'&&next?.hopper===i-1&&next.at-g.time<.31
   const tension=active?sin(PI*(next.at-g.time)/.31):0
   let b=sin(PI*jump[i]/.208)-.508*tension,h=hoppers[i]
   lamps[i].material.color.setHex(active?(next.kind===0?0xe65e56:next.kind===3?0xffab25:0x90ffe4):0xffeb9a)
   lamps[i].scale.setScalar(.082+tension*.101)
   h.userData.jump=b*.126+.027*sin(t*4+i)
   h.position.y=7.165+extra+h.userData.jump
   h.scale.set(1-.064*b,1+.119*b,1-.035*b)
   h.rotation.z=.038*sin(t*2+i)+.116*b*(i===1?1:i-1)
  }
  mouse.rotation.y=.24+.057*g.x
  mouse.position.y=2.415+max(0,sin(t*8))*(celebrate>0?.425:.104)
  mouse.tick(t,.22);mouse.rotation.z=.081*sin(t*4.19)
  root.position.x=g.x
  for(let wheel of wheels)wheel.rotation.z=-g.x/.267
  const n=sin(PI*squash/.24)
  bucket.rotation.z=mode==='play'?-.0064*g.v:.047*sin(t*3.24)
  bucket.scale.set(1+.061*n,1-.106*n,1)
  fill.forEach((a,i)=>{a.visible=mode==='ready'||g.score>[0,6,13][i]})
  // The live meshes share one baked geometry per kernel type.
  for(let [p,m] of live)if(mode!=='play'||!g.pieces.includes(p)){scene.remove(m);live.delete(p)}
  if(mode==='play')for(let p of g.pieces){
   if(!live.has(p)){let m=model(p.kind).clone();scene.add(m);live.set(p,m)}
   let m=live.get(p)
   m.position.set(p.x,high(p.y),1.091+p.age*.094)
   m.rotation.set(.236*sin(p.age*6),.28*cos(p.age*6),p.kind===1?.4*sin(p.spin*p.age):p.age*p.spin*.47)
   m.scale.setScalar((phone?1.34:1)*(p.kind===3?1.213:1)*min(1,.285+p.age*6))
  }
  for(let i=flares.length-1;i>=0;i--){
   const p=flares[i];p.age+=delta;p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=delta*495
   if(p.age>=p.len)flares.splice(i,1)
  }
  for(let i=words.length-1;i>=0;i--)if((words[i].t+=delta)>.557)words.splice(i,1)
 }
 function draw(c,tap){
  const done=g.score>=goal,play=mode==='play',ready=mode==='ready'
  const center=W/2,tiny=phone&&H<1060,short=phone&&H<1220
  const remaining=Math.ceil(duration-g.time),available=d.reel&&!d.built
  c.save();c.lineCap=c.lineJoin='round'
  function btn(x,y,w,h,label,fn,primary,key=''){
   if(phone)tap(x,y,w,h,fn)
   const on=!phone&&ctx.button(x,y,w,h,fn)
   control(c,x,y,w,h,label,primary,ctx.touch?'':key,on)
  }
  function counter(x,y,w,h,r){
   slate(c,x,y-h/2,w,h,milk)
   const left=x+h*.5,right=x+w-h*.5
   const count=phone?30:25
   ticking(c,right,y,r,(duration-g.time)/duration,remaining<=5?'#de5536':jade)
   txt(c,''+remaining,right,y+1,min(31,r*1.17),remaining<=5?'#b34021':ink)
   const a=left-8
   txt(c,'Pops',a,y+1,count,ink,'left')
   const n=phone?(tiny?151:178):213
   const xx=a+(phone?84:72)
   rect(c,xx,y-9,n,18,'#e8dcc9',9)
   if(g.score)rect(c,xx,y-9,n*min(g.score/goal,1),18,done?jade:'#f7aa39',9)
   for(let j=1;j<6;j++)rect(c,xx+n*j/6-1,y-9,2,18,'#fff9eb88')
   txt(c,g.score+' / '+goal,xx+n+17,y+1,count,done?jade:ink,'left')
   const div=xx+n+(125)
   line(c,[div,y-18,div,y+18],'#e0d4c6',2)
   const mx=(div+right-r-8)*.5
   txt(c,(play?'Streak  ':'Best  ')+(play?g.combo:d.popcornBest),mx,y+1,phone?26:23,ink)
  }
  if(phone){
   const y=tiny?153:174
   shade(c,0,min(321,head),'#28142bed','#34102d00')
   shade(c,0,117,'#30102dd0','#30102d00')
   counter(30,y,660,tiny?76:99,tiny?25:32)
  }else{
   shade(c,0,134,'#26172dfa','#22132a00',W)
   top(c,ctx,'Popcorn Jam',back)
   counter(443,47,725,63,22)
  }
  if(play){
   for(let p of g.pieces){
    if(!p.kind||p.bounced||p.age<.122)continue
    const x=screenX(p.aim),y=screenY(rim)+22
    const near=abs(g.x-p.aim)<1.8,col=p.kind===3?gold:cream
    if(!near&&p.y>rim){
     c.save();c.globalAlpha=.84*min(1,p.age*4.41)
     rect(c,x-19,y-2,38,6,col,4)
     line(c,[x-9,y-15,x,y-6,x+9,y-15],col,5);c.restore()
    }
    if(p.kind===3){
     for(let d of both)spark(c,screenX(p.x)+d*40,screenY(p.y)+d*3+5*sin(9*t),9+3*cos(7*t),gold)
    }
   }
   const event=celebrate>0?'Order filled!':g.time>16&&g.time<17.45?'Butter rush!':''
   if(phone){
    // Touch anywhere beneath the cart to steer without covering a catch.
    const msg=done?'Keep catching for tips':'Drag to steer the cart'
    const y=ground+foot*.687
    shade(c,ground+18,foot-18,'#27132a00','#241a2eff')
    slate(c,22,ground+foot*.223,676,foot*.704,glass,min(37,foot*.185))
    txt(c,event||msg,center,ground+foot*.421,short?26:31,event?gold:milk)
    const a=bound*unit-23,mx=center+g.x/bound*a
    line(c,[center-a,y,center+a,y],'#f7edf242',10)
    for(let j=-5;j<=5;j++)oval(c,center+a*j/5,y,2.7,2.7,'#fff6e6ad')
    line(c,[center,y,mx,y],gold,10)
    rect(c,mx-40,y-22,80,44,gold,21)
    for(let d of both)line(c,[mx+11*d,y-8,mx+18*d,y,mx+11*d,y+8],ink,4)
   }else{
    const help=ctx.touch?'Drag to steer':'A / D   or   drag'
    const msg=done?'Keep catching for tips':help+'      •      Gold is +3      •      Coal breaks your streak'
    slate(c,276,646,728,56,glass)
    txt(c,event||msg,640,675,event?30:23,event?gold:milk)
   }
  }else{
   const title=ready?'Catch '+goal+' pops to '+(d.reel?'fill the order':'win the reel'):newReel?'The golden reel!':win?'A sellout show!':g.score>=15?'Almost there!':'More butter?'
   const msg=newReel?'Gus needs this reel at the forge.':!win?'Watch the marks below the corn.':wasBest?'A new record at Sunset Square!':'Crumbs says you can keep the crumbs.'
   if(phone){
    const h=min(474,H*.358),y=(roof+ground)/2-h/2-8
    const showBadge=!tiny
    const yBtn=y+h*.693,bh=min(100,h*.236)
    slate(c,68,y,584,h,milk,min(43,h*.114))
    if(showBadge){
     rect(c,300,y-38,120,87,milk,47)
     reel(c,360,y+4,45,t)
    }
    const big=(!ready||d.reel)?45:42
    txt(c,ready?(d.reel?'Fill the order':'Win the golden reel'):title,360,y+h*.228,min(big,h*.14),ink)
    txt(c,ready?'Catch 18 pops in 24 seconds':g.score+' pops    •    '+g.best+' streak    •    +'+d.popcornPrize+' scrip',360,y+h*.38,min(30,h*.109),jade,'center','Body')
    for(let j=0;j<28;j++)rect(c,117+17.6*j,y+h*.483,9,3,'#d7caba',1.5)
    if(ready){
     const base=y+h*.588
     stars(c,152,base,18,'#efad26')
     txt(c,'Gold +3',181,base+1,27,ink,'left')
     poly(c,[315,base+11,310,base-4,324,base-17,342,base-10,349,base+8,338,base+16],ink)
     for(let a of [-1,1])line(c,[323,base+a*6,335,base-a*6],'#ff9c7b',4)
     txt(c,'Resets streak',364,base+1,27,ink,'left')
     btn(116,yBtn,488,bh,'Start shift',start,true)
    }else{
     txt(c,msg,360,y+h*.588,min(28,h*.099),mist,'center','Body')
     btn(90,yBtn,243,bh,available?'Play again':'To town',available?start:back,false)
     btn(349,yBtn,281,bh,available?'Visit Gus':'Play again',available?ride:start,true)
    }
    shade(c,ground+16,foot-16,'#27132a00','#291a30')
    const caption=ready?'Drag anywhere to steer the cart':win?'Order filled!':'Every shift starts fresh.'
    txt(c,caption,center,ground+foot*.609,min(32,foot*.18),milk)
    for(let side of both)mark(c,side<0?'back':'next',center+side*282,ground+foot*.609,42,gold)
   }else{
    const h=ready?228:280,y=ready?266:247
    slate(c,265,y,750,h,milk,36)
    txt(c,title,640,y+51,41,ink)
    if(newReel&&!ready)for(let side of both)reel(c,640+side*289,y+48,33,t)
    if(ready){
     txt(c,'Gold is worth 3 pops. Coal resets your streak.',640,y+99,25,mist,'center','Body')
     btn(468,y+141,344,61,'Start shift',start,true,'Space')
     slate(c,319,647,642,55,glass)
     txt(c,ctx.touch?'Drag anywhere to steer the cart':'A / D   or   drag to steer the cart',640,675,25,milk)
    }else{
     txt(c,g.score+' pops     •     '+g.best+' in a row     •     +'+d.popcornPrize+' scrip',640,y+101,26,jade)
     txt(c,msg,640,y+151,24,mist,'center','Body')
     btn(327,y+191,277,61,available?'Play again':'Back to town',available?start:back,false,available?'D':'Esc')
     btn(624,y+191,333,61,available?'To Gus’s forge':'Play again',available?ride:start,true,'Space')
    }
   }
  }
  for(let p of flares)spark(c,p.x,p.y,p.r*(1-p.age/p.len),p.col)
  for(let w of words){
   c.save();c.globalAlpha=min(1,(.557-w.t)*6)
   const x=phone?clamp(w.x,w.text.length*8,W-w.text.length*8):w.x
   txt(c,w.text,x,w.y-149*w.t,32,w.ink,'center','Fat',5,ink);c.restore()
  }
  c.restore()
 }
 function reel(c,x,y,r,t){
  cap(c,x,y,r,'#ce7e2a');cap(c,x,y-2,r*.94,gold);cap(c,x,y-2,r*.14,'#894331')
  for(let i=0;i<5;i++)cap(c,x+r*.55*sin(i*tau/5+t*1.81),y-2+r*.55*cos(i*tau/5+t*1.81),r*.205,ink)
  spark(c,x+r*.68,y-r*.65,r*.355+4*sin(t*4),milk)
 }
 return {scene,camera,update,draw,goal,leave,portrait:{layout,draw},get mode(){return mode},get run(){return g}}
}

