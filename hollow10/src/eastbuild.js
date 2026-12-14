// The six little high streets and public buildings of Copper Falls.
// Local +Z faces the road. The terrain layer batches the static geometry.
import * as T from 'three'
import {group,box,ball,gem,cyl,rod,mat} from './geo.js'
const {PI,sin,cos,hypot,atan2}=Math
const both=[-1,1], ink=0x432937, plum=0x643344, cedar=0xab5432, wood=0x7b4030, log=0xd38243, maple=0xf4ac4b
const sun=0xffc547, vanilla=0xffefb7, butter=0xffdd85, white=0xfff3da, poppy=0xed4037, red=0xaf2734, dark=0x302433
const blue=0x274965, jade=0x158884, mint=0x71e2c9, concrete=0x78666a, zinc=0x96b0aa, charcoal=0x44394a
const tile=0x415777, brass=0xeda443
function disk(p,x,y,z,r,h,c,n=16){
 const q=cyl(p,x,y,z,r,r,h,c,n)
 q.rotation.x=PI/2
 return q
}
function beam(p,x,y,u,v,z,h,d,c,b=0){
 const q=box(p,(x+u)/2,(y+v)/2,z,hypot(u-x,v-y),h,d,c,b)
 q.rotation.z=atan2(v-y,u-x)
 return q
}
function prism(p,xy,z,depth,c){
 const s=new T.Shape()
 s.moveTo(xy[0],xy[1])
 for(let i=2;i<xy.length;i+=2)s.lineTo(xy[i],xy[i+1])
 s.closePath()
 const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),mat(c))
 m.position.z=z-depth/2;p.add(m);return m
}
function sign(p,word,x,y,z,w,h,body,edge,fg='#fff4c9'){
 const g=group(p,x,y,z)
 g.rotation.x=-.314
 box(g,0,-.04,-.085,w+.22,h+.235,.234,ink,.114)
 box(g,0,0,.025,w+.164,h+.151,.164,edge,.081)
 box(g,0,0,.108,w,h,.103,body,.051)
 for(let s of both)disk(g,s*(w/2-.133),0,.17,.052,.051,edge,8)
 const cv=document.createElement('canvas'), c=cv.getContext('2d')
 cv.width=768;cv.height=Math.round(768*(h-.093)/(w-.495))
 c.fillStyle=fg;c.font="178px Fat, sans-serif"
 const fit=Math.min(752/c.measureText(word).width,cv.height/146)
 c.scale(fit,cv.height/173);c.textAlign='center';c.textBaseline='alphabetic'
 c.fillText(word,384/fit,150)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(w-.495,h-.093),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 face.position.z=.173;g.add(face)
}
function steps(p,col=concrete,w=2.39){
 for(let i=0;i<3;i++){
  box(p,0,.081+i*.157,2.61-i*.182,w-.255*i,.166,.883,col,.038)
  box(p,0,.148+i*.157,3.039-i*.182,w-.259*i,.045,.028,0xffffff)
 }
}
function pane(p,x,y,z,w,h,trim,hi=vanilla,glass=0xffbf56,lattice=false){
 let g=group(p,x,y,z)
 box(g,0,0,.03,w+.148,h+.147,.13,trim,.052)
 box(g,0,0,.106,w,h,.131,hi,.035)
 box(g,0,0,.179,w-.152,h-.156,.058,glass)
 box(g,0,-h*.5,.147,w+.191,.132,.294,trim,.05)
 box(g,0,0,.214,.055,h-.12,.041,trim)
 if(lattice){
  for(let j=-1;j<=1;j++)box(g,0,j*h*.215,.219,w-.085,.045,.045,trim)
  for(let i of both)box(g,i*w*.224,0,.221,.044,h-.111,.039,trim)
 }else{
  box(g,0,.125*h,.21,w-.12,.067,.051,trim)
  for(let i of both)box(g,i*w*.215,h*.299,.223,w*.313,.082,.028,0xfff2ab)
 }
 return g
}
function sides(p,c,b,trim,lo=concrete,tall=3.2){
 box(p,0,.236,0,6.428,.469,4.63,lo,.07)
 box(p,0,(tall+.45)/2,0,6.171,tall-.45,4.356,c)
 for(const i of both){
  for(let j of both){
   box(p,3.015*i,(tall+.45)/2,2.13*j,.245,tall-.45,.19,b)
   pane(p,3.10*i,1.896,1.03*j,1.276,1.453,b,trim).rotation.y=PI*.5*i
  }
  box(p,0,i<0?.59:tall-.096,0,6.354,.187,4.512,b)
 }
}
function door(p,c,b=vanilla,z=2.283){
 const g=group(p,0,1.582,z)
 box(g,0,0,-.075,1.82,2.515,.244,ink,.08)
 box(g,0,0,.046,1.682,2.437,.167,b,.059)
 box(g,0,.014,.137,1.461,2.235,.127,c,.058)
 box(g,0,.303,.213,1.219,1.292,.082,ink,.039)
 box(g,0,.304,.261,1.11,1.197,.046,0xffbb56)
 for(let i of both){
  box(g,.293*i,.685,.294,.432,.12,.028,vanilla)
  box(g,.364*i,-.765,.214,.438,.283,.074,b,.033)
  rod(g,[.153*i,-.067,.321],[.153*i,-.535,.321],.05,ink)
 }
 box(g,0,.021,.313,.064,2.135,.039,c)
}
function lantern(p,x,y,z,c=poppy,sz=1){
 let g=group(p,x,y,z);g.scale.setScalar(sz)
 ball(g,0,0,0,.278,.427,.283,c,10)
 for(let i of both){
  cyl(g,0,.38*i,0,.166,.16,.103,ink)
  cyl(g,0,.251*i,0,.242,.24,.037,vanilla)
 }
 ball(g,-.101,.14,.229,.043,.062,.052,vanilla,6)
 cyl(g,0,-.491,0,.021,.045,.16,sun)
}
function star(p,x,y,z,r,c){
 const pts=[]
 for(let j=0;j<10;j++){
  let a=PI*.5+j*PI/5,m=j%2?r*.464:r
  pts.push(x+cos(a)*m,y+sin(a)*m)
 }
 prism(p,pts,z,.066,c)
}

