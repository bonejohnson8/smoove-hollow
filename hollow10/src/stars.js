// Starfall Observatory. Finder positions and paths are fractions of the lens
// radius, independent of viewport and resolution. There is no clock to beat.
import * as T from 'three'
import {rect,oval,line,poly} from './painter.js'
import {txt} from './ui.js'
import {mark,face} from './touchart.js'
import {telescope,valley,star,bezel,glass,heavens,cosmos} from './starsArt.js'
const {PI,sin,cos,min,max,hypot,atan2}=Math,TAU=PI*2
const clamp=(a,b,c)=>min(c,max(b,a))
const butter='#fff5dc',gold='#ffcd69',teal='#8ff4e1',ink='#211c38'
const notes=[0,2,4,7,9,12,14,16,19,21,24,26]
// Each solved chart reveals an engraved illustration. The star trail is
// intentionally a single stroke, even for drawings with several branches.
const atlas=[
 ["Dewey’s Kite","Dewey tied a ticket to its tail. It’s the only fare he’s ever collected.",
  [1,23,-48,-14,-9,-65,40,-21,1,23,44,54],
  'M1 23L-48 -14 -9 -65 40 -21Z M-48 -14L40 -21 M-9 -65L1 23 Q6 54 44 54 Q63 55 62 36 M12 41L11 31 24 49 14 46 6 49Z'],
 ["Moon Minnow","Old Lou swears it pulled his boat uphill. He’s still got the wet boots to prove it.",
  [-62,-31,-62,31,-23,0,14,-33,62,0,14,33,-23,0,-62,-31],
  'M-62 -31Q-55 0 -62 31L-23 0Q24 -61 62 0Q24 61 -23 0Z M28 -24Q6 0 28 24 M-11 -14L-1 -43 24 -31 M-10 3L9 -5 4 10Z M38 -4A3 3 0 1 0 32 -4A3 3 0 1 0 38 -4'],
 ["The Lost Cart","Red left it on a hill with a brick behind one wheel. That was three counties ago.",
  [-36,30,-61,-19,-24,-47,7,-26,37,-48,60,-19,39,30,-36,30],
  'M-61 -19H60L39 30H-36Z M-57 -20L-24 -47 7 -26 37 -48 60 -19 M-34 -15L-24 24 M0 -15L2 24 M34 -15L26 24 M-10 43A13 13 0 1 0 -36 43A13 13 0 1 0 -10 43 M36 43A13 13 0 1 0 10 43A13 13 0 1 0 36 43'],
 ["Midnight Cut","Opal found its twin in a seam of blue rock. At midnight the two stones hum in tune.",
  [-61,-11,-33,-48,33,-48,61,-11,0,58,-61,-11,0,-11,61,-11],
  'M-61 -11L-33 -48H33L61 -11 0 58Z M-33 -48L-21 -11 0 58 21 -11 33 -48 M-21 -11L0 -48 21 -11 M-61 -11H61'],
 ["Mabel’s Kettle","There’s always a table open at the diner when the first stars come out.",
  [-49,24,-30,-20,-1,-50,29,-20,59,-43,45,2,24,33,-20,44,-49,24],
  'M-49 24Q-52 6 -30 -20Q-23 -40 -1 -50L29 -20 59 -43Q52 -5 45 2L24 33Q-22 57 -49 24Z M-41 -2Q-75 -6 -60 19Q-56 24 -47 20 M-29 -20Q4 -8 29 -20 M-30 7Q-8 23 14 5 M49 -46Q61 -53 50 -62'],
 ["The Night Clerk","He keeps a list of everyone who has ever made a wish. There’s a whole page for Crumbs.",
  [-48,-45,0,-24,46,-45,48,0,27,43,0,64,-27,43,-48,0,-48,-45],
  'M-48 -45L0 -24 46 -45Q62 38 0 64Q-62 38 -48 -45Z M-2 -3A18 18 0 1 0 -38 -3A18 18 0 1 0 -2 -3 M38 -3A18 18 0 1 0 2 -3A18 18 0 1 0 38 -3 M0 18L-6 6H6Z M-20 28L0 39 20 28'],
 ["Whistle Pine","Clover planted one at the springs. When the evening train runs late, it whistles for it.",
  [0,-68,32,-28,15,-8,53,33,0,57,-53,33,-15,-8,-32,-28,0,-68],
  'M0 -68L32 -28 15 -8 53 33 8 34 8 57H-8V34L-53 33 -15 -8 -32 -28Z M-32 -28L0 -17 32 -28 M0 28V-34 M-18 9L0 21 17 9'],
 ["The Signal","Late at night the tower hears a little station a hundred years ahead. They still play the mining song.",
  [-40,53,-15,3,0,-62,15,3,40,53,-4,30,-40,53,15,3,-15,3,40,53],
  'M-40 53L0 -62 40 53 -4 30Z M-15 3H15 M-31 -54Q-42 -43 -30 -26 M31 -54Q42 -43 30 -26 M-44 -62Q-64 -43 -43 -18 M44 -62Q64 -43 43 -18 M8 -53A8 8 0 1 0 -8 -53A8 8 0 1 0 8 -53']
].map(([name,lore,coords,d],i)=>({
 name,lore,shape:new Path2D(d),steps:Array.from({length:coords.length/2},(_,j)=>({x:coords[j*2]*.01,y:coords[j*2+1]*.01})),
 color:['#ffca74','#7dfcdf','#ed959d','#77ddff','#ffcd92','#eeb2ff','#8ff8bc','#ffef9b'][i]
}))
const count=mask=>mask.toString(2).split('1').length-1
const finished=p=>p.n===atlas[p.i].steps.length
function makePage(ctx){
 const state=ctx.state,book=state.broadcast.stars
 if(!Number.isInteger(book.mask)||book.mask<0||book.mask>255)book.mask=0
 if(!Number.isInteger(book.index)||book.index<0||book.index>=8)book.index=0
 function blank({steps},i){
  const angle=[.39,2.43,-1.57,2.85,.91,-.31,1.91,-2.08][i],d=i?1.12+i*.117:.54
  return {i,x:steps[0].x-d*cos(angle),y:steps[0].y-d*sin(angle),n:0,u:0,v:0,burst:0,prize:0,complete:0}
 }
 const progress=atlas.map(blank)
 const done=i=>!!(book.mask&(1<<i))
 function pick(i,replay=false){
  i=book.index=(i+8)%8
  if(replay)return progress[i]=blank(atlas[i],i)
  const p=progress[i]
  if(done(i)){p.x=p.y=0;p.n=atlas[i].steps.length;p.prize=0}
  return p
 }
 function next(){
  let i=book.index
  for(let j=1;j<=8;j++)if(!done((i+j)%8))return (i+j)%8
  return (i+1)%8
 }
 function pin(p){
  const points=atlas[p.i].steps
  if(finished(p))return
  const target=points[p.n]
  p.u=target.x;p.v=target.y
  const freq=329.628*2**((notes[p.n]+[0,-5,-2,-7,-3,-5,2,0][p.i])/12)
  ctx.tone(freq,.31,'sine',.075,freq*1.002)
  ctx.tone(freq*.5,.39,'triangle',.034,freq*.5,.028)
  p.n++;p.burst=.43
  if(p.n===points.length){
   p.complete=1.0
   if(!done(p.i)){
    const first=book.mask===0
    book.mask|=1<<p.i
    p.prize=book.mask===255?140:20
    state.money+=p.prize
    if(first)ctx.beacon(4)
    ctx.save()
   }
   const melody=p.prize===140?[440,554,659,880,1109,1318,1760]:[440,554,659,880]
   melody.forEach((f,i)=>ctx.tone(f,.51,'sine',.061,f,.13*i+.21))
  }
 }
 return {book,pin,pick,next}
}
function layoutFor(W,H){
 const tall=W===720,small=tall&&H<1160
 const card=tall?(small?208:min(276,.21*H)):211
 const y=H-card-(tall?26:34)
 // Near-square tablets leave room for the instrument to the left of the lens.
 if(tall&&H<1040){
  const r=min(216,(y-132)*.424),cx=(W-2.25*r)*.5,scale=cx/3.65
  const pivot=y-scale*4-20
  return {W,H,tall,small,card,y,r,lensX:W-17-1.125*r,lensY:(y+116)/2,pivot,scale,cx,deck:pivot+3.39*scale}
 }
 const r=tall?min(296,(y-280)*.431):293
 const top=tall?y-r*2.274-10:25
 const lensX=tall?360:866,lensY=tall?top+1.125*r:358
 const scale=tall?max(0,min(110,(top-95)/6)):63
 const pivot=tall?(top+95+scale*1.4)/2:218
 return {W,H,tall,small,card,y,r,lensX,lensY,pivot,scale,cx:tall?361:282,deck:pivot+scale*3.39}
}

