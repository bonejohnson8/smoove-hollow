// Copper Falls • Hall of Minerals
import * as T from 'three'
import {box,group,gem,cyl,ring,ball,rod,shadow,bake,lights} from './geo.js'
import {txt,panel} from './ui.js'
import {actor} from './actors.js'
import {relics} from './relics.js'
const {PI,sin,cos,max,min,round,exp,pow}=Math, tau=2*PI
const ink='#352036',navy='#23273b',cream='#ffefc6',gold='#ffca58',mint='#7ee9ce'
const ochre=0xd08c46,pale=0xfbd079,trim=0x703d38,wood=0x452536,peacock=0x226067,jade=0x32887c,deep=0x15273b
const stories=[
 'Crumbs sold his last piece for its weight in actual gold.',
 'Hold it up to your ear. You can almost hear the lunch bell.',
 'Count the ribs. One for every day Mr. Peck worked overtime.',
 'A pocketful of sunrise for the miners on the night shift.',
 'Old Lou swears there’s a tiny lake in the middle of this one.',
 'Proof the county had shade before it had parking lots.',
 'The choir uses the longest crystal to tune its little piano.',
 'Wally tried to put it on a ring. He had to use both hands.',
 'The first resident of Copper Falls to own its home outright.',
 'A sunset trapped in stone. At midnight it glows a little blue.',
 'Once a shooting star. Now the only rock here with air miles.',
 'Still ticking. Your initial is engraved on the back.'
]
const seams=['Lantern Drift','Glasswater Seam','Ember Fault']
const cap=u=>min(1,max(0,u))
const hue=(base,k)=>new T.Color(base).multiplyScalar(k).getHex()
const face=(g,x,y,z,r,h,col,n=32)=>{let a=cyl(g,x,y,z,r,r,h,col,n);a.rotation.x=PI/2;return a}
const hoop=(g,x,y,z,r,w,col)=>{let a=ring(g,x,y,z,r,w,col);a.rotation.x=0;return a}
// Build a faceted shell from latitude loops. Color each plane separately.
function cut(g,loops,n,shade){
 const pos=[],col=[]
 let vertices=loops.map(([h,r,z=0,shift=0])=>Array.from({length:n},(_,i)=>{
  let a=i*tau/n+shift
  return [r*cos(a),h,r*sin(a)+z]
 }))
 function tri(a,b,c,k){
  let v=new T.Color(k);pos.push(...a,...b,...c)
  for(let i=0;i<3;i++)col.push(v.r,v.g,v.b)
 }
 for(let j=0;j<vertices.length-1;j++)for(let i=0;i<n;i++){
  let m=(i+1)%n,a=vertices[j],b=vertices[j+1]
  if(loops[j][1])tri(a[i],b[i],a[m],shade(i,j,0))
  if(loops[j+1][1])tri(b[i],b[m],a[m],shade(i,j,1))
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 let q=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
 g.add(q)
}
function shard(g,x,y,z,h,r,tilt,base,tip,n=6){
 let a=group(g,x,y,z);a.rotation.z=tilt
 cut(a,[[0,0],[0,r*.87],[h*.6,r],[h*.74,r],[h,0]],n,(i,j,s)=>hue(j<2?base:tip,(.65+.36*sin(2.4*i))*[.3,1,.62,1.36][j]+(j===3?s*.16:.05)))
 return a
}
function matrix(g,col=0x554356){
 gem(g,0,-.66,0,1.22,.46,.88,col)
 for(let i=0;i<15;i++){
  let a=i*tau/15
  gem(g,.878*sin(a),-.58+sin(i*39)*.095,.586*cos(a),.273,.225,.276,hue(col,.743+.366*sin(i))).rotation.set(i,.4*i,3*i)
 }
}
function slab(g,base){
 for(let j=0;j<2;j++){
  let a=cyl(g,0,0,.208*j,1.17-.083*j,1.12,.234,base[j],9)
  a.rotation.set(PI/2,.19,0);a.scale.x=.84
 }
}
function fossil(g,id){
 if(id===2){
  slab(g,[0x836063,0x512f40])
  ball(g,0,-.04,.336,.659,.918,.108,0xa76536)
  for(let j=0;j<9;j++){
   let y=.26-.128*j,dx=.6*(1-.009*j*j),co=j%2?0xe5a358:0xffc776
   for(let k of [-1,1])ball(g,k*dx*.541,y-.022,.426,.502*dx,.095,.144,co).rotation.z=-k*.252
   ball(g,0,y+.03,.567,.205-.008*j,.097,.104,0xffdf96)
  }
  ball(g,0,.47,.437,.665,.36,.189,0xe99950)
  ball(g,0,.503,.534,.239,.283,.171,0xffcb71)
  for(let k of [-1,1]){
   ball(g,k*.345,.535,.582,.109,.124,.076,0x814833)
   rod(g,[.512*k,.565,.449],[k*.736,.08,.4],.132,0xefaf5e,.009)
  }
  g.rotation.z=-.164
 }else if(id===5){
  slab(g,[0x844943,0xa65c40])
  const stalk=t=>[.48*sin(t*1.644-.47),1.754*t-.91,.34]
  for(let i=0;i<12;i++){
   let t=i/12,a=stalk(t),b=stalk(t+.09),k=Math.sqrt(1-t)*.465
   rod(g,a,b,.042,0xffde94,.031)
   for(let s of [-1,1]){
    let end=[a[0]+k*s*(s===-1?1.21:.87),a[1]+.23-s*k*.301,.358]
    if(i!==0){
     let m=rod(g,a,end,.069,i%2?0xeab868:0xffda7d,.004,6)
     m.scale.x*=1.35
    }
   }
  }
  g.rotation.z=.003
 }else{
  for(let j=0;j<72;j++){
   let u=j/71,a=PI*(u*4.91-.713),r=.046+.807*u*u,x=r*cos(a),y=r*sin(a),w=.072+.326*u*u
   let col=j%3===0?0xce6f3d:(j%3===1?0xffcd74:0xffedaa)
   let m=ball(g,x,y,0,w,w*(.44+u*.276),w*.989,col,10)
   m.rotation.z=a
   if(j===71){
    let l=group(g,x,y,0);l.rotation.z=a;l.position.x-=sin(a)*.184;l.position.y+=cos(a)*.184
    cyl(l,0,0,0,w*1.048,w,.117,0xffdc99,16)
    cyl(l,0,.068,0,w*.837,w*.837,.015,0x613239,16)
   }
  }
 }
}
function mineral(g,id){
 if(id===0){
  matrix(g)
  for(let i=0;i<14;i++){
   let d=i===0?1:.42+.277*sin(i*.74)**2
   let a=group(g,i?.72*cos(i*2.39):.12,i?-.32+.58*cos(i*1.932):.425,i?.479*sin(i*2.39):.041)
   a.rotation.set(.224+.4*cos(i*56),i*4.32-.347,.548*sin(3*i+.64))
   box(a,0,0,0,d,d,d,i%2?0xe4a128:0xffcc34,.034)
   for(let j=-3;j<=3;j++)box(a,d*j*.1,0,d*.504,d*.021,d*.883,d*.012,j%2?0xfbe482:0xb87929)
  }
 }else if(id===1){
  matrix(g,0x90647c)
  for(let i=0;i<11;i++){
   let a=i*2.392,r=i?.53+.061*sin(i):0,h=i===0?1.951:1.113+.344*sin(i*41)
   let part=shard(g,r*cos(a),-.66,r*sin(a),h,i?.284:.423,-.68*cos(a||0)*(i?1:-.13),0xd43389,i%2?0xffacc3:0xff91cc)
   part.rotation.x=i?.47*sin(a):.056;part.rotation.y=i
  }
 }else if(id===3){
  matrix(g,0x6b3541)
  for(let i=-3;i<=3;i++){
   let h=i===0?1.811:1.831-.274*Math.abs(i)
   let m=shard(g,.14*i,-.59,-.17+.14*cos(i*12),h,.323,-i*.346+.142,0xd64417,i%2?0xff7b13:0xffbc26,5)
   m.rotation.y=.39*i
  }
  for(let i=0;i<12;i++)gem(g,.8*cos(17*i),-.415+.14*sin(i),.747,.191,.218,.197,i%2?0xf57020:0xffcc4f)
 }else if(id===4||id===6){
  const blue=id===4
  let a=group(g);a.rotation.set(-.1,.12,-.216)
  if(id===6)a.scale.x=.831
  ball(a,0,0,-.298,1.111,1.114,.457,0x393151,10)
  for(let k=0;k<3;k++){
   let r=1.095-.089*k
   face(a,0,0,.01+k*.043,r,.15,[0x4d3b52,0xd0aeae,blue?0x14c4bf:0xb18bd0][k],11)
  }
  if(blue){
   face(a,0,0,.229,.843,.135,0x76553c,13)
   for(let i=0;i<23;i++){
    let r=Math.sqrt(i)*.157,b=i*2.391
    let p=gem(a,r*cos(b),r*sin(b),.304,.291,.295,.172,i%2?0x17c7c1:0x4df5dd)
    p.rotation.z=i*4.2
   }
   for(let k=0;k<7;k++){
    let m=group(a,.51*cos(k),.51*sin(k),.454)
    rod(m,[0,0,0],[.149,.12,.007],.018,0xb57534,.013)
    rod(m,[.149,.12,.007],[.156,.29,.015],.016,0xc78240,.003)
    m.rotation.z=k*2
   }
  }else{
   face(a,0,0,.201,.821,.13,0x4b2677)
   for(let i=0;i<39;i++){
    let r=Math.sqrt(i/39)*.844,b=i*2.39
    let l=group(a,r*cos(b),r*sin(b),.236)
    l.rotation.z=b-PI/2
    let m=shard(l,0,0,0,.474+.119*sin(i*51),.177,.122,0x603599,i%3?0xad6dff:0xecbbff,5)
    m.rotation.x=PI*.506+.224*r
   }
  }
 }else if(id===7){
  matrix(g)
  for(let i=0;i<12;i++){
   let a=group(g,i?.803*cos(i*2.4):0,i?-.277+.28*sin(i*1.8):.343,i?.583*sin(i*2.4):-.069)
   a.rotation.set(.29*sin(7*i),i,.547*sin(i+.4));a.scale.setScalar(i?.568+.146*sin(i*2.3):1.078)
   cut(a,[[-.702,0],[-.569,.425],[.031,.741,0,.393],[.516,.559],[.62,.36],[.62,0]],8,(i,j,k)=>hue(0xe11142,.743+.637*cos(i*3.471+j*1.39+k*.712)))
  }
 }else if(id===9){
  let m=group(g)
  m.rotation.set(-.318,-.18,.107)
  cut(m,[[-1.04,0],[-.39,1.007],[.01,1.056,0,.174],[.49,.868],[.865,.537,0,.141],[1.14,0]],11,(i,j,k)=>[0xff4b1f,0xffae33,0xff4465,0x69d9e8,0xe2332b,0xff8141,0xffd854,0xdd2866,0xf78529,0x6ee6bb,0xe93840][(i+j+k)%11])
 }else if(id===10){
  gem(g,0,0,0,1.142,1.062,1.053,0x445470).rotation.x=.419
  for(let i=0;i<11;i++){
   let x=.823*cos(i*2.411),y=.829*sin(i*2.411)
   gem(g,x,y,-.137+.411*sin(i),.287,.329,.344,i%2?0x62718d:0x39415e)
  }
  for(let i=0;i<18;i++){
   let r=.193+.234*sin(i*31)**2,d=.729*Math.sqrt(i/18),a=i*2.4
   let l=group(g,d*cos(a),d*sin(a),.831-d*d*.409)
   l.rotation.set(-d*sin(a),d*cos(a),a)
   gem(l,0,0,0,r,r*.813,.103,0x7b91ad)
   gem(l,0,0,.04,r*.71,r*.55,.11,0x273754)
   if(i%2===0)gem(l,0,0,.119,r*.422,r*.361,.075,0x65dcfd)
  }
 }else fossil(g,id)
}
function watch(g){
 const dial=group(g,0,-.14)
 dial.rotation.z=-.133
 face(dial,0,0,0,.978,.347,0xa35622,40)
 face(dial,0,0,.124,.944,.241,0xe99e36,40)
 hoop(dial,0,0,.213,.867,.093,0xffdd72)
 face(dial,0,0,.23,.784,.057,0xfff0c4,40)
 for(let i=0;i<60;i++){
  let a=i*tau/60,x=sin(a),y=cos(a),p=i%5===0
  rod(dial,[x*.756,y*.756,.271],[x*(p?.595:.703),y*(p?.595:.703),.271],p?.023:.012,0x422c37)
 }
 rod(dial,[0,0,.304],[-.415,.232,.306],.044,0x372338,.027)
 rod(dial,[0,0,.31],[.471,.31,.31],.025,0x372338,.012)
 face(dial,0,0,.334,.092,.06,0x9a5d2b)
 face(dial,0,-.389,.29,.157,.055,0xebaa44)
 face(dial,0,-.389,.329,.124,.032,0x513742)
 rod(dial,[0,-.389,.365],[.082,-.441,.38],.012,0xffde83)
 cyl(dial,0,.981,0,.095,.117,.217,0xa6612e)
 for(let i=0;i<3;i++)cyl(dial,0,1.061+.046*i,0,.172,.172,.038,i===1?0xb56428:0xffce57)
 hoop(dial,0,1.293,0,.202,.05,0xffc251)
 const back=group(dial,0,0,-.182)
 back.rotation.y=PI
 face(back,0,0,0,.802,.069,0xec953b)
 hoop(back,0,0,.017,.754,.045,0xffd371)
 hoop(back,0,0,.023,.572,.028,0xc55b1c)
 for(let i=0;i<24;i++){
  let a=i*tau/24
  gem(back,.661*cos(a),.661*sin(a),.041,.023,.034,.017,0xffe084).rotation.z=a-PI/2
 }
 for(let [x,y,w,h] of [[0,.269,.524,.068],[0,.016,.077,.502],[0,-.247,.234,.048],[-.231,.215,.044,.163],[.231,.215,.044,.163]]){
  box(back,x,y,.042,w,h,.028,0x723d26)
 }
 for(let s of [-1,1])gem(back,s*.365,-.061,.043,.041,.079,.03,0xffe1a0)
 gem(back,0,-.39,.043,.059,.054,.024,0xffe1a0)
}
function specimen(i){
 let g=group(null)
 if(i===11)watch(g);else mineral(g,i)
 bake(g)
 return g.children.find(o=>o.isMesh)
}
function exhibitSlot(id){
 const j=id%6
 return [(id<6?-6.83:4.03)+j%3*1.4,4.957-1.636*Math.floor(j/3)]
}
function room(scene,count){
 const g=group(scene)
 box(g,0,4,-3.21,20,13,.5,0x14253c)
 // Oak parquet, brass inlay and a runner.
 for(let j=-10;j<10;j++)box(g,j*.873,-.12,2,.86,.226,14,j%2?0x92504b:0x733c41)
 for(let s of [-1,1]){
  let x=s*5.454
  box(g,x,3.63,-2.217,4.859,7.26,.57,trim)
  box(g,x,3.73,-1.883,4.441,7.256,.371,wood)
  box(g,x,4.091,-1.621,4.401,3.615,.158,peacock)
  for(let j=-8;j<=8;j++)box(g,x+j*.244,4.096,-1.496,.031,3.28,.073,0x254358)
  for(let j=0;j<3;j++){
   let y=2.392+j*1.636
   box(g,x,y,-1.294,4.747,.244,1.184,trim,.035)
   box(g,x,y,-.695,4.63,.087,.116,ochre,.022)
  }
  for(let j=0;j<3;j++){
   let a=x+(j-1)*1.397
   for(let y of [2.511,4.147]){
    cyl(g,a,y+.043,-1.076,.521,.557,.085,0x182536,16)
    cyl(g,a,y+.093,-1.076,.449,.518,.051,ochre,16)
   }
   box(g,a,1.121,-1.511,1.317,2.219,.451,0x833f3a,.062)
   box(g,a,1.161,-1.232,1.013,1.798,.114,0x663038,.057)
   ball(g,a+.369,1.607,-1.132,.076,.076,.076,pale)
   box(g,a,6.198,-1.601,1.306,.801,.373,0x103342)
   for(let k=-1;k<=1;k++)gem(g,a+k*.337,6.193,-1.336,.138,.262,.061,k===0?pale:jade)
  }
  for(let k of [-1,1]){
   let a=x+2.319*k
   cyl(g,a,3.811,-.756,.218,.267,7.66,0x763837,12)
   for(let i=0;i<=6;i++)cyl(g,a,.249+[0,.189,.35,1.975,5.314,5.507,5.849][i],-.756,.347,.327,.135,i%2?pale:ochre,12)
  }
  for(let k=0;k<5;k++){
   box(g,x,6.45+.219*k,-1.221,4.876,.197,1.581,k%2?trim:wood)
  }
  // Lanterns, chains, velvet ropes.
  let a=s*3.189
  rod(g,[a,9,.816],[a,5.813,.816],.026,ochre)
  for(let j=0;j<3;j++)ring(g,a,6.229+.163*j,.816,.067,.018,pale).rotation.x=0
  cyl(g,a,5.971,.816,.08,.338,.243,ochre,8)
  cyl(g,a,5.541,.816,.271,.187,.653,0xffe699,8)
  cyl(g,a,5.191,.816,.232,.132,.129,ochre,8)
  for(let j=0;j<5;j++){
   const u=j*tau/5
   rod(g,[a+.275*cos(u),5.853,.816+.275*sin(u)],[a+.199*cos(u),5.217,.816+.199*sin(u)],.022,trim)
  }
  for(let k=0;k<3;k++){
   let q=(2.559+k*2.417)*s
   cyl(g,q,.134,.69,.141,.281,.268,ochre)
   cyl(g,q,.596,.69,.043,.065,1.062,pale)
   ball(g,q,1.176,.69,.124,.124,.124,pale)
   if(k)for(let j=0;j<11;j++){
    let v=t=>[q-s*2.417*t,1.068-.428*sin(PI*t),.69]
    rod(g,v(j/11),v((j+1)/11),.073,0xc42c41)
   }
  }
 }
 // Cabinet centerpiece inspired by a brass astrolabe.
 const z=-1.56,y=3.956
 face(g,0,y,z,3.12,.387,trim,60)
 face(g,0,y,z+.235,3.032,.168,ochre,60)
 face(g,0,y,z+.357,2.918,.164,0x1a424e,60)
 face(g,0,y,z+.488,2.531,.129,0x15203b,60)
 for(let i=0;i<48;i++){
  let a=i*tau/48,d=i%4===0?.219:.088
  rod(g,[2.83*cos(a),y+2.83*sin(a),z+.559],[(2.83-d)*cos(a),y+(2.83-d)*sin(a),z+.559],i%4?.022:.045,i%4?jade:pale)
 }
 for(let r of [1.793,2.305,2.492])hoop(g,0,y,z+.622,r,.024,r>2.48?pale:0x385065)
 for(let i=0;i<5;i++){
  let a=(i-2)*.365
  let d=i%2?.139:.182
  gem(g,sin(a)*2.416,y+cos(a)*2.416,-.848,d,d*1.44,.112,i%2||count<(i===0?3:i===2?6:12)?ochre:0x88ffff)
 }
 for(let i=0;i<16;i++){
  let a=i*tau/16
  let dx=cos(a)*2.128,dy=sin(a)*2.128,r=i%2?.06:.118
  gem(g,dx,dy+y,-.711,r*.35,r*1.444,r*.4,pale)
  gem(g,dx,dy+y,-.712,r,r*.332,r*.41,pale)
 }
 for(let i=0;i<6;i++)cyl(g,0,[.24,.798,1.435,1.681,1.79,1.823][i],.78,[2.232,1.836,1.71,1.944,1.776,1.544][i],[2.412,1.977,1.689,1.914,1.876,1.66][i],[.464,.883,.417,.182,.126,.144][i],[trim,peacock,wood,ochre,pale,0x5b3245][i],32)
 box(g,0,.01,3,6,.022,8,0x9a3444)
 for(let j of [-1,1])box(g,j*2.815,.03,3,.044,.015,8,pale)
 bake(g)
 const lights=group(scene)
 for(let side of [-1,1]){
  let mat=new T.MeshBasicMaterial({color:0xffd475,transparent:true,blending:T.AdditiveBlending,opacity:.086,depthWrite:false})
  cyl(lights,side*3.19,3.165,.815,.083,1.341,4.206,mat,12)
 }
 const brass=group(scene,0,3.982,-.49)
 brass.scale.z=.148
 const orbital=group(brass)
 for(let k=0;k<2;k++){
  let q=group(orbital);q.rotation.z=.582+k*1.886
  ring(q,0,0,0,2.007,.014,k?pale:ochre)
  ball(q,k?-2.007:2.007,0,0,.084,.09,.084,k?0x4fffd6:0xffbb36)
 }
 bake(orbital)
 const figures=[actor('theo'),actor('pup')]
 figures.forEach((p,i)=>{
  p.position.set(i?5.969:-5.955,0,1.844);p.rotation.y=i?-1.894:1.941
  scene.add(p);shadow(scene,p.position.x,p.position.z,1.5,.854,.672,.021)
 })
 return {figures,orbital}
}
const amounts=[50,100,300],milestones=[3,6,12]
function tag(c,x,y,w,title,fill=navy,col=cream,size=24,h=50){
 panel(c,x-w*.5,y-h*.5,w,h,fill,fill===navy?'#e7af60':ink,h*.46,3)
 txt(c,title,x,y+1,size,col)
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,80)
 scene.background=new T.Color(deep)
 const light=lights(scene)
 light.sky.color.set(0xd9edff);light.sky.groundColor.set(0x9e7694);light.sky.intensity=1.43
 light.sun.color.set(0xffedc8);light.rim.color.set(0x84ddff);light.rim.intensity=1.144
 const records=ctx.state.relics||{},owned=i=>records[i]>0
 const count=relics.reduce((j,r,i)=>j+Number(owned(i)),0)
 const hall=ctx.state.hall??={}
 const {orbital,figures}=room(scene,count)
 const last=Number.isInteger(hall.last)&&hall.last>=0&&hall.last<12?hall.last:0
 const tone=(f,delay=0)=>ctx.tone(f,.265,'triangle',.085,f*1.009,delay)
 let i=count&&!owned(last)?relics.findIndex((_,k)=>owned(k)):count?last:6
 let t=0,spawn=0,close=false,zoom=0,award=0,spin=0,drag=0,hold=null
 let paid=hall.paid||0
 for(let n=0;n<milestones.length;n++){
  if(count>=milestones[n]&&paid<milestones[n]){paid=milestones[n];award+=amounts[n]}
 }
 if(award){
  hall.paid=paid;ctx.state.money+=award;ctx.save()
  ;[392,494,587,784,988,1174].forEach((f,j)=>tone(f,.112*j))
 }
 const models=relics.map((r,index)=>{
  let q=specimen(index);q.removeFromParent()
  q.material=new T.MeshPhongMaterial({vertexColors:true,color:0xffffff,shininess:index%3===2?16:45,specular:index%3===2?0x291c10:0x6a5549,side:T.DoubleSide})
  const [x,y]=exhibitSlot(index)
  let mini=q.clone();scene.add(mini,q)
  if(!owned(index))mini.material=new T.MeshLambertMaterial({color:0x234357,emissive:0x0e2132})
  mini.position.set(x,y-.09,-.989)
  mini.scale.setScalar(.465)
  const plaque=box(scene,x,y-.73,-.576,.879,.091,.178,owned(index)?r.color:0x674941,.029)
  return {q,mini,plaque}
 })
 const stand=shadow(scene,0,.78,1.3,.883,.653,1.924)
 const glow=new T.PointLight(0xffe6af,6,6.7,1.5);glow.position.set(-1.28,5.851,2.19);scene.add(glow)
 const choose=n=>{
  const next=(n+12)%12
  if(i!==next){i=next;hall.last=i;spawn=t;spin=drag=0;hold=null;tone(415+13*i);tone(587+17*i,.06)}
  else inspect()
 }
 const inspect=()=>{
  close=!close;spin=close?1.32:0;drag=0
  tone(close?880:587)
 }
 const project=(x,y,z)=>[640+x*80,360-(y-3.3)*79+z*12.8]
 function update(dt){
  t+=dt
  const p=ctx.pointer||{}
  if(ctx.hit('Escape')||(!ctx.touch&&p.hit&&p.x<140&&p.y<88)){ctx.exit();return}
  if(t>.11){
   const d=ctx.hit('KeyA')?-1:ctx.hit('KeyD')?1:ctx.hit('KeyW')?-3:ctx.hit('KeyS')?3:0
   if(d)choose(i+d)
   else if(p.hit){
    let slot=-1
    if(!close)for(let k=0;k<12;k++){
     let [x,y]=project(...exhibitSlot(k),-.989)
     if(Math.abs(p.x-x)<52&&Math.abs(p.y-y)<61)slot=k
    }
    if(slot>=0)choose(slot)
    else if(Math.abs(p.y-284)<53&&(Math.abs(p.x-416)<48||Math.abs(p.x-864)<48))choose(i+(p.x<640?-1:1))
    else if(p.x>431&&p.x<849&&p.y>81&&p.y<464)hold={start:p.x,last:p.x,moved:false}
    else if(p.x>458&&p.x<822&&p.y>=609)inspect()
   }else if(ctx.hit('Space'))inspect()
  }
  if(hold){
   if(p.down){
    if(Math.abs(hold.start-p.x)>5)hold.moved=true
    if(hold.moved)drag+=(p.x-hold.last)*.015
    hold.last=p.x
   }else{if(!hold.moved)inspect();hold=null}
  }
  let age=cap((t-spawn)/.483),born=1-(1-age)**3
  zoom+=(Number(close)-zoom)*(1-exp(-dt*8))
  const center=3.3+zoom*.43
  camera.position.set(0,center+4.34,27);camera.lookAt(0,center,0);camera.zoom=1+.493*zoom
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  orbital.rotation.y=.238*t;orbital.rotation.x=-.162+.063*sin(t*1.97)
  models.forEach(({q,mini,plaque},k)=>{
   let sel=k===i
   q.visible=sel
   mini.rotation.y=sel?sin(t*1.945)*.511:-.182
   mini.position.y=exhibitSlot(k)[1]-.067+(sel?.037*sin(t*3):0)
   plaque.scale.y=sel?.161:.091
   if(sel){
    let a=1.168+born*.093+sin(age*PI)*.134
    q.position.set(0,4.471+.064*sin(t*1.54)+.083*(1-zoom),1.124)
    q.rotation.set(-.126+.054*sin(t*1.832),-.263+.429*sin(t*1.02)+.836*(1-born)+drag+(close?tau*(1-cap(spin/1.32)**2):0),.064*sin(t*.914))
    q.scale.setScalar(a*.975*(1-.041*zoom))
   }
  })
  spin=max(0,spin-dt)
  stand.scale.x=2.184+.214*sin(t*1.54)
  figures.forEach((m,k)=>{
   let cheer=award?cap((t-.247*k)/.977):0
   m.tick(t+k*.76,0,0,cheer);m.position.y=.342*sin(PI*cheer)
  })
 }
 function draw(c){
  const r=relics[i],touch=ctx.touch
  const unlocked=owned(i),seam=i>=9?i-9:Math.floor(i/3),floor=seam+(i>=9?5:1)
  c.save();c.lineCap=c.lineJoin='round'
  if(!touch)tag(c,82,45,114,'Esc  Exit',cream,ink,22)
  tag(c,touch?248:311,45,310,'Hall of Minerals',navy,cream,31)
  const n=milestones.findIndex(q=>count<q)
  const reward=award&&t<4.7?'Exhibit award!   +'+award+' scrip':n<0?'All 12 exhibits on display!':amounts[n]+' scrip at '+milestones[n]+' exhibits'
  tag(c,699,45,393,reward,award&&t<4.7?gold:navy,award&&t<4.7?ink:gold,25)
  tag(c,1046,45,237,count+' / 12   Found',navy,mint)
  for(let k=0;k<38;k++){
   const a=k*6.713+t*.026,b=sin(k*7.985+t)*.5+.5,d=k%3?153:221
   const x=640+cos(a)*d,y=291+sin(a)*d*.824
   c.save();c.translate(x,y);c.scale(2+b*5,2+b*5);c.globalAlpha=.216+b*.683
   c.fillStyle=k%2?'#fff1b0':'#8aefff';c.beginPath()
   c.moveTo(0,-1.2);c.lineTo(.24,-.2);c.lineTo(.94,0);c.lineTo(.22,.19);c.lineTo(0,1.2);c.lineTo(-.22,.19);c.lineTo(-.94,0);c.lineTo(-.24,-.2);c.closePath();c.fill();c.restore()
  }
  if(zoom<.03){
   models.forEach(({mini},k)=>{
    let [x,y]=project(mini.position.x,mini.position.y,mini.position.z)
    if(k===i){c.beginPath();c.roundRect(x-48,y-53,96,109,17);c.strokeStyle=gold;c.lineWidth=3;c.stroke()}
    if(!owned(k))txt(c,'?',x,y,33,k===i?gold:cream,'center','Fat',5,ink)
   })
  }
  for(let sign of [-1,1]){
   let x=640+224*sign,y=284
   panel(c,x-29,y-29,58,58,navy,gold,29,3)
   c.beginPath();c.moveTo(x-sign*4,y-12);c.lineTo(x+sign*8,y);c.lineTo(x-sign*4,y+12);c.strokeStyle=cream;c.lineWidth=6;c.stroke()
   if(!touch)tag(c,x,y+52,39,sign<0?'A':'D',cream,ink,21,32)
  }
  panel(c,252,475,776,203,cream,ink,28,5)
  const stage=unlocked?'On display   •   '+records[i]+' found':'Study model   •   Not found'
  tag(c,640,476,319,stage,unlocked?'#217a66':navy,cream,22,42)
  txt(c,r.name,640,530,38,ink)
  txt(c,r.rarity+'   •   '+seams[seam]+'   •   Gallery '+floor+'+',640,569,23,'#13736a')
  const hint=i>=9?'Check both sides, three seams off center in row six.':i%3===2?'Check both sides, two seams off center in row three.':'Mine the sparkling seams straight north of the entrance.'
  txt(c,unlocked?stories[i]:hint,640,608,22,'#70453b','center','Body')
  const controls=close?(touch?'A   Hall    •    Drag to turn':'Space   Hall    •    Drag to turn'):(touch?'A   Inspect    •    Tap a shelf':'Space   Inspect    •    W / S   Jump row')
  tag(c,640,664,touch?336:420,controls,gold,ink,22,46)
  if(award&&t<2.081){
   for(let k=0;k<73;k++){
    let y=-(k%11)*42+t*(383+184*sin(k)),x=640+549*sin(7.14*k)+t*36*cos(k*5.3)
    c.save();c.translate(x,y);c.rotate(k+t*4);c.fillStyle=[mint,gold,'#ff7380'][k%3];c.fillRect(-4,-7,7,14);c.restore()
   }
  }
  c.restore()
 }
 update(0)
 return {scene,camera,update,draw}
}
