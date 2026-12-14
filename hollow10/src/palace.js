// The Grand • a jewel-box cinema. The stage faces +Z, the audience faces -Z.
// The screen is square to every lens so film, subtitles and framing stay intact.
import * as T from 'three'
import {group,box,ball,cyl,rod,gem,bake,lights} from './geo.js'
import {head} from './actors.js'
import {newFriend} from './newfolk.js'
import {model,currentLook} from './fashion.js'
const {PI,sin,cos,abs,max,min,pow}=Math
const sides=[-1,1]
const coal=0x140e21, fig=0x3a172d, burgundy=0x781832, cherry=0xcd1a37,claret=0xa31835
const orange=0xf28a38,brass=0xf7b851,bronze=0x9f5142,honey=0xffd478, ivory=0xfff7ce, petrol=0x212341
const CY=6.75
function line(g,x,y,a,b,z,r,c){rod(g,[x,y,z],[a,b,z],r,c,r,6)}
function star(g,x,y,z,size,color){
 const hub=group(g,x,y,z);hub.scale.setScalar(size)
 for(let i=0;i<4;i++){
  const a=i*PI/4
  let ray=gem(hub,0,0,0,.169,i%2?.47:i? .72:1,.093,color)
  ray.rotation.z=a
 }
}
function glowLayer(g){
 bake(g)
 const m=g.children.find(o=>o.isMesh)
 m.material=new T.MeshBasicMaterial({vertexColors:true})
 return m
}
function surround(g,lamps){
 const border=group(g)
 box(g,0,7,-2.1,44,24,1,0x271729)
 // A stepped gilded proscenium. Each layer sits behind the one inside it.
 for(let [r,hue] of [[.83,coal],[.685,bronze],[.61,fig],[.504,brass],[.475,0x843745],[.28,bronze],[.223,orange],[.17,coal]]){
  box(border,0,CY,-.077-r,16+r*2,9+r*2,.095,hue)
 }
 for(let d of sides){
  for(let i=-25;i<=25;i++)ball(lamps,i*.331,CY+d*4.889,-.112,.053,.053,.053,honey,6)
  for(let i=-14;i<=14;i++)ball(lamps,d*8.39,CY+i*.326,-.112,.053,.053,.053,honey,6)
  for(let a of sides){
   let ch=group(g,8.196*d,CY+a*4.692,.069)
   ch.scale.set(d,a,1)
   for(let k=0;k<3;k++){
    const off=.209*k
    line(ch,off,-.91,off,off,0,.054,brass)
    line(ch,-.897,off,off,off,0,.054,brass)
   }
   star(lamps,d*8.374,CY+a*4.87,.22,.34,ivory)
  }
 }
 // The little sunrise at the top doubles as a stylized miner's headlamp.
 for(let a of [-1,1]){
  for(let j=0;j<4;j++){
   box(g,0,CY+a*(5.097+.112*j),.077,4.97-.712*j,.133,.405,j%2?bronze:brass)
  }
  for(let j=-6;j<=6;j++){
   let ray=group(g,0,CY+a*5.014,.27)
   ray.rotation.z=j*.197
   box(ray,0,a*(.553-abs(j)*.032),0,.132,1.17-abs(j)*.067,.094,j%2?brass:orange)
  }
  let y=CY+5.194*a
  rod(g,[0,y,.209],[0,y,.409],.632,brass,.632,24)
  rod(g,[0,y,.39],[0,y,.423],.526,0x4e2733,.526,24)
  star(lamps,0,y,.458,.493,ivory)
 }
}
// Historiated velvet folds. Center remains fully clear at all three eye points.
function stage(g,lamps){
 box(g,0,.405,.088,35,1.13,3.15,burgundy)
 for(let j=-36;j<=36;j++){
  let x=j*.442
  cyl(g,x,1.046,.027,.269,.331,1.228,j%2?claret:burgundy,8)
 }
 for(let j=0;j<5;j++){
  box(g,0,.927-j*.19,.087,27.058+j*.734,.21,2.05+j*.613,j%2?fig:0x4b1f35)
  box(g,0,1.014-j*.19,1.13+j*.305,27.056+j*.731,.04,.143,brass)
  for(let x=-13;x<=13;x+=.827)box(lamps,x,.935-j*.19,1.197+j*.305,.137,.042,.074,honey)
 }
 // Two swagged, tasseled baffles with scalloped edges.
 for(let d of sides){
  for(let j=0;j<10;j++){
   let x=9.219+.343*j
   let top=x+.354*cos(j*.453),tie=9.997+.202*j
   let z=.238+.375*sin(j*1.55)
   let color=[0xe22241,0xae1830,0x8f1129,0xd52438][j%4]
   rod(g,[d*top,13.745,z],[d*tie,4.24,z],.395,color,.257,10)
   rod(g,[d*tie,4.28,z],[d*(x-.225),.726,z+.178],.256,color,.46,10)
   rod(g,[d*(x-.226),.726,z+.178],[d*(x-.197),.88,z+.161],.466,brass,.461)
   if(j<7){
    let tx=9.689+j*.173
    ball(g,d*tx,12.636,1.112-j*.053,.466,1.655,.201,j%2?cherry:claret)
   }
  }
  for(let q of [0,.209]){
   line(g,d*9.591,4.762+q,d*11.99,3.362+q,1.031,.076,brass)
   line(g,d*9.591,4.762+q,d*9.138,3.61+q,1.035,.054,brass)
  }
  ball(g,d*9.151,3.628,1.116,.192,.172,.19,brass)
  cyl(g,d*9.186,3.229,1.135,.11,.246,.59,orange,8)
 }
 for(let j=-8;j<=8;j++){
  let x=1.96*j, y=13.76+cos(j*1.68)*.208
  ball(g,x,y-.105,.38,2.104,1.135,.434,brass,16)
  ball(g,x,y,.486,2.095,1.145,.495,j%2?claret:cherry,16)
 }
}
// Tiered box balconies, wall sconces and illuminated fanwork along the aisle.
function wings(g,lamps){
 for(let d of sides){
  box(g,d*14.6,8.6,9,1.22,21.5,28,0x281a35)
  for(let x=11.374;x<15.76;x+=.236)box(g,d*x,8,-.654,.132,17.87,.747,x>13?petrol:0x532442)
  for(let side of sides)for(let j=0;j<3;j++){
   let x=d*(12.671+side*(1.024+j*.146))
   box(g,x,7.254,.35,.181,14.38,1.15,j===1?brass:bronze)
  }
  for(let y of [3.117,6.891,10.743]){
   for(let i=-3;i<=3;i++){
    let a=group(g,d*12.663,y-1.599,1.182)
    a.rotation.z=.217*i
    let l=2.14-.209*abs(i)
    cyl(a,0,l*.59,0,.101,.045,l,i%2?brass:bronze)
   }
   for(let j=-1;j<=1;j++)box(lamps,d*12.685+.226*j,y-.172*abs(j),1.375,.134,1.139-.38*abs(j),.145,j?0xff9951:honey)
   star(lamps,d*12.685,y+1.232,1.428,.336,brass)
  }
  for(let z of [2.998,8.351,13.62,18.981]){
   let bp=group(g,d*13.834,4.147,z)
   for(let [y,rt,rb,h,col] of [[.154,1.349,.194,1.411,bronze],[1.127,1.998,1.325,.724,fig],[1.561,2.127,1.925,.236,brass],[1.897,2.108,2.059,.58,burgundy],[2.298,2.125,2.128,.22,brass]])cyl(bp,0,y,0,rt,rb,h,col,18)
   for(let i=-5;i<=5;i++){
    let a=i*.267
    ball(lamps,d*(13.834-2.108*cos(a)),6.071,z+2.108*sin(a),.069,.069,.069,orange,6)
   }
   for(let j of [-1,1]){
    for(let k of [-1,0,1]){
     let x=13.67-abs(k)*.1,dd=z+j*2.535+k*.229
     box(g,d*x,8,dd,.431,16,.145,k===0?brass:bronze)
     box(lamps,d*(x-.24),8.9,dd,.092,1.934-abs(k)*.403,.11,honey)
    }
   }
  }
 }
}
// A small paper carton with stripes, a scalloped scoop and an actual kernel pile.
function snacks(g,x,y,z,drink){
 const p=group(g,x,y,z)
 cyl(p,0,-.27,0,.275,.218,.139,coal)
 if(drink){
  cyl(p,0,0,0,.156,.124,.448,0x1eb2b0)
  cyl(p,0,.239,0,.196,.191,.046,ivory)
  rod(p,[0,.238,0],[.105,.527,0],.027,cherry)
  return
 }
 cyl(p,0,.033,0,.224,.179,.474,ivory,16)
 for(let i=0;i<8;i++){
  let a=i*PI/4
  let s=group(p)
  s.rotation.y=a
  box(s,0,.037,.201,.083,.465,.015,cherry).rotation.x=.093
 }
 for(let j=0;j<14;j++){
  let a=j*2.4,r=.194*Math.sqrt(j/14)
  gem(p,sin(a)*r,.394-r*.574,cos(a)*r,.082,.095,.087,j%2?0xffb940:ivory)
 }
}
function chair(g,x,y,z){
 let h=group(g,x,y,z)
 // Seat backs with a single scalloped headrest and small brass fittings.
 box(h,0,.643,-.027,1.38,.253,1.137,burgundy)
 box(h,0,1.028,.414,1.393,1.391,.324,0x40102c,.136)
 box(h,0,1.122,.567,1.367,1.257,.18,claret,.087)
 box(h,0,1.166,.626,1.253,1.06,.123,0x811531,.054)
 box(h,0,1.161,.714,.631,.036,.038,bronze)
 for(let a of [-1,1]){
  box(h,.742*a,.751,0,.185,.794,1.215,0x4a2536)
  box(h,.742*a,1.126,0,.173,.112,1.218,bronze)
  ball(h,.708*a,1.298,.625,.049,.051,.041,brass,6)
 }
}
function audience(g,lamps,people){
 const cast=[
  ['bear','fox',null,'coon',null,'owl','pup',null,'cat','rat','bear'],
  [null,'coon','cat',null,'rat','bear','fox','pup',null,'otter',null],
  ['pup',null,'owl','bear',null,'theo','rat','cat',null,'fox','pup'],
  ['cat','bear','fox','coon',null,'owl',null,'bear','cat','fox','pup']
 ]
 const faces=[]
 for(let row=0;row<cast.length;row++){
  let z=4.896+row*3.017,floor=.087+row*.451
  box(g,0,floor-.474,z,31,.91,3.024,fig)
  for(let d of sides){
   for(let k=0;k<3;k++){
    let f=group(g,10.241*d,floor,z+k-.936)
    box(f,0,k*.14,0,1.975,.133,.997,claret)
    for(let j of sides)box(lamps,10.241*d+j*.913,floor+k*.14+.101,z+k-.936,.044,.047,.717,orange)
   }
  }
  for(let i=0;i<cast[row].length;i++){
   let x=(i-5+(row%2?.5:0))*1.74
   let kind=cast[row][i]
   chair(g,x,floor,z)
   // The miner leaves tall hats beside him so nobody has to peer over
   // a train, cheeseburger or sapling to read the bottom of the film.
   if(!kind&&row===2&&i===4){
    const look=currentLook()
    if(look){
     let hat=model(look)
     hat.position.set(x,floor+1.794,z+.478)
     hat.rotation.set(.108,-.211,.027)
     hat.scale.setScalar(.674)
     people.add(hat)
    }
    snacks(g,x+.742,floor+1.686,z+.526,false)
   }
   if(!kind)continue
   let scale=kind==='rat'?1.205:kind==='theo'?1.028:1
   const person=group(people,x,floor+(kind==='rat'?1.931:1.896),z-.094)
   person.rotation.y=PI+x*.065
   person.scale.setScalar(scale)
   let h
   if(['otter','owl','fox'].includes(kind)){
    h=newFriend(kind).parts.head
    h.position.set(0,0,0)
   }else h=head(kind)
   person.add(h)
   ball(person,0,-.737,-.021,.47,.488,.301,kind==='theo'?ivory:kind==='coon'?0x5b9275:0x8d293b)
   bake(person)
   const side=i%2?1:-1
   if(i%3!==1||kind==='theo'||kind==='rat')snacks(g,x+.742,floor+1.633,z+.527,kind!=='theo'&&i%3===2)
   faces.push({person,kind,y:person.position.y,phase:i*2.3+row*.7})
  }
 }
 return faces
}
// One draw call for all tossed kernels. Each has a ballistic trajectory.
function shower(scene){
 const count=84, dummy=new T.Object3D()
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),count)
 mesh.geometry.addEventListener("dispose",()=>mesh.dispose())
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<count;i++)mesh.setColorAt(i,new T.Color([ivory,0xffbe51,0xffec91][i%3]))
 scene.add(mesh)
 return r=>{
  mesh.visible=r>0
  if(!mesh.visible)return
  for(let i=0;i<count;i++){
   let p=(1-r)*1.48-(i%7)*.048
   let a=i*2.39,x=(-4.7+2.23*(i%5))+.817*cos(a),z=9+4.224*sin(i*1.94)
   let y=2.42+(6.86+1.138*sin(a))*p-7.5*p*p
   dummy.position.set(x+p*cos(a)*1.955,y,z+p*1.221*sin(a))
   dummy.rotation.set(a+p*3.4,p*6,a)
   dummy.scale.setScalar(p<=0||y<2.36?0:.057+.02*sin(a))
   dummy.updateMatrix()
   mesh.setMatrixAt(i,dummy.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
// Painted light falloff in the folds, plus four clips of spill from the
// projected reel. The wash lives outside the picture area, including corners.
function studio(scene){
 const c=document.createElement('canvas')
 c.width=c.height=192
 const cv=c.getContext('2d')
 let radial=cv.createRadialGradient(96,96,0,96,96,96)
 for(let [r,a] of [[0,.94],[.12,.82],[.28,.48],[.5,.183],[.82,.035],[1,0]])radial.addColorStop(r,'rgba(255,255,255,'+a+')')
 cv.fillStyle=radial;cv.fillRect(0,0,192,192)
 const map=new T.CanvasTexture(c)
 function layer(list,intensity){
  const g=new T.BufferGeometry(),pos=[],uv=[],rgba=[],indices=[]
  for(let [x,y,z,w,h,angle,col,ix=0,iy=0] of list){
   const start=pos.length/3
   for(let [i,j] of [[0,0],[1,0],[0,1],[1,1]]){
    const u=(i-.5)*w,v=(j-.5)*h
    pos.push(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z)
    uv.push(ix===0?i:ix<0?i*.5:.5+i*.5,iy===0?j:iy<0?j*.5:.5+j*.5)
    rgba.push(...new T.Color(col).toArray())
   }
   indices.push(start,start+1,start+2,start+1,start+3,start+2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgba,3))
  g.setIndex(indices)
  let material=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:intensity})
  const m=new T.Mesh(g,material)
  m.renderOrder=-1
  scene.add(m)
  return material
 }
 const wash=[],spill=[]
 for(const d of sides){
  for(let row of [3.1,6.94,10.789])wash.push([d*12.683,row,1.491,3.452,4.912,0,0xff983b])
  for(let y of [CY-4.9,CY+4.9])for(let i=-4;i<=4;i++)wash.push([i*1.98,y,.421,4.38,.689,0,0xff992a])
  for(let y=CY-4.77;y<=CY+4.88;y+=1.071)wash.push([d*8.402,y,.27,.656,2.636,0,0xff992a])
  wash.push([0,CY+d*5.196,.52,2.35,1.41,0,0xffbb46])
  // A reflected red band highlights the forward corner of each side curtain.
  wash.push([d*9.834,6.45,1.1,2.82,13.73,-d*.102,0xff371d])
  for(let i=0;i<3;i++){
   let x=9.72+i*.39
   spill.push([x*d,8.95,1.64,1.32+.3*i,13.63,d*(.08+i*.047),0xadbcff])
  }
  spill.push([d*10.041,CY,.588,3.78,14.99,0,0xffffff,d])
  spill.push([0,CY+d*5.648,.073,21.278,2.235,0,0xffffff,0,d])
 }
 layer(wash,.429)
 const material=layer(spill,.188)
 // Dust near the side sconces. The projection itself remains clean.
 const dust=new Float32Array(200*3)
 for(let i=0;i<200;i++){
  let a=i*3
  dust[a]=(i%2?1:-1)*(8.748+3.529*(sin(i*4.579)*.5+.5))
  dust[a+1]=7.151+5.863*sin(i*3.977)
  dust[a+2]=1.51+(i*4.841%3.124)
 }
 let scatter=new T.BufferGeometry()
 scatter.setAttribute('position',new T.BufferAttribute(dust,3))
 let motes=new T.Points(scatter,new T.PointsMaterial({map,size:.079,opacity:.574,color:0xffe2b6,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(motes)
 return (t,tint)=>{
  material.color.copy(tint);material.opacity=.153+.012*sin(t*19.175)
  motes.position.y=sin(t*.17)*.488
  motes.position.x=cos(t*.24)*.328
 }
}
export function palace(scene,screenMaterial){
 const camera=new T.PerspectiveCamera(33,16/9,.07,80),{sky,sun,rim}=lights(scene)
 scene.background=new T.Color(coal)
 sky.intensity=.686;sky.color.set(0xffc9c9);sky.groundColor.set(0x572145)
 sun.intensity=.573;sun.position.set(-2,5,3);sun.color.setHex(0xffc67f)
 rim.position.set(0,6,-8)
 let g=group(scene),lamps=group(scene),people=group(scene)
 people.name='Picture Show audience'
 surround(g,lamps);stage(g,lamps);wings(g,lamps)
 const faces=audience(g,lamps,people)
 bake(g);glowLayer(lamps)
 const screen=new T.Mesh(new T.PlaneGeometry(16,9),screenMaterial)
 screen.position.set(0,CY,0);scene.add(screen)
 const kernels=shower(scene), spill=studio(scene)
 const tint=new T.Color(),base=new T.Color(0xffdfc7)
 function update(t,seat=1,glow=base,reaction=0){
  seat=max(0,min(2,Math.round(seat)))
  camera.position.set(0,[6.13,6.15,6.742][seat],[27.88,23.038,19.57][seat])
  camera.updateMatrixWorld()
  tint.copy(glow||base)
  rim.color.copy(base).lerp(tint,.83);rim.intensity=3.92;spill(t,tint)
  for(const {person,kind,y,phase} of faces){
   const r=sin(reaction*PI)*(.5+.5*sin(PI*3*reaction+phase))
   person.position.y=y+.031*sin(t*2.31+phase)+.421*r
   person.rotation.x=-.211+.059*sin(1.228*t+phase)+r*.127
   let cheer=sin(PI*reaction)
   let look=kind==='rat'?pow(max(0,sin(.744*t+phase)),11):0
   person.rotation.y=PI+person.position.x*.065+(kind==='theo'?.976*PI*cheer:look*PI)+.076*sin(1.184*t+phase)
   person.rotation.z=.056*sin(.913*t+phase)+.175*r
  }
  kernels(reaction)
 }
 update(0)
 return {camera,update,screen}
}
