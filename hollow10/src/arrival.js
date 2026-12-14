import {radioMark} from './airArt.js'
// The title scene has one set of painted controls in both orientations.
// Its responsive dock remains in the same coordinate system as its hit regions.
import {txt} from './ui.js'
import {mark} from './touchart.js'
const ink='#272336',cream='#fff7de',sun='#ffcc67',white='#fffcf1'
const {sin,cos,min,max,PI}=Math

function fill(c,v,edge,width=1){
 c.fillStyle=v;c.fill()
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function pill(c,x,y,w,h,r,color,border){
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r)
 fill(c,color,border,1.3)
}
function blend(c,y,h,colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function spark(c,x,y,r,col=cream){
 c.save();c.translate(x,y);c.scale(.78,1)
 c.beginPath();c.moveTo(0,-r)
 for(let i=0;i<4;i++){
  c.quadraticCurveTo(r*.16,-r*.16,r,0)
  c.rotate(.5*PI)
 }
 fill(c,col);c.restore()
}
function laurel(c){
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  for(let i=0;i<2;i++){
   c.save()
   c.translate(129+i*15,-105+i*4);c.rotate(i*.34-.075)
   c.beginPath();c.moveTo(-17,0)
   c.bezierCurveTo(7,-46,40,-51,87,-53)
   c.bezierCurveTo(76,-11,53,9,-17,0)
   fill(c,blend(c,-52,55,[i?'#ffbe41':'#85efbd',i?'#f5763b':'#12a88d']),'#472035',5)
   c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(22,-16,64,-43)
   c.quadraticCurveTo(33,-12,8,0)
   fill(c,i?'#bd4734':'#0d715e')
   c.restore()
  }
  c.restore()
 }
}
function sash(c){
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  c.beginPath();c.moveTo(155,119);c.lineTo(239,119)
  c.lineTo(219,143);c.lineTo(239,167);c.lineTo(160,167)
  fill(c,blend(c,119,48,['#14594f','#116453']))
  c.beginPath();c.moveTo(159,149);c.lineTo(198,149);c.lineTo(159,167)
  fill(c,'#0a3938')
  c.restore()
 }
 pill(c,0,126,398,56,12,blend(c,98,56,['#28a987','#0a755f']),'#72d49a')
 for(let d of [-1,1]){
  spark(c,d*164,126,13,sun)
  spark(c,d*181,117,5)
 }
 c.save()
 if('letterSpacing' in c)c.letterSpacing='5.5px'
 txt(c,'GRAND TOUR',2,127,33,white)
 c.restore()
}
// Cache the bevel layers at 2×, or 3× on a native 4K overlay.
let art
function typeArt(scale){
 if(art?.width===620*scale)return art
 art=document.createElement('canvas');art.width=620*scale;art.height=380*scale
 const c=art.getContext('2d')
 c.scale(scale,scale);c.translate(310,190)
 c.lineCap=c.lineJoin='round'
 laurel(c)
 const words=[['SMOOVE',-47],['HOLLOW',62]]
 const size=140
 c.font=size+'px Title'
 const painted=words.map(([s,y])=>[s,y,535/c.measureText(s).width])
 for(const [dy,st,color] of [[13,26,'#341933'],[12,21,'#83352d'],[7,19,'#af4d2b'],[2,13,'#d47c36'],[0,9,'#fff3bd']]){
  for(const [s,y,k] of painted){
   c.save();c.scale(k,1);txt(c,s,0,y+dy,size,color,'center','Title',st,color);c.restore()
  }
 }
 for(const [s,y,k] of painted){
  c.save();c.scale(k,1)
  const g=blend(c,y-54,102,y<0?['#fffef1','#fff4ce','#ffda79']:['#fff298','#ffd65e','#ffab32'])
  txt(c,s,0,y,size,g,'center','Title');c.restore()
 }
 sash(c)
 return art
}
function crest(c,x,y,k,t){
 c.save();c.translate(x,y+sin(t*1.64)*2*k);c.rotate(-.037);c.scale(k,k)
 c.shadowColor='#1e112c75';c.shadowOffsetY=8*k;c.shadowBlur=19*k
 c.drawImage(typeArt(c.canvas.width>2560?3:2),-310,-190,620,380)
 c.shadowColor='transparent'
 for(let d of [-1,1]){
  spark(c,d*267,-118,14+sin(t*3+d)*4)
  spark(c,d*286,-137,6+sin(t*2+d)*2,sun)
  spark(c,d*291,81,12+sin(t*3-d)*3)
 }
 c.restore()
}
function cinder(c,x,y,size,t){
 c.save();c.translate(x,y);c.scale(size/48,size/48)
 c.beginPath();c.moveTo(-12,13)
 c.bezierCurveTo(-26,3,-21,-10,-12,-15)
 c.quadraticCurveTo(-14,-7,-11,-6)
 c.bezierCurveTo(-6,-13,4,-11,1,-24)
 c.bezierCurveTo(9,-23,16,-9,12,-6)
 c.lineTo(18,-11);c.bezierCurveTo(28,6,9,23,-12,13)
 fill(c,blend(c,-23,41,['#ffb442','#fb6342']))
 c.beginPath();c.ellipse(0,6,14,12,0,0,PI*2);fill(c,'#41233c')
 for(const d of [-1,1]){
  c.beginPath();c.ellipse(d*5,5,2.5,sin(t*2.4)<-.995?.7:3.4,0,0,PI*2);fill(c,'#fff66f')
  spark(c,d*18,d>0?-14:-18,2+cos(t*3+d),sun)
 }
 c.restore()
}
function dock(ctx,c,tall,H,tap){
 const t=ctx.world.time,x=tall?360:347
 const by=tall?H-min(248,H*.188):495
 const h=tall?min(106,max(75,H*.083)):78
 const w=tall?min(470,max(395,H*.39)):300
 const y=tall?max(by+(H-by)*.566,by+82):588
 const dh=tall?min(102,max(74,H*.087)):69,dw=tall?654:545
 const left=x-dw/2
 const primary=tall?x:225
 const tx=tall?360:507,ty=tall?by-h*.55-52:by,tw=tall?352:224,th=tall?78:h
 const over=tap(tx-tw/2,ty-th/2,tw,th,ctx.tour)
 pill(c,tx,ty,tw,th,th/2,over?'#0a6458':'#126f61','#a7edd2')
 const suffix=ctx.padActive?'  ·  '+ctx.padLabel('View'):ctx.touch?'':'  ·  T'
 spark(c,tx-tw/2+27,ty,11,sun)
 txt(c,'Grand Tour'+suffix,tx+11,ty+1,tall?31:ctx.padActive?19:24,white)
 const hot=tap(primary-w/2,by-h/2-4,w,h+8,ctx.start)||ctx.padActive&&!ctx.padFocus
 const y0=by-(hot&&!tall?3:0)
 if(ctx.padActive&&!ctx.padFocus)pill(c,primary,y0,w+13,h+13,h*.6,'#ffffff29','#fff5db')
 c.save()
 c.shadowColor='#150c1c6b';c.shadowOffsetY=7;c.shadowBlur=20
 pill(c,primary,y0,w,h,h/2,blend(c,y0-h/2,h,hot&&!tall?['#fff4b3','#ffd354']:['#ffe396','#ffc358']),'#fff8c9b8')
 c.restore()
 const size=tall?min(42,h*.45):35
 c.save();c.font=size+'px Fat'
 let label=(ctx.padActive&&!ctx.padFocus?ctx.padLabel('A')+'   ':'')+(ctx.hasSave?'Continue':'Move in')
 let cx=primary+c.measureText(label).width*.5+size*.29
 txt(c,label,primary-size*.38,y0+.5,size,ink)
 mark(c,'next',cx+(hot&&!tall?3:0),y0,size*.82,ink)
 c.restore()
 pill(c,x,y,dw,dh,dh*.42,blend(c,y-dh/2,dh,['#ffffff20','#ffffff0b']),'#fff7d02d')
 const slots=[
  [0,.373,'Cinder Vale','vale',()=>ctx.vale()],
  [.373,.665,'Flight','flight',()=>ctx.enter('flight')],
  [.665,1,'Cinema','cinema',ctx.cinema]
 ]
 for(const [index,[a,b,label,id,fn]] of slots.entries()){
  const l=left+dw*a,width=dw*(b-a),cx=l+width/2
  const focused=ctx.padActive&&ctx.padFocus===index+1
  const hot=tap(l,y-dh/2-4,width,dh+8,fn)||focused
  if(focused)pill(c,cx,y,width-5,dh-7,dh*.36,'#3bb9987a','#a2ffe3')
  if(hot&&!tall)pill(c,cx,y,width-10,dh-11,dh*.35,'#ffffff1d')
  if(a)pill(c,l,y,1.3,dh*.4,1,'#fff7de52')
  const fs=tall?30:24,sz=tall?47:39
  c.font=fs+'px Fat'
  const ix=cx-(c.measureText(label).width+fs*.36)/2,iy=y-(hot&&!tall?2:0)
  if(id==='vale')cinder(c,ix,iy,sz,t)
  else mark(c,id,ix,iy,sz,id==='cinema'?'#f6bf7e':ink)
  txt(c,label,cx+sz*.58,y+.6,fs,white)
 }
}
function qualityButton(ctx,c,tap,tall){
 const x=tall?300:837,y=tall?65:48,w=tall?178:216,h=tall?74:60
 const hot=tap(x-w/2-6,y-h/2-9,w+12,h+18,ctx.qualityNext)&&!ctx.touch
 const label=ctx.quality||'Auto'
 const col=label==='Auto'?white:label==='HD'?'#99f7d1':'#ffdb86'
 pill(c,x,y,w,h,h/2,hot?'#241d37':tall?'#141634a8':'#141634ba',tall?'#fff4e826':'#fff4e839')
 const pad=ctx.padActive,key=pad?ctx.padLabel('LT'):tall||ctx.touch?'':'Shift V'
 const size=tall?29:25,dx=key?(pad?25:38):0
 c.save();c.translate(x-dx-(tall?37:36),y)
 if(tall)c.scale(1.16,1.16)
 c.beginPath();c.roundRect(-15,-12,30,20,4)
 c.moveTo(0,9);c.lineTo(0,13);c.moveTo(-7,13);c.lineTo(7,13)
 c.strokeStyle=col;c.lineWidth=2.6;c.stroke()
 spark(c,0,-2,8,label==='Auto'?sun:col)
 c.restore()
 txt(c,label,x-dx+21,y+1,size,hot?sun:white)
 if(key){
  const width=pad?37:65,cx=x+w/2-width/2-(tall?12:15)
  pill(c,cx,y,width,29,9,'#ffffff15','#ffffff45')
  txt(c,key,cx,y+1,17,white)
 }
}
function load(ctx,c,x,y,w,h,tap,tall){
 const hot=tap(x-w/2-8,y-h/2-8,w+16,h+16,ctx.upload)||ctx.padActive&&ctx.padFocus===4
 if(tall||hot)pill(c,x,y,w,h,h/2,hot&&ctx.padActive?'#256957':hot&&!tall?'#ffffff20':'#141634a8',ctx.padActive&&hot?'#a2ffe3':'#fff4e826')
 const color=tall?white:hot?'#ffe69e':'#efe6d7'
 mark(c,'load',x-(tall?31:66),y,tall?34:23,color)
 txt(c,tall?'Load':'Load save file',x+(tall?23:18),y+1,tall?27:21,color)
}
export function arrival(ctx,c,mobile){
 const t=ctx.world.time
 c.save();c.lineCap=c.lineJoin='round'
 if(mobile){
  const {H,tap}=mobile
  const k=min(.995,H*.000605)
  c.fillStyle=blend(c,H-H*.305,H*.305,['#13133100','#14112bdd','#100e25'])
  c.fillRect(0,H*.695,720,H*.305)
  crest(c,360,H*.19,k,t)
  dock(ctx,c,true,H,tap)
  qualityButton(ctx,c,tap,true)
  load(ctx,c,99,65,146,74,tap,true)
  tap(424,16,178,98,()=>ctx.radio())
  pill(c,513,65,170,74,37,'#fff6e7','#ffffff80')
  radioMark(c,468,65,1.01);txt(c,'Radio',536,67,28,ink)
  pill(c,655,65,74,74,37,'#141634a8','#fff4e826')
  mark(c,ctx.state.muted?'mute':'sound',655,65,43,white)
  tap(606,16,98,98,ctx.mute)
 }else{
  const g=c.createLinearGradient(0,0,747,0)
  g.addColorStop(0,'#13132892');g.addColorStop(.735,'#12103050');g.addColorStop(1,'#13133100')
  c.fillStyle=g;c.fillRect(0,0,747,720)
  const fade=c.createRadialGradient(314,660,0,314,660,469)
  fade.addColorStop(0,'#120e28f5');fade.addColorStop(.62,'#100d27b6');fade.addColorStop(1,'#130b2200')
  c.fillStyle=fade;c.fillRect(0,168,795,552)
  crest(c,347,265,.96,t)
  dock(ctx,c,false,720,ctx.button)
  qualityButton(ctx,c,ctx.button,false)
  load(ctx,c,347,666,203,47,ctx.button,false)
  const radio=ctx.button(968,12,215,73,()=>ctx.radio())
  pill(c,1075,48,211,60,30,radio?'#ffdb83':'#fff7e9','#ffffff80')
  radioMark(c,1005,48,.88)
  const radioLabel=ctx.padActive?'Radio  ·  '+ctx.padLabel('Menu'):'Radio   ·   R'
  txt(c,radioLabel,1097,49,ctx.padActive?(radioLabel.length>14?18:20):23,ink)
  const hot=ctx.button(1194,12,73,73,ctx.mute)
  pill(c,1231,48,60,60,30,hot?'#241d37':'#141634ba','#fff4e839')
  mark(c,ctx.state.muted?'mute':'sound',1231,48,36,white)
 }
 c.restore()
}