function diner(p){
 // An enamel counter wrapped in chrome, with the county's biggest cheeseburger.
 const teal=0x38bcb0, chrome=0xb7d9cc
 box(p,0,1.516,0,6.298,3.024,4.375,teal,.34)
 for(let [y,h,c] of [[.163,.307,ink],[.347,.112,chrome],[.479,.162,poppy],[.96,.112,white],[1.061,.118,red],[2.727,.125,poppy],[2.954,.31,red]])
  box(p,0,y,0,6.433,h,4.469,c,h*.47)
 for(let i=-9;i<=9;i++)for(let j=0;j<2;j++)box(p,i*.313,.656+.157*j,2.218,.311,.159,.094,(j+i)%2?white:charcoal)
 steps(p,chrome)
 door(p,poppy,white,2.21)
 for(let s of both){
  pane(p,s*1.966,1.912,2.19,1.881,1.487,ink,chrome)
  box(p,s*1.964,1.129,2.5,2.139,.144,.437,poppy,.061)
  pane(p,s*3.156,1.911,0,3.55,1.427,ink,chrome).rotation.y=s*PI*.5
  for(let j of both){
   let x=s*1.96+j*.565
   cyl(p,x,.111,2.72,.197,.278,.176,ink)
   cyl(p,x,.398,2.72,.085,.102,.575,chrome)
   cyl(p,x,.723,2.72,.274,.266,.114,ink)
   cyl(p,x,.817,2.72,.283,.29,.147,poppy,14)
  }
 }
 for(let [y,w,h,d,c] of [[3.108,6.834,.295,5.367,ink],[3.273,6.962,.201,5.484,poppy],[3.449,6.88,.137,5.429,white],[3.54,6.651,.142,5.302,teal],[3.64,6.395,.089,5.047,chrome]]){
  box(p,0,y,0,w,h,d,c,h*.42)
 }
 for(let s of both){
  for(let i=0;i<4;i++)disk(p,(2.36+i*.316)*s,3.171,2.718,.096,.132,vanilla,9)
  let fin=group(p,s*2.667,3.685,1.236)
  for(let i=0;i<3;i++){
   box(fin,-s*.156*i,.149+.246*i,0,1.278-i*.246,.138,.236,poppy,.055)
   box(fin,-s*.156*i,.188+.246*i,.114,1.244-i*.246,.053,.031,vanilla)
  }
 }
 sign(p,'DINER',0,3.422,2.783,4.277,1.11,red,vanilla,'#fff5d4')
 for(let i of both){
  let x=i*2.394
  box(p,x,3.871,-1.393,.756,.351,.694,zinc,.052)
  for(let j=-1;j<=1;j++)box(p,x,4.052,-1.396+j*.186,.599,.052,.067,blue)
  box(p,i*2.664,3.94,1.149,.103,.589,.106,red)
 }
 let g=group(p,0,4.694,.421)
 g.rotation.x=-.262;g.rotation.z=-.099;g.scale.setScalar(1.15)
 ball(g,0,-.538,0,1.251,.346,1.221,log,24)
 cyl(g,0,-.42,0,1.254,1.232,.216,0xffb453,24)
 for(let i=0;i<13;i++)ball(g,1.035*cos(i*.483),-.285+.054*sin(i*3),1.035*sin(i*.483),.337,.129,.338,i%2?0x96bf37:0x66a93c,9)
 cyl(g,0,-.129,0,1.265,1.243,.263,0x7f392d,24)
 cyl(g,0,.035,0,1.317,1.327,.089,0xffbc12,14)
 for(let i=0;i<6;i++){
  let q=group(g);q.rotation.y=i*PI/3+.27
  prism(q,[-.394,.061,0,-.167,.394,.061],1.263,.037,0xffc01c)
 }
 cyl(g,0,.149,0,1.235,1.253,.135,poppy,22)
 ball(g,0,.322,0,1.32,.603,1.312,0xed8c2d,24)
 cyl(g,0,.236,0,1.322,1.31,.131,0xffa744,22)
 for(let j=0;j<23;j++){
  let a=j*2.39,d=Math.sqrt(j/26)
  ball(g,d*1.28*sin(a),.329+.614*Math.sqrt(1-d*d),d*1.28*cos(a),.096,.031,.051,vanilla,6).rotation.y=a*.67
 }
}