export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1280,720,0,.1,2000)
 camera.position.z=1100
 const aim=telescope(scene),sky=heavens(),page=makePage(ctx)
 const {book,pin,pick,next}=page
 let L,t=0,p=pick(book.index),drag=null,shake=0,turn=0
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 const phase=()=>finished(p)?'chart':p.n?'trace':'find'
 function change(i,replay=false){
  p=pick(i,replay);turn=.23;drag=null;shake=0
  ctx.tone(622,.12,'sine',.052,461);ctx.save()
 }
 function position(){
  const dx=p.n?clamp(p.u-p.x,-1,1):clamp(p.x*.65,-1,1)
  const dy=p.n?clamp(p.v-p.y,-1,1):clamp(p.y*.65,-1,1)
  aim(L.cx,L.H-L.pivot,L.scale,calm?0:t,dx,dy,finished(p))
 }
 function layout(W,H){
  if(L&&L.W===W&&L.H===H)return
  L=layoutFor(W,H);drag=null
  camera.right=W;camera.top=H;camera.updateProjectionMatrix()
  scene.background?.dispose()
  scene.background=valley(W,H,L.deck)
  position()
 }
 layout(ctx.portrait?720:1280,ctx.portrait?ctx.phoneH:720)
 const coordinates=()=>({x:(ctx.pointer.x-L.lensX)/L.r,y:(ctx.pointer.y-L.lensY)/L.r})
 function advance(dt){
  const {hit,held,pointer}=ctx
  if(hit('Escape'))return ctx.exit()
  if(hit('KeyQ')){change(p.i+1);return}
  const stick=ctx.padActive&&ctx.axis
  const dx=stick?stick.x:Number(held('KeyD'))-held('KeyA')
  const dy=stick?stick.z:Number(held('KeyS'))-held('KeyW')
  const length=hypot(dx,dy),motion=dt*min(1,length)
  const target=atlas[p.i].steps[p.n]
  const m=coordinates(),near=hypot(m.x,m.y)<1.015
  if(!target){
   if(hit('KeyR'))change(p.i,true)
   else if(hit('Space'))change(next())
   else if(p.complete<.64&&(hit('KeyA')||hit('KeyD')))change(p.i+(hit('KeyD')?1:-1))
   return
  }
  if(pointer.hit&&near)drag=m
  if(p.n===0){
   // Finder. Move the telescope with arrows, drag the sky itself, or tap
   // the bearing marker to bring a distant signal into view.
   let x=target.x-p.x,y=target.y-p.y,d=hypot(x,y)
   if(pointer.hit&&near){
    const f=d>.984?.822/d:1
    if(hypot(m.x-x*f,m.y-y*f)<.173){
     if(d<=.984){pin(p);return}
     p.x=target.x-x/d*.57;p.y=target.y-y/d*.57
     drag=null;ctx.tone(384,.12,'sine',.025,588);return
    }
   }
   if(drag&&pointer.down){
    p.x-=m.x-drag.x;p.y-=m.y-drag.y;drag=m
   }
   if(length){
    // A D-pad has only eight headings. Soften the last few degrees of
    // approach and slow the scope close to the marker.
    const step=min(d,motion*(d<.36?.76:1.41))
    const lock=(x*dx+y*dy)>d*length*.88
    p.x+=step*(lock?x/(d||1):dx/length)
    p.y+=step*(lock?y/(d||1):dy/length)
   }
   p.x=clamp(p.x,-2.53,2.53);p.y=clamp(p.y,-2.53,2.53)
   d=hypot(target.x-p.x,target.y-p.y)
   if(d<.128||d<.25&&held('Space')){pin(p);drag=null}
   else if(hit('Space'))shake=.22
  }else{
   // Keep the whole pattern in view as soon as the reference star locks.
   // The cursor uses sky coordinates, so rotation and resolution changes
   // cannot advance or invalidate a partially completed chart.
   const touch=near&&(pointer.hit||drag&&pointer.down)
   if(touch){
    p.u=m.x+p.x;p.v=m.y+p.y
   }else if(length){
    const x=target.x-p.u,y=target.y-p.v,d=hypot(x,y)
    const lock=x*dx+y*dy>d*length*.865
    const step=min(d,motion*1.61)
    p.u+=lock?x*min(1,step/(d||1)):dx*step/length
    p.v+=lock?y*min(1,step/(d||1)):dy*step/length
   }
   const l=hypot(p.u,p.v)
   if(l>.874){p.u*=.874/l;p.v*=.874/l}
   if(hypot(target.x-p.u,target.y-p.v)<.168){
    if(touch||held('Space'))pin(p)
   }else if(hit('Space'))shake=.18
  }
  if(!pointer.down)drag=null
 }
 function update(dt){
  t+=dt;shake=max(0,shake-dt);turn=max(0,turn-dt)
  p.burst=max(0,p.burst-dt);p.complete=max(0,p.complete-dt)
  if(p.n){
   const k=calm?0:Math.exp(-12.5*dt)
   p.x*=k;p.y*=k
  }
  advance(dt);position()
 }
 function draw(c,tap=ctx.button){
  const chart=atlas[p.i],mode=phase(),time=calm?0:t
  drawLens(c,L,chart,p,time,shake,turn,mode,calm,sky)
  drawPanel(c,ctx,tap,L,p,book,chart,mode,change,next)
 }
 return {scene,camera,portrait:{layout,draw},update,draw,get mode(){return phase()},get chart(){return p.i},
  get traced(){return p.n},
  get focus(){
   const a=atlas[p.i].steps[p.n]
   if(!a)return null
   const x=a.x-p.x,y=a.y-p.y,d=hypot(x,y),r=!p.n&&d>.984?.822/d:1
   return {x:L.lensX+x*L.r*r,y:L.lensY+y*L.r*r,dx:p.n?a.x-p.u:x,dy:p.n?a.y-p.v:y}
  }}
}

