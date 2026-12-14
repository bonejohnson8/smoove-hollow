// Signal Ridge. Local X is measured from the crossroads below the tower.
// The region can answer collision queries before its first visit.
import * as T from 'three'
import {group,box,ball,cyl,rod,label,bake} from './geo.js'
import {landmark,cable} from './ridgeArt.js'
import {hillside,garden,bridge,tree,rng} from './ridgeArtLand.js'
import {atmosphere} from './ridgeArtSky.js'
const {sin,cos,PI,hypot,min,max,abs}=Math
const islands=[[0,0,10.87],[-28,0,10.11],[0,26,10.21],[28,0,10.11],[0,-26,10.18]]
const bridges=[[-14.4,0,8.32,1],[14.4,0,8.32,1],[0,13.32,6.26,0],[0,-13.32,6.27,0]]
const trunks=[
 [[-5.23,-7.872,.863,0],[-6.759,-5.472,1.033,1],[5.629,-7.312,.912,2],[7.311,-5.37,1.092,4],[-9.063,-3.234,.878,4],[8.842,-3.014,.875,1],[-8.855,3.618,.791,0],[8.743,3.449,.93,0],[-4.687,7.637,1.127,4],[4.581,7.891,.981,2]],
 [[-4.808,-7.288,.98,5],[5.268,-6.839,.814,1],[6.579,-5.42,.951,5],[-6.372,-4.382,1.19,4],[8.049,-2.879,.863,5],[-7.547,3.714,.827,5],[7.784,3.588,.914,1],[-5.356,6.627,.989,0],[3.878,7.085,1.22,5]],
 [[-5.383,-6.926,.937,1],[5.329,-6.917,1.019,0],[-7.164,-4.188,1.158,5],[7.488,-4.434,1.077,4],[-8.44,1.725,.804,2],[8.017,2.872,.94,1],[-4.772,7.062,.886,2],[5.119,6.875,1.056,5]],
 [[-5.835,-6.46,1.132,2],[-7.277,-4.38,.884,0],[6.193,-5.973,.909,4],[8.359,-2.132,1.075,2],[-8.224,3.25,1.063,1],[7,4.309,.927,2],[4.924,6.732,.887,0],[-4.113,7.058,.871,4]],
 [[-4.845,-6.968,1.002,3],[-6.591,-5.181,1.276,1],[5.363,-6.938,.926,3],[7.13,-4.567,1.155,7],[-8.507,-1.52,1.198,7],[8.45,-1.891,1.184,3],[-6.592,4.921,.89,1],[6.562,5.14,1.086,3],[-4.108,7.369,.975,7],[4.57,7.085,.82,7]]
]
function inside(k,x,z){
 const d=abs(x)
 if(k===0&&d>1.207&&d<3.577&&z>-8.274&&z<-3.191)return false
 if(k===1&&d<3.819&&z<-2.574)return false
 if(k===2&&d>1.136&&d<4.274&&z>-8.343&&z<-3.406)return false
 if(k===3&&d<4.201&&z<-3.198)return false
 if(k===4&&(hypot(x,z+6)<3.989||d<3.021&&z<-8.5))return false
 if(k===0&&d>3.328&&d<4.48&&z>2.184&&z<3.121)return false
 for(let i=0;i<trunks[k].length;i++){
  const b=trunks[k][i]
  if((x-b[0])**2+(z-b[1])**2<(.371+.259*b[2])**2)return false
 }
 return true
}
function can(x,z){
 for(const [a,b,L,across] of bridges)
  if(abs(x-a)<(across?L*.5:1.236)&&abs(z-b)<(across?1.236:L*.5))return true
 for(let i=0;i<islands.length;i++){
  const [u,v,r]=islands[i]
  if((x-u)**2+(z-v)**2<(r-.46)**2)return inside(i,x-u,z-v)
 }
 return false
}
// A conservative eye-to-avatar test. Cut away the structure only when a
// sightline passes through its volume, also handling rotated portrait photos.
function screens(x,z,dx,dz,target,camera){
 const tx=target.x,tz=target.z,cx=camera.position.x-700,cz=camera.position.z
 const u=cx-tx,v=cz-tz,X=x-tx,Z=z-tz
 if(abs((.5*u)-X)>abs(.5*u)+dx||abs((.5*v)-Z)>abs(.5*v)+dz)return false
 return abs(X*v-Z*u)<=dx*abs(v)+dz*abs(u)
}
function plank(parent,x,y,z,name,direction,bg,northSouth=false){
 const g=group(parent,x,y,z)
 g.rotation.z=.042*direction
 box(g,0,0,0,2.509,.644,.149,0x5b3546,.046)
 box(g,0,0,.085,2.445,.563,.09,bg,.037)
 if(northSouth){
  const a=-.925*direction
  rod(g,[a,.167,.158],[a,-.167,.158],.037,0xffe7b6)
  for(const side of [-1,1])rod(g,[a+side*.144,.012*direction,.158],[a,.167*direction,.158],.044,0xffe7b6)
  label(g,name,.189*direction,.016,.14,1.901,.508,'#fff5ce')
  return
 }
 const q=box(g,1.201*direction,0,.037,.437,.437,.152,bg,.047)
 q.rotation.z=PI*.25
 label(g,name,0,.016,.14,2.297,.508,'#fff5ce')
}
function wayfinder(g,side){
 cyl(g,0,1.047,0,.083,.11,2.17,0x66403d)
 cyl(g,0,.203,0,.175,.222,.412,0x5a4852)
 cyl(g,0,2.077,0,.159,.156,.135,0xffc758)
 ball(g,0,2.277,0,.157,.187,.157,0xee6b47,8)
 const right=side===1
 plank(g,0,1.69,0,right?'KITE BLUFF':'RECORDS',side,right?0xb74639:0x215c58)
 plank(g,0,.994,0,right?'STARFALL':'DEPOT',side,right?0x594683:0x315879,true)
 bake(g)
}
function makeGlow(){
 const cv=document.createElement('canvas');cv.width=cv.height=96
 const c=cv.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#fff');g.addColorStop(.14,'#fff9');g.addColorStop(.47,'#fff3');g.addColorStop(1,'#fff0')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 return function light(g,x,y,z,w,col,opacity=.54){
  const m=new T.Sprite(new T.SpriteMaterial({map,color:col,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}))
  m.scale.set(w,w,1);m.position.set(x,y,z);g.add(m)
  return m
 }
}
function compact(g){
 for(let i=g.children.length-1;i>=0;i--){
  const m=g.children[i]
  if(!m.isGroup)continue
  compact(m)
  if(!m.children.length)g.remove(m)
 }
}
function sceneArt(p,s,scene){
 const listen=[],glow=makeGlow(),observe=atmosphere(p),target={x:0,z:0}
 const add=fn=>listen.push(fn),areas=[]
 const cableRoot=group(p)
 cable(cableRoot,glow,add)
 for(let k=0;k<islands.length;k++){
  const [x,z,r]=islands[k],rand=rng(k+3767),g=group(p,x,0,z)
  const patches=[]
  for(let i=0;i<52;i++){
   const a=rand()*2*PI,n=r-1.052-rand()*4.784,X=n*sin(a),Z=n*cos(a)
   if(abs(X)<2&&(Z<0||k===0||k===4)||abs(Z)<1.964||!inside(k,X,Z))continue
   patches.push([X,Z,.54+.54*rand()])
  }
  for(let d of [-1,1]){
   for(let i=0;i<4;i++)patches.push([d*(4.12+.576*i),-2.516-.258*sin(i*2+d),.716+rand()*.367])
   if(k!==0&&k!==4){
    for(let i=0;i<5;i++)patches.push([d*(2.911+.831*i),3.868+.164*i,.56+.36*rand()])
   }
  }
  hillside(g,k,r,trunks[k],patches)
  const flowers=garden(g,k,r,patches)
  const plants=trunks[k].map(([a,b,q,kind])=>({m:tree(g,a,b,q,kind),x:a+x,z:b+z,q,kind}))
  const block=group(g,0,0,-6)
  const portals=landmark(block,k,add,glow,s)
  const signs=[]
  if(k===0)for(let d of [-1,1]){
   const q=group(g,d*3.904,0,2.697)
   wayfinder(q,d);signs.push(q)
  }
  const sprites=[]
  g.traverse(o=>{if(o.isSprite)sprites.push(o)})
  areas.push({g,plants,block,portals,signs,sprites,flowers,x,z,k})
 }
 for(const [x,z,L,d] of bridges)bridge(p,x,z,L,d===1)
 compact(p)
 const sky=scene.getObjectByName('sky'),sun=scene.getObjectByName('sun'),rim=scene.getObjectByName('rim')
 const tint=new T.Color(),fog=new T.Color(0x54428e)
 return (t,x,z,photo,camera)=>{
  const a=max(0,min(1,(-z-9.78)/8)),night=min(1,max(0,(abs(s.hour-12.5)-5.5)/2.1))
  const dusk=max(a*a*(3-2*a),night*.892)
  scene.background.setHex(0x8de7ff).lerp(fog,dusk)
  scene.fog.color.set(0x95deed).lerp(fog,dusk)
  scene.fog.near=photo?12:21.8;scene.fog.far=photo?54:61
  if(sky&&sun&&rim){
   sky.color.set(0xfffbeb).lerp(tint.set(0xa7c2ff),dusk)
   sky.groundColor.set(0xffcbae).lerp(tint.set(0xb788e2),dusk)
   sky.intensity=2.044-.53*dusk
   sun.color.set(0xffefb7).lerp(tint.set(0x9fc2ff),dusk)
   sun.intensity=2.096-.984*dusk
   rim.color.set(0xb0eeff).lerp(tint.set(0xfb87ff),dusk);rim.intensity=1.015+.577*dusk
  }
  target.x=x;target.z=z
  for(let {g,plants,block,portals,signs,sprites,flowers,x:u,z:v,k} of areas){
   g.visible=abs(u-x)<43&&v-z<22&&v-z>-48
   if(!g.visible)continue
   const dz=z-v,distance=hypot(x-u,dz)
   flowers.visible=distance<29
   for(const glow of sprites)glow.visible=distance<28
   const front=k===4?3.732:k===1?2.954:k===3?2.336:2.742
   block.visible=!screens(u,v-6,[4.174,4.025,4.477,5.501,3.851][k],front,target,camera)
   if(!photo&&dz>-6+front)block.visible=true
   if(portals)for(let i=0;i<2;i++){
    const wing=portals.children[i],side=i?1:-1
    wing.visible=block.visible||dz>-8.882&&!screens(u+side*(k?2.732:2.412),v-6,k?1.54:1.53,2.441,target,camera)
   }
   for(let b of plants){
    const rx=abs(x-b.x),rz=b.z-z
    const e=b.kind>=4?1.813:1.29
    const l=e*b.q+.54
    b.m.visible=abs(rz)<30&&rx<28&&(!screens(b.x,b.z,l,l,target,camera)||!photo&&rz>b.q*8.716+1.894)
   }
   for(let q of signs)q.visible=!screens(q.position.x,q.position.z,1.857,.587,target,camera)
  }
  cableRoot.visible=z>19.11&&z<43
  for(const update of listen)update(t,s)
  observe(t,x,z,dusk,!!s.broadcast?.live,camera.aspect)
 }
}
export function makeRidge(scene,s){
 const p=group(scene,700,0,0);p.visible=false;p.name='Signal Ridge'
 let paint
 function update(time,x,z,intro,photo,camera){
  p.visible=!intro&&abs(x)<68
  if(!p.visible)return
  if(!paint)paint=sceneArt(p,s,scene)
  paint(time,x,z,photo,camera)
 }
 return {p,can,update}
}
