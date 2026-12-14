import * as T from 'three'
import {group,box,gem,cyl,rod,ring,ball,bake} from './geo.js'
import {oval,rect,poly,line} from './painter.js'

const {min,max,sin,cos,PI,floor,abs}=Math,TAU=2*PI
const random=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function sheet(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
export function star(c,x,y,r,col,depth=.29){
 c.save();c.translate(x,y)
 c.beginPath();c.moveTo(0,-r)
 for(let i=0;i<4;i++){
  c.quadraticCurveTo(r*depth,-r*depth,r,0)
  c.rotate(PI/2)
 }
 c.fillStyle=col;c.fill();c.restore()
}
function mist(c,x,y,r,co){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,co);g.addColorStop(1,co.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function gradient(c,y,h,stops){
 const g=c.createLinearGradient(0,y,0,y+h)
 stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
 return g
}

// A static painted panorama of pine ridges and the lights of the valley below.
export function valley(w,h,horizon){
 const c=sheet(w,h),rnd=random(19393)
 const y=horizon
 c.fillStyle=gradient(c,0,y*1.02,['#111435','#292461','#424085','#895b9f','#f88d85'])
 c.fillRect(0,0,w,h)
 mist(c,w*.39,y*.84,y*.56,'#ffbc6a6b')
 c.save()
 c.globalCompositeOperation='screen'
 for(let band=0;band<3;band++){
  c.beginPath()
  for(let x=0;x<=w;x+=4){
   let y1=y*(.29+band*.11+.1*sin(x*.008+band)+.081*cos(x*.014+band*.7))+x*.034
   c.lineTo(x,y1)
  }
  c.lineTo(w,0);c.lineTo(0,0);c.closePath()
  c.fillStyle=gradient(c,y*.09,y*.48,['#1ad9ff00','#6782ff24','#5edfff20'])
  c.fill()
 }
 c.restore()
 for(let i=0;i<w*horizon/1300;i++){
  const x=rnd()*w,b=rnd()*y*.96,r=.23+rnd()**5*1.59
  if(i%21===0){
   mist(c,x,b,12,'#a8e2ff69');star(c,x,b,2+rnd()*4.5,'#fff9df')
  }else oval(c,x,b,r,r,i%3?'#fff6e2a1':'#c4ffff88')
 }
 const mx=w===720?(h<1040?172:w*.82):489,my=y*.34,r=min(y*.105,67)
 mist(c,mx,my,r*2.74,'#ffbe72ac')
 c.save();c.translate(mx,my);c.rotate(-.35)
 c.beginPath();c.arc(0,0,r,.23*PI,1.58*PI)
 c.bezierCurveTo(-.51*r,-.49*r,-.26*r,.58*r,r*cos(.23*PI),r*sin(.23*PI))
 c.fillStyle='#fff1b7';c.fill();c.restore()
 for(let i=0;i<4;i++){
  const a=i*2.2
  star(c,mx+cos(a)*r*1.25,my+sin(a)*r*1.23,3+i,'#fff4c6')
 }
 // High wind clouds.
 for(let i=0;i<18;i++){
  const x=w*rnd(),b=y*(.38+.37*rnd()),r=10+rnd()*20
  oval(c,x,b,r*2.2,r*.19,'#ffd2d821')
  oval(c,x-r*.43,b-3,r*.93,r*.31,'#ffd2d81f')
 }
 function fir(x,y,k,tone){
  c.save();c.translate(x,y);c.scale(k,k)
  rect(c,-2,-26,4,26,tone)
  for(let i=0;i<3;i++){
   let w=17-i*4,v=-7-i*13
   poly(c,[-w,v,0,v-30,w,v,0,v-2],tone)
  }
  c.restore()
 }
 for(let j=0;j<4;j++){
  const ridge=x=>y*(.72+.096*j)+(.014*y+j*3)*sin(x*.021-j)+y*.056*sin(x*.006+j)+y*.082*cos(.013*x+.7*j)
  const col=['#715588','#4f4780','#303263','#1d214c'][j]
  c.beginPath();c.moveTo(0,h)
  for(let x=0;x<=w+16;x+=16)c.lineTo(x,ridge(x))
  c.lineTo(w,h);c.closePath();c.fillStyle=col;c.fill()
  if(j>0){
   for(let x=1;x<w;x+=4+j*5)fir(x,ridge(x)+7,(.27+.19*j)*(.3+rnd()),col)
  }
  if(j===1||j===2)for(let i=0;i<22;i++){
   const x=rnd()*w,b=ridge(x)+6,h1=4+rnd()*7
   rect(c,x-7,b-h1,14,h1,col);poly(c,[x-9,b-h1,x,b-h1-8,x+9,b-h1],col)
   for(let k of [-1,1])if(rnd()<.81){
    rect(c,x+k*3-1.5,b-h1+2,3,4,'#ffcc7b')
    mist(c,x+k*3,b-h1+4,11,'#ffae6044')
   }
  }
 }
 for(let side of [-1,1])for(let i=0;i<7;i++){
  const x=(side===-1?0:w)+side*(-i)*22
  fir(x,y+35+rnd()*23,(8-.67*i)*(.59+.39*rnd()),'#18183b')
 }
 const deck=gradient(c,y,y*.5,['#211a3d','#1c1731','#15132c'])
 rect(c,0,y,w,h-y,deck)
 for(let i=0;i<26;i++){
  const x=-25+i*w/24
  poly(c,[x,y,x+w/24-1,y,2*(x+w/24)-w/2-5,h,2*x-w/2,h],i%2?'#593448':'#432940')
 }
 rect(c,0,y,w,h-y,gradient(c,y,(h-y)*.61,['#18173900','#181739ad','#100e24f8']))
 const map=new T.CanvasTexture(c.canvas)
 map.colorSpace=T.SRGBColorSpace
 return map
}

// Instrument in logical screen units. Elevation and azimuth are independent axes.
export function telescope(scene){
 const root=group(scene),base=group(root),bearing=group(root),tube=group(bearing)
 const gold=0xf3ac45,bright=0xffdd87,dark=0x643136,red=0xb86538,rim=0x273451,teal=0x2a6c77,walnut=0x743746,blue=0x244057
 const fixed=new T.MeshBasicMaterial({color:0xffe0a5})
 const hemi=new T.HemisphereLight(0xffecf9,0xad87ad,1.71)
 const sun=new T.DirectionalLight(0xffe8bb,2.5);sun.position.set(-5,10,9)
 const moon=new T.DirectionalLight(0x88daff,2.38);moon.position.set(4,6,-5)
 scene.add(hemi,sun,moon)
 const cylinder=(g,x1,x2,r,col,r2=r,y=0,z=0)=>rod(g,[x1,y,z],[x2,y,z],r,col,r2,32)
 const bolt=(g,x,y,z,r,col)=>rod(g,[x,y,z],[x,y,z+.09],r,col,r,18)
 // Wide feet. Warm inset strips run up each ash leg.
 for(let [x,z] of [[-.3,-1],[1.48,.7],[-1.48,.7]]){
  const anchor=[x*.27,-1.06,z*.37],toe=[x,-3.84+(.25-z)*.3,z]
  rod(base,anchor,toe,.178,walnut,.12,8)
  rod(base,[anchor[0],-1.1,anchor[2]+.10],[x,-3.82+(.25-z)*.3,z+.11],.059,red,.027,8)
  const pos=k=>anchor.map((v,i)=>v+(toe[i]-v)*k)
  for(let [k,r] of [[.05,.21],[.56,.175],[.93,.154]]){
   rod(base,pos(k),pos(k+.05),r,gold,r,12)
   rod(base,pos(k),pos(k+.013),r+.008,bright,r+.008,12)
  }
  ball(base,...toe,.21,.09,.17,dark,10)
 }
 cyl(base,0,-1.03,0,.58,.47,.24,rim,22)
 for(let i of [-1,1])ring(base,0,-1.03+i*.103,0,.535,.054,gold)
 cyl(base,0,-.69,0,.34,.36,.52,red,22)
 cyl(base,0,-.64,0,.38,.34,.28,gold,22)
 cyl(base,0,-.43,0,.67,.50,.16,rim,22)
 for(let d of [-1,1]){
  rod(bearing,[0,-.43,d*.49],[0,.032,d*.63],.175,gold,.207)
  bolt(bearing,0,0,d*.58,.35,red);bolt(bearing,0,0,d*.65,.30,bright)
  bolt(bearing,0,0,d*.70,.243,rim);bolt(bearing,0,0,d*.74,.154,gold)
  bolt(bearing,0,0,d*.79,.074,dark)
  for(let j=0;j<8;j++){
   const ang=j*PI*.25
   bolt(bearing,.196*cos(ang),.196*sin(ang),d*.74,.022,bright)
  }
 }
 // Three telescoping sections, fluted focuser, star-studded barrel.
 cylinder(tube,-2.59,-1.43,.13,blue,.222)
 cylinder(tube,-2.71,-2.54,.237,rim,.24)
 cylinder(tube,-2.57,-2.49,.224,bright,.216)
 cylinder(tube,-2.02,-1.92,.244,red)
 cylinder(tube,-1.95,-1.89,.255,bright)
 cylinder(tube,-1.83,-.41,.305,gold,.37)
 cylinder(tube,-1.67,-1.03,.328,teal,.363)
 cylinder(tube,-.92,1.76,.44,blue,.565)
 for(let [x,r] of [[-1.84,.327],[-1.09,.371],[-.94,.47],[-.74,.49],[.79,.574],[1.59,.60]]){
  cylinder(tube,x,x+.104,r,gold)
  cylinder(tube,x,x+.02,r+.009,bright)
  cylinder(tube,x+.081,x+.105,r+.012,red)
 }
 for(let j=0;j<10;j++){
  const a=j*2*PI/10
  const f=group(tube,1.248,-.554*sin(a),.554*cos(a))
  f.rotation.x=a;gem(f,0,0,0,.089,.154,.04,bright)
  gem(f,-.168,0,0,.046,.046,.052,bright)
 }
 // Fine finder aligned on matching brackets.
 for(let x of [-.65,.34])box(tube,x,.609,0,.081,.308,.10,gold)
 cylinder(tube,-1.03,.57,.106,teal,.143,.793)
 for(let x of [-1,-.5,.43])cylinder(tube,x,x+.115,.17,gold,.17,.793)
 cylinder(tube,.57,.61,.107,blue,.107,.793)
 cylinder(tube,1.73,2.42,.58,red,.786)
 cylinder(tube,1.81,2.375,.61,gold,.772)
 cylinder(tube,2.29,2.48,.807,bright)
 cylinder(tube,2.43,2.56,.807,gold)
 cylinder(tube,2.56,2.574,.713,red)
 cylinder(tube,2.574,2.585,.66,0x1a2747)
 cylinder(tube,2.585,2.597,.579,0x236184)
 ball(tube,2.60,0,0,.124,.551,.551,0x52bed0,24)
 ball(tube,2.698,.21,.185,.038,.148,.174,0xb9fff8,14)
 ball(tube,2.698,-.065,.38,.025,.064,.064,0xb9fff8,12)
 // A brass bird serves as the finder counterweight. Its eyes follow the star.
 const owl=group(root,-2.51,-2.72,.15),shell=group(owl)
 const eyes=group(owl)
 cyl(shell,0,-.99,0,.553,.58,.178,rim,18)
 ring(shell,0,-.9,0,.498,.053,gold)
 ball(shell,0,-.513,0,.52,.594,.48,0x7b454b,14)
 ball(shell,0,-.53,.21,.427,.404,.342,bright,12)
 ball(shell,0,.052,0,.718,.561,.614,0x743946,16)
 for(let d of [-1,1]){
  ball(shell,d*.49,.427,0,.164,.297,.216,0x753847,9).rotation.z=-d*.65
  ball(shell,d*.21,-.83,.346,.162,.098,.14,gold)
  ball(shell,d*.46,-.48,.101,.21,.368,.25,0x2e6571,10).rotation.z=d*.36
  ball(shell,d*.277,.06,.447,.324,.335,.149,red,16)
  ball(shell,d*.277,.06,.478,.303,.303,.16,bright,16)
  bolt(shell,d*.277,.06,.597,.233,blue)
  const lens=ring(shell,d*.277,.06,.701,.248,.031,gold)
  lens.rotation.x=0
  ball(eyes,d*.277,.073,.70,.08,.11,.036,fixed,10)
 }
 gem(shell,0,-.141,.653,.106,.119,.161,gold)
 ring(shell,0,-.273,.126,.486,.083,teal)
 gem(shell,0,-.386,.634,.093,.14,.064,bright)
 // Flatten the static geometry per moving joint, retaining separate axes.
 bake(base);bake(tube)
 tube.removeFromParent();bake(bearing);bearing.add(tube)
 bake(shell)
 return (x,y,k,t,dx,dy,done)=>{
  root.position.set(x,y,0);root.scale.setScalar(k)
  root.rotation.x=.092;bearing.rotation.y=-.58+dx*.204+.042*sin(t*.94)
  tube.rotation.z=.411-dy*.144+.018*cos(t*1.32)
  owl.rotation.y=.25*dx+.09*sin(t*1.5)
  owl.rotation.z=done?.128*sin(t*3):.048*sin(t*1.9)
  owl.position.y=-2.72+(done?.216*abs(sin(t*3.5)):.039*cos(t*2))
  eyes.scale.y=max(.075,min(1,abs(sin(t*.83+.34))*12))
 }
}

// Paint the diffuse gas once. Moving the finder then needs a single texture
// lookup per pixel. Bright pinpricks live on a second, nearer parallax layer.
function gas(rnd){
 const n=512,c=sheet(n,n),image=c.createImageData(n,n),a=image.data
 const table=Float32Array.from({length:65536},rnd)
 function noise(x,y){
  const i=floor(x),j=floor(y),p=x-i,q=y-j
  const l=(j&255)<<8,u=(j+1&255)<<8,r=(i+1&255),h=i&255
  const a=p*p*(3-2*p),b=q*q*(3-2*q)
  return (table[l+h]*(1-a)+table[l+r]*a)*(1-b)+(table[u+h]*(1-a)+table[u+r]*a)*b
 }
 function cloud(x,y){
  let d=0,k=.55
  for(let j=0;j<6;j++){d+=k*noise(x,y);k*=.47;x*=2.028;y*=2.028}
  return d
 }
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=j/n,y=i/n,ix=(i*n+j)*4
  const w=x*5,v=y*5,s=cloud(w+13,v+34),q=cloud(w*1.56+s,v*1.61+2*s)
  const f=cloud(w*1.8+q+2*s,v*1.9-.49*s-q)-.5
  const lane=y-.54+.19*sin(x*9.6)+.08*cos(w*4)+.13*sin(x*4)-.71*f
  const band=Math.exp(-lane*lane*48)
  const d=max(0,f+.125)*1.3 + band*(.3+.37*q)
  const u=cos(s*8+w*.9+v*1.5)
  const l=max(0,u+.17),m=max(0,.17-u)
  const starDust=max(0,f-.067)*band*2.7
  a[ix]=12+18*q+d*(38+79*l)+starDust*45
  a[ix+1]=17+16*q+d*(29+65*m)+starDust*72
  a[ix+2]=50+24*q+d*(130+18*u)+starDust*76
  a[ix+3]=255
 }
 c.putImageData(image,0,0)
 return c.canvas
}
export function heavens(){
 const rnd=random(283140),size=1744,c=sheet(size,size)
 c.imageSmoothingQuality='high'
 c.drawImage(gas(rnd),0,0,size,size)
 for(let i=0;i<4490;i++){
  const x=rnd()*size,y=rnd()*size,r=.27+rnd()**6*1.5
  if(i%29===0)mist(c,x,y,11,'#8adaff94')
  oval(c,x,y,r,r,['#effbffbb','#d2edffac','#eee7ffa6','#ffe6a88f'][i%4])
 }
 return c.canvas
}
export function cosmos(c,sky,t,dx,dy,chart,r){
 const sx=sky.width,span=873
 // The lens is centered about the origin in local draw units.
 c.drawImage(sky,(sx-span)*(.5+.16*sin(2.6*chart)+dx*.126),(sx-span)*(.5+.16*cos(1.8*chart)+dy*.126),span,span,-r,-r,r*2,r*2)
 c.save();c.scale(r/300,r/300)
 // A different planet passes through each chart. Orbital planes respond to panning.
 const a=-.99+chart*2.36
 const px=219*cos(a)-62*dx,py=222*sin(a)-61*dy+5*cos(t*.43+chart)
 const hues=[
  ['#ffdb83','#fe9279','#b05785','#582c65'],
  ['#c0ffeb','#45cdc4','#437cc7','#443876'],
  ['#ffeed0','#e6ad94','#bb7e9b','#734281'],
  ['#dfb6ff','#b998fb','#966fd9','#542782']
 ][chart%4]
 mist(c,px,py,111,hues[1]+'59')
 c.save();c.translate(px,py);c.rotate(-.32+.09*sin(t*.31+chart));c.scale(chart%2?.79:1,chart%2?.79:1)
 const ring=chart%3!==1
 if(ring){
  oval(c,0,0,76,17,'transparent',0,hues[0]+'8c',5)
  oval(c,0,0,82,20,'transparent',0,hues[0]+'9f',1)
 }
 const surface=c.createRadialGradient(-14,-17,1,0,0,48)
 for(let i=0;i<4;i++)surface.addColorStop(i/3,hues[i])
 oval(c,0,0,44,44,surface)
 c.save();c.clip()
 for(let j=-4;j<=4;j++){
  c.beginPath();c.moveTo(-53,j*9);c.bezierCurveTo(-25,j*9+8,25,j*9+8,53,j*9)
  c.strokeStyle=j%2?'#61377435':'#ffffd542';c.lineWidth=(j+6)%3*1.8+1.2;c.stroke()
 }
 c.restore()
 if(ring){
  c.beginPath();c.ellipse(0,0,76,17,0,0,PI);c.strokeStyle=hues[0];c.lineWidth=5;c.stroke()
  c.beginPath();c.ellipse(0,0,82,20,0,0,PI);c.strokeStyle=hues[0];c.lineWidth=1;c.stroke()
 }
 oval(c,52,-37,7,7,hues[1]);oval(c,50,-39,4.7,4.7,hues[0])
 c.restore()
 for(let i=0;i<65;i++){
  const x=(i*261.03)%671-335-49*dx,y=(i*i*76.44)%643-321-49*dy
  const br=.57+.36*cos(i+t*(1+i%3))
  c.globalAlpha=br
  if(i%4===0)star(c,x,y,4+br*3,i%2?'#ffdf97':'#fff7de')
  else oval(c,x,y,2*br,2*br,'#deffff')
 }
 c.globalAlpha=1
 const streak=(t+1.08)%5.78,cycle=floor((t+1.08)/5.78)
 if(streak<1.29){
  const x=379-streak*627,y=cos(cycle*3.83)*116-119+streak*187
  const g=c.createLinearGradient(x,y,x+122,y-39)
  g.addColorStop(0,'#fff9be');g.addColorStop(1,'#fff7fb00')
  poly(c,[x+129,y-39,x,y-2.4,x,y+2.4],g)
  star(c,x,y,7,'#fffde0')
 }
 const vignette=c.createRadialGradient(0,-11,165,0,0,300)
 vignette.addColorStop(0,'#150b2500');vignette.addColorStop(.83,'#1a124a45');vignette.addColorStop(1,'#100d33ab')
 oval(c,0,0,300,300,vignette)
 c.restore()
}

export function bezel(c,r,turn){
 c.save();c.scale(r/300,r/300)
 // Golden rolled edge and the blue-black inner enamel.
 const metal=c.createLinearGradient(-135,-307,153,323)
 ;['#ffde88','#d38848','#ffe99a','#d17942','#ffa54a','#883d40'].forEach((a,j)=>metal.addColorStop(j/5,a))
 c.save();c.shadowColor='#07041dba';c.shadowOffsetY=10;c.shadowBlur=24
 oval(c,0,0,337,337,'#120f28')
 c.restore()
 oval(c,0,0,334,334,metal)
 oval(c,0,0,328,328,'#533045')
 oval(c,0,0,325,325,'#231e42',0,'#ffcc7c',1)
 oval(c,0,0,305,305,metal)
 oval(c,0,0,302,302,'#180e2f')
 c.save();c.rotate(turn)
 for(let j=0;j<120;j++){
  const major=j%10===0,mid=j%5===0
  line(c,[0,major?-308:mid?-312:-316,0,-321],major?'#ffe4a3':mid?'#ffc476':'#f4bf719d',major?3:1.5)
  c.rotate(TAU/120)
 }
 c.restore()
 for(let j=0;j<4;j++){
  c.rotate(PI/2)
  poly(c,[-7,-331,7,-331,0,-317],'#ffe199','#854838',1)
  c.save();c.rotate(PI*.25)
  oval(c,0,-315,7.3,7.3,'#eeb35c',0,'#8b4638',1.4)
  line(c,[-3,-318,3,-312],'#835334',2.4)
  c.restore()
 }
 c.restore()
}
export function glass(c,r){
 c.save();c.scale(r/300,r/300)
 c.beginPath();c.arc(0,0,290,-2.88,-1.93);c.lineWidth=4;c.strokeStyle='#adeeff30';c.stroke()
 c.beginPath();c.arc(0,0,287,.18,.72);c.lineWidth=2;c.strokeStyle='#fff5bb37';c.stroke()
 c.restore()
}
