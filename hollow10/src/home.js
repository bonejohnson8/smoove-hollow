// The cabin is a cutaway. The four swappable pieces are baked independently so
// previewing a finish never rewrites the player's inventory or rebuilds the room.
import * as T from 'three'
import {box,group,ball,cyl,shadow,lights,bake,gem,rod,label} from './geo.js'
import {petModel} from './rescue.js'
import {actor} from './actors.js'
import {model as projectorModel} from './smith.js'
import {panel,txt} from './ui.js'
import {roomLayout,showroom} from './cabinPhone.js'
const {PI,sin,cos}=Math
const coffee=0x5a3034,wood=0x9d5030,walnut=0x773b30,oak=0xc8763e,maple=0xe99b58,
      cream=0xffecb5,pearl=0xfff4d3,teal=0x268780,green=0x56833f,gold=0xffbb37,honey=0xefaf32,
      ruby=0xc44436,orange=0xe97138,iron=0x383047
const sides=[-1,1]
const catalog=[
 ['Wallpaper',['Honey pine',0],['Seafoam',15],['Wild roses',30],['Starry night',45]],
 ['Quilt',['Cherry pie',0],['Sunny side',15],['Deep water',25],['Patchwork',35]],
 ['Rug',['Woven wool',0],['Fern fronds',20],['Honey bear',25],['Starburst',35]],
 ['Sideboard',['Paperbacks',0],['Stereo',30],['Fish tank',45],['Gold nugget',60]]
]
function disc(p,x,y,z,r,h,c,n=24){return cyl(p,x,y,z,r,r,h,c,n)}
function front(p,x,y,z,r,h,c,n=20){let m=disc(p,x,y,z,r,h,c,n);m.rotation.x=PI/2;return m}
function radial(p,x,y,z,a){const m=group(p,x,y,z);m.rotation.y=a;return m}
function plant(p,x,y,z,s=1){
 const m=group(p,x,y,z);m.scale.setScalar(s)
 cyl(m,0,.454,0,.475,.321,.867,orange,12)
 disc(m,0,.815,0,.526,.188,ruby,12)
 disc(m,0,.911,0,.437,.043,coffee,12)
 for(let i=0;i<11;i++){
  const a=i*2.39,h=1.345+.63*(i%4)/3,d=.56-(i%4)*.108
  let l=radial(m,0,0,0,a)
  rod(l,[0,.875,0],[d,h,0],.024,green)
  ball(l,d,h,0,.218,.542,.122,[green,0x8cb949,0x328266,0x76a640][i%4],8).rotation.z=-d*1.593
 }
}
function books(p,x,y,z,s=1){
 const b=group(p,x,y,z);b.scale.setScalar(s)
 for(let i=0;i<5;i++){
  const h=[.831,1.017,.775,.918,.847][i],color=[ruby,teal,oak,honey,0x538952][i]
  const a=group(b,i*.23,h/2,0)
  if(i===4){a.rotation.z=-.31;a.position.x+=.136}
  box(a,0,0,0,.209,h,.476,color,.029)
  for(const s of sides)box(a,0,.364*h*s,.226,.201,.042,.039,cream)
 }
}
function wall(p,n){
 const colors=[0xf1ba72,0x65c2ae,0xef917e,0x384779],tint=[0xda9350,0x439a93,0xb64d50,0x1c3360]
 // High back wall and matching return wall.
 for(let i=0;i<2;i++){
  const w=i?6.796:10.414,b=radial(p,i?-5.192:0,0,i?0:-3.384,i*PI/2)
  box(b,0,2.206,0,w,4.421,.193,tint[n])
  const count=i?12:18
  for(let k=0;k<count;k++){
   let x=(k+.5-count/2)*w/count
   box(b,x,2.777,.091,w/count-(n===0?.026:n===1?.06:.002),3.177,.077,colors[n])
   if(n===0){
    if(k%2)ball(b,x,1.99+sin(k*5)*.642,.128,.065,.138,.014,maple,6)
   }else if(n===1){
    box(b,x,2.777,.137,.116,3.177,.022,0x8ad3b9)
   }else for(let j=0;j<4;j++){
    if((j+k)%2)continue
    let g=group(b,x,1.687+j*.746,.152)
    if(n===2){
     ball(g,-.103,-.141,0,.13,.056,.018,green,6).rotation.z=-.426
     ball(g,.098,-.144,0,.119,.05,.018,0x537648,6).rotation.z=.425
     for(let q=0;q<4;q++)front(g,.085*cos(q*PI/2),.085*sin(q*PI/2),.013,.092,.024,pearl,6)
     front(g,0,0,.034,.074,.031,0xbd4646,7)
    }else{
     box(g,0,0,0,.143,.143,.028,cream).rotation.z=PI/4
     box(g,0,0,0,.06,.305,.029,cream)
     front(g,.256,.224,0,.035,.034,pearl,6)
    }
   }
  }
 }
}
function shell(p){
 box(p,0,-.334,0,10.947,.494,7.325,coffee,.151)
 box(p,0,-.181,0,10.809,.159,7.19,oak,.061)
 for(let i=0;i<13;i++){
  const z=(i-6)*.532
  let x=-5.24,j=0
  while(x<5.2){
   const w=Math.min(j===0?1.32+i%3*1.152:3.456,5.24-x)
   box(p,x+w*.5,-.077,z,w-.014,.147,.528,[maple,0xd98b4e,0xe79f5b,0xe69352][(i+j*5)%4],.018)
   x+=w;j++
  }
 }
 box(p,0,-.074,3.507,10.797,.201,.221,wood,.045)
 for(let i=0;i<3;i++){
  const w=i?6.98:10.56,b=radial(p,i===1?-5.162:i===2?5.162:0,0,i?0:-3.37,i===1?PI/2:i===2?-PI/2:0)
  box(b,0,.578,0,w,1.149,.285,wood)
  for(let j=0;j<(i?12:18);j++)box(b,(j+.5-(i?6:9))*.579,.625,.158,.518,.884,.068,oak)
  for(let y of [.132,1.138])box(b,0,y,.058,w,.169,.393,walnut,.032)
  box(b,0,1.234,.049,w,.115,.398,maple,.036)
  if(i!==2){
   box(b,0,4.313,.044,w,.268,.369,walnut,.056)
   box(b,0,4.124,.072,w,.095,.317,oak,.029)
  }
 }
 for(let s of sides)for(let i of sides){
  const h=s===1&&i===1?1.398:4.485
  box(p,s*5.136,h/2,i*3.353,.396,h,.385,walnut,.049)
  box(p,s*5.136,h-.092,i*3.353,.455,.188,.463,oak,.035)
 }
}
function windowView(p,night){
 const m=group(p,-.288,2.777,-3.184)
 box(m,0,0,0,3.237,2.534,.211,walnut,.088)
 box(m,0,0,.106,2.934,2.224,.146,cream,.039)
 box(m,0,0,.194,2.737,2.023,.087,night?0x485199:0x6dd3fa)
 front(m,.796,.562,.261,.238,.042,night?pearl:0xffee74)
 if(night)for(let j=0;j<12;j++)front(m,1.177*sin(j*4.19),.532+.318*cos(j*2.184),.242,.03,.015,pearl,6)
 else for(let j=0;j<3;j++)ball(m,-.873+j*.213,.603+.098*(j===1),.252,.283,.131,.023,pearl,8)
 for(let j=0;j<6;j++){
  const h=.77+.313*sin(j*1.41)
  let t=cyl(m,(j-2.5)*.448,-1+h/2,.268,.014,.261,h,[0x327967,0x51a351,0x81b542][j%3],6)
  t.scale.z=.089
 }
 box(m,0,0,.296,.101,2.046,.083,cream)
 box(m,0,.095,.296,2.753,.087,.083,cream)
 box(m,0,-1.211,.183,3.595,.155,.574,maple,.063)
 box(m,0,1.275,.259,3.908,.099,.122,walnut,.044)
 for(let s of sides){
  ball(m,s*1.96,1.275,.259,.133,.133,.133,honey)
  for(let j=0;j<3;j++){
   const c=j===1?0xc44d34:0xe25b38
   box(m,s*(1.448+j*.17),.498,.365+j%2*.079,.274,1.624,.264,c,.116).rotation.z=s*.149
   box(m,s*(1.491+j*.155),-.685,.365+j%2*.079,.275,.915,.285,c,.104).rotation.z=-s*.145
  }
  box(m,s*1.77,-.258,.415,.701,.13,.415,gold,.051)
 }
}
function bed(p){
 const m=group(p,-3.429,0,-.924)
 for(let s of sides){
  box(m,0,.53,s*1.957,2.675,.352,.187,wood,.052)
  for(let j of sides){
   box(m,s*1.157,.603,j*1.944,.209,1.211,.227,walnut,.043)
   ball(m,s*1.157,1.271,j*1.944,.169,.169,.169,maple)
  }
  box(m,s*1.212,.476,0,.189,.406,4.093,wood,.047)
 }
 box(m,0,1.143,-1.965,2.452,1.024,.211,wood,.084)
 box(m,0,1.645,-1.965,2.613,.181,.291,maple,.061)
 box(m,0,.728,0,2.335,.389,3.896,pearl,.172)
 box(m,0,1.082,-1.444,1.895,.329,.81,cream,.148).rotation.x=.216
 box(m,0,.758,1.952,2.343,.607,.189,oak,.063)
 box(m,0,1.049,1.966,2.519,.147,.266,maple,.061)
}
function quilt(p,n){
 const m=group(p,-3.429,0,-.548)
 const [base,c1,c2]=[[0xb33938,0xe4563d,0xfa8260],[0xd68927,0xffbc4a,0xffe39b],[0x304b80,0x328c9a,0x7ed8ca],[0x8a4640,teal,cream]][n]
 box(m,0,.866,0,2.496,.39,2.95,base,.151)
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  const c=n===3?[c1,c2,orange,ruby,maple][(i+j*2)%5]:(i+j)%2?c1:c2
  box(m,(i-2)*.474,1.055,(j-2)*.553,.482,.147,.57,c,.069)
 }
 box(m,0,1.093,-1.189,2.476,.205,.444,pearl,.097)
}
function floorMat(p,n){
 const m=group(p,0,0,1.014)
 m.scale.z=.938
 const [edge,bg,accent]=[[0x176660,0x54b3a1,cream],[0x236949,0x8bbb50,0xdcec74],[0x6c362d,0xe58535,cream],[0x9b363f,0xc7503c,honey]][n]
 disc(m,0,.023,0,2.137,.048,edge,48)
 disc(m,0,.054,0,2.023,.028,accent,48)
 disc(m,0,.074,0,1.954,.028,bg,48)
 for(let i=0;i<26;i++){
  const m1=radial(m,0,.084,0,i*PI/13)
  box(m1,0,0,1.791,.169,.022,.169,n===1?accent:edge).rotation.y=PI/4
  if(n===1&&i%2){
   for(let s of sides)ball(m1,.093*s,0,1.391,.111,.022,.245,edge).rotation.y=s*.518
  }
  if(n===3&&i%2)box(m1,0,0,1.048,.24,.022,.947,accent)
 }
 if(n===2){
  for(let i of sides){
   disc(m,1.564*i,.062,-1.421,.575,.061,edge)
   disc(m,1.564*i,.102,-1.421,.363,.035,cream)
   disc(m,.764*i,.113,.46,.142,.031,iron)
  }
  const snout=disc(m,0,.112,1.064,.517,.026,accent);snout.scale.x=1.3
  disc(m,0,.137,.953,.204,.039,iron)
 }
}
function goldRecord(p){
 // The clock and award share the open wall above the headboard.
 const m=group(p,-3.248,2.936,-3.117)
 box(m,0,0,0,1.414,1.97,.17,coffee,.065)
 box(m,0,0,.068,1.357,1.914,.098,honey,.037)
 box(m,0,0,.106,1.289,1.842,.065,iron,.028)
 const disc=group(m,0,.227,.145)
 disc.scale.setScalar(.902)
 front(disc,0,0,0,.639,.063,coffee,48)
 front(disc,0,0,.032,.618,.041,0xffe686,48)
 // Baked reflections keep the pressed metal distinct from the brass rim
 // in daylight and at night, even on devices without environment maps.
 const grooves=new T.RingGeometry(.196,.588,64,1),pos=grooves.attributes.position
 const tones=[],c=new T.Color(),sheen=new T.Color(0xfff8c4),yellow=new T.Color(0xffcc38)
 for(let i=0;i<pos.count;i++){
  const a=Math.atan2(pos.getY(i),pos.getX(i))
  c.setHex(0xdf770e).lerp(yellow,.49+.49*cos(4*a+.512))
  c.lerp(sheen,Math.abs(cos(a+.794))**16)
  tones.push(c.r,c.g,c.b)
 }
 grooves.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 const face=new T.Mesh(grooves,new T.MeshLambertMaterial({vertexColors:true}))
 face.position.z=.054;disc.add(face)
 for(const r of [.317,.482,.549]){
  const line=new T.Mesh(new T.RingGeometry(r,r+.012,48),new T.MeshLambertMaterial({color:0xca7021}))
  line.position.z=.057;disc.add(line)
 }
 front(disc,0,0,.056,.215,.022,coffee,32)
 front(disc,0,0,.071,.182,.016,ruby,32)
 front(disc,0,0,.082,.069,.012,cream,16)
 front(disc,0,0,.092,.041,.012,iron,12)
 for(let d of sides){
  const star=group(disc,.436*d,.387*d,.07)
  for(let n=0;n<2;n++)gem(star,0,0,0,.043,.126,.017,pearl).rotation.z=PI*n*.5
  if(d<0)star.scale.setScalar(.666)
 }
 box(m,0,-.621,.15,1.125,.429,.068,honey,.028)
 box(m,0,-.619,.18,1.079,.378,.026,0xffdf83)
 for(let d of sides)front(m,.461*d,-.625,.198,.031,.014,walnut,8)
 label(m,'88.7',0,-.615,.203,.813,.408,'#472834')
}
function furniture(p,hour,premiere,mastered){
 const dresser=group(p,3.012,0,-2.307)
 for(let s of sides)for(let t of sides)box(dresser,1.353*s,.169,t*.493,.17,.347,.17,walnut)
 box(dresser,0,.735,0,3.303,1.077,1.307,walnut,.091)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  box(dresser,i*1.585-.792,.497+j*.504,.667,1.479,.456,.153,oak,.051)
  ball(dresser,i*1.585-.792,.497+j*.504,.795,.094,.089,.083,honey)
 }
 box(dresser,0,1.274,0,3.462,.162,1.431,maple,.061)
 const side=group(p,-1.477,0,-2.211)
 box(side,0,.573,0,1.107,1.104,1.092,wood,.062)
 box(side,0,.712,.53,.964,.441,.113,maple,.041)
 ball(side,0,.694,.658,.092,.092,.091,gold)
 box(side,0,1.131,0,1.196,.113,1.161,oak,.061)
 disc(side,0,1.25,0,.254,.139,walnut)
 disc(side,0,1.631,0,.066,.757,wood)
 cyl(side,0,1.975,0,.264,.473,.589,gold,12)
 disc(side,0,2.269,0,.252,.029,cream)
 disc(side,0,1.687,0,.464,.098,cream)
 const chair=radial(p,3.539,0,.25,-.613)
 for(let s of sides){
  for(let j of sides)box(chair,s*.755,.235,j*.612,.189,.472,.201,walnut)
  box(chair,.884*s,.897,0,.403,.982,1.787,0x9d3930,.193)
  box(chair,.884*s,1.285,0,.41,.363,1.812,0xe56339,.172)
 }
 box(chair,0,.634,0,1.812,.473,1.562,0x98322a,.185)
 box(chair,0,.906,0,1.437,.364,1.437,0xfa8853,.171)
 box(chair,0,1.382,-.728,1.788,1.387,.512,0xe35a37,.235).rotation.x=-.156
 for(let s of sides)front(chair,s*.355,1.734,-.507,.083,.067,ruby,8)
 box(chair,-.215,1.355,-.15,.881,.792,.298,gold,.146).rotation.set(-.32,0,.301)
 const table=group(p,premiere?3.137:2.945,0,2.305)
 for(let i=0;i<3;i++){
  const a=i*PI*2/3
  rod(table,[.451*sin(a),0,.451*cos(a)],[.326*sin(a),.671,.326*cos(a)],.069,walnut)
 }
 const radius=premiere?.962:.679
 disc(table,0,.686,0,radius-.031,.157,wood)
 disc(table,0,.779,0,radius,.099,maple)
 const mug=group(table,premiere?.659:0,0,premiere?.172:0)
 disc(mug,0,.871,0,.321,.052,cream)
 disc(mug,0,1.058,0,.18,.334,teal)
 disc(mug,0,1.232,0,.151,.024,coffee)
 front(mug,.196,1.075,0,.112,.07,teal)
 front(mug,.196,1.075,0,.072,.076,maple)
 plant(p,-4.014,0,2.368,.963)
 // Forest prints
 for(let i of [-1,1]){
  const g=group(p,3.166+.782*i,3.261,-3.171)
  box(g,0,0,0,1.378,1.411,.161,walnut,.061)
  box(g,0,0,.087,1.178,1.211,.068,pearl)
  box(g,0,0,.132,1.023,1.054,.032,i===1?0x39a59f:0xf9974c)
  front(g,.233,.268,.177,.131,.042,i===1?0xffdd5a:pearl)
  for(let i=-1;i<=1;i++){
   const h=.629+.287*(i===0)
   const m=cyl(g,i*.353,-.528+h/2,.234,.012,.22,h,[0x34785c,0x155b52,0x639345][i+1],6)
   m.scale.z=.215
  }
 }
 const w=group(p,mastered?-4.446:-3.765,3.125,-3.095)
 if(mastered){
  w.position.y=3.041
  w.scale.setScalar(.673)
  goldRecord(p)
 }
 front(w,0,0,0,.617,.223,walnut,28)
 front(w,0,0,.119,.534,.113,cream,28)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  box(w,.441*cos(a),.441*sin(a),.178,.086,.028,.034,coffee).rotation.z=a
 }
 const hourAngle=hour*PI/6,minuteAngle=hour*PI*2
 rod(w,[.282*sin(hourAngle),.282*cos(hourAngle),.196],[0,0,.196],.037,coffee)
 rod(w,[.362*sin(minuteAngle),.362*cos(minuteAngle),.196],[0,0,.196],.026,coffee)
 front(w,0,0,.212,.064,.032,ruby,8)
}
function ornament(p,n){
 const m=group(p,3.012,1.363,-2.295)
 if(n===0){
  books(m,-1.346,0,0,.942)
  plant(m,.872,0,0,.595)
  for(let i=0;i<3;i++){
   let b=radial(m,.129,.1+i*.15,.181,.085*i)
   box(b,0,0,0,.646,.145,.738,[teal,ruby,green][i],.038)
   box(b,0,0,.019,.642,.079,.74,cream)
  }
 }else if(n===1){
  box(m,0,.511,0,2.891,1.022,.889,coffee,.169)
  box(m,0,.514,.433,2.631,.889,.121,oak,.053)
  for(let i of sides){
   front(m,.915*i,.506,.499,.355,.136,iron)
   front(m,.915*i,.506,.573,.235,.074,0x5b4655)
   front(m,.915*i,.506,.616,.11,.051,iron)
   front(m,i*.283,.327,.526,.133,.174,cream)
  }
  box(m,0,.714,.509,.939,.257,.069,teal)
  for(let j=0;j<6;j++)box(m,(j-2.5)*.144,.701,.55,.063,.145,.032,j===4?gold:cream)
  rod(m,[-.623,.936,0],[-1.344,1.61,0],.029,iron)
  ball(m,-1.344,1.61,0,.065,.066,.066,honey)
 }else if(n===2){
  box(m,0,.672,0,2.581,1.231,.746,0x458db7,.07)
  box(m,0,.601,.383,2.387,.998,.067,0x57d5d3,.031)
  for(let i of sides)box(m,0,.682+.548*i,0,2.772,.203,.889,iron,.066)
  for(let j=-4;j<=4;j++){
   ball(m,.244*j,.244,.424,.194,.116,.08,j%2?0xe7ae64:cream,8)
   if(Math.abs(j)>2)ball(m,.234*j,.456,.448,.088,.193+.133*(j%2===0),.079,green,8).rotation.z=j*.093
  }
  for(let i=0;i<2;i++){
   const g=group(m,-.436+.721*i,.839-i*.237,.469)
   let c=i===1?orange:gold
   ball(g,0,0,0,.246,.137,.094,c)
   for(let j of sides)ball(g,.236,j*.056,0,.119,.052,.039,c,7).rotation.z=j*.521
   front(g,-.117,.035,.094,.036,.014,iron,8)
   if(i===0)g.scale.x=-1
   bake(g)
   g.children.forEach(o=>o.userData.dynamic=true)
  }
  p.swimmers=m.children.filter(o=>o.isGroup)
  for(let j=0;j<4;j++)front(m,.925+.089*sin(j*2),.532+j*.15,.466,.046,.047,pearl,8)
 }else{
  box(m,0,.142,0,1.691,.251,.957,walnut,.083)
  box(m,0,.306,0,1.433,.175,.721,coffee,.043)
  box(m,0,.168,.479,.745,.163,.029,honey)
  gem(m,0,.871,0,.674,.623,.558,gold).rotation.z=.398
  gem(m,.452,.61,.044,.348,.377,.383,honey)
  gem(m,-.412,.734,.039,.444,.518,.401,0xffdc5b)
 }
}
const ink='#472b34',milk='#fff6d6',butter='#ffd35d',mint='#36ad91',brown='#805047'
function backdrop(scene,layout=null,night=false){
 const cv=document.createElement('canvas');cv.width=layout?720:1280;cv.height=layout?layout.H:720
 const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,layout?layout.top:720)
 g.addColorStop(0,night?'#282748':'#225858');g.addColorStop(1,night?'#53538c':'#57a682')
 c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height)
 c.fillStyle='#fff7bc19'
 for(let j=0;j<cv.height/42;j++)for(let i=0;i<cv.width/48;i++){
  c.beginPath();c.arc(i*48+24*(j%2),j*42,3,0,PI*2);c.fill()
 }
 if(layout){
  const {cy,scale}=layout
  c.save();c.translate(360,cy+2.85*scale);c.scale(scale,scale*.25)
  const shadow=c.createRadialGradient(0,0,0,0,0,6.1)
  shadow.addColorStop(0,'#1d122ca1');shadow.addColorStop(1,'#1d122c00')
  c.fillStyle=shadow;c.fillRect(-7,-7,14,14);c.restore()
 }
 scene.background?.dispose()
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 scene.background=t
}
const rowY=i=>163+i*67
function arrow(c,x,y,s){
 c.beginPath();c.moveTo(x+s*6,y);c.lineTo(x-s*4,y-9);c.lineTo(x-s*4,y+9);c.closePath()
 c.fillStyle=ink;c.fill()
}
function sparkle(c,x,y,r){
 c.fillStyle='#ffefab';c.beginPath()
 for(let j=0;j<8;j++){const a=j*PI/4,d=j%2?r*.323:r;c.lineTo(x+d*cos(a),y+d*sin(a))}
 c.fill()
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-436/64,844/64,348/64,-372/64,.1,100)
 camera.position.set(3.612,12.033,18.822);camera.lookAt(0,1.956,0)
 backdrop(scene);const {sky,sun}=lights(scene)
 const state=ctx.state,h=state.home??={}
 const night=state.hour>=19||state.hour<6
 if(night){
  sky.color.setHex(0xb8c7ff)
  sun.intensity=1.036
  sun.color.setHex(0xffc27b)
 }
 if(!Array.isArray(h.owned))h.owned=[]
 if(!Array.isArray(h.active))h.active=[0,0,0,0]
 for(let i=0;i<4;i++)if(!Number.isInteger(h.active[i])||h.active[i]<0||h.active[i]>3)h.active[i]=0
 const base=group(scene),premiere=!!state.show?.premiere,rows=premiere?7:6
 shell(base);windowView(base,night);bed(base)
 furniture(base,state.hour,premiere,state.broadcast?.vinyl?.mask===255);bake(base)
 for(const [x,z,w,d] of [[-3.42,-.95,2.186,3.132],[-1.45,-2.196,1.151,1.096],[3.012,-2.28,2.724,1.435],[3.49,.462,1.739,1.671],[2.911,2.321,.964,.796],[-4.013,2.373,.977,.967]])shadow(scene,x,z,w,d,.48)
 const slots=[wall,quilt,floorMat,ornament].map(fn=>[0,1,2,3].map(n=>{
  let p=group(scene);fn(p,n);bake(p);p.visible=false;return p
 }))
 const steam=group(scene,premiere?3.796:2.945,1.261,premiere?2.477:2.305)
 const wisps=[0,1,2,3].map(()=>ball(steam,0,0,0,.035,.035,.035,pearl,6))
 const projector=premiere?projectorModel(state.show.style):null
 const lens=new T.Vector3()
 if(projector){
  projector.scale.setScalar(.595)
  projector.position.set(2.851,.827,2.339)
  projector.rotation.set(-.118,.08,0)
  scene.add(projector)
  shadow(scene,2.851,2.339,.736,.548,.59,.834)
  camera.updateMatrixWorld()
  lens.set(2.851,1.489,2.339).project(camera)
  lens.set((lens.x+1)*640,(1-lens.y)*360,0)
 }
 const residents=(state.pets?.owned||[]).map((id,i)=>{
  const pet=petModel(id),[x,z]=[[1.38,1.36],[-1.246,1.186],[.143,2.115],premiere?[1.23,-.952]:[1.922,-.42]][i]
  scene.add(pet);pet.position.set(x,.16,z);pet.rotation.y=-.39*x;shadow(scene,x,z,.67,.43,.5,.166)
  return pet
 })
 const hero=actor('theo');hero.position.set(.04,.112,.468);scene.add(hero)
 const shade=shadow(scene,.016,.528,1.092,.783,.47,.163)
 const lamp=new T.PointLight(0xffb338,night?5.8:3.465,4.32)
 lamp.position.set(-1.477,1.826,-1.675);scene.add(lamp)
 let row=0,trial=h.active.slice(),spark=0,message='',timer=0,sleep=0,done=false
 function sync(){
  slots.forEach((set,i)=>set.forEach((m,k)=>m.visible=trial[i]===k))
 }
 function select(i){
  if(row===i)return
  row=i;trial=h.active.slice();timer=0;sync()
  ctx.tone(498,.058,'sine',.033,588)
 }
 function change(dir){
  if(row>=4){select(4+(row-4+dir+rows-4)%(rows-4));return}
  trial[row]=(trial[row]+dir+4)%4;timer=0;sync();ctx.tone(621,.08,'sine',.05,815)
 }
 function owned(){return trial[row]===0||h.owned.includes(row*4+trial[row])}
 function exit(){
  if(done)return
  done=true;ctx.exit()
 }
 function apply(){
  if(row===6){watch();return}
  if(row===5){exit();return}
  if(row===4){
   sleep=.001
   for(let i=0;i<3;i++)ctx.tone([521,398,297][i],.32,'sine',.07,undefined,i*.168)
   return
  }
  if(trial[row]===h.active[row]){change(1);return}
  if(!owned()){
   const price=catalog[row][trial[row]+1][1]
   if(price>state.money){
    message='Need '+(price-state.money)+' more scrip';timer=1.55
    ctx.tone(195,.18,'triangle',.063,121);return
   }
   state.money-=price;h.owned.push(row*4+trial[row])
  }
  h.active[row]=trial[row]
  timer=1.047;message='Looking good!';spark=.85
  ctx.save()
  for(let i=0;i<3;i++)ctx.tone([664,831,988][i],.143,'sine',.062,undefined,i*.08)
 }
 function watch(){
  if(!projector||done||sleep)return
  done=true
  ctx.homeCinema()
 }
 function update(dt){
  if(done)return
  spark=Math.max(0,spark-dt);timer=Math.max(0,timer-dt)
  const t=ctx.time
  if(projector){
   projector.tick(t)
   projector.rotation.y=.112+.167*sin(t*.986)
  }
  if(trial[3]===2)slots[3][2].swimmers.forEach((f,i)=>{
   f.position.x=-.392+.724*i+.185*sin(i*PI+t*1.68)
   f.position.y=.826-.222*i+.057*sin(i*2.134+t*1.926)
   f.rotation.y=.242*sin(t*8+i)
  })
  for(let i=0;i<wisps.length;i++){
   let u=(t*.591+.25*i)%1
   wisps[i].position.set(.048*cos(t*2+3*u),.463*u,0)
   wisps[i].scale.setScalar(.043*sin(u*PI))
  }
  residents.forEach((p,i)=>p.tick(t+i,0))
  hero.tick(t,0,0,spark/.85)
  hero.position.y=.112+.354*sin(spark/.85*PI)
  hero.rotation.y=.039+.173*sin(t*.81)+.068*row+PI*(1-cos(PI*spark/.85))
  shade.scale.x=2.11-spark*.221
  if(sleep>0){
   sleep+=dt
   if(sleep>=1.21){
    state.day++;state.hour=8;ctx.save();exit()
   }
   return
  }
  if(ctx.hit('Escape')){exit();return}
  if(projector&&ctx.hit('KeyC')){watch();return}
  const {x,y,hit}=ctx.pointer
  // Mouse-down also generates Space. Consume the pointer before key shortcuts.
  if(hit&&!ctx.portrait){
   if(Math.hypot((x-432)/.88,y-391)<77){
    spark=.85
    ctx.tone(314,.147,'triangle',.054,597)
    return
   }
   if(y>=635&&y<=701&&x>=235&&x<=813){
    if(x<=544){select(4);apply()}
    else if(x>=565)exit()
    return
   }
   if(x>=866&&x<=1252){
    for(let i=0;i<4;i++)if(Math.abs(y-rowY(i))<=31){
     const selected=row===i;select(i)
     if(x<=930)change(-1)
     else if(x>=1189||selected)change(1)
     return
    }
    if(y>=404&&y<=474){if(row<4)apply();else select(0);return}
   }
   if(!ctx.touch)return
  }
  if(ctx.hit('KeyW'))select((row+rows-1)%rows)
  else if(ctx.hit('KeyS'))select((row+1)%rows)
  else if(ctx.hit('KeyA'))change(-1)
  else if(ctx.hit('KeyD'))change(1)
  else if(ctx.hit('Space'))apply()
 }
 function draw(c){
  const touch=ctx.touch
  panel(c,98,15,292,56,ink,butter,22,3)
  txt(c,'Theo’s cabin',244,44,38,milk)
  panel(c,403,18,144,50,butter,ink,21,3)
  txt(c,'Day '+state.day,475,44,28,ink)
  panel(c,890,15,282,56,ink,butter,22,3)
  txt(c,state.money+' scrip',1031,44,34,butter)
  panel(c,861,91,396,394,'#f9d294',ink,24,5)
  panel(c,938,76,246,53,'#b45c36',ink,18,4)
  txt(c,'Redecorate',1061,103,33,milk)
  for(let i=0;i<4;i++){
   const y=rowY(i),focus=i===row,peek=trial[i]!==h.active[i]
   panel(c,876,y-27,366,55,focus?butter:milk,focus?ink:'#bb8259',16,focus?4:2)
   arrow(c,903,y,-1);arrow(c,1215,y,1)
   txt(c,catalog[i][0],930,y,21,brown,'left','Body')
   txt(c,catalog[i][trial[i]+1][0],1187,y,24,peek?'#a5362d':ink,'right')
  }
  const custom=row<4,chosen=custom&&trial[row]===h.active[row]
  let text=custom?(chosen?'Preview next':owned()?'Use this style':'Buy for '+catalog[row][trial[row]+1][1]+' scrip'):'Redecorate'
  panel(c,881,405,356,61,!custom?'#ac795b':timer&&message.startsWith('Need')?'#cc5537':mint,ink,18,4)
  txt(c,timer>0?message:text,1059,436,29,milk,'center','Fat',3,'#744430')
  if(!touch){
   panel(c,877,506,369,123,ink,'#eda451',19,3)
   txt(c,'W / S   Pick a row',1061,530,23,milk)
   txt(c,'A / D   Preview',1061,564,23,milk)
   txt(c,'Space   Select     Esc   Leave',1061,598,23,butter)
  }
  panel(c,237,636,306,61,row===4?butter:milk,ink,22,4)
  txt(c,'Sleep until 8 AM',390,666,32,ink)
  panel(c,566,636,243,61,row===5?butter:milk,ink,22,4)
  txt(c,'Back outside',687,666,32,ink)
  if(projector){
   const hover=ctx.button(832,636,246,61,watch)
   const peek=ctx.button(lens.x-42,lens.y-46,84,91,watch)
   const lit=peek||hover||row===6
   panel(c,832,636,246,61,lit?butter:mint,ink,22,4)
   panel(c,846,648,38,35,milk,ink,11,3)
   if(touch)arrow(c,866,666,1)
   else txt(c,'C',865,666,25,ink)
   txt(c,'Home cinema',976,666,28,lit?ink:milk)
   if(lit)sparkle(c,lens.x+30,lens.y-44,12+3*sin(ctx.time*5))
  }
  if(spark>0)for(let i=0;i<14;i++){
   let a=i*2.394,r=142-78*spark
   sparkle(c,431+cos(a)*r,393+sin(a)*r-55*(1-spark),spark*14)
  }
  if(sleep){
   c.save();c.globalAlpha=Math.min(1,sleep*2.5);c.fillStyle='#23344e';c.fillRect(0,0,1280,720)
   for(let i=0;i<28;i++)sparkle(c,(i*441)%1278,(i*151)%718,5+3*sin(i+sleep*5))
   txt(c,'Sweet dreams',640,346,68,milk,'center','Fat',8,ink)
   txt(c,'Day '+(state.day+1)+'   •   8 AM',640,417,34,butter)
   c.restore()
  }
 }
 let layout=null
 const portrait={
  layout(W,H){
   if(!ctx.portrait){
    if(!layout)return
    layout=null;camera.left=-436/64;camera.right=844/64;camera.top=348/64;camera.bottom=-372/64
   }else{
    if(layout?.H===H)return
    layout=roomLayout(H)
    camera.left=-360/layout.scale;camera.right=-camera.left
    camera.top=layout.cy/layout.scale;camera.bottom=(layout.cy-H)/layout.scale
   }
   backdrop(scene,layout,!!layout&&night)
   camera.updateProjectionMatrix()
  },
  draw(c,tap){
   showroom(c,tap,ctx,{layout,row,trial,active:h.active,catalog,projector,select,apply,watch,spark,sleep,timer,message,
    rest(){if(!sleep&&!done){select(4);apply()}},
    preview(i,j){select(i);change(j-trial[i])},
    wave(){spark=.85;ctx.tone(314,.147,'triangle',.054,597)}})
  }
 }
 sync()
 return {scene,camera,draw,update,portrait,leave(){scene.background.dispose()}}
}