function cart(p){
 // A timber trestle frames the loading bay. The car on top sits on a descending rail.
 const orange=0xe67c23, navy=0x26354d, iron=0x606479
 box(p,0,.154,0,6.391,.305,4.62,concrete,.071)
 box(p,0,1.742,-.223,6.18,3.049,4.18,wood,.064)
 for(let j=0;j<10;j++)box(p,0,.465+.319*j,0,6.17,.305,4.068,j%2?0xa95531:0xb96037)
 box(p,0,1.656,2.042,3.362,2.932,.091,dark,.045)
 for(let s of both){
  for(let i=0;i<3;i++){
   let z=i===0?2.115:i===1?0:-2.148
   box(p,2.951*s,1.866,z,.373,3.591,.363,log,.046)
   box(p,2.951*s,.448,z,.442,.661,.436,iron)
  }
  beam(p,s*3.141,.432,s*2.679,3.491,2.433,.206,.24,wood)
  beam(p,s*1.751,.29,s*2.973,2.95,2.24,.185,.211,maple)
  beam(p,s*2.975,.29,s*1.751,2.95,2.24,.185,.211,maple)
  for(let x of [1.648,3.012]){
   box(p,s*x,1.736,2.352,.264,3.181,.288,log,.026)
   for(let y of [.571,2.895]){
    box(p,s*x,y,2.369,.324,.293,.303,iron)
    disk(p,s*x,y,2.548,.061,.077,butter,8)
   }
  }
  let a=group(p,s*2.347,2.284,2.53)
  box(a,0,0,0,.514,.832,.279,navy,.069)
  for(let j of [-1,0,1])disk(a,0,j*.242,.164,.096,.052,[0x74ecb2,sun,poppy][j+1],9)
  beam(p,1.482*s,2.14,.839*s,2.922,2.309,.319,.302,wood)
  rod(p,[s*2.339,3.579,.735],[s*2.339,5.338,.735],.076,navy)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(p,s*(2.46+.252*i),5.101-j*.223,.758+.076*sin(i*1.51),.256,.229,.103,(j+i)%2?navy:white)
  ball(p,s*2.339,5.329,.735,.122,.119,.123,sun)
 }
 for(let j=0;j<6;j++)box(p,0,.266,1.946+.192*j,2.788,.152,.144,cedar)
 for(let s of both)box(p,s*.837,.357,2.478,.167,.146,1.24,zinc,.036)
 box(p,0,3.184,0,6.701,.481,5.054,navy,.065)
 box(p,0,3.448,0,6.78,.162,5.196,orange,.047)
 for(let j=-4;j<=4;j++)box(p,0,3.565,j*.541,6.435,.102,.512,j%2?log:0xd67c35)
 for(let i of both){
  box(p,i*3.127,3.618,0,.197,.222,4.926,wood)
  for(let j of [-1,0,1])cyl(p,i*3.127,3.756,2.052*j,.063,.08,.081,zinc,7)
  for(let j of both){
   const g=group(p,i*3.118,1.581,j*1.048)
   g.rotation.y=i*PI/2
   beam(g,-.899,-.931,.876,1.317,.081,.173,.113,cedar)
   beam(g,.899,-.931,-.876,1.317,.081,.173,.113,cedar)
  }
 }
 for(let i=-9;i<=9;i++)box(p,i*.343,3.205,2.568,.197,.369,.077,sun).rotation.z=-.42
 sign(p,'CART RUN',0,3.343,2.686,4.231,1.061,navy,sun)
 let g=group(p,0,3.848,.507)
 g.rotation.z=-.126
 box(g,0,.075,0,3.27,.127,1.447,navy)
 for(let i of both)box(g,i*.981,-.077,0,.254,.576,1.093,navy)
 for(let s of both)box(g,0,.173,s*.669,3.31,.127,.141,zinc)
 prism(g,[-1.358,1.442,-.97,.597,.97,.597,1.358,1.442],0,1.429,poppy)
 box(g,0,.56,0,2.15,.194,1.468,ink,.079)
 box(g,0,1.44,0,2.857,.192,1.555,navy,.085)
 for(let s of both){
  disk(g,s*.763,.483,.718,.295,.264,ink)
  disk(g,s*.763,.483,.865,.162,.081,zinc)
  disk(g,s*.763,.483,.927,.069,.085,ink,8)
  beam(g,s*.793,.641,s*1.068,1.407,.742,.121,.087,sun)
 }
 star(g,0,1.026,.739,.361,vanilla)
 for(let i=-2;i<=2;i++){
  gem(g,i*.437,1.524,.146,.414,.3+.129*cos(i*1.63),.432,charcoal)
  gem(g,i*.459,1.522,-.339,.34,.421-.105*sin(i*3.71),.28,navy)
 }
}

