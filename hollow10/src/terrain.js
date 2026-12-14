import * as T from 'three'
import {group,box,ball,gem,cyl,rod,ring,label,bake,shadow,lights} from './geo.js'
import {sites,site,roads,lake,hills,outline,caches,farmplots,zone} from './places.js'
import {eastBuilding} from './eastbuild.js'
import {river} from './river.js'
import {orchards} from './places.js'
import {building} from './buildings.js'
const {PI,sin,cos,abs,hypot,floor,min,max}=Math
function rand(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function perlin(x,y){return .5*sin(x*.32+y*.008)+.33*cos(y*.6+x*.12)+.17*sin(x*.59+y*.67)}
const surfaceColor='#92c762'
// Underground and festival sites use independent terrain.
const surface=sites.filter(b=>b.kind!=='lower'&&b.kind!=='square'&&b.kind!=='ridge')
export function land(s,patch){
 const r=rand(552),cv=document.createElement('canvas'),W=4000,H=2080;cv.width=W;cv.height=H
 const c=cv.getContext('2d',{willReadFrequently:true}),sc=18
 c.translate(W/2-30*sc,H/2);c.scale(sc,sc)
 function oval(x,z,a,b,col,rot=0){c.beginPath();c.ellipse(x,z,a,b,rot,0,6.284);c.fillStyle=col;c.fill()}
 c.fillStyle=surfaceColor;c.fillRect(-83,-59,230,119);
 c.fillStyle='#c5c863';c.fillRect(62,-59,90,120)
 for(let j=0;j<4;j++){c.fillStyle=['#c7ab59','#edb572','#f8d889','#de9858'][j];c.fillRect(55.6+j*.34,-58,12.8-.68*j,116)}
 for(let i=0;i<6500;i++){
  let x=r()*218-78,z=r()*116-58,k=perlin(x,z)
  oval(x,z,r()*3+.14,r()*1.6+.15,k>.22?'#e7e96d30':k<-.22?'#488e4b2d':'#a5d76320',k)
 }
 let [lx,lz,a,b]=lake
 for(let i=0;i<5;i++)oval(lx,lz,a+2.35-i*.34,b+2.35-i*.34,['#cccf70','#dfcc72','#f9db88','#ffe3a4','#ebc080'][i])
 for(let i=0;i<260;i++)oval(r()*221-80,47.8+.67*sin(i),2.8+r()*2,3.3+r()*1.1,'#efcd80')
 c.fillStyle='#ebc47b';c.fillRect(-77,45.4,225,12)
 for(let i=0;i<45500;i++){
  let x=r()*202-68,z=r()*99-50
  let color=['#417a352b','#a7d452','#fff78a66','#43854432','#ffffbb54'][i%5]
  oval(x,z,.026+r()*.08,.06+r()*.07,color,-.49);if(i%3===0)oval(x+.123,z+.016,.048,.11,color,.56)
 }
 c.lineJoin=c.lineCap='round'
 for(let [width,col] of [[3.54,'#9aab51'],[3.36,'#d6a764'],[3.12,'#f4cc85']]){
  for(let pts of roads){
   c.beginPath();for(let [x,z] of pts)c.lineTo(x,z);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
 }
 for(let a of surface){if(a.kind!=='tower')oval(a.x,a.z+2.43,3.61,2.45,'#efc784')}
 for(let pts of roads)for(let j=1;j<pts.length;j++){
  let [x,z]=pts[j-1],[u,v]=pts[j]
  for(let i=0;i<5*hypot(u-x,v-z);i++){let a=r()
   oval(x+(u-x)*a+2.8*r()-1.4,z+(v-z)*a+2.4*r()-1.2,.063+r()*.153,.05+r()*.073,i%4?'#c3834742':'#fff4b88a',.31)
  }
 }
 for(let [x,z] of hills)oval(x,z,3.5,2.9,'#4f823b44')
 for(let b of surface){
  if(b.kind==='stump')continue
  let x=b.x,z=b.z
  for(let i=0;i<5;i++){let h=.9-i*.11
   oval(x,z,.86+3.96*h,1.27+2.67*h,'#44294120')}
 }
 // A subtly worn stone verge, arches at the doors, inset mosaic on the mine path.
 const pick=rand(912)
 function cobble(x,z,a,b,hue){
  oval(x,z+.026,a+.024,b+.031,'#854e2f42')
  oval(x,z,a,b,hue)
  oval(x-.025,z-b*.37,a*.59,b*.29,'#fff9d640')
 }
 for(let pts of roads)for(let j=1;j<pts.length;j++){
  let [x,z]=pts[j-1],[u,v]=pts[j],w=hypot(u-x,v-z)
  for(let i=.5;i<w;i+=.574){
   if(pick()<.31)continue
   const side=pick()>.5?1:-1
   let a=x+((u-x)*i-(v-z)*side*1.474)/w,b=z+((v-z)*i+(u-x)*side*1.474)/w
   cobble(a,b,.123+.117*pick(),.117+.037*pick(),pick()>.489?'#f2bd73':'#ffdb99')
  }
 }
 for(let {x,z,id,kind} of surface){
  if(['view','pier','tower','stump','cave'].includes(kind))continue
  const hues=id==='mine'?['#98807a','#c1a396','#a58169']:['#efae70','#e69e63','#f5bb7d']
  for(let i=0;i<4;i++)for(let j=-1;j<2;j++){
   const a=x+j*.646+(i%2?-.061:.052),b=z+3.099+i*.43
   c.beginPath();c.roundRect(a-.297,b-.198,.618,.431,.145);c.fillStyle='#a7643c79';c.fill()
   c.beginPath();c.roundRect(a-.295,b-.22,.604,.396,.126);c.fillStyle=hues[(j+i+1)%3];c.fill()
   oval(a-.124,b-.119,.108,.04,'#fffbc44c')
  }
  for(let d of [-1,1]){
   oval(x+d*2.82,z+3.39,1.367,.722,'#6475324b')
   oval(x+d*2.91,z+3.32,1.09,.535,'#63582a3c')
   for(let i=0;i<7;i++)cobble(x+d*(2.877+i*.332-1),z+3.722+.25*cos((i-3)*.431),.176,.144,i%2?'#d88f56':'#f5bf81')
  }
 }
 for(let i=0;i<380;i++){
  let x=pick()*182-57,z=43+pick()*4
  if(i%2)cobble(x,z,.137,.095,i%3?'#fbe0a0':'#ffc688')
 }
 function tex(){
 let a=new T.CanvasTexture(cv);a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a}
 let m=new T.Mesh(new T.PlaneGeometry(W/sc,H/sc),new T.MeshLambertMaterial({map:tex()}))
 m.rotation.x=-PI/2;m.position.x=30;s.add(m)
 let sea=new T.MeshLambertMaterial({color:'#39b9c1'})
 let g=group(s)
 box(g,30,-.04,52,220,.14,10,sea)
 // Keep the clearwater surface *below* hand-built lily pads, planks and ducks.
 // Assigning scale.y=1 here previously stretched the water to hide the docks.
 let lakeSkin=document.createElement('canvas');lakeSkin.width=lakeSkin.height=768
 let q=lakeSkin.getContext('2d',{willReadFrequently:true}),gradient=q.createRadialGradient(384,384,1,384,384,385)
 for(let [d,col] of [[0,'#147097'],[.61,'#1b9eb3'],[.85,'#30bebf'],[.963,'#66dcc4'],[1,'#acf0ce']])gradient.addColorStop(d,col)
 q.fillStyle=gradient;q.fillRect(0,0,768,768)
 q.lineCap='round'
 for(let j=0;j<640;j++){
  let x=pick()*768,y=pick()*768
  q.beginPath();q.ellipse(x,y,6+pick()*25,1+pick()*4,0,0,6.284);q.fillStyle=j%2?'#31728c1f':'#d4ffef1c';q.fill()
 }
 for(let i=0;i<118;i++){
  let a=pick()*6.28
  q.beginPath();q.arc(384,384,363+pick()*20,a,a+.042+pick()*.17);q.lineWidth=1+pick()*4
  q.strokeStyle=i%3?'#dffff2ae':'#fffadaba';q.stroke()
 }
 let lt=new T.CanvasTexture(lakeSkin);lt.colorSpace=T.SRGBColorSpace;lt.anisotropy=4
 let sheet=new T.Mesh(new T.CircleGeometry(1,92),new T.MeshLambertMaterial({map:lt}))
 sheet.rotation.x=-PI/2;sheet.scale.set(a,b,1);sheet.position.set(lx,.032,lz);s.add(sheet)
 let lilies=group(s)
 for(let j=0;j<52;j++){
  let a=r()*6.28,d=.81+.104*pick()
  let x=lx+12.2*d*cos(a),z=lz+10.8*d*sin(a)
  if(z>-.75&&x>-43&&x< -33)continue
  let rd=.18+pick()*.235
  cyl(lilies,x,.069,z,rd,rd,.049,j%3?'#7eb748':'#579b51',8)
  if(j%4===0){
   for(let i=0;i<5;i++){
    let b=i*1.257
    gem(lilies,x+.123*cos(b),.175,z+.123*sin(b),.126,.122,.117,j%8?'#ff93ac':'#fff4c9')
   }
   gem(lilies,x,.251,z,.104,.093,.104,'#ffc535')
  }
  if(j%3!==0||z>-.861&&x>-43&&x< -33)continue
  let p=group(lilies,lx+11.611*cos(a),.056,lz+10.298*sin(a))
  for(let k=-2;k<=2;k++){
   let h=pick()*.26+.33
   gem(p,k*.13,h*.84,0,.124,h,.092,k%2?'#9db840':'#6b9c42').rotation.z=-k*.21
   if(k%2){
    let y=.931+pick()*.368
    cyl(p,.136*k,y*.5,.12,.025,.026,y,'#8a9d41',5)
    cyl(p,.136*k,y,.12,.059,.061,.352,'#aa5637',6)
   }
  }
 }
 bake(lilies)
 for(let x=-53;x<121;x+=1.73)ball(patch?patch(x,47.14):g,x,.02,47.14,.96,.046,.26,'#f2edca')
 let w=group(s)
 for(let j=0;j<230;j++){
  let a=j*2.4,d=r()*.88
  let x=j<115?lx+11.9*d*cos(a):r()*176-55,z=j<115?lz+10*d*sin(a):47.8+r()*4.7
  box(w,x,.076,z,.25+.591*r(),.014,.048+r()*.063,j%2?'#b5ede4':'#66d8db')
 }
 bake(w);bake(g)
 // Paint small contact shadows into the static ground atlas before the first upload.
 w.userData.ink=(x,z,a,b,base=.097)=>{
  for(let i=0;i<3;i++)oval(x+a*.079,z+b*.079,a*(1.29-i*.19),b*(1.33-i*.19),'rgba(69,31,47,'+base+')')
 }
 return w
}
function stone(g,x,y,z,a,b,d,col){
 let m=gem(g,x,y,z,a,b,d,col);m.rotation.y=x*1.857+z;return m
}
function tree(type){
 const g=group(null);const r=rand(37+type*23),pine=type%3===0
 let h=1.89+.57*r()
 cyl(g,0,.85,0,.251,.375,1.95,'#895331',8)
 for(let i=0;i<3;i++){
  const a=i*2.094
  rod(g,[0,.589,0],[.59*sin(a),.045,.59*cos(a)],.22,'#754733',.083)
  rod(g,[0,1.043,0],[.857*sin(a),h+.18,.857*cos(a)],.196,'#844c2c',.124)
 }
 let hues=[['#66a146','#80b74e','#a0cb50'],['#38865e','#4ba45c','#8bbd43'],['#dd762c','#ee9d39','#ffbe3f'],['#538b36','#7db443','#a0c94b'],['#48974a','#76ae40','#a9cb48'],['#d95e73','#ee8890','#ffb39c']][type]
 if(pine){
  for(let i=0;i<3;i++){
   let rr=1.48-.319*i
   let q=cyl(g,0,h+.332+i*.87,0,.061,rr,2.179,hues[i],9);q.rotation.y=i*.72
  }
 }else{
  for(let i=0;i<5;i++){
   let a=i*2.39
   let m=ball(g,.762*cos(a),h+.469+.084*i,.714*sin(a),1.08,1.006,.976,hues[i%2],9);m.rotation.z=.51*a
  }
  ball(g,.08,h+1.382,.016,1.39,1.135,1.331,hues[2],10)
  for(let i=0;i<9;i++){
   let x=cos(i*2.39),z=sin(i*2.39)
   ball(g,1.433*x,h+.969+r()*.43,1.44*z,.314,.28,.29,hues[1+(i%2)],7)
   if(type===4&&i%2===0)ball(g,1.529*x,h+.536,1.622*z,.149,.186,.146,'#e84e29')
  }
 }
 return bake(g)
}
function florals(g,x,z,r,baseY=.02){
 let h=.25+r()*.155,cr=['#ffeba8','#ff8a85','#fef5db','#ffe28d','#ab8af4'][floor(r()*5)]
 for(let j=0;j<3;j++){
  let a=j*2.09,q=x+.18*cos(a),w=z+.2*sin(a)
  gem(g,q,baseY+h*.43,w,.115,h*.48,.135,'#6da438')
  for(let i=0;i<4;i++)gem(g,q+.092*cos(1.571*i),baseY+h,w+.092*sin(1.571*i),.114,.09,.12,cr)
  gem(g,q,baseY+h+.042,w,.084,.11,.085,'#f79416')
 }
}
function fence(p,x,z,n){
 for(let j=0;j<=n;j++){
  let a=x+j*1.372
  box(p,a,.523,z,.208,1.063,.21,'#b97040')
  cyl(p,a,1.1,z,.083,.18,.183,'#ffd58a',4).rotation.y=PI/4
  if(j)for(let b of [.308,.772])box(p,a-.67,b,z-.017,1.4,.189,.158,'#d58b4e')
 }
}
function lamp(p,x,z){
 cyl(p,x,1.492,z,.081,.143,3,'#665157',7)
 cyl(p,x,.342,z,.185,.244,.66,'#4e4143',7)
 cyl(p,x,3.041,z,.312,.245,.642,'#ffef9c',6)
 for(let i=0;i<6;i++){let a=i*PI/3;rod(p,[x+.245*sin(a),2.72,z+.245*cos(a)],[x+.312*sin(a),3.36,z+.312*cos(a)],.025,'#61333c')}
 cyl(p,x,3.48,z,.054,.462,.284,'#467072',6);cyl(p,x,2.696,z,.326,.13,.14,'#46384a',6)
 gem(p,x,3.682,z,.103,.167,.103,'#edb348')
}
function lighthouse(g){
 cyl(g,0,2.33,0,1.1,1.68,4.65,'#fff3db',12)
 for(let i=0;i<2;i++)cyl(g,0,1.2+i*1.8,0,1.68-.125*(1.6+1.8*i)+.03,1.68-.125*(.80+1.8*i)+.03,.8,'#d84d35',12)
 cyl(g,0,4.69,0,1.487,1.18,.36,'#414555',12)
 cyl(g,0,5.474,0,.993,1.036,1.183,'#ffda5c',10)
 for(let i=0;i<10;i++)cyl(g,sin(i*.628),5.499,cos(i*.628),.057,.06,1.22,'#4a3b52',5)
 cyl(g,0,6.582,0,.134,1.456,1.075,'#e94c36')
 box(g,0,.788,1.597,1.17,1.565,.177,'#67474b')
}
function distanceToRoad(x,z){
 let d=1e3
 for(let pts of roads)for(let i=1;i<pts.length;i++){
  let [a,b]=pts[i-1],[u,v]=pts[i],l=u-a,h=v-b
  let t=max(0,min(1,((x-a)*l+(z-b)*h)/(l*l+h*h)))
  d=min(d,hypot(x-a-t*l,z-b-t*h))
 }
 return d
}
function duck(g,x,z){
 ball(g,x,.19,z,.351,.261,.5,'#fffae4');ball(g,x,.473,z+.31,.29,.248,.244,'#549666')
 ball(g,x,.438,z+.571,.146,.067,.108,'#ff982c');for(let s of [-1,1])ball(g,x+.155*s,.52,z+.497,.044,.041,.041,'#322334')
}
export function buildScenery(s){
 const cells=new Map()
 const r=rand(14304),water=land(s,patch),collide=[],blocks=[],rails=group(s),rim=group(s),crates=[],trees=Array.from({length:6},(_,i)=>tree(i))
 const lightsAtNight=group(s)
 const glow=document.createElement('canvas');glow.width=glow.height=128
 const pen=glow.getContext('2d'),gr=pen.createRadialGradient(64,64,0,64,64,63)
 for(let [d,c] of [[0,'#ffffd4'],[.09,'#ffe392f2'],[.26,'#ffc45491'],[.47,'#ffa43e55'],[1,'#ffac2e00']])gr.addColorStop(d,c)
 pen.fillStyle=gr;pen.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(glow);tex.colorSpace=T.SRGBColorSpace
 const halo=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const lit=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 function glowAt(x,y,z,size){
  let dot=new T.Sprite(halo);dot.position.set(x,y+.055,z+.127);dot.scale.setScalar(size);lightsAtNight.add(dot)
  let pool=new T.Mesh(new T.PlaneGeometry(size*2.59,size*2.27),lit);pool.position.set(x,.046,z+.35);pool.rotation.x=-PI/2;lightsAtNight.add(pool)
 }

 function patch(x,z){
  let k=[Math.floor(x/13),Math.floor(z/13)].join()
  if(!cells.has(k))cells.set(k,group(s))
  return cells.get(k)
 }
 function wall(x,z,w,h){collide.push([x,z,w,h])}
 for(let b of surface){
  let {kind:k,x,z}=b,g=group(s,x,0,z)
  if(k==='view'||k==='pier'){s.remove(g);continue}
  if(k==='east'){g.add(eastBuilding(b.id))}
  else if(b.id==='fair'){
   box(g,0,.39,0,6.51,.77,3.768,'#a65f39',.08)
   for(let j=-7;j<=7;j++)box(g,j*.427,.825,.04,.409,.108,3.68,'#e3a357')
   box(g,0,2.61,-1.67,6.28,3.54,.21,'#883453')
   for(let j=-7;j<=7;j++){
    cyl(g,.433*j,2.6,-1.57,.336,.336,3.465,j%2?'#a3284c':'#bb2f4f')
    box(g,.438*j,4.456,0,.438,.265,3.943,j%2?'#fff2cb':'#fa6551')
    ball(g,.437*j,4.28,1.98,.245,.308,.102,j%2?'#fff2cb':'#fa6551')
   }
   label(g,'SMOOVE OFF',0,3.42,1.789,4.26,.887,'#ffe58a','#582347')
   for(let j of [-1,1]){
    cyl(g,j*2.971,2.55,1.57,.105,.137,3.5,'#613331')
    box(g,j*2,1.5,.12,.952,1.27,.796,'#3b2a38',.089)
    for(let h of [1.29,1.801])cyl(g,j*2,h,.561,.203,.203,.1,'#e99f55').rotation.x=1.571
   }
   cyl(g,0,1.62,.831,.043,.057,1.571,'#434152')
   ball(g,0,2.36,.829,.15,.162,.208,'#4f455f')
   for(let j=-5;j<=5;j++)ball(g,j*.514,3.84+.237*cos(j),1.757,.127,.136,.12,['#78efd9','#ffe14c','#ff9353'][Math.abs(j)%3])
  }else if(k==='stump'){
   for(let i=0;i<6;i++)cyl(g,1.92*cos(i*1.047),.299,1.45*sin(i*1.047),.369,.461,.619,'#b46635')
   cyl(g,0,.637,0,1.339,1.342,.183,'#f5ad61')
   box(g,0,.86,0,.95,.306,1.027,'#f0744c')
   for(let j of [-1,1]){
    for(let i=0;i<3;i++)cyl(g,j*(1.895+i*.4),.58+.289*(i%2),-1.46,.441,.416,1.684,'#8e482d').rotation.x=Math.PI/2
    cyl(g,j*1.9,1.706,-1.66,.113,.142,3.387,'#8e532e')
    for(let k of [-1,1])cyl(g,j*2.2,.538,1.53*k,.282,.288,.961,'#bf6c2f').rotation.x=Math.PI/2
   }
   box(g,0,2.969,-1.53,4.93,1.163,.235,'#90502a',.11)
   label(g,'CHOP OR STOP',0,2.974,-1.39,4.67,.949,'#fff2bf','#77432b')
   for(let k=0;k<3;k++)duck(g,.534*k-.68,.45*sin(k),0)
   for(let k of g.children.slice(-15))k.position.y+=1.032
  }else if(k==='tower')lighthouse(g)
  else if(k==='cave'){
   for(let i=0;i<13;i++){let a=i*.496;stone(g,cos(a)*2.28,.15,sin(a)*2.23,.956,.56+r()*.584,.942,'#4f6876')}
   cyl(g,0,.165,0,2.51,2.51,.13,'#199cad',18)
   for(let j of [-1,1])for(let i=0;i<4;i++)cyl(g,(1.628+.314*i)*j,.795,-.956,.09,.49,.982+r()*2,'#6be0ca',5).rotation.z=-.18*j
  }else{
   const h=building(k,b.id);g.add(h)
  }
  bake(g);blocks.push({g,x,z,depth:3.13});
  if(k==='home'||k==='cabin'){
   for(let i of [-1,1])glowAt(x+i*2.073,1.963,z+2.656,2.39)
  }else if(k==='mine'){
   for(let i of [-1,1])glowAt(x+i*1.797,2.67,z+2.722,1.86)
  }else if(k!=='tower'&&k!=='stump'&&k!=='cave')glowAt(x,2.031,z+2.94,1.58)
  if(k==='stump')wall(x,z,3.22,1.966);else if(k==='tower')wall(x,z,1.84,1.87);else wall(x,z,3.81,2.964)
  if(!['tower','cave','stump'].includes(k)){
   for(let i of [-1,1]){
    for(let j=0;j<5;j++)florals(patch(x,z),x+i*(2.87+.6*r()),z+3.063+.767*r(),r)
   }
  }
 }
 for(let [x,z] of hills){
  let h=hills.find(q=>q[0]===x&&q[1]===z)[2];
  let q=group(s,x,0,z)
  stone(q,0,-.331,0,h*1.12,h*.782,h,'#b9864f');ball(q,0,h*.382,0,h*1.04,h*.398,h*.974,'#86b451')
  wall(x,z,h*.93,h*.839)
  bake(q);blocks.push({g:q,x,z,depth:4,radius:h})
 }
 for(let i=0;i<98;i++){
  let a=i*2.395,x=i<54?-88+i*4.36:(i%2?143:-82),z=i<54?-56:-49+(i-54)*2.48,h=6+r()*9
  stone(rim,x,-1.67,z,h*1.37,h,h*1.31,i%2?'#598263':'#689968')
  if(i%4===0)stone(rim,x,h*.447,z,h*.67,h*.326,h*.6,'#94ad63')
 }
 for(let [x,z] of [[-15,-2.44],[-6,-1.1],[6,1.4],[16,-3.81],[21,3.4],[-23,2],[4,21],[26,22],[39,22],[-22,21],[-12,38],[-36,23],[30,-21],[36,39],[45,-15],[70,-2],[84,-2.46],[94,-2.44],[104,-1.26],[112,-.91],[69,18.22],[77,19.1],[91,21],[97.5,21],[75,-22.64],[97,-20.45],[108,27],[79,37],[111,37]]){
  water.userData.ink(x,z,.39,.34,.157);water.userData.ink(x+.64,z-.13,.91,.119,.091);lamp(patch(x,z),x,z);glowAt(x,3.12,z,2.34);wall(x,z,.382,.382)
 }
 for(let [x,z,n] of [[-6,-4.31,2],[3.38,-4.27,3],[-15,-4.11,1],[16.38,-4.48,2],[-21,-4,1],[-13,4.54,4],[25.4,14,2],[2,26,5],[-46,35,3],[7,-9,2],[-5,1.95,2],[-11,2.59,2],[30,-23,3],[41,-19,3]]){
  water.userData.ink(x+n*.686+.123,z,n*.686+.352,.264,.127);fence(patch(x,z),x,z,n);
  for(let i=0;i<n;i++){
   let u=x+.685+i*1.372,g=patch(x,z)
   for(let k=-2;k<=2;k++){
    let h=.402+.181*cos(u+k*1.9),xx=u+.289*k
    gem(g,xx,h*.729,z+.113,.336,h*.757,.298,k%2?'#67952e':'#8abb43')
    gem(g,xx-.121,h*1.218,z+.174,.169,.142,.216,'#a6d951')
    if(k===1||k===-2){
     let a=group(g,xx+.132,h*1.502,z+.189)
     for(let j=0;j<4;j++)gem(a,.089*sin(j*1.57),.063*cos(j*1.57),.053*cos(j*1.57),.092,.079,.071,i%2?'#ff925e':'#fff5cc')
     gem(a,0,.036,.062,.067,.065,.062,'#ffbb1f')
    }
   }
  }
  wall(x+n*.686,z,n*.686+.17,.237)
 }
 for(let j=0;j<660;j++){
  let x=r()*186-61,z=r()*82-38
  if(abs(x-62)<6.4||surface.some(a=>abs(x-a.x)<3.12&&abs(z-a.z)<3)||(abs(x-10)<2&&abs(z)<3.3)||distanceToRoad(x,z)<2.19||hypot((x+41)/13,(z+8)/12)<1.011)continue
  if(j%2)florals(patch(x,z),x,z,r)
  else {
   for(let k=0;k<3;k++)gem(patch(x,z),x+.35*sin(k*2),.214,z+.37*cos(k*2),.37,.397,.428,k===2?'#629c46':'#82ac45')
  }
 }
 for(let [x,z] of farmplots){box(patch(x,z),x,.048,z,2.29,.082,2.13,'#975d38');for(let i=-2;i<=2;i++)box(patch(x,z),x+.406*i,.102,z,.221,.129,2.04,'#be7b43')}
 for(let [x,z] of [[-39,3],[-42,4],[-35,1.5],[-7,46],[1,46]]){
  let g=patch(x,z),h=(z>=45?1:-1)
  for(let d of [-1,1]){
   for(let k of [0,3]){
    let u=x+.93*d,v=z-1.764+h*(k*.882-1.321)
    cyl(g,u,.326,v,.11,.142,.733,'#884225')
    cyl(g,u,.701,v,.141,.141,.092,'#f8cf77')
    cyl(g,u,.599,v,.142,.146,.085,'#ead692')
   }
  }
  for(let i=0;i<9;i++)box(patch(x,z),x,.161,z-i*.441,2.09,.228,.418,'#c27d43')
 }
 for(let x=-56;x<121;x+=.721){
  box(patch(x,10.35),x,.045,10.35,.336,.118,2.371,'#794e3b')
 }
 for(let z of [9.61,11.09])box(rails,31,.119,z,180,.145,.127,'#6c6261')
 for(let [x,z] of caches){
  let q=group(s,x,0,z)
  box(q,0,.425,0,1.165,.754,.863,'#ad562e',.094);box(q,0,.697,0,1.19,.143,.899,'#ffbf3d')
  for(let j of [-1,1])box(q,.4*j,.455,0,.116,.83,.918,'#ffc358');box(q,0,.556,.46,.23,.26,.075,'#64302d')
  bake(q);crates.push(q)
 }
 let ducks=group(s,-41,.04,-7)
 for(let j=0;j<4;j++){
  let x=.641*sin(j*2),z=j*.967
  duck(ducks,x,z)
  for(let d of [-1,1])rod(ducks,[x+d*.28,.041,z-.075],[x+d*.508,.041,z-.571],.021,'#c0f9de',.011)
 }
 bake(ducks)
 // Tide line, pale shells and five-pointed sea stars sparingly distributed along the coast.
 for(let j=0;j<144;j++){
  let x=j*1.2-54+.523*sin(j*1.618),z=44.39+cos(j*3.818)*1.252
  if(abs(x-62)<6.7||abs(x+7)<1.35||abs(x-1)<1.43)continue
  let q=group(patch(x,z),x,.067,z);q.rotation.y=j*2.396
  if(j%8===1)for(let n=0;n<5;n++){
   let a=n*PI*.4
   rod(q,[0,0,0],[.348*sin(a),0,.348*cos(a)],.116,j%3?'#e65439':'#f46c67',.01,5)
   gem(q,.17*sin(a),.071,.17*cos(a),.038,.033,.037,'#ffd174')
  }else if(j%3===1){
   for(let n=-2;n<=2;n++)gem(q,.048*n,0,0,.048,.053,.145-.012*abs(n),n%2?'#fff1b6':'#fb9b79').rotation.y=n*.222
  }else gem(q,0,0,0,.094,.061,.072,'#ecc076')
 }
 const tr=group(s,0,0,10.35)
 for(let n=0;n<3;n++){
  let a=group(tr,-4.3*n)
  box(a,0,.652,0,4,.46,1.97,'#453947')
  box(a,-.26,1.678,0,n===0?1.9:3.97,1.82,1.937,n===0?'#b6422b':'#268976',.141)
  box(a,-.26,2.69,0,n===0?2.18:4.22,.333,2.243,'#473347',.112)
  for(let i of [-1,1])for(let j of [-1,1]){
   cyl(a,i*1.26,.529,j*.893,.463,.463,.184,'#322839',10).rotation.x=PI/2
   cyl(a,i*1.26,.529,j, .201,.2,.09,'#ffad42',10).rotation.x=PI/2
   box(a,-.26+(n===0?.435:.913)*i,1.955,.946*j,n===0?.662:1.422,.891,.117,'#ffda88')
  }
  for(let j of [-1,1]){
   let w=n===0?1.872:3.943
   box(a,-.26,1.367,.971*j,w,.092,.061,'#ffc558')
   box(a,-.26,2.463,.971*j,w,.073,.074,'#e6a448')
   for(let k of [-1,1]){
    box(a,-.26+k*(w*.5-.079),1.817,.968*j,.084,1.276,.083,'#ffac58')
    box(a,-.26+k*(n===0?.435:.913),1.99,j*1.01,.053,.928,.064,'#653647')
    let x=k*1.26
    cyl(a,x,.529,1.046*j,.124,.124,.09,'#925143',10).rotation.x=PI/2
   }
   box(a,0,.484,j*1.059,2.53,.091,.043,'#c7a47f')
   box(a,-.26,2.573,.967*j,w+.139,.067,.132,'#c34638')
  }
  box(a,0,.232,0,3.83,.184,1.421,'#553d42')
  if(n<2)box(a,-2.186,.601,0,.912,.158,.411,'#2e2d3e')
  if(n===0){
   for(let x of [.619,1.826,2.113])cyl(a,x,1.562,0,.715,.715,.068,'#dd8832',12).rotation.z=PI/2
   cyl(a,2.181,1.562,0,.442,.442,.083,'#5b4342',12).rotation.z=PI/2
   ball(a,2.248,1.562,0,.114,.326,.326,'#ffed95')
   box(a,2.067,.652,0,.185,.356,2.083,'#c04535')
   for(let i=0;i<5;i++)box(a,2.202,.528,-.854+i*.429,.164,.637,.184,'#d14639').rotation.z=.338
   cyl(a,1.34,1.56,0,.693,.7,1.636,'#403349',12).rotation.z=PI/2;cyl(a,1.55,2.413,0,.283,.19,.899,'#453641');cyl(a,1.541,2.932,0,.366,.37,.157,'#cc4c2c')}
 }
 bake(tr)
 function plant(x,z,k,sz){
  if(abs(x-62)<6.6||abs(x-107)<6.8&&abs(z-34)<5.5||orchards.some(([a,b])=>hypot(x-a,z-b)<2.3))return
  if(collide.some(([a,b,w,d])=>abs(x-a)<w+1.527&&abs(z-b)<d+1.7))return
  if(farmplots.some(q=>hypot(x-q[0],z-q[1])<2)||hypot((x+41)/14,(z+8)/12)<1||distanceToRoad(x,z)<2.584||abs(z-10.3)<2.4||z>43||caches.some(q=>hypot(x-q[0],z-q[1])<2)||surface.some(q=>hypot(x-q.x,z-q.y)<3.724))return
  let g=trees[k].clone();g.position.set(x,0,z);g.rotation.y=r()*6;g.scale.setScalar(sz)
  s.add(g);blocks.push({g,x,z,depth:1.67,radius:sz});wall(x,z,.481,.469)
  water.userData.ink(x+.17*sz,z,1.625*sz,1.482*sz,.078)
 }
 for(let [x,z,k,v] of [[-5,-7,4,1.12],[5,-7,1,1.18],[-7,4,3,1.084],[10,4,4,.861],[-18,2,5,1],[16,1,4,1.08],[3,-10,0,1.26],[-2,-11,1,1.34]])plant(x,z,k,v)
 for(let i=0;i<940;i++){
  let x=r()*126-63,z=r()*86-41;if(abs(x)<15&&abs(z)<6.89)continue
  plant(x,z,z<-10&&i%3===2?0:floor(r()*6),.812+.61*r())
 }
 for(let i=0;i<570;i++){
  let x=r()*56+68,z=r()*86-41
  plant(x,z,[0,2,2,3,4,5][i%6],.82+.64*r())
 }
 delete water.userData.ink
 const east=river(s,collide)
 // Keep long rows of scenery, the shoreline and the track ties in the
 // same small culling cells as the foliage. The continuous rail is separate.
 const fixed=[]
 function bounds(root,margin=.01){
  root.traverse(o=>{
   if(!o.isMesh||!o.visible)return
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const box=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
   fixed.push({o,box:box.expandByScalar(margin)})
  })
 }
 for(const p of cells.values()){bake(p);bounds(p)}
 bake(rails);bounds(rails)
 bake(rim)
 // Ripple geometry moves horizontally by at most .32 world units.
 bounds(water,.34)
 // The blocks themselves still own the game's camera occlusion rules.
 // Their baked geometry is static, so precompute tight world-space bounds.
 for(const b of blocks){b.g.updateWorldMatrix(true,true);bounds(b.g)}
 const clip=new T.Matrix4(),view=new T.Frustum()
 s.onBeforeRender=(_,scene,camera)=>{
  view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  // In the surface district opaque Lambert scenery beyond the fog plane
  // is exactly the clear color. Leave extra headroom for night glow effects.
  if(scene.fog?.isFog&&scene.fog.color.equals(scene.background)){
   const far=view.planes[4]
   far.constant+=scene.fog.far+2-camera.far
  }
  for(const {o,box} of fixed)o.visible=view.intersectsBox(box)
 }
 const smoke=[]
 for(let [x,z] of [[0,-7],[-11.8,-7],[21,16],[-16,-27]])for(let j=0;j<4;j++)smoke.push([ball(s,0,0,0,.21,.19,.2,'#fff0d8',6),x,z,j])
 const animate=ambient(s,tr,ducks,tex)
 return {east,lightsAtNight,collide,blocks,crates,water,train:tr,ducks,smoke,animate,
  dusk(k){lightsAtNight.visible=k>.05;halo.opacity=k*.845;lit.opacity=k*.31}}
}

// All fluttering wings share one instanced batch. Anchors stay fixed in the world as the camera moves.
function ambient(s,tr,ducks,tex){
 const wildlife=group(s),wing=group(null)
 ball(wing,.128,0,.067,.16,.039,.102,0xffffff,7)
 ball(wing,.182,.015,.079,.064,.042,.057,0xffffff,7)
 gem(wing,.092,-.012,-.083,.114,.033,.111,0xffffff)
 rod(wing,[0,0,-.112],[0,0,.177],.026,'#42233e',.018,5)
 bake(wing)
 let model=wing.children[0]
 const swarm=new T.InstancedMesh(model.geometry,model.material,96)
 swarm.frustumCulled=false;swarm.instanceMatrix.setUsage(T.DynamicDrawUsage);wildlife.add(swarm)
 const frame=new T.Object3D(),tones=[0xffbf2d,0xf9a5db,0xfff4bb,0x6cbbff,0xff8845].map(c=>new T.Color(c))
 const count=98,xyz=new Float32Array(count*3),points=new T.BufferGeometry()
 points.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage))
 const dots=new T.Points(points,new T.PointsMaterial({size:.37,map:tex,color:0xe1ff8a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 dots.frustumCulled=false;wildlife.add(dots)
 const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xfff4da}),9)
 cloud.frustumCulled=false;tr.add(cloud)
 const rand01=(x,z,k)=>{let y=sin(x*177.453+z*32.738+k)*12113.913;return y-floor(y)}
 return function animate(t,x,z,dim){
  wildlife.visible=x<200
  if(!wildlife.visible)return
  // The train is moved separately by the world controller after these local offsets.
  if(abs(z-10.35)<20&&abs(tr.position.x-x)<31){
   cloud.visible=true
   for(let i=0;i<9;i++){
    let a=(i/9+t*1.087)%1
    frame.position.set(1.548-5.31*a,3.012+1.88*a+.088*sin(i+t*4.597),.232*sin(i+t*3.13))
    frame.rotation.set(i+sin(t*.41),i*.28,i+t*.83)
    frame.scale.setScalar(.438*sin(a*PI)**.71);frame.updateMatrix();cloud.setMatrixAt(i,frame.matrix)
   }
   cloud.instanceMatrix.needsUpdate=true
  }else cloud.visible=false
  ducks.position.y=.043+.026*sin(3.22*t)
  swarm.visible=false;dots.visible=false
  let k=0,n=0
  for(let i=-3;i<=3;i++)for(let j=-4;j<=2;j++){
   let a=floor(x/5)+i,b=floor(z/5)+j,phase=rand01(a,b,6.63)*PI*2
   let ax=(a+rand01(a,b,2))*5,az=(b+rand01(a,b,3))*5
   const dx=ax-x,dz=az-z,dist=hypot(dx,dz)
   if(dist>16||az>48)continue
   let q=t*(.86+.06*phase)+phase
   let xx=ax+sin(q)*.82+sin(1.284*q)*.425,zz=az+.613*cos(1.762*q)
   let envelope=min(1,(16-dist)*.27)
   if(dots.visible){
    let y=1.156+.577*sin(q*1.354)
    xyz[n++]=xx;xyz[n++]=y;xyz[n++]=zz
    if(n<xyz.length&&cos(phase+q)>.25){
     xyz[n++]=xx+.37*cos(2*q);xyz[n++]=y+.33*sin(2.38*q);xyz[n++]=zz+.44*sin(q)
    }
   }
   if(!swarm.visible||rand01(a,b,.1)>.26||dist<1.23||az>44||k>=94)continue
   let h=1.094+.292*sin(2.432*q)+.14*cos(2*q)
   let flap=sin(q*17.326)*.846+.503,sz=envelope*(.783+.149*sin(phase))*(1-min(1,dim*1.639))
   let col=tones[floor(rand01(a,b,11.812)*tones.length)]
   for(let d of [-1,1]){
    frame.position.set(xx,h,zz);frame.rotation.set(.222*sin(q),q,d*flap,'YXZ');frame.scale.set(d*sz,d*sz,sz)
    frame.updateMatrix();swarm.setMatrixAt(k,frame.matrix);swarm.setColorAt(k++,col)
   }
  }
  if(swarm.visible){swarm.count=k;swarm.instanceMatrix.needsUpdate=true;if(swarm.instanceColor)swarm.instanceColor.needsUpdate=true}
  if(dots.visible){dots.material.opacity=min(1,1.59*(dim-.16));points.setDrawRange(0,min(count,n/3));points.attributes.position.needsUpdate=true}
 }
}
