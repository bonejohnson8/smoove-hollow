// Portrait fishing. Aim, line and prize are all rendered by the same camera.
// The banks below sit just outside the original landscape shot.
import * as T from 'three'
import {group,ball,cyl,gem,rod,bake,shadow} from './geo.js'
import {rect,oval,line,poly,icon} from './painter.js'
import {txt} from './ui.js'
const {min,max,cos,sin,PI}=Math
const plum='#211c36',white='#fff8e6',yellow='#ffcf64',mint='#76e3c2',coral='#ff8075'

function bank(scene,site){
 const root=group(scene),g=group(root),cave=site===2,coast=site===1
 const sand=coast?0xf5c783:cave?0x493e69:0x94be63
 const shades=cave?[0x5d5196,0x695997,0x51477c]:coast?[0xe5ad72,0xdaa071,0xf1c884]:[0x1d866b,0x368960,0x76b657]
 // A strip of land behind the pier is also a backdrop for the controls.
 for(let side of [-1,1]){
  for(let i=0;i<16;i++){
   const z=-9.2+i*1.25,j=i+(side>0?2:0),x=side*(10.9+.35*cos(i*3.6))
   ball(g,x,-.82,z,2.9,1.83,2.46,sand)
   if(cave){
    gem(g,x-side*.46,.88,z,.98,2.4+sin(i*4),1.03,shades[j%3])
    const a=gem(g,x-side*1.6,.63,z+.35,.31,1.06+.41*cos(i*2),.37,i%2?0x66ece6:0xd991f4)
    a.rotation.x=.15*cos(i*2)
   }else if(coast){
    if(i%3!==0){
     const a=sin(j*4.28)
     for(let n=0;n<5;n++){
      const u=n*1.257+a
      const palm=ball(g,x-side*1.22+.44*cos(u),1.09+.16*a,z+.44*sin(u),.73,.15,.29,n%2?0x2daa79:0x79cd79)
      palm.rotation.set(0,-u,.37+a*.24)
     }
     ball(g,x-side*1.22,1.32+.18*a,z,.18,.17,.18,0xff8e6a)
    }
   }else{
    for(let n=0;n<4;n++)ball(g,x-side*(1.2+.42*sin(n+1)),.85+n*.07,z+.43*cos(n*2),.86,.64,.81,shades[(n+j)%3])
    if(i%2){
     cyl(g,x-side*.54,1.29,z,.15,.21,1.24,0x774842)
     for(let n=0;n<3;n++)cyl(g,x-side*.54,2.2+.68*n,z,0,1.55-n*.23,1.94,shades[n],9)
    }
   }
  }
 }
 if(!coast){
  // A few flowers trail into the corners, safely away from fish.
  for(const [x,z] of [[-5,-2.1],[-3.45,-3.32],[-2.72,-3.2],[.32,3.44],[1.07,3.51],[6.42,-1.37],[7.24,-.89],[7.42,2.7]]){
   for(let j=0;j<3;j++){
    const a=x+cos(j*3)*.47*j,b=z+sin(j*2)*.24
    const r=.37-.051*j
    cyl(g,a,.037,b,r,r,.061,cave?0x5681aa:[0x59ad56,0x409051,0x97c751][j],10)
   }
   for(let n=0;n<6;n++){
    const u=PI*n/3
    const petal=ball(g,x+.15*cos(u),.15,z+.15*sin(u),.144,.132,.1,cave?0xb6ffff:n%2?0xffb8d2:0xffe2c9,8)
    petal.rotation.y=-u
   }
   ball(g,x,.254,z,.094,.084,.094,0xffca42)
  }
 }else{
  for(const [x,z] of [[-4.23,-2.16],[-1.45,-3.36],[.1,3.36],[6.96,-1.11],[7.22,2.36]]){
   for(let n=0;n<5;n++){
    const a=n*2*PI/5+sin(x*7.41),r=.41+.13*cos(4*x+z)
    rod(g,[x,.07,z],[x+r*cos(a),.042,z+r*sin(a)],.149,0xff8556,.023)
   }
   ball(g,x,.13,z,.146,.05,.146,0xffb36e)
  }
 }
 bake(g)
 shadow(root,-5.63,1.88,3.84,2.73,.43,.02)
 // Water shadows behind the rocks catch the eye without extra outlines.
 for(let i=0;i<5;i++)shadow(root,-8.26,-5.6+i*2.55,1.85,1.67,.23,.02)
 return root
}