function geode(p,x,y,z,tone,hi){
 const q=group(p,x,y,z)
 for(let i of [-1,0,1]){
  let g=group(q,.235*i,.16,Math.abs(i)*.066)
  g.rotation.z=-.414*i
  const h=i===0?1.034:.477+.159*(i+1)
  cyl(g,0,h*.437,0,.235,.158,h,tone,5)
  cyl(g,0,h+.096,0,.004,.235,.314,hi,5)
 }
 gem(q,0,.236,.147,.34,.241,.341,zinc)
 for(let i of both)gem(q,.464*i,.138,.127,.224,.15,.241,charcoal)
}
function hall(p){
 const sand=0xeeba77, ochre=0xc78045, green=0x115762
 sides(p,sand,ochre,vanilla)
 steps(p,0xab8974,2.8)
 for(let i of both){
  for(let j=0;j<4;j++)box(p,i*1.989,.831+j*.679,2.182,1.961,.042,.069,brass)
  pane(p,i*1.91,1.81,2.236,1.248,1.986,green,vanilla,mint)
  for(let x of [.984,2.836]){
   let a=group(p,x*i,0,2.422)
   cyl(a,0,1.869,0,.172,.218,2.702,vanilla,10)
   for(let y of [.364,3.136]){
    box(a,0,y,0,.536,.418,.539,ochre,.029)
    box(a,0,y+(y<1?.249:-.249),0,.51,.129,.517,white,.03)
   }
  }
  geode(p,2.43*i,.008,2.681,i<0?0x985ee5:0x10a69e,i<0?0xdeabff:0x7df0d3)
 }
 door(p,green,butter)
 box(p,0,3.268,0,6.595,.291,5.12,green,.074)
 box(p,0,3.483,0,6.901,.211,5.363,sand,.054)
 box(p,0,3.624,0,6.741,.119,5.202,vanilla,.038)
 for(let i of both){
  for(let j=0;j<7;j++)box(p,2.581*i,3.66,-2.14+.658*j,1.395,.146,.616,0xd99954)
  box(p,3.181*i,3.808,0,.275,.366,4.93,sand,.032)
  box(p,3.188*i,4.056,0,.357,.193,5.012,vanilla,.066)
 }
 // Golden meridians and a round ammonite badge on the observatory dome.
 let rot=group(p,0,3.729,-.266)
 cyl(rot,0,.068,0,2.02,2.134,.334,green,24)
 ball(rot,0,.06,0,1.985,1.782,1.981,jade,24)
 for(let j=0;j<10;j++){
  let g=group(rot);g.rotation.y=j*PI/5
  for(let k=0;k<6;k++){
   let a=PI*k/12,b=PI*(k+1)/12
   rod(g,[0,.06+1.781*sin(a),1.993*cos(a)],[0,.06+1.781*sin(b),1.993*cos(b)],.045,brass,.045,6)
  }
 }
 cyl(rot,0,1.853,0,.152,.32,.168,brass)
 ball(rot,0,1.991,0,.132,.144,.129,sun)
 let crest=group(p,0,4.692,1.59);crest.rotation.x=-.177
 disk(crest,0,0,0,.865,.173,green,28);disk(crest,0,0,.106,.786,.114,brass,28)
 disk(crest,0,0,.189,.715,.095,wood,28)
 for(let i=0;i<24;i++){
  let a=i*.451-.88,r=.036+.0212*i,rad=.051+.005*i
  let u=r*cos(a),v=r*sin(a)
  const q=ball(crest,u,v,.243,rad,.034+.0068*i,.071,vanilla,8);q.rotation.z=a
 }
 sign(p,'ROCK HALL',0,3.49,2.749,4.424,1.049,green,brass)
}

