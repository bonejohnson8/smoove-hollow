// Ratball on a phone. Orthographic projection fits all four edges of the
// same moving, mechanical cabinet. Each thumb owns its half of the glass.
import {txt} from './ui.js'
import {rect,oval,line,poly} from './painter.js'
const {min,max,sin,cos,hypot,PI}=Math
const ivory='#fff5d8',amber='#ffcf64',plum='#211c36',pink='#ff6585',mint='#76e3c2'
const dot=(c,x,y,r,color)=>oval(c,x,y,r,r,color)
function glow(c,color,amount){c.shadowBlur=amount;c.shadowColor=color}
function star(c,x,y,r,col){
 poly(c,[x,y-r*1.3,x+.25*r,y-.25*r,x+r,y,x+.25*r,y+.25*r,x,y+1.3*r,x-.25*r,y+.25*r,x-r,y,x-.25*r,y-.25*r],col)
}
function marquee(c,y,scale,t){
 c.save()
 c.translate(360,y);c.scale(scale,scale);c.rotate(-.046)
 const fill=c.createLinearGradient(0,-32,0,22)
 fill.addColorStop(0,'#ffffd8');fill.addColorStop(.54,'#ffe167');fill.addColorStop(1,'#ffa03e')
 for(let s of [-1,1]){
  c.save();c.scale(s,1)
  poly(c,[151,0,205,-21,190,-1,210,-5,164,20,176,2],fill)
  star(c,163,-25,6+sin(t*4+s*3)*2,ivory)
  c.restore()
 }
 c.transform(1,0,-.118,1,0,0)
 glow(c,'#ff494b91',17)
 txt(c,'RATBALL',0,8,76,'#eb4264','center','Title',9,'#a32c60')
 glow(c,'transparent',0)
 txt(c,'RATBALL',0,6,76,'#fb4265','center','Title',4,'#f53d63')
 txt(c,'RATBALL',0,0,76,fill,'center','Title',3,ivory)
 c.restore()
}
function ballLight(c,x,y,r,lit){
 dot(c,x,y+1.8,r+1,'#160e27')
 if(!lit){dot(c,x,y,r,'#554761');return}
 const g=c.createRadialGradient(x-r*.34,y-r*.44,1,x,y,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#d9faff');g.addColorStop(1,'#7098c8')
 dot(c,x,y,r,g)
 dot(c,x-r*.22,y-r*.4,r*.23,'#fff')
}
function flip(c,s,y,h,amount,active){
 const col=s<0?pink:'#52efca'
 const x=s<0?195:525
 c.save();c.translate(x,y+5*amount)
 c.scale(1,1-.06*amount)
 if(active)glow(c,col,22)
 rect(c,-151,-h/2+6,302,h,s<0?'#84244b':'#166780',h*.39)
 glow(c,'transparent',0)
 const paint=c.createLinearGradient(0,-h/2,0,h/2)
 paint.addColorStop(0,s<0?'#ffa99f':'#a7f8cb')
 paint.addColorStop(1,col)
 rect(c,-151,-h/2,302,h,paint,h*.39)
 const side=s<0?'Left':'Right'
 c.save()
 c.translate(s*87,-6+14*amount)
 c.scale(-s,1)
 c.rotate(.3-amount*.65)
 line(c,[0,0,45,0],plum,13);dot(c,0,0,12,plum);dot(c,0,0,4,col)
 c.restore()
 txt(c,side,-s*28,1,min(38,h*.49),plum)
 c.restore()
}
function special(c,y,s){
 c.save()
 glow(c,'#ffbd6055',18)
 rect(c,86,y-51,548,107,'#c66e3c',49)
 glow(c,'transparent',0)
 const g=c.createLinearGradient(0,y-51,0,y+51)
 g.addColorStop(0,'#ffe9a1');g.addColorStop(1,'#ffbf48')
 rect(c,86,y-51,548,101,g,49)
 txt(c,s,360,y+1,40,plum)
 c.restore()
}
export function pinPhone(ctx,camera,setMarquee,pads,bumpers,stats,effects,state){
 let W=1280,H=720,k=40,cy=360,cz=2/Math.sqrt(5),sy=cz/2,top=0,end=0,tall=false
 function layout(w,h){
  if(w===W&&h===H)return
  W=w;H=h
  if(ctx.portrait){
   const slope=min(.665,max(.27,.27+(1340-H)*.00076))
   cz=1/hypot(1,slope);sy=slope*cz
   k=min(W/13.95,(H-282)/(18.65*cz))
   cy=H*.5+min(13,max(0,(1210-H)*.06))
   top=cy-9.34*k*cz
   end=cy+9.5*k*cz
   tall=top>=163
   camera.position.set(.65,32,32*slope)
   camera.left=-W/(2*k);camera.right=-camera.left
   camera.top=cy/k;camera.bottom=(cy-H)/k
  }else{
   camera.position.set(.65,32,16)
   camera.left=-16;camera.right=16;camera.top=9;camera.bottom=-9
  }
  setMarquee(ctx.portrait&&tall)
  camera.lookAt(.65,0,0);camera.updateProjectionMatrix()
 }
 const X=x=>W*.5+k*(x-.65),Y=(z,y=0)=>cy+k*(cz*z-sy*y)
 function draw(c,tap){
  const {g,mode,ttl,notice,timer,tailL,tailR}=state()
  const t=ctx.time,playing=mode==='play',atRest=mode==='ready',done=mode==='done'
  const drawWord=(s,x,y,r,col,face='Fat',w=0)=>txt(c,s,x,y,r,col,'center',face,w,plum)
  c.save()
  if(playing){
   tap(0,0,W*.5,H,'KeyA');tap(W*.5,0,W*.5,H,'KeyD')
  }else if(done||atRest)tap(0,0,W,H,'Space')
  // Shade outer carpet only, with a clean boundary around the metal rails.
  for(let s of [-1,1]){
   const y=s<0?top:end,far=s<0?0:H
   const grad=c.createLinearGradient(0,y,0,far)
   grad.addColorStop(0,'#21163200');grad.addColorStop(.14,'#211632e8');grad.addColorStop(1,'#18152f')
   rect(c,0,min(y,far),W,Math.abs(y-far),grad)
   if(k<49){
    const edge=360+s*6.82*k
    const fade=c.createLinearGradient(edge,0,edge+s*60,0)
    fade.addColorStop(0,'#25153700');fade.addColorStop(1,'#251c39ee')
    rect(c,s<0?0:edge,top,360-6.82*k,end-top,fade)
   }
  }
  for(let i=0;i<3;i++){
   const [x,z,col]=bumpers[i],a=X(x),b=Y(z,.81*pads[i].pad.scale.y)
   if(g.balls.some(ball=>hypot(ball.x-x,ball.z-z)<1.05))continue
   drawWord('RAT'[i],a,b+1,k*.88,plum)
   if(g.flash[i]){
    c.save();c.globalAlpha=g.flash[i]*4.5
    oval(c,a,b,k*(1.62-2.74*g.flash[i]),k*(1.62-2.74*g.flash[i])*cz,'transparent',0,col,4);c.restore()
   }
  }
  c.save();glow(c,'#ffd96f',9)
  for(let s of [-1,1])for(let i=-13;i<=13;i++){
   if(!done&&(i+72+Math.floor(t*12))%6>1)continue
   dot(c,360+s*6.3*k,Y(i*.68,.415),.123*k,ivory)
  }
  c.restore()
  if(playing)for(let ball of g.balls){
   const a=X(ball.x),b=Y(ball.z,.439)
   c.save()
   for(let i=0;i<ball.trail.length;i++){
    const [x,z]=ball.trail[i],p=X(x),q=Y(z,.439)
    if(hypot(a-p,b-q)<k*.34)continue
    c.globalAlpha=.54-i*.086;dot(c,p,q,(.25-i*.035)*k,g.balls.length>1?amber:mint)
   }
   c.globalAlpha=1;glow(c,'#7dfaff',9)
   oval(c,a,b,k*.311,k*.311,'transparent',0,'#fffffb',2.5)
   c.restore()
  }
  for(let f of effects){
   c.save()
   c.globalAlpha=min(1,(.52-f.t)*3.7)
   const x=360+(f.x-640)*k/40,y=Y((f.y-360)*Math.sqrt(5)/80+.25,.5)
   for(let i=0;i<8;i++){
    const a=i*PI/4+f.t,r=22+95*f.t
    dot(c,x+sin(a)*r,y+cos(a)*r,5-f.t*8,f.col)
   }
   drawWord(f.s,x,y-42-95*f.t,34,ivory,'Fat',5)
   c.restore()
  }
  // One score, personal best and a row of illuminated steel ball indicators.
  if(tall)marquee(c,top*.294,min(1,top/228),t)
  const y=tall?top*.695:top*.448,dy=tall?min(29,top*.124):23,spacing=tall?min(235,194+(top-163)*.36):162
  const scoreX=360
  drawWord('BEST',scoreX-spacing,y-dy,25,'#e9bed1')
  drawWord(max(g.score,stats.best).toLocaleString('en-US'),scoreX-spacing,y+dy*.78,36,ivory)
  c.save();glow(c,'#fec6704a',15)
  drawWord(g.score.toLocaleString('en-US'),scoreX,y+1,tall?min(95,top*.393):62,amber);c.restore()
  drawWord('BALLS',scoreX+spacing,y-dy,25,'#c7ccec')
  for(let i=0;i<3;i++)ballLight(c,scoreX+spacing+(i-1)*35,y+dy*.8,14,i+1>=g.life&&!(mode==='drain'&&i+1===g.life))
  const footer=H-end
  const roomy=footer>145
  const msg=mode==='drain'?'Next ball…':ttl>0?notice:g.balls.length>1?'Multiball!':g.save>0&&playing?'Ball saver   '+Math.ceil(g.save)+'s':''
  const nudge=msg||(!g.used?'Light all three for multiball':'Light all three for 500 points')
  const lineY=end+(roomy?footer*.23:footer*.21)
  const barY=end+(roomy?footer*.649:footer*.61)
  if(!done){
   if(roomy)drawWord(nudge,360,lineY,31,msg?amber:ivory)
   else if(msg)drawWord(msg,360,top-20,25,mint)
   if(atRest){
    c.save();c.translate(360,roomy?barY:end+.499*footer)
    const scale=min(1,footer/(roomy?202:162));c.scale(scale,scale);c.translate(-360,0)
    special(c,0,'Tap to launch')
    c.restore()
   }else{
    for(let i=0;i<2;i++){
     const down=(i?tailR:tailL)>0||ctx.held(i?'KeyD':'KeyA')||ctx.held('Space')
     const amount=max(0,min(1,(.43-g.flips[i])/.98))
     flip(c,i?1:-1,barY,min(108,footer*.486),amount,down)
    }
   }
  }else{
   const panelH=min(490,(end-top)*.86),y0=cy-panelH*.5
   rect(c,0,0,720,H,'#110f238f')
   for(let i=0;i<60;i++){
    const x=(i*383+50*sin(i+timer*4))%720,y=((127*i+timer*(145+13*(i%11)))%(H+54))-27
    c.save();c.translate(x,y);c.rotate(i+timer*3.2)
    rect(c,-4,-10,8,17,[mint,pink,amber,ivory][i%4],3);c.restore()
   }
   rect(c,65,y0,590,panelH,'#211c36f7',52)
   drawWord(g.score>=20000?'Jackpot!':'Game over',360,y0+panelH*.179,61,ivory,'Title')
   drawWord(g.score.toLocaleString('en-US'),360,y0+panelH*.409,92,amber)
   drawWord('+'+stats.lastPrize+' scrip',360,y0+panelH*.578,37,mint)
   special(c,y0+panelH*.803,'Play again')
  }
  c.restore()
 }
 return {layout,draw}
}
