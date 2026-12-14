import * as T from 'three'
import {group,box,ball,rod,cyl,gem,bake} from './geo.js'
const {PI,abs,hypot,sin,cos}=Math,tau=2*PI,dirs=[-1,1]
const earth=0x754352,wood=0x663542,sun=0xffbc53
const colours=[
 ['#8ebb55','#aacc60','#689946','#ffdf9d','#db9e60'],
 ['#90aa58','#c7be58','#75863e','#ffd491','#d39757'],
 ['#66ac66','#9cc25c','#477c51','#fadc9e','#d49b6b'],
 ['#95c758','#b6d86c','#69a344','#ffdf91','#e9a767'],
 ['#44888c','#72aea0','#316375','#b0c9bf','#789798']
]
export function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function grass(k,r,trees,rocks){
 const cv=document.createElement('canvas'),n=1024,rand=rng(317+k),c=cv.getContext('2d')
 cv.width=cv.height=n
 c.translate(n/2,n/2);c.scale(n/r*.5,n/r*.5)
 c.lineCap='round';c.lineJoin='round'
 function dot(x,y,w,h,color,a=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()}
 function paint(stops){
  const g=c.createRadialGradient(0,0,.1,0,0,r)
  for(const [a,v] of stops)g.addColorStop(a,v)
  return g
 }
 const [base,top,low,lane,rim]=colours[k]
 c.fillStyle=paint([[0,top],[.47,base],[.89,base],[1,low]])
 c.fillRect(-r,-r,r*2,r*2)
 for(let i=0;i<185;i++){
  const a=rand()*tau,d=r*rand(),x=sin(a)*d,z=cos(a)*d
  dot(x,z,.71+rand()*2,.5+rand(),[low+'25',top+'39',top+'68'][i%3],a+PI/2)
 }
 // Scatter curved blades in the sod in small triangular clumps.
 for(let i=0;i<920;i++){
  const x=(rand()-.5)*2*r,z=(rand()-.5)*2*r
  if(x*x+z*z>r*r)continue
  const n=rand()*1.15+.35
  for(let j=0;j<3;j++){
   const a=j-1
   dot(x+.085*n*a,z-(j===1?.048:0),.031*n,n*.072,j===1?'#fff99c5b':low+'ad',a*.668)
  }
  if(i%13===0)dot(x-.12,z+.11,n*.056,n*.056,i%2?'#fffcdd':'#ffd854')
 }
 // Compass trails meet in a station-specific tile at each clearing.
 function path(color,width){
  c.beginPath()
  if(k===0||k===1||k===3){
   c.moveTo(k===1?0:-r,0)
   c.bezierCurveTo(-1.25,.036,1.31,0,k===3?0:r,0)
  }
  c.moveTo(0,k===0||k===2?-r:-4)
  c.lineTo(0,k===0||k===4?r:0)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
  dot(0,0,width*.686,width*.686,color)
 }
 for(let i=0;i<3;i++)path([low,rim,lane][i],[3.072,2.932,2.757][i])
 function onRoad(x,z){
  return (abs(z)<1.31&&(!k||k===3&&x<0||k===1&&x>0))||
   (abs(x)<1.31&&(!k||k===4&&z>0||k===2&&z<0||z<0&&z>-3.5))
 }
 for(let i=0;i<880;i++){
  const x=(rand()-.5)*2*r,z=(rand()-.5)*2*r
  if(!onRoad(x,z))continue
  const a=(rand()-.5)*PI
  dot(x,z,.21*rand()+.06,.1*rand()+.03,rand()<.5?'#fff8c977':rim+'53',a)
 }
 for(let j=0;j<16;j++){
  const a=j*tau/16
  dot(1.68*sin(a),1.68*cos(a),.283,.116,j%2?rim:'#ffedad',-a)
 }
 dot(0,0,1.384,1.384,rim)
 dot(0,0,1.321,1.321,k===4?'#544967':'#ba774e')
 dot(0,0,1.218,1.218,k===4?'#756896':'#e3a96c')
 dot(0,0,.627,.627,rim)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  c.save();c.rotate(a)
  c.fillStyle=j%2?'#fff5bb':'#ffe393'
  c.beginPath();c.moveTo(0,j%2?.78:1.12);c.lineTo(.149,.27);c.lineTo(-.149,.27);c.fill()
  c.restore()
 }
 dot(0,0,.28,.28,'#f99565');dot(0,0,.179,.179,'#fff5bb')
 // Darken the ground under structure footprints, keeping tunnel floors warm.
 function cast(x,y,w,h,a,strength){
  c.save();c.translate(x,y);c.rotate(a);c.scale(w,h)
  const g=c.createRadialGradient(0,0,.15,0,0,1)
  g.addColorStop(0,'rgba(46,28,47,'+strength+')');g.addColorStop(.73,'rgba(45,25,44,'+strength*.61+')');g.addColorStop(1,'rgba(41,21,37,0)')
  dot(0,0,1,1,g);c.restore()
 }
 for(const [x,z,scale] of trees)cast(x+.34*scale,z-.4*scale,1.73*scale,2.2*scale,.49,.408)
 for(const [x,z,q] of rocks)cast(x+.1,z-.08,q*1.306,q*.962,.024,.46)
 cast(.43,-6.123,5.65,4.181,.2,.448)
 for(let d of dirs)cast(2.644*d,-4.58,1.467,1.555,.103,.37)
 // A border of roots and rocks along the crags.
 c.strokeStyle=low+'c0';c.lineWidth=.167;c.beginPath();c.arc(0,0,r-.08,0,tau);c.stroke()
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function hillside(g,k,r,trees,rocks){
 const turf=group(g),rand=rng(9183+k),lip=[0x94b950,0xc3a34a,0x8cab53,0x9fbf55,0x4d8c89][k]
 cyl(turf,0,-3.24,0,r-.27,r*.658,5.45,0x794557,36)
 cyl(turf,0,-6.775,0,r*.658,r*.2,3.12,0x503754,24)
 cyl(turf,0,-1.12,0,r-.097,r-.3,1.918,0xb46954,44)
 for(let i=0;i<42;i++){
  let a=i/42*tau,q=r-.3-rand()*.59,b=rand()
  const x=q*sin(a),z=q*cos(a),h=rand()*4+.75
  cyl(turf,x,-h*.5-.793,z,.58+rand()*.294,.561,h,[0x934857,0xb56351,0x884951,0xd28c5d][i%4],6)
  gem(turf,x,-h-.784,z,.953,1.251,.872,0x764852)
  if(b<.58)gem(turf,x,-.783,z,.925,.716,.915,i%3===0?0x386456:0x597949)
  if(i%3===0){
   let y=-.37
   for(let j=0;j<4;j++){
    y-=.358
    gem(turf,(r+.042)*sin(a)+.09*sin(i+j),y,(r+.042)*cos(a)+.09*cos(i+j),.194,.352,.233,j%2?0x558052:0x648e4c)
   }
  }
 }
 cyl(turf,0,-.365,0,r,r-.018,.672,lip,64)
 for(let i=0;i<72;i++){
  const a=i/72*tau,f=r-.214,x=f*sin(a),z=f*cos(a),h=.3+rand()*.624
  const crossing=(k===0||k===1||k===3)&&abs(z)<2.14||(k===0||k===2||k===4)&&abs(x)<2.14
  ball(turf,x,-.434,z,.331,crossing?.368:h,.37,i%3===2?0x6a8942:lip,6)
 }
 bake(turf)
 const floor=new T.Mesh(new T.CircleGeometry(r,64),new T.MeshLambertMaterial({map:grass(k,r,trees,rocks)}))
 floor.rotation.x=-PI*.5
 g.add(floor)
}
function bloom(g,x,z,s,col,rand){
 const y=.264*s,h=.077*s,a=rand()*tau
 for(let i=0;i<4;i++){
  const t=i*PI*.5+a
  gem(g,x+cos(t)*h,y,z+sin(t)*h,.089*s,.073*s,.098*s,col)
 }
 gem(g,x,y+.062*s,z,.066*s,.052*s,.059*s,sun)
}
export function garden(g,k,r,patches){
 const rand=rng(20296+k),p=group(g)
 const flora=[0x5c983b,0x88b437,0x4f8b3a,0x9eb449],flowers=[[0xff8b4a,0xffe8bb,0xffc430],[0xff5f77,0xffb655,0xffe7b7],[0xf78071,0xfffbdf,0xffc536],[0xffd341,0xff6d59,0xfff4b4],[0xb9b4f5,0xffd679,0xd8f5ff]][k]
 for(const [x,z,q] of patches){
  const a=rand()*tau
  for(let i=0;i<3;i++)gem(p,x+cos(a+i)*.109,.27*q,z+sin(a+i)*.108,.391*q,.282*q,.38*q,flora[~~(rand()*4)]).rotation.z=(i-1)*.38
  if(rand()>.655){
   for(let d of [0,1]){
    const u=x+sin(a)*.36*d,v=z+cos(a)*.36*d,t=q*(1-d*.29)
    cyl(p,u,.39*t,v,.123*t,.143*t,.655*t,0xffe3ae,6)
    ball(p,u,.738*t,v,.339*t,.214*t,.339*t,k===4?0x98d7fe:0xf34836,7)
    for(let i=-1;i<=1;i++)gem(p,u+i*.135*t,.828*t,v+.173*t,.056*t,.06*t,.053*t,0xfff5c3)
   }
  }else{
   for(let d of [-1,1]){
    const u=x+d*.45*cos(a),v=z+d*.44*sin(a)
    if(hypot(u,v)<r-.14)bloom(p,u,v,.86+.32*rand(),flowers[~~(rand()*3)],rand)
   }
  }
 }
 for(let j=0;j<14;j++){
  const a=rand()*tau,q=r-.66-rand()*.318,x=sin(a)*q,z=cos(a)*q
  if(abs(x)<2.75||abs(z)<2.75)continue
  for(let i=-1;i<=1;i++)gem(p,x+i*.348,-.014,z,.516,rand()*.451+.279,.343,i?0xaa7965:0x8b5e5f).rotation.y=a
 }
 return bake(p)
}
function fir(mix){
 const p=group(null)
 cyl(p,0,.762,0,.143,.284,1.648,0x764535,8)
 for(let d of dirs)rod(p,[d*.138,.587,0],[d*.53,1.062,.17],.127,wood,.087)
 const pal=[[0x1b4953,0x16635a,0x287965,0x4e9b66],[0x28465e,0x21525e,0x206865,0x4e8763],[0x154451,0x25626b,0x327575,0x549875],[0x294665,0x285776,0x327297,0x4f9aab]][mix]
 for(let i=0;i<4;i++){
  let a=1-i*.16,u=1.555+i*.918,z=i===3?.034:.094
  cyl(p,0,u-.212,0,.076,a*1.349,1.733,pal[Math.max(0,i-1)],8).rotation.y=i*.298
  cyl(p,0,u,0,z,a*1.334,1.76,pal[i],8).rotation.y=i*.298
  for(let j=0;j<3;j++){
   const theta=j*2.09-.7+i*1.67
   gem(p,sin(theta)*a*.82,u-.527,cos(theta)*a*.82,.367*a,.5,.354*a,pal[Math.min(3,i+1)]).rotation.z=-.31*sin(theta)
  }
 }
 bake(p)
 return p
}
function broadleaf(mix){
 const p=group(null)
 const pal=[[0x467039,0x81a62e,0xa7bb36,0xd0cf58],[0x8d3651,0xd15437,0xf78635,0xffb747],[0x9c375c,0xe55360,0xf58779,0xffaf80],[0x345574,0x286782,0x387d9e,0x4a98b0]][mix]
 cyl(p,0,1.021,0,.129,.249,2.14,wood,8)
 for(let i=0;i<4;i++){
  let x=sin(i*PI/2+.34)*.879,z=cos(i*PI/2+.34)*.761
  rod(p,[0,.867,0],[x,2.249,z],.113,wood,.063)
  ball(p,x,2.411+.43*cos(i*1.642),z,.882,.962,.893,pal[i%2+1],7)
  ball(p,x*.72,1.978,z*.72,1.024,.716,.987,pal[0],7)
  gem(p,x*1.42,2.773+.43*cos(i*1.642),z*1.351,.397,.407,.395,pal[3])
 }
 ball(p,.066,3.027,.044,1.219,.93,1.177,pal[2],8)
 ball(p,-.36,3.44,.25,.954,.615,.731,pal[3],7)
 for(let i=0;i<5;i++)gem(p,1.111*sin(i*1.216),2.997,1.066*cos(i*1.216),.32,.374,.37,pal[2])
 bake(p)
 return p
}
let grove=[]
export function tree(g,x,z,q,kind){
 const model=grove[kind]||(grove[kind]=kind<4?fir(kind):broadleaf(kind-4))
 const obj=model.clone()
 obj.position.set(x,0,z);obj.scale.setScalar(q);obj.rotation.y=sin(x+z)*4.78
 g.add(obj)
 return obj
}
export function bridge(g,x,z,L,across=false){
 const path=group(g,x,0,z),rand=rng(12+L)
 if(across)path.rotation.y=Math.PI/2
 const count=Math.ceil(L/.426),step=L/count
 for(let i=0;i<count;i++){
  const u=step*(i+.5)-L*.5
  box(path,0,-.069,u,3.628+rand()*.105,.173,step-.02,[0xc67549,0xc8814a,0xd5945c,0xd79147][~~(rand()*4)])
  for(let d of dirs)gem(path,d*1.339,.025,u,.059,.037,.059,earth)
 }
 for(let d of dirs){
  box(path,d*1.312,-.23,0,.299,.297,L+.13,wood)
  box(path,d*1.738,-.012,0,.141,.23,L+.043,midBrown)
  for(let j=0;j<=3;j++){
   const b=L/3*j-L*.5
   box(path,d*1.679,.294,b,.224,1.225,.29,wood)
   box(path,d*1.679,.798,b,.243,.105,.319,sun)
   box(path,d*1.679,.969,b,.272,.167,.37,0xffe598)
   if(j<3){
    const low=b+L/6
    for(const k of [.51,.791]){
     rod(path,[d*1.679,k,b],[d*1.679,k-.18,low],.038,0xf7c867)
     rod(path,[d*1.679,k-.18,low],[d*1.679,k,b+L/3],.038,0xf7c867)
    }
   }
   if(j===0||j===3){
    rod(path,[d*1.679,-.085,b],[d*1,-1.386,b+L*.071*(j===3?-1:1)],.102,wood)
    cyl(path,d*1.679,-.642,b,.146,.245,1.776,wood,7)
   }
  }
 }
 bake(path)
 return path
}
const midBrown=0x9a4c38