function union(p){
 const brick=0xc85036,trim=0xffdaa1,navy=0x243852,azure=0x375b77
 sides(p,brick,red,trim)
 for(let i=0;i<=9;i++){
  let h=.633+i*.29
  box(p,0,h,2.184,6.01,.03,.016,0xd98158)
  for(let j=-3;j<=3;j++)box(p,(j+.45*(i%2))*.81,h+.132,2.184,.024,.247,.021,0xd98158)
 }
 steps(p,0xc18c68,3.139);door(p,0x30485d,trim)
 for(let s of both){
  pane(p,1.883*s,1.939,2.23,1.224,1.775,navy,trim,0xffcb66)
  for(let a of [1.116,2.832]){
   let g=group(p,a*s,0,2.47)
   box(g,0,1.828,0,.311,2.985,.318,vanilla,.045)
   for(let y of [.39,3.028]){
    box(g,0,y,0,.459,.468,.491,trim,.026)
    box(g,0,y+(y<1?.261:-.261),0,.464,.134,.424,vanilla,.03)
   }
  }
  const flag=group(p,s*2.813,2.332,2.721)
  prism(flag,[-.319,.609,.319,.609,.319,-.428,0,-.653,-.319,-.428],0,.046,navy)
  star(flag,0,.143,.059,.263,sun)
  for(let i of both)beam(flag,0,-.377,.32*i,-.161,.046,.071,.044,vanilla)
  box(flag,0,.625,0,.847,.072,.085,sun)
 }
 // Hipped copper roof, a raised front pediment and a glazed clock tower.
 box(p,0,3.29,0,6.756,.319,5.139,vanilla,.072)
 box(p,0,3.487,0,6.939,.129,5.321,navy,.047)
 for(let j=0;j<5;j++)box(p,0,3.625+j*.138,0,6.783-j*.482,.211,5.097-j*.685,j%2?tile:azure,.068)
 prism(p,[-1.815,3.153,1.815,3.153,0,4.007],2.39,.43,vanilla)
 for(let s of both)beam(p,0,4.026,s*1.885,3.163,2.528,.157,.463,navy)
 let g=group(p,0,0,.407)
 box(g,0,4.486,0,1.941,1.641,1.88,brick)
 for(let s of both)for(let d of both)box(g,s*.902,4.858,d*.902,.144,1.145,.147,trim)
 box(g,0,5.304,0,2.151,.195,2.084,trim,.041)
 box(g,0,5.456,0,2.221,.141,2.153,navy,.045)
 cyl(g,0,5.689,0,.384,1.592,.397,azure,4).rotation.y=PI/4
 cyl(g,0,5.933,0,.275,.315,.123,brass)
 for(let i of both){
  for(let j of both){
   rod(g,[i*1.087,5.503,j*1.087],[i*.221,5.915,j*.221],.048,navy,.041,5)
   let x=i*2.387
   box(p,x,4.146,j*.468,.721,.113,.172,navy)
  }
  for(let j=0;j<2;j++){
   let x=i*(1.95+j*.672)
   box(p,x,3.754,.191,.061,.203,3.901,navy)
  }
  let a=group(p,i*2.322,0,.042)
  box(a,0,3.99,.04,.788,.487,.873,azure,.081)
  for(let k of [-1,0,1])box(a,0,4.197,.041+.225*k,.593,.117,.064,navy)
 }
 let face=group(g,0,4.707,1.225);face.rotation.x=-.232
 disk(face,0,0,0,.869,.294,navy,24)
 disk(face,0,0,.139,.809,.153,sun,24)
 disk(face,0,0,.241,.722,.089,vanilla,24)
 for(let i=0;i<12;i++){
  let a=PI*i/6,r=.601
  box(face,sin(a)*r,cos(a)*r,.296,.059,i%3?.087:.141,.042,ink).rotation.z=-a
 }
 beam(face,0,0,.276,.296,.334,.092,.075,ink)
 beam(face,0,0,-.434,.266,.346,.076,.064,ink)
 disk(face,0,0,.394,.087,.098,red)
 sign(p,'UNION',0,3.351,2.788,3.442,1.037,red,sun)
}