function sparkle(c,x,y,r,col){
 poly(c,[x,y-r,x+.21*r,y-.2*r,x+r*.72,y,x+.21*r,y+.2*r,x,y+r,x-.21*r,y+.2*r,x-.72*r,y,x-.21*r,y-.2*r],col)
}
function floatIcon(c,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(.42)
 line(c,[0,-27,0,-9],plum,6)
 oval(c,0,-28,5,6,'#fc7258')
 oval(c,0,0,16,19,white,0,plum,4)
 c.beginPath();c.ellipse(0,0,15,17.5,0,PI,2*PI);c.fillStyle='#ff6154';c.fill()
 line(c,[-15,0,15,0],plum,3.5)
 oval(c,-5,-9,4,3,white,-.42)
 c.restore()
}
function shade(c,H,r,dark){
 const bg=c.createLinearGradient(0,H-r,0,H)
 bg.addColorStop(0,'#13142d00');bg.addColorStop(.58,dark?'#181631dc':'#18163162')
 bg.addColorStop(1,dark?'#181631f8':'#14162caf')
 rect(c,0,H-r,720,r,bg)
}

export function fishingPhone(ctx,scene,camera,water,site,state){
 let W=720,H=1280,last='',width=8,rim
 const v=new T.Vector3()
 function point(position){
  v.copy(position).project(camera)
  return [(1+v.x)*W*.5,(1-v.y)*H*.5]
 }
 function layout(w,h){
  W=w;H=h
  const key=w+'/'+h+'/'+ctx.portrait
  if(last!==key){
   last=key
   const height=ctx.portrait?max(15.7,min(20,H*8.35/W)):10
   width=ctx.portrait?height*W/H:17.78
   camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2
   if(ctx.portrait){
    if(!rim)rim=bank(scene,site)
    camera.position.set(13.7,15,2.8);camera.lookAt(.22,.16,.27)
   }else{camera.position.set(0,14.2,17.23);camera.lookAt(0,.2,0)}
   water.rotation.z=ctx.portrait?1.368:0
   if(rim)rim.visible=ctx.portrait
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  if(!ctx.portrait)return
  const {prize,t,age}=state()
  if(prize){
   const e=1-(1-min(1,age/.418))**3
   const y=H*.464
   prize.position.set(-.019,1-2*y/H+.011*sin(t*3)+.214*sin(PI*e),-.782).unproject(camera)
   prize.quaternion.copy(camera.quaternion)
   prize.rotateY(.263*sin(1.62*t)+PI*2*(1-e));prize.rotateZ(.057*sin(2*t))
   prize.scale.setScalar((.02+.243*e)*width*min(1,H/1080))
  }
 }
 function draw(c,tap){
  const {t,phase,bob,fish,sel,round,prize,age,newRecord,star,pull,tension,miss,data}=state()
  const compact=H<1060,y=H-(compact?72:97),bh=compact?85:102
  const [bx,by]=point(bob)
  const held=ctx.held('Space')
  const button=(text,color,float=false)=>{
   const w=compact?354:402,k=held?4:0
   c.save();c.translate(360,y+k)
   rect(c,-w/2,-bh/2+7-k,w,bh,plum+'50',bh*.5)
   rect(c,-w/2,-bh/2,w,bh,color,bh*.5)
   const size=compact?34:40
   if(float){c.font=size+'px Fat';floatIcon(c,-c.measureText(text).width/2-8,4,.9)}
   txt(c,text,float?23:0,1,size,plum)
   c.restore()
   tap(360-w/2,y-bh/2-8,w,bh+16,'Space')
  }
  const tall=H>1120
  // Hook and reel anywhere. Keeping a thumb held when the hook sets starts reeling.
  if(phase!=='aim')tap(0,119,W,H-119,'Space')
  if(phase==='landed'){
   const {cm,price,f}=round
   const [x,v]=point(prize.position)
   const k=min(1,H/1080)
   shade(c,H,H*.49,true)
   for(let i=0;i<15;i++){
    const a=i*2*PI/15+t*.22,r=10+5*cos(i*3+t*4)
    sparkle(c,x+293*k*cos(a),v+174*k*sin(a),r,i%2?white:yellow)
   }
   const label=star?'New catch!':newRecord?'Personal best!':'Reeled in!'
   const headline=H*.464-180*k
   c.save()
   c.translate(435,headline);c.rotate(-.045)
   rect(c,-146,-37,292,74,yellow,37)
   txt(c,label,0,2,34,plum)
   c.restore()
   const title=H*.685
   c.font='54px Fat';const fs=min(54,54*638/max(1,c.measureText(f.name).width))
   txt(c,f.name,360,title,fs,white)
   const lineY=title+(compact?51:69)
   txt(c,f.rarity+'     •     '+cm+' cm',396,lineY,31,mint,'right')
   icon(c,'scrip',445,lineY-1,1)
   txt(c,'+'+price,471,lineY,32,yellow,'left')
   if(tall)txt(c,f.bio,360,lineY+61,min(28,1070/f.bio.length),white,'center','Body')
   button('Fish again',yellow,true)
   return
  }
  if(phase==='reel'){
   const warn=tension>.708
   shade(c,H,compact?362:462,true)
   const x=221,w=400
   for(let j=0;j<2;j++){
    const l=y-(compact?136:173)+(compact?48:58)*j,q=j?tension:pull
    txt(c,j?'Tension':'Reeled in',x-23,l,27,white,'right')
    rect(c,x,l-10,w,20,'#ffffff39',10)
    if(j)rect(c,x+w*.71,l-10,w*.29,20,'#fe6e77a8',10)
    if(q>.002)rect(c,x,l-10,w*q,20,j?(warn?coral:yellow):mint,10)
    if(j)line(c,[x+w*.71,l-14,x+w*.71,l+14],white,4)
   }
   button(warn?'Release!':'Hold to reel',warn?coral:mint)
   return
  }
  shade(c,H,compact?200:293,false)
  if(phase==='aim'){
   const [x,v]=point(fish[sel].position),ay=v-.97*W/width-17+4*sin(t*5)
   poly(c,[x-15,ay,x+15,ay,x,ay+15],yellow,white,3)
   if(!data.total&&age<5){
    c.save();c.globalAlpha=min(1,5-age)
    c.shadowColor='#0d132cbc';c.shadowBlur=10;c.shadowOffsetY=2
    txt(c,'Tap any shadow to cast',360,y-(compact?81:100),30,white)
    c.restore()
   }
   button('Cast line',yellow,true)
  }else if(phase==='cast'||phase==='wait'){
   txt(c,'Wait for a bite',360,y,38,white)
   for(let i=0;i<3;i++)oval(c,336+24*i,y+43+6*sin(6*t-i),5,5,mint)
  }else if(phase==='bite'){
   const a=by-107+7*sin(t*10)
   oval(c,bx,a,47,47,yellow)
   poly(c,[bx-16,a+40,bx+16,a+40,bx,a+64],yellow)
   txt(c,'!',bx,a+3,78,plum)
   button('Hold to hook',yellow,true)
  }else if(phase==='lost'){
   shade(c,H,compact?250:345,true)
   txt(c,miss,360,y-(compact?96:114),min(33,1100/miss.length),white)
   button('Try again',yellow)
  }
 }
 return {layout,draw,point}
}