function reticle(c,x,y,r,col){
 c.save();c.translate(x,y)
 for(let j=0;j<4;j++){
  c.rotate(PI/2)
  c.beginPath();c.arc(0,0,r,.24,PI/2-.24);c.strokeStyle=col;c.lineWidth=2.4;c.stroke()
  line(c,[r-7,0,r+8,0],col,2)
 }
 oval(c,0,0,2.4,2.4,col)
 c.restore()
}
function lit(c,x,y,r,col){
 const glow=c.createRadialGradient(x,y,2,x,y,r)
 glow.addColorStop(0,col+'ac');glow.addColorStop(.4,col+'49');glow.addColorStop(1,col+'00')
 oval(c,x,y,r,r,glow)
}
function drawLens(c,L,chart,p,t,shake,turn,mode,calm,sky){
 const {r,lensX,lensY}=L,pts=chart.steps
 const {color}=chart,find=mode==='find',won=mode==='chart'
 c.save();c.translate(lensX,lensY)
 bezel(c,r,p.x*.08+p.y*.055-turn*.42)
 c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip()
 cosmos(c,sky,t,p.x,p.y,p.i,r)
 c.scale(r/300,r/300)
 c.save();c.translate(-300*p.x,-300*p.y)
 if(won){
  c.save();c.scale(3,3)
  const wash=c.createLinearGradient(-33,-58,45,62)
  wash.addColorStop(0,color+'70');wash.addColorStop(1,color+'21')
  c.fillStyle=wash;c.fill(chart.shape)
  c.lineWidth=.89;c.strokeStyle=color;c.stroke(chart.shape)
  c.restore()
 }
 if(!find){
  // An illuminated line between captured stars and a dotted leader to the next.
  const trail=pts.slice(0,p.n).flatMap(a=>[a.x*300,a.y*300])
  if(trail.length>=4){
   line(c,trail,color+'2f',14)
   line(c,trail,color+'b8',5)
   line(c,trail,butter,2)
  }
  if(!won){
   const last=pts[p.n-1],a=pts[p.n]
   c.save()
   c.setLineDash([2,10]);c.lineDashOffset=-t*21
   line(c,[last.x*300,last.y*300,a.x*300,a.y*300],'#ffe69bba',2.7)
   c.restore()
  }
 }
 const drawn=new Set()
 for(let j=0;j<pts.length;j++){
  const a=pts[j],x=a.x*300,y=a.y*300,tag=x+'/'+y
  if(drawn.has(tag))continue
  drawn.add(tag)
  if(j<p.n){
   lit(c,x,y,29,color)
   star(c,x,y,11.5+1.8*cos(j*2.3+t*3),butter)
   oval(c,x,y,4,4,'#fffefa')
  }else if(!find){
   oval(c,x,y,7,7,'#25204199',0,'#fffcddad',2)
   oval(c,x,y,2.6,2.6,'#fff3d6')
  }
 }
 if(p.burst>0&&!calm&&p.n){
  const a=pts[p.n-1],u=1-p.burst/.43
  c.save();c.globalAlpha=1-u
  oval(c,a.x*300,a.y*300,12+72*u,12+72*u,'transparent',0,teal,3)
  for(let j=0;j<10;j++){
   let theta=j*TAU/10+.13*t,d=25+u*(59+.4*j)
   star(c,a.x*300+cos(theta)*d,a.y*300+sin(theta)*d,6,color)
  }
  c.restore()
 }
 c.restore()
 if(!won){
  const target=pts[p.n],x=target.x-p.x,y=target.y-p.y
  const d=hypot(x,y),a=atan2(y,x),pulse=.5+.5*cos(t*4.9)
  c.save()
  if(find&&d>.984){
   c.rotate(a);c.translate(247,0)
   lit(c,0,0,67,gold)
   oval(c,0,0,29,29,ink,0,gold,2.2)
   line(c,[-8,-11,5,0,-8,11],gold,5)
   poly(c,[35,-7,46,0,35,7],gold)
   c.rotate(-a)
  }else{
   c.translate(300*x,300*y)
   lit(c,0,0,55+pulse*13,gold)
   oval(c,0,0,24+pulse*6,24+pulse*6,'#efaa4339',0,gold,1.9)
   star(c,0,0,18+pulse*3,'#ffe284')
   star(c,0,0,12,butter)
  }
  c.restore()
  if(find){
   // Hairlines leave the bright center of the optic free.
   for(let j=0;j<4;j++){
    c.rotate(PI/2)
    line(c,[0,64,0,295],'#ffedc92e',1.25)
    for(let q=96;q<274;q+=32)line(c,[-4,q,4,q],'#ffedc94d',1.3)
   }
   reticle(c,shake&&!calm?sin(t*56)*4:0,0,38,teal)
  }else{
   const xx=300*(p.u-p.x),yy=300*(p.v-p.y)
   if(hypot(p.u-pts[p.n-1].x,p.v-pts[p.n-1].y)>.12)
    line(c,[300*(pts[p.n-1].x-p.x),300*(pts[p.n-1].y-p.y),xx,yy],'#88ffe97d',2)
   reticle(c,xx,yy,hypot(target.x-p.u,target.y-p.v)<.168?34:22,teal)
  }
 }else if(p.complete&&!calm){
  for(let i=0;i<33;i++){
   const angle=i*2.39+t*.27,z=125+(1-p.complete)*(100+(i*11)%137)
   star(c,cos(angle)*z,sin(angle)*z,10*sin(PI*p.complete),i%3?'#feeca7':teal)
  }
 }
 if(turn&&!calm)oval(c,0,0,301,301,'rgba(17,14,43,'+turn*2.6+')')
 c.restore()
 glass(c,r)
 c.restore()
}
function copy(c,text,x,y,w,h,size,col){
 let rows,fs=size
 for(;fs>=16;fs--){
  c.font=fs+'px Body'
  rows=['']
  for(const word of text.split(' ')){
   const k=rows.length-1,v=rows[k]?rows[k]+' '+word:word
   if(rows[k]&&c.measureText(v).width>w)rows.push(word)
   else rows[k]=v
  }
  if(rows.length*fs*1.16<=h)break
 }
 rows.forEach((row,i)=>txt(c,row,x,y+(i-.5*(rows.length-1))*fs*1.16,fs,col,'center','Body'))
}
function drawPanel(c,ctx,tap,L,p,b,chart,mode,change,next){
 const {W,tall,small,y,card:h}=L
 const won=mode==='chart',touch=ctx.touch,pad=ctx.padActive
 const hover=(x,y,w,h)=>!touch&&!pad&&ctx.pointer.x>x&&ctx.pointer.x<x+w&&ctx.pointer.y>y&&ctx.pointer.y<y+h
 const back=(x,y,id,fn,r)=>{
  const hot=hover(x-r,y-r,r*2,r*2)
  face(c,x-r,y-r,r*2,r*2,hot?gold:'#24203ddc',r)
  oval(c,x,y,r,r,'transparent',0,'#fff4ca46',1.5)
  mark(c,id,x,y,r*1.11,hot?ink:butter)
  tap(x-r-9,y-r-9,2*r+18,2*r+18,fn)
 }
 back(tall?65:59,tall?65:57,'back',ctx.exit,tall?39:29)
 back(W-(tall?65:59),tall?65:57,ctx.state.muted?'mute':'sound',ctx.mute,tall?39:29)
 const left=tall?360:111,align=tall?'center':'left'
 txt(c,'Starfall Observatory',left,tall?44:43,tall?42:36,butter,align)
 const found=b.mask===255?'All 8 constellations charted':count(b.mask)+' of 8 constellations'
 txt(c,found+(pad&&!tall?'   ·   '+ctx.padLabel('X')+'  Switch chart':''),left,tall?87:79,tall?26:21,teal,align,'Body')
 const cw=tall?656:464,x=tall?32:49,m=x+cw/2
 const bg=c.createLinearGradient(0,y,0,y+h)
 bg.addColorStop(0,'#fff9e7');bg.addColorStop(1,'#ffeec8')
 face(c,x,y,cw,h,bg,36,9)
 rect(c,x+1,y+1,cw-2,h-2,'transparent',35,'#fffffbe6',2)
 const cy=y+(tall&&!small?57:47),sz=tall?31:24
 for(let d of [-1,1]){
  const cx=m+d*(cw*.5-(tall?58:48)),over=hover(cx-sz,cy-sz,2*sz,2*sz)
  oval(c,cx,cy,sz,sz,over?'#ffcf71':'#efdeb9')
  mark(c,d>0?'next':'back',cx,cy,sz*1.16,ink)
  tap(cx-sz-10,cy-sz-11,sz*2+20,sz*2+22,()=>change(p.i+d))
 }
 let titleSize=tall?38:32
 c.font=titleSize+'px Fat'
 titleSize*=min(1,(cw-(tall?200:148))/c.measureText(chart.name).width)
 txt(c,chart.name,m,cy,titleSize,ink)
 const top=cy+sz+7,bottom=y+h-(small?61:tall?82:66),k=pad?ctx.padLabel('A'):'Space'
 if(won){
  copy(c,chart.lore,m,(top+bottom)/2,cw-57,bottom-top,tall?27:21,'#554455')
  const bh=tall&&!small?59:46,by=bottom+5,bx=m-(tall?69:47),gap=tall?16:12
  function button(x,w,shortcut,label,replay,fn){
   const hot=hover(x,by,w,bh)
   rect(c,x,by,w,bh,replay?(hot?'#ffce76':'#efdeb9'):(hot?'#15554b':'#136a5e'),bh/2)
   txt(c,(touch&&!pad?'':shortcut+'   ')+label,x+w/2,by+bh/2,tall?26:20,replay?ink:butter)
   tap(x,by-6,w,bh+13,fn)
  }
  button(x+26,bx-gap-x-26,pad?ctx.padLabel('Y'):'R','Retrace',true,()=>change(p.i,true))
  button(bx,x+cw-bx-26,k,b.mask===255?'Browse charts':'Next chart',false,()=>change(next()))
  if(p.prize){
   const width=tall?318:265,v=L.lensY+L.r*.773
   face(c,L.lensX-width*.5,v-23,width,46,'#211c3ce8',23)
   txt(c,(p.prize===140?'Atlas complete':'Chart saved')+'   +'+p.prize+' scrip',L.lensX,v,tall?24:21,gold)
  }
 }else{
  const out=hypot(chart.steps[0].x-p.x,chart.steps[0].y-p.y)>.984
  const clues=mode==='find'?
   [out?'Follow the gold arrow to find the star.':'Bring the gold star to the center.',pad?'Move the stick to aim.':touch?out?'Drag the sky or tap the arrow.':'Drag the sky or tap the star.':out?'Click the arrow or drag the sky.':'Click the star or use the arrow keys.']:
   ['Trace the glowing stars in order.',pad?'Hold '+k+' and steer to each star.':touch?'Tap each one or glide your finger.':'Click them or hold Space and steer.']
  const mid=(top+bottom)*.5
  txt(c,clues[0],m,mid-(tall&&!small?17:14),tall?28:23,'#363250')
  txt(c,clues[1],m,mid+(tall&&!small?20:16),tall?25:21,'#64566b','center','Body')
  const n=chart.steps.length,dy=bottom+(tall&&!small?29:24),step=min(tall?49:40,(cw-111)/n)
  for(let i=0;i<n;i++){
   const xx=m+(i-(n-1)*.5)*step
   if(i<n-1)line(c,[xx,dy,xx+step,dy],i<p.n-1?'#34866d':'#dbc69e',3)
   if(i<p.n){
    oval(c,xx,dy,12,12,'#166d5e')
    star(c,xx,dy,8,butter)
   }else if(i===p.n){
    oval(c,xx,dy,12,12,'#ffd570',0,'#995837',1.75)
    star(c,xx,dy,7,'#7c4238')
   }else oval(c,xx,dy,6,6,'#bca677')
  }
 }
}
