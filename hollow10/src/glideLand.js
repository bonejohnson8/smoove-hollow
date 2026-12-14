import * as T from 'three'
import {group,bake,cyl,box,rod,ball,ring} from './geo.js'
import {level,path,bridges} from './glideRun.mjs'
const {sin,cos,PI,max}=Math,tau=PI*2
export const random=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const bark=0x803f3f,rail=0xf7b967,teal=0x227985,red=0xc4442c,butter=0xfff4c6,ink=0x452c40
function backdrop(scene){
 // The sun, mountain layers and high cirrus are distant enough to stay fixed
 // while the camera turns. Near ridges and fog banks have full parallax.
 const cv=document.createElement('canvas'),w=cv.width=4096,h=cv.height=2048
 const c=cv.getContext('2d'),rng=random(49724)
 function oval(x,y,s,t,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,s,t,0,0,2*PI);c.fill()
 }
 function poly(pts,col){
  c.beginPath()
  for(const p of pts)c.lineTo(p[0],p[1])
  c.closePath();c.fillStyle=col;c.fill()
 }
 const grad=c.createLinearGradient(0,0,0,h)
 for(let [y,k] of [[0,'#408ed9'],[.18,'#48bddd'],[.36,'#8bdeea'],[.42,'#c1ece5'],[.48,'#ffedc7'],[.565,'#ffd3b2'],[1,'#efb389']])grad.addColorStop(y,k)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 const sunX=2223,sunY=878
 let light=c.createRadialGradient(sunX,sunY,5,sunX,sunY,292)
 light.addColorStop(0,'#fffccc');light.addColorStop(.3,'#fff9b491');light.addColorStop(1,'#ffe9ad00')
 c.fillStyle=light;c.fillRect(0,0,w,h)
 oval(sunX,sunY,56,56,'#fffedd')
 for(let i=0;i<75;i++){
  const x=rng()*w,y=275+rng()*640,r=15+rng()*85
  for(let k=0;k<5;k++)oval(x+(.5-rng())*r*1.8,y-((k+1)%3)*r*.19,r*(.25+rng()*.83),r*(.05+rng()*.2),'#fffefa5c')
  oval(x,y,r*2,.12*r,'#fffbd689')
 }
 for(let j=0;j<4;j++){
  let x=0
  while(x<w+460){
   let b=1110+42*j,y=911+j*42+rng()*83,s=100+160*rng()
   const base=['#eac3b3','#ddb0aa','#cda9a8','#b897a4'][j],shade=['#ebb8b6','#d8a3a4','#c994a7','#a68a99'][j]
   poly([[x-s,b],[x-s*.52,y+s*.39],[x-s*.34,y+s*.31],[x,y],[x+.56*s,y+s*.53],[x+s,b]],base)
   poly([[x,y],[x+s*.1,y+s*.39],[x-s*.02,b],[x-s,b],[x-s*.52,y+s*.39],[x-s*.34,y+s*.31]],shade)
   if(j<2){
    poly([[x-s*.34,y+s*.31],[x,y],[x+s*.36,y+s*.34],[x+s*.16,y+s*.23],[x+s*.12,y+s*.34],[x,y+s*.18],[x-s*.11,y+s*.28],[x-s*.15,y+s*.21]],j?'#ffe4d6':'#fff5e2')
   }
   x+=s*.63
  }
 }
 let haze=c.createLinearGradient(0,979,0,1270)
 haze.addColorStop(0,'#ffdabc00');haze.addColorStop(1,'#ffdabc')
 c.fillStyle=haze;c.fillRect(0,979,w,h-979)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const sky=new T.Mesh(new T.PlaneGeometry(2800,1400),new T.MeshBasicMaterial({map:tex,fog:false,depthWrite:false}))
 sky.renderOrder=-20;scene.add(sky)
 return sky
}
// Compact flat-shaded scenery batches. A single-sided triangle is oriented
// against a known outward direction so both sides of the valley shade alike.
const colors=new Map()
function packed(parent,unlit=false){
 const xyz=[],rgb=[]
 function tri(a,b,c,tint,light=1,normal){
  if(!colors.has(tint))colors.set(tint,new T.Color(tint))
  const z=colors.get(tint)
  if(normal){
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2]
   if((ay*bz-az*by)*normal[0]+(az*bx-ax*bz)*normal[1]+(ax*by-ay*bx)*normal[2]<0){const p=b;b=c;c=p}
  }
  xyz.push(...a,...b,...c)
  for(let i=0;i<3;i++)rgb.push(z.r*light,z.g*light,z.b*light)
 }
 function rock(x,y,z,rx,h,rz,top,side,n=6,delta=0,glow=1){
  const base=[],crown=[]
  for(let j=0;j<n;j++){
   const a=j*tau/n+x*.45
   const u=cos(a)*rx,v=sin(a)*rz
   base.push([x+u,y,z+v]);crown.push([x+u*delta,y+h,z+v*delta])
  }
  for(let j=0;j<n;j++){
   const i=(j+1)%n
   const light=(.93+.075*sin(1.84*j))*glow
   tri(base[j],crown[j],base[i],side,light)
   if(delta){
    tri(crown[j],crown[i],base[i],side,light)
    tri(crown[j],[x,y+h,z],crown[i],top,light)
   }
  }
 }
 function puff(x,y,z,w,h,d){
  const sides=10,r=[]
  for(let i=0;i<=6;i++){
   const a=i*PI/6,rad=sin(a)
   r.push(Array.from({length:sides},(_,j)=>[x+w*rad*cos(j*tau/sides),y-h*cos(a),z+d*rad*sin(j*tau/sides)]))
  }
  const palette=[0xcacada,0xe3d8d3,0xffefd8,0xfff5d7,0xfffcee,0xfffef0]
  for(let i=0;i<6;i++)for(let j=0;j<sides;j++){
   const a=r[i],b=r[i+1],k=(j+1)%sides
   const exposure=.993+.053*cos(j*tau/sides)
   if(i)tri(a[j],b[j],a[k],palette[i],exposure)
   if(i<5)tri(b[j],b[k],a[k],palette[i],exposure*.99)
  }
 }
 function end(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const opts={vertexColors:true,side:T.DoubleSide}
  const object=new T.Mesh(geo,unlit?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts))
  parent.add(object)
  return object
 }
 return {tri,rock,end,puff}
}
function pine(build,x,y,z,h,fall,t){
 const {rock}=build
 const shade=fall?[0xb13f2c,0xed6928,0xffbb3a]:t>.5?[0x195d5b,0x288b74,0x74bb60]:[0x245863,0x2c8275,0x3aa67d]
 rock(x,y-.47,z,h*.061,h*.57,h*.061,bark,bark,5,.74)
 for(let i=0;i<3;i++){
  const r=h*(.32-i*.063)
  rock(x,y+h*(.18+.19*i),z,r,h*.51,r,shade[i],shade[i],6)
 }
}
function house(g,x,y,z,hue=red){
 const a=group(g,x,y,z)
 box(a,0,.9,0,3.2,2.4,2.6,0xffc36e)
 for(let d of [-1,1]){
  box(a,.89*d,2.7,0,2.38,.27,3.51,hue).rotation.z=-.55*d
  box(a,.93*d,1.12,1.31,.64,.84,.1,ink)
  box(a,.93*d,1.12,1.37,.46,.61,.03,butter)
 }
 box(a,0,.7,1.37,.68,1.65,.16,bark)
 box(a,-1.12,3.09,-.66,.46,1.31,.57,bark)
 return a
}
function watch(local,x,y,z,tall,spin){
 const g=group(local,x,y,z),h=tall?14:9
 for(let i of [-1,1])for(let j of [-1,1]){
  rod(g,[2.93*i,-4,2.93*j],[1.78*i,h,1.78*j],.31,bark,.225)
  rod(g,[2.54*i,0,2.54*j],[-1.97*i,h-.6,1.97*j],.164,rail)
 }
 box(g,0,h,0,6,.59,6,red)
 box(g,0,h+1.65,0,4.27,3.68,4.27,butter)
 box(g,0,h+2.54,0,4.37,1.36,4.37,teal)
 for(let i of [-1,1])for(let j of [-1,0,1]){
  box(g,i*2.22,h+2.43,j*2.15,.22,2.08,.21,red)
  box(g,j*2.15,h+2.43,i*2.22,.22,2.08,.21,red)
 }
 cyl(g,0,h+4.3,0,.63,4.41,2.28,red,4).rotation.y=.785
 rod(g,[0,h+5.1,0],[0,h+8.71,0],.117,bark)
 if(tall){
  const a=group(local,x,y+h+7.37,z)
  for(let i of [-1,1]){
   box(a,0,0,i*.91,1.65,.59,.11,rail)
   ball(a,0,.04,.99*i,.31,.31,.15,red)
  }
  bake(a);spin.push(t=>a.rotation.y=t*.8+sin(x*.51)*.5)
 }else{
  box(g,1.05,h+8.11,0,2.29,1.09,.16,red)
  box(g,1.15,h+8.12,.11,.4,1.15,.1,butter)
 }
 bake(g)
}
function turbine(local,g,x,y,z,spin){
 const top=y+13
 cyl(g,x,y+5,z,1,1.9,16,butter)
 cyl(g,x,y+11,z,1.21,1.35,1.38,red)
 ball(g,x,top,z,1.6,1.52,1.64,red)
 const rotor=group(local,x,top,z+1.52)
 for(let i=0;i<4;i++){
  const q=group(rotor);q.rotation.z=i*PI/2
  box(q,0,4,0,.35,8,.28,bark)
  box(q,.78,5.64,0,1.55,4.86,.28,butter)
  box(q,.78,7.68,.03,1.58,.87,.29,red)
 }
 ball(rotor,0,0,0,1.11,1.11,.67,rail)
 bake(rotor)
 spin.push(t=>rotor.rotation.z=t*.679+x*.36)
}
function hotAir(local,g,x,y,z,spin,rng){
 const a=group(local,x,y,z),col=rng()>.5?red:teal
 ball(a,0,0,0,3.6,4,3.6,col,18)
 for(let j=-1;j<=1;j+=2){
  const stripe=group(a);stripe.rotation.y=j*PI/4
  ball(stripe,0,0,0,3.74,4.16,2.51,butter,18)
 }
 cyl(a,0,-3.7,0,1.94,.74,1.8,col,12)
 cyl(a,0,-6.5,0,1.02,.78,1.42,bark,7)
 cyl(a,0,-5.96,0,1.14,1.14,.38,rail,7)
 for(let d of [-1,1])rod(a,[.81*d,-5.88,0],[1.34*d,-3.71,0],.075,ink)
 bake(a)
 spin.push(t=>{a.position.y=y+1.5*sin(t*.62+x);a.rotation.y=x+t*.19})
}
function crossing(scene,b){
 const p=group(scene,path(b.s),level(b.s)-.94,-b.s)
 const wall=group(p),deck=group(p)
 const iron=0x66434c,paint=0xde503a
 for(const d of [-1,1]){
  for(let j=0;j<2;j++){
   const x=d*(20.75+j*8.1)
   for(const v of [-1,1]){
    box(wall,x,-16,v*1.6,1.23,36,1.25,iron)
    for(let i=0;i<4;i++)rod(wall,[x,-i*7.5,v*1.57],[x+d*8.11,-(i+1)*7.5,v*1.57],.318,paint)
   }
  }
  box(wall,d*20.75,1.9,0,1.8,6.63,4.88,paint)
  box(wall,d*20.75,5.3,0,2.19,.74,5.72,butter)
  box(deck,0,-.4,d*2.21,72.02,1.12,.43,paint)
  for(let i=-16;i<=16;i++)box(deck,2.2*i,.59,d*2.19,.19,1.22,.14,butter)
  box(deck,0,1.11,d*2.19,72,.15,.15,iron)
 }
 box(deck,0,.06,0,72,.59,4.26,iron)
 for(let i=-15;i<15;i++)box(deck,i*2.4,.01,2.48,1.61,.43,.14,butter)
 bake(deck);bake(wall)
 return s=>{p.visible=s>b.s-244&&s<b.s+26}
}
function cabinCable(local,g,s,spin){
 const h=level(s)+15,x=path(s)
 for(let d of [-1,1]){
  const z=-s+d*2.42
  rod(g,[x-37,h,z],[x+37,h+3,z],.134,ink)
  const basket=group(local,x,h-2,z)
  rod(basket,[0,0,0],[0,2,0],.198,ink)
  box(basket,0,-1.25,0,3.42,3.03,2.75,red,.24)
  box(basket,0,-.89,0,3.49,1.28,2.79,teal)
  for(let i=-1;i<=1;i++)box(basket,i*1.57,-.84,1.41,.15,1.62,.08,butter)
  box(basket,0,.09,0,3.85,.41,3.09,butter)
  bake(basket)
  spin.push(t=>{
   let v=28*sin(d*(t*.17+1.3))
   basket.position.set(x+v,h-2+(v+37)*3/74,z)
   basket.rotation.z=.075*cos(t*2.69+v)
  })
 }
}
function falls(g,s,d,land,water,spin){
 const x=path(s),y=level(s),z=-s
 land.rock(x+d*29,y-25,z,9.25,37.9,13.1,0x83be66,0x917066,10,.92)
 for(let sign of [-1,1]){
  land.rock(x+d*26.5,y-25,z+sign*8.9,6.38,35.1,5.7,0x94cd67,0x886454,8,.88)
  pine(land,x+d*26,y+9.5,z+sign*8.5,6.6,false,.28)
 }
 // Each strip bends over the lip and fans out where it hits the river.
 const strips=[[31,13,.93],[22.4,13,.93],[20.5,12.45,1],[19.2,9.82,1],[17.8,3.48,.93],[14.3,-20,1.14],[11,-21.1,1.22],[4,-21.58,1.12]]
 function edge(i,j){
  const [u,v,w]=strips[i]
  const edge=i===strips.length-1
  return [x+d*(u+(edge?1.8*sin(j*1.7):0)),(edge?level(s-(j-4)*1.39*w):y)+v,z+(j-4)*1.39*w]
 }
 for(let i=0;i<strips.length-1;i++){
  for(let j=0;j<8;j++){
   const a=edge(i,j),b=edge(i+1,j),c=edge(i+1,j+1),f=edge(i,j+1)
   const col=i===strips.length-2?0x50cacc:[0xa6ede5,0x72d1ec,0x58c1ed,0x9cebed][j%4]
   water.tri(a,b,f,col,.96);water.tri(f,b,c,col)
  }
 }
 const foam=group(g,x+d*13,y-19.8,z)
 for(let i=0;i<14;i++)ball(foam,2*sin(4*i),sin(i)*.53,i-6.3,1.66,1.79+sin(4*i)*.7,1.74,0xb8f4ef,7)
 bake(foam)
 const drops=group(g,x,y,z)
 for(let j=0;j<10;j++){
  const dy=8.66-j%4*6.22
  const u=d*(17.8+(dy-3.48)*.154-.36)
  rod(drops,[u,dy,j-4.5],[u-.36*d,dy-2.38,j-4.5],.103,butter)
 }
 bake(drops)
 spin.push(t=>{
  const v=t*2%1
  drops.position.set(x-d*.89*v,y-6.22*v,z)
  foam.position.y=y-19.73+.32*sin(t*6)
 })
}
function relay(g,props,land,s,d,spin){
 const x=path(s)+d*27.5,y=level(s)+1,z=-s
 land.rock(x,y-27,z,8,27,9,0xaac75d,0xba8262,8,.77)
 for(let i=0;i<4;i++){
  const a=i*PI/2,b=a+PI/2
  const pt=(angle,k)=>[x+cos(angle)*(5-.79*k),y+k*4.66,z+sin(angle)*(5-.79*k)]
  for(let k=0;k<6;k++){
   const col=k%2?butter:red
   rod(props,pt(a,k),pt(a,k+1),.35,col)
   rod(props,pt(a,k),pt(b,k+1),.16,col)
   rod(props,pt(a,k+1),pt(b,k+1),.13,col)
  }
 }
 cyl(props,x,y+11,z,4.12,3.66,.86,teal)
 cyl(props,x,y+27,z,1.55,1.83,1.12,teal)
 const lamp=ball(g,x,y+29,z,1.32,1.32,1.32,new T.MeshBasicMaterial({color:0xffec6c}))
 for(let i=0;i<2;i++){
  const hoop=ring(g,x,y+29,z,1,.064,new T.MeshBasicMaterial({color:0xffebb7,transparent:true,depthWrite:false}))
  spin.push(t=>{
   const phase=(t*.7+i*.5)%1
   const scale=1.25+phase*9.4
   hoop.scale.set(scale,scale,1.94)
   hoop.material.opacity=(1-phase)*.96
  })
 }
 spin.push(t=>lamp.scale.setScalar(1.13+.35*sin(8.8*t)))
}
function scenery(scene,j,rng){
 const g=group(scene),props=group(g),land=packed(g),water=packed(g,true),clouds=packed(g,true)
 let start=j*72,spin=[]
 function sample(s,i,d){
  const x=path(s),y=level(s),wide=sin(s*.014+1),high=cos(s*.023)
  const dx=[0,6.2+wide*2,11,17+wide*1.4,23+wide*2,31+high*4,39+wide*5,59,92][i]
  const dy=[-22,-22,-21,-17,-7+4*high,-1+9*sin(s*.025+d*2),5+14*sin(s*.017+d*3),7+12*sin(s*.017+d),-46][i]
  return [x+d*dx,y+dy,-s]
 }
 const autumn=start>756&&start<1152
 for(let d of [-1,1]){
  for(let i=0;i<8;i++)for(let q=0;q<9;q++){
   const s=start+8*q,p=sample(s,i,d),u=sample(s+8,i,d),v=sample(s,i+1,d),w=sample(s+8,i+1,d)
   const c=i===0?0x30b9b4:i===1?0x9dd6a3:i===2?0x75ac50:i===3?0xb87056:i===4?0xb75f45:i===5?(autumn?0xe6943d:0x78a64b):0x317960
   const b=i===0?water:land
   b.tri(p,u,v,c,.86+.19*rng(),[0,1,0]);b.tri(u,w,v,c,.88+.18*rng(),[0,1,0])
   if(i===0)for(let k=0;k<5;k++){
    let j2=s+rng()*7.4,a=path(j2)+rng()*d*4.2,y=level(j2)-21.74,z=-j2
    let w=.24+rng()*.86
    water.tri([a-w,y,z],[a+w,y,z],[a+.3,y-.024,z-.21],0xb8fff2,.93,[0,1,0])
   }
   if(i===4||i===5||i===2)for(let k=0;k<3;k++){
    const coord=p[0]+d*rng()*3.9,z=p[2]-rng()*6.83,y=p[1]-2.64
    const x=i===4?path(-z)+d*max(25.1,d*(coord-path(-z))):coord
    if(i===4&&k===0){
     const h=7+10*rng()
     land.rock(x,y-14,z,4.36,h+7,4.9,autumn?0xffa34d:0x87b84d,0xad765c,6,.88)
     pine(land,x,y-7+h,z,4+4*rng(),autumn,rng())
    }else{
     const v=(i===2?.43:1)
     pine(land,x+(i<5?.44:1.4)*d,y,z,(6+6*rng())*v,autumn&&rng()>.27,rng())
    }
   }
  }
  for(let j=0;j<8;j++){
   const s=start+9*j,cx=path(s),y=level(s),x=cx+d*(44+42*rng())
   const h=14+rng()*31
   land.rock(x,y-24,-s,19,h,24,0xffeac5,0x508991,7,.29)
   land.rock(x,y-24+h,-s,5.92,6.33,7.22,0xfeefd1,0xf1e4ce,7,.095)
  }
  for(let j=0;j<3;j++){
   const s=start+24*j+14,y=level(s)+(rng()>.58?-14:15+7*rng()),x=path(s)+d*(34+rng()*35)
   for(let m=0;m<6;m++){
    let q=rng(),k=m*1.7,h=3+rng()*4
    const xx=x+d*(q-.5)*17,zz=-s+cos(k)*8
    clouds.puff(xx,y+sin(k),zz,3+h,h*.72,2+h)
   }
  }
 }
 const s=start+46,x=path(s),y=level(s),d=j%2===0?1:-1
 if(j>=0){
  const a=x+d*27.5
  land.rock(a,y-24,-s,7.7,21,10,0x9fc957,0x987457,8,.82)
  if(j%3===0)watch(g,a,y-3,-s,j%2,spin)
  if(j%3===1)turbine(g,props,a,y-3,-s,spin)
  if(j%3===2){
   house(props,a,y-3,-s);house(props,a-3*d,y-3,-s+3.5,teal)
   hotAir(g,props,x-d*24,y+11,-s+4,spin,rng)
  }
  if(j===1||j===7||j===15)cabinCable(g,props,start+8,spin)
 }
 if(j>=6&&j<=9)falls(g,start+20,-d,land,water,spin)
 if(j===17)relay(g,props,land,start+16,1,spin)
 bake(props);land.end();water.end();clouds.end()
 return (s,t)=>{
  g.visible=s>start-236&&s<start+108
  if(g.visible)for(let turn of spin)turn(t)
 }
}
export function mountains(scene){
 const sky=backdrop(scene),rng=random(35443)
 const map=Array.from({length:23},(_,i)=>scenery(scene,i-1,rng))
 const viaducts=bridges.map(b=>crossing(scene,b))
 scene.fog=new T.Fog(0xffddbc,35,213)
 const key=new T.DirectionalLight(0xffedce,2.37)
 key.position.set(8,13,-3)
 const rim=new T.DirectionalLight(0xbde9ff,.82)
 rim.position.set(-3,1.4,7)
 const dome=new T.HemisphereLight(0xfffbf4,0xfdb998,1.87)
 scene.add(key,rim,dome)
 return (s,t,camera)=>{
  sky.position.copy(camera.position);sky.position.z-=385
  for(let fn of map)fn(s,t)
  for(let fn of viaducts)fn(s)
 }
}
