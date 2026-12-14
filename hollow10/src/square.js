// Sunset Square. +Z is downhill toward the valley.
import * as T from 'three'
import {group,box,ball,rod,cyl,ring,gem,mat,bake} from './geo.js'
const {PI,sin,cos,abs,max,min}=Math,tau=2*PI,side=[-1,1],
 dark=0x321d35,navy=0x27203d,smoke=0x57415d,brick=0xa2433c,ox=0x732435,red=0xd82e37,
 scarlet=0xff4938,orange=0xff8340,brass=0xd38838,gold=0xffc352,peach=0xffdb93,
 cream=0xfff8c3,ice=0xa6fff5,rose=0xff7090,lime=0x91b155,aqua=0x34e6d5,
 teal=0x147174,lagoon=0x19435b
function light(g){
 bake(g)
 for(let m of g.children)if(m.isMesh&&!m.material.map)m.material=new T.MeshBasicMaterial({vertexColors:true})
}
function disc(p,x,y,z,r,h,c,n=16){rod(p,[x,y,z-h/2],[x,y,z+h/2],r,c,r,n)}
function circ(p,x,y,z,r,w,c){ring(p,x,y,z,r,w,c).rotation.x=0}
function star(p,x,y,z,r,d,color,n=5){
 const path=new T.Shape()
 path.moveTo(0,r)
 for(let i=1;i<n*2;i++){let a=i*PI/n,f=i%2?r*.49:r;path.lineTo(f*sin(a),f*cos(a))}
 path.closePath()
 let q=new T.Mesh(new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),mat(color))
 q.position.set(x,y,z);p.add(q)
 return q
}
function art(p,x,y,z,w,h,fn){
 const cv=document.createElement('canvas')
 cv.width=1024;cv.height=Math.round(1024*h/w)
 fn(cv.getContext('2d'),cv.width,cv.height)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 a.position.set(x,y,z);p.add(a);return a
}
function word(c,str,x,y,w,h,fg,bg=null,font='Fat'){
 c.save()
 c.font='128px '+font
 let m=c.measureText(str)
 c.translate(x,y);c.scale(w/m.width,h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 c.textAlign='center';let y0=.5*(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)
 if(bg){c.lineJoin='round';c.strokeStyle=bg;c.lineWidth=10;c.strokeText(str,0,y0)}
 c.fillStyle=fg;c.fillText(str,0,y0);c.restore()
}
function placard(p,x,y,z,w,h,text,bg,fg,margin=.12){
 let a=art(p,x,y,z,w,h,(c,W,H)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,H)
  word(c,text,W*.5,H*.5,W*(1-2*margin),H*.748,fg)
 })
 return a
}
function poster(p,x,z,rat){
 box(p,x,1.704,z,1.241,1.88,.169,brass,.066)
 art(p,x,1.704,z+.091,1.113,1.74,(c,W,H)=>{
  c.scale(W/100,H/156)
  function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  function bar(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  let ink='#2a153d',white='#fff6b8',sun='#ffb742',rust='#e12e32',mint='#78ffdf',te='#056169'
  bar(0,0,100,156,rat?rust:ink)
  for(let i=0;i<24;i++){
   c.save();c.translate(50,70);c.rotate(i*tau/24);c.beginPath();c.moveTo(0,0)
   c.lineTo(-8,-118);c.lineTo(8,-118);c.fillStyle=rat?'#fd7040':'#48204f';c.fill();c.restore()
  }
  if(rat){
   for(let j of side){
    let x=50+29*j
    dot(x,43,19,ink);dot(x,43,16,sun);dot(x,43,11,rust)
   }
   dot(50,61,33,ink);dot(50,61,30,'#e7a176')
   for(let j of side){
    dot(50+12*j,55,5,ink);dot(49+12*j,54,1.8,white)
    dot(50+22*j,65,4,rust);dot(50+7*j,70,9,white)
   }
   dot(50,64,6,ink);bar(45,77,10,9,white)
   for(let j of side){c.save();c.translate(50+22*j,87);c.rotate(.41*j);bar(-15,-4,30,8,mint);c.restore()}
   word(c,'RAT',50,106,67,22,white,ink,'Title')
   word(c,'BALL',50,128,89,22,sun,ink,'Title')
  }else{
   dot(50,48,37,sun)
   for(let k=0;k<4;k++)dot(66-k*11,25+k*7,12-k*2,white)
   bar(45,38,10,22,ink);bar(41,39,18,6,ink);dot(50,77,30,ink);dot(50,77,26,te);dot(50,77,23,ink)
   dot(50,67,9,rust);dot(50,67,7,white)
   for(let j of side){dot(50+21*j,95,6,white);dot(50+21*j,95,4,rust)}
   word(c,'1886',50,85,24,8,sun)
   word(c,'MIDNIGHT',50,113,93,16,mint,ink,'Title')
   word(c,'EXPRESS',50,131,90,15,white,ink,'Title')
  }
  bar(0,144,100,12,ink);word(c,'S U N S E T',50,150,50,5,sun)
 })
}
function theatre(p){
 let g=group(p,0,0,-7),q=group(g),l=group(g)
 // Broad channelled pilasters and streamlined cornices.
 box(q,0,2.765,-.3,12.43,5.53,5.083,ox,.364)
 box(q,0,.341,-.161,12.684,.682,5.112,navy,.164)
 for(let j=0;j<3;j++){
  box(q,0,5.155+.203*j,-.36,12.72-j*.208,.212,5.48-.154*j,j===1?brass:dark,.071)
  box(q,0,5.826+j*.422,-.725,8.25-j*1.075,.51,4.576-j*.253,j%2?brass:lagoon,.151)
 }
 for(let a of side){
  let x=a*5.774
  box(q,x,3.164,1.973,1.125,6.326,1.416,teal,.234)
  box(q,x,5.96,1.972,1.357,.823,1.572,navy,.156)
  for(let j=0;j<3;j++){
   box(l,x,5.704+.228*j,1.97,1.393,.058,1.618,j===1?aqua:gold)
   box(l,x+(j-1)*.204,2.921,2.679,.092,4.882,.101,j===1?ice:aqua)
  }
  box(q,x,.438,2.022,1.3,.875,1.639,brass,.1)
  box(q,x,.331,2.022,1.342,.501,1.723,dark,.122)
  star(l,x,6.583,2.003,.518,.238,cream)
  // Tall side billboards with genre illustrations.
  poster(q,a*4.454,2.493,a<0)
  for(let j=0;j<4;j++)box(q,a*4.496,2.998+j*.573,2.344,1.387,.369,.124,red)
  for(let j=0;j<2;j++)box(l,a*4.496,4.433+j*.261,2.45,1.365,.063,.153,orange)
  // Step trim on the roof radiates out from the projector.
  for(let j=0;j<5;j++){
   let u=1.682+j*.472,y=7.81-.37*j
   box(q,a*u,y-.862,.574,.431,1.728,.511,brass)
   box(l,a*u,y-.727,.854,.178,1.479,.131,j%2?orange:peach)
  }
  for(let j=0;j<3;j++)box(q,a*(1.223+j*.347),3.733,.599,.134,7.464,.391,gold)
  // A pair of brass box offices either side of the stairs.
  let booth=group(q,a*2.978,0,2.317),light=group(l,a*2.978,0,2.317)
  box(booth,0,.42,0,1.267,.847,1.115,red,.104)
  box(booth,0,.881,0,1.453,.142,1.25,gold,.044)
  box(booth,0,1.591,-.06,1.328,1.319,1.112,dark)
  box(light,0,1.591,.479,1.082,1.137,.063,0xffab50)
  for(let k of side)box(booth,k*.568,1.613,.521,.111,1.337,.078,brass)
  disc(booth,0,1.311,.567,.191,.102,brass)
  disc(booth,0,1.311,.626,.128,.017,dark)
  box(booth,0,2.37,.02,1.478,.57,1.358,brass,.12)
  placard(booth,0,2.361,.711,1.34,.371,'TICKETS','#7b1d38','#fff8b4',.047)
  star(light,0,.412,.567,.267,.041,gold)
  let u=a*.988
  box(q,u,1.353,2.3,1.921,2.707,.157,teal)
  for(let j of side){
   box(l,u+j*.384,1.719,2.394,.691,1.433,.049,j>0?0xff9165:0xffb771)
   box(q,u+j*.384,.545,2.392,.641,.489,.049,lagoon)
   box(q,u+j*.384,.554,2.436,.496,.341,.052,teal)
   box(q,u+j*.891,1.394,2.445,.111,2.788,.092,brass)
   box(q,u+j*.384,1.898,2.447,.707,.069,.084,gold)
  }
  rod(q,[a*.252,1.177,2.511],[a*.252,1.597,2.511],.056,gold)
 }
 box(q,0,2.85,2.38,4.177,.38,.28,dark)
 placard(q,0,2.833,2.528,3.722,.344,'T H E    P I C T U R E    S H O W','#391833','#ffcd70',.043)
 // A deep, rounded canopy and a tilted red enamel channel sign.
 box(q,0,3.203,2.209,8.974,.533,1.906,navy,.205)
 box(q,0,3.058,2.209,8.988,.101,1.917,gold,.034)
 for(let i=-15;i<=15;i++)disc(l,i*.258,3.186,3.147,.068,.095,cream,8)
 let h=group(q,0,4.223,2.891),hl=group(l,0,4.223,2.891)
 h.rotation.x=hl.rotation.x=-.259
 box(h,0,0,0,8.754,2.06,.483,dark,.207)
 box(h,0,0,.146,8.586,1.938,.214,gold,.096)
 box(h,0,0,.226,8.452,1.823,.189,red,.088)
 let twinkles=[]
 const stars=new T.MeshBasicMaterial({color:cream})
 for(let d of side){
  for(let j=-14;j<=14;j++){
   let n=j%3?hl:group(g,0,4.223,2.891)
   if(n!==hl){n.rotation.x=-.259;twinkles.push(n)}
   disc(n,j*.275,d*.746,.344,.075,.053,j%3===0?cream:peach,8)
  }
  for(let j=-2;j<=2;j++)disc(hl,d*4.05,j*.244,.344,.068,.053,cream,8)
  star(hl,d*3.352,0,.384,.481,.109,stars)
 }
 art(h,0,0,.338,5.061,1.185,(c,W,H)=>{
  c.fillStyle='#d52b34';c.fillRect(0,0,W,H)
  word(c,'SLOP TV',W/2,H*.58,W*.949,H*.745,'#6e142f','#6e142f','Title')
  word(c,'SLOP TV',W/2,H*.465,W*.949,H*.745,'#fffac5','#ffd548','Title')
 })
 // A golden cinema camera with two spinning reels.
 let film=group(q,0,5.547,1.856),glow=group(l,0,5.547,1.856)
 box(film,0,-.085,0,4.382,.239,.756,brass,.097)
 box(film,-.264,.58,0,2.383,1.41,.791,dark,.174)
 const paint=new T.MeshLambertMaterial({color:teal})
 box(film,-.264,.58,.073,2.234,1.222,.762,paint,.152).userData.dynamic=true
 rod(film,[.771,.608,0],[1.207,.608,0],.367,dark)
 rod(film,[1.158,.608,0],[1.879,.608,0],.381,brass,.884,12)
 rod(glow,[1.891,.608,0],[2.013,.608,0],.877,stars,.899,12)
 star(glow,-.266,.597,.481,.462,.071,peach)
 const reels=side.map(d=>{
  let r=group(g,-.264+d*.696,7.335,1.833)
  disc(r,0,0,0,.69,.43,dark,24);disc(r,0,0,.238,.607,.112,gold,24)
  for(let j=0;j<5;j++){let a=j*tau/5;disc(r,sin(a)*.383,cos(a)*.383,.29,.149,.029,dark,10)}
  disc(r,0,0,.328,.091,.06,red)
  return bake(r)
 })
 // Assemble every third moving marquee light in one group.
 const seq=group(g)
 for(let t of twinkles)seq.attach(t)
 light(seq)
 bake(q);light(l)
 const styles=[[0xea4b35,0x53fbf5],[0x168d92,0xffed8d],[0x7945a0,0x9cffef],[teal,cream]]
 let finish=-1
 return {g,step(t,show){
  let choice=show?.built?(show.style||0):3
  if(finish!==choice){
   let [body,glass]=styles[choice]||styles[3]
   paint.color.set(body);stars.color.set(glass);finish=choice
  }
  reels[0].rotation.z=reels[1].rotation.z=-t*(choice===3?.589:1.243)
  seq.children.at(-1).material.color.setRGB(1,.73+.27*sin(t*6),.54+.46*sin(t*6))
 }}
}
function carpet(p,rand){
 const cv=document.createElement('canvas')
 cv.width=1872;cv.height=1080
 const c=cv.getContext('2d',{willReadFrequently:true})
 c.scale(36,36);c.translate(26,14)
 c.fillStyle='#4c3a52';c.fillRect(-26,-14,52,30)
 for(let j=-20;j<=24;j++)for(let i=-25;i<=25;i++){
  c.fillStyle=['#664666','#624862','#604865','#5b4161','#67516a'][Math.floor(rand()*5)]
  c.beginPath();c.roundRect(i*1.121+j%2*.56,j*.711,1.1,.68,.082);c.fill()
 }
 function glow(x,z,r,col){
  let g=c.createRadialGradient(x,z,0,x,z,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
 }
 function strip(x,z,w,h,col){c.fillStyle=col;c.fillRect(x,z,w,h)}
 function seal(x,z,r,col){
  c.save();c.translate(x,z);c.beginPath()
  c.fillStyle=col
  for(let k=0;k<10;k++){
   let a=k*PI/5,d=k%2?.44*r:r
   c.lineTo(sin(a)*d,-cos(a)*d)
  }
  c.closePath();c.fill();c.restore()
 }
 // Brass hardware inset in the stone. The center remains clear for arrivals.
 for(let d of side){
  strip(-25,3+d*1.673,50,.057,'#bc835d')
  strip(-25,3+d*1.849,50,.032,'#d68c54')
  for(let i=0;i<10;i++){
   let x=d*(4.226+2.112*i)
   c.strokeStyle='#be7c4a';c.lineWidth=.071
   c.beginPath();c.arc(x,3,.733,0,tau);c.fillStyle='#3b354d';c.fill();c.stroke()
   seal(x,3,.554,i%2?'#eb9965':'#f5c974')
  }
 }
 strip(-2.92,-4.834,5.84,14.609,'#522133')
 strip(-2.745,-4.818,5.49,14.407,'#9e2d44')
 for(let d of side)for(let j=0;j<2;j++)strip(d*2.515-.066+j*d*.152,-4.572,.08+j*.049,14.082,'#ffb958')
 for(let j=0;j<2;j++)strip(-2.56-j*.159,9.2+j*.159,5.12+j*.318,.077+j*.057,'#ffb958')
 for(let j=-3;j<=6;j++)for(let i=-2;i<=2;i++){
  seal(i*.99+j%2*.276,j*1.357,.148,'#d854533e')
 }
 for(let d of side){
  glow(d*5.77,-4.12,3.81,'#2ad7bb85')
  glow(d*3.44,-3.833,4.6,'#ff9428b2')
  glow(d*16,-1.324,6.8,'#ff983399')
  for(let j of [8.88,21.52])glow(d*j,1.1,4.15,'#ffb03cb4')
 }
 glow(0,-2.476,6.521,'#ff932a9f')
 glow(0,4.997,6.277,'#ff783e66')
 for(let [x,z,w,d] of [[0,-7,7.33,4.96],[-16,-4,5.817,4.48],[16,-4,5.646,4.168]]){
  c.save();c.translate(x,z);c.scale(w,d);glow(0,0,1.2,'#25112af8');c.restore()
 }
 for(let i=0;i<247;i++){
  c.save();c.translate(45*rand()-22.5,-3+rand()*12);c.rotate(rand()*tau)
  strip(0,0,.072,.167,['#f49c66','#ee8f76','#f7c365','#6fc2bc','#57618b'][i%5]);c.restore()
 }
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let floor=new T.Mesh(new T.PlaneGeometry(52,25.81),new T.MeshLambertMaterial({map:tex}))
 floor.rotation.x=-PI/2;floor.position.set(0,-.025,-1.095);tex.repeat.set(1,.860333);tex.offset.set(0,.139667);p.add(floor)
}
export function makeSquare(scene,s){
 let p=group(scene,500,0,0),seed=528
 let rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 carpet(p,rand)
 const cinema=theatre(p),smith=forge(p),pop=concessions(p,rand)
 const hills=valley(p,rand),lights=lanterns(p)
 lightBloom(p)
 let fireworks
 const can=(x,z)=>{
  if(abs(x)>23.76||z>=11.5||z<=(abs(x)<6.17?-3.74:-.67))return false
  if(z<.107&&abs(abs(x)-3.19)<.531)return false
  return !(z<1.002&&z>-.323&&(abs(abs(x)-8.88)<.653||abs(abs(x)-21.52)<.653))
 }
 function update(t,x,z,intro,photo){
  cinema.step(t,s.show);smith.step(t);pop.step(t)
  hills.step(t);lights.step(x,z,intro,photo)
  if(s.show?.premiere&&!fireworks)fireworks=celebration(p)
  if(fireworks)fireworks(t,!!s.show?.premiere)
 }
 return {p,can,update}
}
function forge(p){
 const g=group(p,-16,0,-4),q=group(g),l=group(g)
 box(q,0,1.815,-.418,7.175,3.62,4.916,brick,.236)
 box(q,0,.369,-.379,7.428,.728,5.157,smoke,.132)
 box(q,0,3.549,-.355,7.784,.424,5.53,navy,.196)
 box(q,0,3.847,-.355,7.182,.288,4.977,teal,.119)
 for(let j=0;j<19;j++){
  box(q,(j-9)*.359,3.886,-.304,.127,.197,4.807,lagoon)
 }
 // An old brick chimney and the brass vents.
 for(let d of side){
  let x=d*2.562,y=d<0?6.356:5.538
  cyl(q,x,y*.5,-1.234,.506,.959,y,d>0?ox:brick,8)
  for(let i=0;i<4;i++){
   const r=.56+.034*i
   cyl(q,x,y-.551*i,-1.234,r,r,.144,i<2?dark:brass,8)
  }
  cyl(l,x,y+.024,-1.234,.433,.444,.106,scarlet,8)
  box(q,d*3.26,1.719,1.988,.512,3.33,.597,dark,.079)
  for(let y of [.774,2.751])box(q,d*3.26,y,1.988,.683,.257,.682,brass,.035)
  for(let j=0;j<3;j++){
   let y=1.22+.467*j
   box(q,d*2.186,y,2.147,1.281,.411,.255,ox)
   box(l,d*2.186,y,2.289,1.176,.34,.052,j%2?0xffaa4b:0xff7a2f)
   box(q,d*2.186,y,2.329,.076,.357,.065,navy)
  }
  for(let j=0;j<2;j++)box(q,d*2.164,.968+j*1.634,2.25,1.6,.239,.515,brass,.062)
  // Decorative forged iron and old rivets.
  for(let j=0;j<5;j++)disc(q,d*3.246,1.214+j*.29,2.29,.062,.081,gold,7)
  for(let j=0;j<3;j++){
   let x=d*(3.213+j*.36)
   gem(q,x,.33,2.395,.486,.431,.518,j===1?smoke:navy)
   gem(l,x,.606,2.287,.166,.333,.228,j===1?ice:aqua)
  }
  let arm=group(q,d*1.337,1.43,2.302)
  box(arm,0,0,0,.261,2.946,.571,dark)
  for(let y of [-1.211,1.062])box(arm,0,y,0,.309,.159,.601,brass)
 }
 box(q,0,1.449,2.207,2.719,2.864,.28,dark)
 box(q,0,1.333,2.356,2.337,2.683,.143,ox)
 for(let j=-3;j<=3;j++)box(q,j*.307,1.32,2.444,.288,2.669,.089,brick)
 for(let y of [.453,2.184])box(q,0,y,2.553,2.329,.137,.127,navy)
 disc(q,0,1.555,2.515,.581,.167,dark)
 disc(l,0,1.555,2.61,.49,.052,peach)
 for(let j=-1;j<=1;j++)box(q,j*.229,1.555,2.644,.052,.998,.078,dark)
 circ(q,-.659,1.191,2.588,.142,.039,brass)
 // Giant gold hammer and sign stand out against the ribbed steel roof.
 const seal=group(q,0,4.483,.867);seal.rotation.x=-.395
 disc(seal,0,0,0,1.542,.358,brass,32)
 disc(seal,0,0,.184,1.446,.122,dark,32)
 const hammer=group(seal,.107,.061,.272);hammer.rotation.z=-.73
 cyl(hammer,0,-.158,0,.126,.134,1.885,brick)
 for(let j=0;j<6;j++)cyl(hammer,0,-.94+j*.105,0,.146,.146,.076,gold)
 box(hammer,0,.464,0,1.522,.658,.458,gold,.076)
 for(let d of side)box(hammer,d*.717,.464,0,.216,.789,.517,peach,.082)
 star(hammer,0,.478,.239,.238,.059,red)
 for(let j=0;j<17;j++){
  let a=(j-8)*.227
  disc(seal,1.31*sin(a),1.31*cos(a),.237,.053,.063,peach,6)
 }
 const sign=group(q,0,3.178,2.575);sign.rotation.x=-.342
 box(sign,0,0,0,5.847,1.093,.536,dark,.149);box(sign,0,0,.233,5.719,.997,.132,brass,.061)
 placard(sign,0,0,.309,5.456,.848,'GUS’S FORGE','#36324b','#ffd963',.067)
 const sparks=Array.from({length:8},()=>gem(g,0,0,0,.115,.159,.113,new T.MeshBasicMaterial({color:0xffd578})))
 bake(q);light(l)
 return {g,step(t){
  sparks.forEach((m,i)=>{
   let f=(t*.507+i*.227)%1,d=i%2?1:-1
   m.position.set(d*2.562+.492*sin(i)*f+f*f*1.49,(d<0?6.376:5.546)+f*2.711,-1.238+cos(i)*.277)
   m.scale.setScalar(.095*sin(f*PI));m.rotation.z=t*3.1+i
  })
 }}
}
function concessions(p,rand){
 let g=group(p,16,0,-4),q=group(g),l=group(g),berry=0xe12740,pink=0xff859e
 // A striped cinema concession wagon under a scalloped awning.
 box(q,0,1.46,-.161,6.65,2.611,4.338,teal,.326)
 box(q,0,1.948,1.998,6.348,1.847,.274,dark,.103)
 box(q,0,.861,1.887,6.795,1.155,.752,red,.154)
 for(let i=-7;i<=7;i++){
  box(q,i*.411,.868,2.262,.395,1.039,.063,i%2?berry:cream)
 }
 box(q,0,1.421,2.218,6.896,.238,.831,brass,.107)
 box(q,0,1.501,2.261,6.911,.117,.779,peach,.044)
 star(q,0,.852,2.368,.524,.072,gold)
 for(let d of side){
  let x=d*2.607
  disc(q,x,.616,2.373,.647,.236,dark,20)
  disc(q,x,.616,2.501,.533,.108,gold,20)
  disc(q,x,.616,2.566,.444,.065,teal,20)
  star(q,x,.616,2.619,.384,.031,cream)
  disc(q,x,.616,2.706,.093,.147,berry)
  box(q,d*3.05,2.3,2.079,.259,1.72,.336,gold,.043)
  // Cool drinks and candle-lit display cases of buttered corn.
  box(l,d*2.041,2.253,2.112,1.59,1.312,.248,orange)
  box(q,d*2.041,2.796,2.311,1.727,.076,.285,brass)
  for(let j of side)box(q,d*2.041+j*.8,2.223,2.314,.085,1.377,.237,brass)
  for(let j=0;j<28;j++){
   ball(q,d*2.041+sin(j*5.433)*.642,1.719+rand()*.722,2.31,.171,.17,.176,j%3?cream:peach,7)
  }
  let cup=group(q,d*.761,1.523,2.372)
  cyl(cup,0,.235,0,.179,.131,.48,berry)
  cyl(cup,0,.469,0,.211,.211,.056,cream)
  rod(cup,[0,.467,0],[d*.152,.785,0],.024,ice)
 }
 // A tiny rat cashier with a striped usher's cap.
 for(let d of side){
  ball(q,d*.441,2.393,2.17,.203,.204,.106,0xb46549)
  ball(q,d*.454,2.41,2.267,.148,.148,.064,pink)
 }
 ball(q,0,1.731,2.144,.32,.302,.216,berry)
 ball(q,0,2.127,2.221,.493,.426,.364,0xbb7850,13)
 for(let d of side){
  ball(q,d*.157,2.178,2.571,.047,.074,.054,dark)
  ball(q,d*.108,2.037,2.576,.137,.097,.086,peach)
  ball(q,d*.303,1.684,2.333,.108,.107,.119,peach)
 }
 ball(q,0,2.069,2.681,.081,.061,.038,pink)
 cyl(q,0,2.545,2.153,.369,.376,.21,berry)
 cyl(q,0,2.447,2.153,.411,.414,.065,gold)
 for(let i=-6;i<=6;i++){
  let x=i*.573,color=i%2?berry:cream
  let f=group(q,x,3.439,0)
  box(f,0,0,-.146,.569,.385,4.714,color,.057)
  let m=box(f,0,-.138,2.159,.578,.329,1.457,color,.042)
  m.rotation.x=.337
  ball(q,x,3.131,2.768,.292,.308,.152,color,9)
 }
 // Upright striped carton, popped kernels and a butter-yellow marquee.
 let tub=group(q,0,4.472,-.428)
 for(let i=0;i<16;i++){
  const a=i*tau/16
  const b=group(tub,sin(a)*1.04,0,cos(a)*1.04);b.rotation.y=a
  box(b,0,0,0,.476,1.997,.123,i%2?berry:cream).rotation.x=.136
 }
 cyl(tub,0,.936,0,1.318,1.27,.134,berry,16)
 for(let j=0;j<45;j++){
  const a=j*2.4,r=Math.sqrt(j/45)*1.143
  ball(tub,r*sin(a),1.158+.387*(1-r)+rand()*.173,r*cos(a),.381,.358,.365,j%4?cream:gold,8)
 }
 star(tub,0,.07,1.22,.691,.082,gold)
 const sign=group(q,0,3.787,2.262);sign.rotation.x=-.347
 box(sign,0,0,0,5.871,1.343,.577,berry,.224)
 box(sign,0,0,.2,5.748,1.257,.214,peach,.1)
 placard(sign,0,0,.318,5.408,1.028,'POPCORN','#06605f','#fff3ad',.096)
 for(let a of side)star(sign,a*2.493,0,.35,.179,.017,gold)
 let bits=Array.from({length:5},(_,j)=>ball(g,0,0,0,.18,.18,.18,j%2?cream:peach,7))
 bake(q);light(l)
 return {g,step(t){
  bits.forEach((v,j)=>{
   let f=(t*.618+j*.367)%1
   v.position.set(.384*cos(2*j)+(j%2?1:-1)*f*2.141,5.896+f*(5.7+j*.31)-7.524*f*f,-.17+sin(j)*.327)
   v.scale.setScalar(.249*sin(PI*f)**.5)
  })
 }}
}
// Hills of lit townhouses stacked against the Blue Ridge.
function valley(p,rand){
 let g=group(p),q=group(g),l=group(g),warm=[0xffc652,0xff9160,0xffe799,0xfea282],cold=[0x272545,0x343452,0x403653,0x52345a,0x26374e]
 box(q,0,-1,0,91,1.1,80,navy)
 for(let j=0;j<23;j++){
  let x=(j-11)*3.192,y=rand()*3+2.886,z=-12.029-rand()*3.617
  let tower=group(q,x,0,z),windows=group(l,x,0,z)
  const h=rand()*.935+y
  box(tower,0,h/2-.55,0,2.871,h+1.108,3.52,cold[j%5])
  box(tower,0,h,0,3.006,.288,3.711,dark)
  box(tower,-.236,h+.337,0,1.668,.689,2.057,cold[j%4])
  if(j%3===1)box(windows,0,h,1.885,2.948,.105,.108,j%2?aqua:rose)
  for(let i=-1;i<=1;i++)for(let k=1;k<h-.21;k+=.921)
   if(rand()>.378)box(windows,.81*i,k,1.789,.38,.516,.02,warm[Math.floor(rand()*4)])
  let d=rand()*8+9
  gem(q,x,-.464,-21.5,6.51,d,5.26,cold[j%5])
  gem(q,x+1,1,-27.72,7.7,d*1.33,6.94,cold[(j+2)%5])
  if(j%5===2){
   cyl(tower,0,h+1.461,-.1,.066,.101,3.368,navy)
   ball(windows,0,h+3.116,-.1,.096,.106,.096,rose)
  }
 }
 for(let d of side)for(let j=0;j<8;j++)gem(q,d*33,0,-16+j*5.1,8.2,4.717+rand()*5.373,6.038,cold[j%4])
 for(let j=0;j<52;j++){
  let x=(j-26)*1.118,z=-8.172-rand()*1.639,r=rand()*1.268+.889
  cyl(q,x,r*.587,z,.158,.166,r*1.789,dark,6)
  for(let i=0;i<3;i++)cyl(q,x,(.77+i*.537)*r,z,.031,(.899-i*.14)*r,1.551*r,[0x153951,0x124656,0x195866][i],8)
 }
 // Side terraces are planted with globe-cut trees.
 for(let d of side)for(let j=0;j<12;j++){
  let x=d*(24.93+sin(j*3.1)*.41),z=-8+j*1.835,h=2.217+rand()*1.871
  cyl(q,x,h*.49,z,.172,.244,h,brick)
  for(let i=0;i<4;i++){
   let y=h-(i===0?0:1.16)
   gem(q,x+.796*sin(i*tau/3),y,z+.61*cos(i*tau/3),1.19,1.519,1.453,[0x117475,0x1c6669,0x215169,0x124352][i])
   if(j%2===0)ball(l,x-d*1.18,y,z+.669*sin(i),.07,.073,.07,peach,6)
  }
 }
 // The lower terrace drops into a cobalt stream.
 box(q,0,-.241,15,54,.342,6.11,0x245c7c)
 for(let j=0;j<127;j++)box(q,rand()*51-25.5,-.064,rand()*6+12.12,.31+rand()*.962,.042,.1,0x369aa5)
 for(let d of side){
  box(q,d*16.3,.088,-1.33,17.132,.237,.622,smoke)
  box(q,d*6.856,.088,-2.796,.597,.237,3.399,smoke)
  for(let j=0;j<10;j++){
   let x=(j<5?7.34+j*1.05:20.713+(j-5)*.957)*d
   for(let i=0;i<3;i++){
    gem(q,x+sin(i)*.46,.57+rand()*.361,-1.932-.376*i,.903,.938,.835,[0x326864,0x338161,0x636e52][i])
    ball(q,x+.414*cos(i*2),.842+rand()*.51,-1.186-rand()*.27,.147,.146,.156,rand()>.6?peach:rose,6)
   }
  }
  for(let j=0;j<8;j++){
   let x=d*(6.797+rand()*2.797)
   gem(q,x,.361+rand(),-3.39-rand()*1.992,.888,1.41,.864,0x135665)
  }
 }
 // Two arches of festoon bulbs over the shop gardens.
 for(let d of side)for(let j=0;j<2;j++){
  let x0=d*(j?18.91:5.773),x1=d*(j?24.633:13.078)
  let a,b
  for(let i=0;i<=16;i++){
   let u=i/16,x=x0+(x1-x0)*u,y=5.776-(j?1.82*u:2.11*u)-1.129*sin(PI*u),z=-4.89+(j?2.413:1.762)*u
   b=[x,y,z]
   if(a){
    rod(q,a,b,.021,navy,.021,5)
    rod(q,b,[x,y-.139,z],.041,dark,.044,6)
    ball(l,x,y-.169,z,.105,.148,.105,[peach,ice,orange,cream,rose][i%5],7)
   }
   a=b
  }
 }
 bake(q);light(l)
 // A pair of softly moving light fans behind the palace.
 const beams=[]
 const cone=new T.CylinderGeometry(2.76,.073,16,15,1,true)
 for(let d of side)for(let i=0;i<2;i++){
  const beam=group(g,d*6.416,1.07,-7.983)
  let m=new T.Mesh(cone,new T.MeshBasicMaterial({color:i?0x56ebef:0xffc97e,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:i?.092:.096}))
  m.position.y=8;beam.add(m);beams.push({beam,d,i})
 }
 return {step(t){for(let {beam,d,i} of beams)beam.rotation.z=d*(-.162-.196*i+.392*sin(t*(i?.625:.835)+i*1.52))}}
}
function lanterns(p){
 const lights=[],g=group(p),q=group(g),l=group(g)
 // Hand rails, steps and amber path studs.
 box(q,0,.069,11.977,49.37,.195,.536,navy)
 for(let j=-12;j<=12;j++){
  let x=j*2
  cyl(q,x,.293,11.916,.072,.115,.712,brass,7)
  ball(l,x,.719,11.916,.097,.114,.097,peach,7)
 }
 for(let k=0;k<2;k++)box(q,0,.283+k*.29,11.916,49,.084,.108,k?brass:red)
 for(let d of side){
  for(let j=0;j<4;j++){
   let x=d*3.19,z=-3.159+j*.992
   cyl(q,x,.314,z,.044,.063,.709,brass,8)
   cyl(q,x,.069,z,.205,.238,.144,brass,8)
   ball(l,x,.72,z,.098,.104,.099,gold,6)
   if(j){
    let a=[x,.6,z-1],b=[x,.44,z-.496],c=[x,.6,z]
    rod(q,a,b,.062,red);rod(q,b,c,.062,red)
   }
  }
  for(let j=0;j<5;j++){
   let x=d*[8.88,21.52,5.79,13.13,21.86][j],z=j>=2?12.131:.341
   let lamp=group(p,x,0,z),q=group(lamp),bulbs=group(lamp)
   let n=3.72
   cyl(q,0,.231,0,.307,.378,.476,navy)
   cyl(q,0,.663,0,.144,.278,.687,teal)
   cyl(q,0,1.91,0,.072,.116,2.676,navy)
   for(let y of [.541,.951,2.727,3.183])cyl(q,0,y,0,.142,.201,.119,brass)
   cyl(q,0,n-.474,0,.339,.127,.217,dark)
   ball(bulbs,0,n,0,.397,.511,.397,cream,10)
   cyl(q,0,n+.424,0,.139,.485,.234,teal)
   cyl(q,0,n+.682,0,.014,.146,.343,brass)
   for(let d of side){
    rod(q,[0,2.756,0],[.524*d,3.135,0],.043,gold)
    rod(q,[.524*d,3.135,0],[.686*d,3.398,0],.055,navy)
    ball(bulbs,d*.679,3.463,0,.2,.263,.204,peach,8)
   }
   bake(q);light(bulbs)
   lights.push({lamp,x,z})
  }
 }
 bake(q);light(l)
 return {lights,step(x,z,intro,photo){
  for(let v of lights){
   let dx=abs(v.x-x),dz=v.z-z
   v.lamp.visible=dx<19&&dz>-27&&dz<10&&(intro?dz<0:photo?dz<.35:!(dz>0&&dx<1.641&&dz<7.618))
  }
 }}
}
// Cartoon star flares made of short colored trails, sampled by scene time.
function celebration(p){
 const bursts=side.flatMap(d=>[0,1,2].map((j)=>{
  let g=group(p,d*[6.814,10.758,20.612][j],[2.31,5.1,3.166][j],[-2.427,-5.554,-2.363][j])
  let l=group(g)
  const col=[0x6cfff3,0xff7390,0xffdb57,0xaea8ff]
  for(let k=0;k<15;k++){
   let a=k*tau/15,r=k%2===0?1.64:1.25,b=sin(a),c=cos(a),q=col[(k+j)%4]
   rod(l,[b*r*.73,c*r*.73,0],[b*r,c*r,0],.016,q,.046,4)
   star(l,b*r,c*r,.015,k%2===0?.12:.073,.036,q,4)
  }
  light(l)
  let mat=l.children[0].material
  mat.transparent=true;mat.depthWrite=false;mat.blending=T.AdditiveBlending
  return {g,j,d,mat}
 }))
 return (t,on)=>{
  for(let {g,j,d,mat} of bursts){
   let f=(t*.485+j*.394+(d>0?.288:0))%1
   let size=(1-(1-f)**5)
   g.scale.setScalar(size*(j===1?1.19:.905));g.rotation.z=t*.286*d;g.rotation.x=-.48
   g.position.y=[2.31,5.1,3.166][j]+1.314*f-2.75*f*f
   mat.opacity=max(0,1-f**4)
   g.visible=on&&f<.992
  }
 }
}

// One additive sprite batch for brass fixtures, sign stars and concession lights.
function lightBloom(p){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 let c=canvas.getContext('2d'),grad=c.createRadialGradient(48,48,0,48,48,48)
 grad.addColorStop(0,'#fff');grad.addColorStop(.13,'#ffffffaf')
 grad.addColorStop(.45,'#ffffff47');grad.addColorStop(1,'#ffffff00')
 c.fillStyle=grad;c.fillRect(0,0,96,96)
 const atlas=new T.CanvasTexture(canvas)
 let points=[],colors=[]
 const dot=(x,y,z,h)=>{points.push(x,y,z);colors.push(...new T.Color(h).toArray())}
 for(let d of side){
  dot(3.352*d,4.272,-3.505,peach)
  for(let j of [2.45,3.51,4.6])dot(d*5.771,j,-4.196,aqua)
  dot(-16+2.188*d,1.91,-1.533,orange);dot(16+d*2.01,2.23,-1.48,peach)
  for(let x of [8.88,21.52])dot(d*x,3.72,.756,peach)
  for(let j=0;j<4;j++)dot(d*3.19,.72,-3.052+j*.992,orange)
  for(let j=0;j<3;j++){
   let u=(1+j)*.25
   dot(d*(5.773+7.305*u),5.64-2.11*u-1.129*sin(PI*u),-4.751+1.762*u,j%2?cream:ice)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const m=new T.PointsMaterial({map:atlas,size:6.3,transparent:true,vertexColors:true,blending:T.AdditiveBlending,opacity:.416,depthWrite:false})
 p.add(new T.Points(geo,m))
}