function hip(g,w,y,rise,d,trim,slate){
 // Upturned corners with three distinct rows of clay tiles.
 const r=rise/5
 for(let i=0;i<5;i++){
  let len=w*(1-i*.093),dep=d*(1-i*.155),a=y+i*r
  box(g,0,a,0,len,r+.073,dep,i%2?trim:slate,.042)
  for(let s of both)box(g,0,a+r*.417,s*dep*.5,len+.053,.087,.124,trim,.027)
 }
 box(g,0,y+rise,0,.621*w,.216,d*.212,slate,.041)
 for(let s of both){
  beam(g,s*w*.243,y+rise,s*w*.349,y+rise+.193,0,.169,d*.229,trim,.048)
  for(let t of both){
   let x=w*.5*s,z=d*.5*t
   beam(g,x*.675,y,x,y+.282,z*.826,.204,d*.352,slate,.058)
   beam(g,x*.675,y+.085,x,y+.372,z,.124,.091,trim,.035)
   beam(g,x*.711,y+.214,x*.986,y+.423,z*.857,.169,d*.256,slate,.053)
   box(g,x*.985,y+.471,z*.952,.12,.125,.369,brass,.048)
  }
 }
}
function lodge(p){
 const navy=0x28334e,blueberry=0x465378,hearth=0xff9949
 sides(p,cedar,wood,maple,concrete,3.025)
 steps(p,log,2.63)
 for(let s of both){
  pane(p,s*1.949,1.87,2.188,1.801,1.729,wood,maple,vanilla,true)
  for(let k=0;k<2;k++){
   let x=(1.093+1.956*k)*s
   cyl(p,x,1.704,2.413,.113,.129,2.882,cedar)
   cyl(p,x,.357,2.413,.192,.238,.697,concrete)
   box(p,x,2.991,2.413,.351,.207,.505,maple)
  }
  lantern(p,1.415*s,2.171,2.76,0xff492e,1.129)
  rod(p,[1.415*s,2.601,2.76],[1.415*s,3.12,2.76],.029,wood)
 }
 box(p,0,2.414,2.441,6.316,.139,.317,wood)
 box(p,0,1.679,2.183,1.938,2.426,.341,dark)
 box(p,0,1.605,2.387,1.623,2.162,.106,log)
 box(p,0,1.507,2.454,1.496,1.942,.091,plum)
 for(let s of both){
  for(let j=0;j<3;j++)box(p,s*(.171+.207*j),1.603,2.511,.052,2.162,.063,cedar)
  let cloth=group(p,.51*s,1.971,2.606)
  box(cloth,0,0,0,.948,1.062,.092,navy,.04)
  for(let i of [-1,1])box(cloth,0,i*.442,.053,.913,.048,.025,white)
  ball(cloth,0,-.141,.047,.305,.134,.047,white,12)
  ball(cloth,0,-.094,.08,.241,.063,.031,navy,10)
  for(let j=-1;j<=1;j++){
   let x=.14*j
   for(let i=0;i<4;i++)beam(cloth,x+.024*sin(i*1.51),-.027+i*.087,x+.024*sin((i+1)*1.51),-.027+(i+1)*.087,.093,.04,.019,vanilla)
  }
 }
 box(p,0,3.032,0,6.666,.237,5.18,wood,.049)
 box(p,0,3.198,0,6.841,.144,5.362,log,.043)
 for(let j=-9;j<=9;j++)box(p,j*.358,3.011,2.56,.147,.137,.237,log)
 hip(p,6.763,3.306,.847,5.289,navy,blueberry)
 box(p,0,4.245,-.371,4.21,.814,2.806,cedar)
 for(let s of both)pane(p,s*.892,4.389,1.016,1.343,.658,wood,log,hearth,true)
 box(p,0,4.775,-.176,4.62,.139,3.645,log)
 let crowning=group(p,0,0,-.19)
 hip(crowning,4.787,4.957,.751,3.747,navy,blueberry)
 for(let s of both){
  box(p,0,3.623,s*2.267,5.623,.044,.057,0x616985)
  box(crowning,0,5.244,s*1.606,3.962,.044,.052,0x616985)
 }
 box(crowning,0,5.778,0,2.981,.061,.354,brass)
 sign(p,'SPRINGS',0,3.306,2.767,3.887,1.012,cedar,maple)
 // A cooling bath and a bamboo spout.
 let g=group(p,2.562,0,2.613)
 cyl(g,0,.358,0,.5,.438,.628,log,10)
 for(let h of [.211,.511])cyl(g,0,h,0,.49,.47,.093,ink)
 cyl(g,0,.691,0,.41,.425,.056,mint,12)
 cyl(g,.377,.67,-.204,.061,.068,1.337,0x8fad44)
 rod(g,[.381,1.252,-.201],[-.003,1.172,.035],.063,0xbfd254)
 rod(g,[0,1.157,.032],[0,.699,.032],.033,0x95f3ec)
 for(let i=-1;i<=1;i++){
  let bamboo=group(p,-2.484+i*.241,0,2.649)
  let h=1.51+.237*i+.14*cos(i*2)
  cyl(bamboo,0,h/2,0,.092,.096,h,0x7ea044)
  for(let j of [.441,.833])cyl(bamboo,0,j*h,0,.107,.109,.066,0xb9c95a)
  gem(bamboo,.157,h-.142,.039,.238,.071,.087,0x9dc352).rotation.z=.558
  gem(bamboo,-.131,h-.397,.061,.177,.076,.086,0x669941).rotation.z=-.613
  gem(bamboo,0,.201,0,.34,.215,.312,concrete)
 }
}
function market(p){
 const coral=0xff653e, turquoise=0x36c6b3, berry=0xb53150, wine=0x572b52
 box(p,0,.129,0,6.742,.247,4.945,wood,.078)
 for(let j=-7;j<=7;j++)box(p,j*.439,.263,0,.423,.072,4.899,log)
 for(let s of both){
  const g=group(p,s*2.038,0,-.093)
  let a=s>0?turquoise:coral,b=s>0?jade:berry
  for(let i of both)for(let j of both){
   box(g,i*1.076,1.668,j*1.92,.165,3.253,.179,wood)
   box(g,i*1.076,.418,j*1.92,.239,.632,.26,cedar)
   beam(g,i*1.077,2.13,i*.45,2.748,j*1.91,.131,.161,log)
  }
  box(g,0,1.414,-1.867,2.05,2.311,.095,b)
  for(let i of both){
   let roof=group(g,0,3.291,i*1.167)
   roof.rotation.x=i*.419
   for(let j=-3;j<=3;j++){
    let k=j%2?a:vanilla
    box(roof,j*.369,0,0,.372,.149,2.602,k,.034)
    ball(roof,j*.369,-.064,i*1.252,.185,.202,.119,k,7)
   }
  }
  box(g,0,3.863,0,2.585,.195,.192,b,.061)
  box(g,0,.712,1.739,2.322,.888,.951,cedar,.048)
  for(let j=-2;j<=2;j++)box(g,j*.448,.714,2.25,.401,.813,.111,j%2?b:a,.027)
  box(g,0,1.196,1.853,2.443,.165,1.183,log,.042)
  box(g,0,.375,2.296,2.299,.136,.146,ink)
  if(s<0){
   for(let j=-1;j<=1;j++){
    const q=group(g,j*.723,1.377,1.955)
    box(q,0,0,0,.692,.171,.829,wood)
    for(let k=0;k<7;k++){
     const x=k===6?0:(k%2-.5)*.304,z=k===6?0:((k/2|0)-1)*.276,h=k===6?.353:.129
     ball(q,x,h,z,.155,.148,.158,[poppy,sun,0x99c849][j+1],7)
     gem(q,x+.038,h+.134,z,.08,.039,.068,0x488047).rotation.z=.503
    }
   }
  }else{
   for(let j=-2;j<=2;j++){
    let x=j*.407
    cyl(g,x,1.316,1.935,.211,.161,.101,ink)
    cyl(g,x,1.453,1.935,.189,.132,.25,j%2?white:butter,9)
    ball(g,x,1.603,1.935,.19,.077,.192,sun,8)
    for(let k of both)rod(g,[x+.053*k,1.623,1.897],[x+.09*k+.068,1.979+.086*k,1.82],.019,cedar)
   }
  }
  lantern(g,s*.673,2.184,2.426,poppy,.867)
  rod(g,[s*.673,2.411,2.426],[s*.673,2.964,2.426],.02,ink)
  for(let j of both){
   let z=1.036*j
   box(g,1.018*s,.677,z,.163,.841,1.918,wood)
   for(let k of [-1,0,1])box(g,1.025*s,.423+k*.23+.264,z,.203,.146,1.817,log)
   box(g,s*.882,1.106,z,.532,.149,1.879,cedar)
   for(let k of [-1,0,1]){
    let px=s*.931,pz=z+k*.47
    cyl(g,px,1.427,pz,.169,.181,.521,j<0?turquoise:berry,8)
    cyl(g,px,1.765,pz,.071,.159,.217,j<0?turquoise:berry,8)
    cyl(g,px,1.876,pz,.096,.096,.048,butter,7)
   }
  }
  let x=s*3.235
  cyl(p,x,2.67,1.661,.072,.114,5.337,wood)
  ball(p,x,5.354,1.661,.133,.157,.135,sun)
 }
 for(let s of both)box(p,s*.951,2.059,2.171,.177,3.696,.189,wood)
 box(p,0,3.484,2.25,4.024,.388,.402,log,.093)
 sign(p,'MARKET',0,3.556,2.627,3.881,1.095,wine,sun)
 // A scalloped pennant line and a lower strand of warm carnival bulbs.
 const hues=[coral,sun,turquoise,poppy,0xff94b1]
 for(let i=-7;i<=7;i++){
  let x=i*.429, y=4.724+.0122*i*i
  let x0=x-.2145,x1=x+.2145,y0=y-.0122*i,y1=y+.0122*i
  rod(p,[x0,y0,1.659],[x1,y1,1.659],.03,ink,.03,6)
  prism(p,[x0+.018,y0,x1-.018,y1,x,y-.371],1.692,.043,hues[(i+7)%5])
 }
 for(let s of both){
  rod(p,[s*3.115,2.47,2.496],[s*3.115,4.778,2.496],.066,wood)
  rod(p,[s*3.235,5.201,1.661],[s*3.115,4.785,2.496],.06,wood)
  ball(p,s*3.115,4.778,2.496,.096,.143,.096,sun,7)
  for(let j=0;j<6;j++){
   let x=s*(.94+.364*j),u=x+s*.364
   let y=3.198+.0423*(j-2)*(j-2),v=3.198+.0423*(j-1)*(j-1)
   rod(p,[x,y,2.496],[u,v,2.496],.03,ink,.03,6)
   ball(p,u,v-.085,2.52,.089,.114,.093,j%2?sun:vanilla,7)
  }
 }
}
const plans={diner,cart,hall,union,lodge,market}
export function eastBuilding(id){
 const g=group(null)
 plans[id](g)
 // Keep the sculpted porch, steps and eaves inside their street lot.
 g.scale.z=id==='lodge'?.89:id==='market'?1:.954
 return g
}
