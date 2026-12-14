// Lower Smoove, chartered 1886. The street runs along +Z.
import * as T from 'three'
import {group,box,ball,gem,cyl,rod,ring,bake,mat,shadow} from './geo.js'
const {PI,sin,cos,atan2,hypot}=Math
const sides=[-1,1], coal=0x352236, iron=0x3b3651, zinc=0x75939d, silver=0xc1dfdb,
 wine=0x712c40, darkwood=0x783837, wood=0xa45132, copper=0xdc7d3c, gold=0xffbc48,
 butter=0xffdd87, cream=0xffedc5, red=0xe64644, teal=0x178a83, mint=0x86ecca, plum=0x513555
const lampColors=new Map()
function lit(c){
 if(!lampColors.has(c)){
  const m=new T.MeshLambertMaterial({color:c})
  m.userData.lamp=true;lampColors.set(c,m)
 }
 return lampColors.get(c)
}
// One unlit draw for all the lamps and panes in a building, even at midnight.
function wireLights(p){
 const lamps=group(), bulbs=[]
 p.updateWorldMatrix(true,true)
 p.traverse(m=>{if(m.material?.userData.lamp)bulbs.push(m)})
 if(!bulbs.length)return
 for(const m of bulbs)lamps.attach(m)
 bake(lamps)
 const mesh=lamps.children[0]
 mesh.material=new T.MeshBasicMaterial({vertexColors:true})
 p.add(mesh)
}
function face(p,x,y,z,r,d,c,n=16){
 const m=cyl(p,x,y,z,r,r,d,c,n);m.rotation.x=PI/2;return m
}
function rim(p,x,y,z,r,t,c){ring(p,x,y,z,r,t,c).rotation.x=0}
function beam(p,x,y,u,v,z,h,d,c,b=0){
 box(p,(x+u)/2,(y+v)/2,z,hypot(u-x,v-y),h,d,c,b).rotation.z=atan2(v-y,u-x)
}
function panel(p,pts,z,d,c){
 const path=new T.Shape()
 path.moveTo(...pts[0])
 for(const point of pts.slice(1))path.lineTo(...point)
 path.closePath()
 const m=new T.Mesh(new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),mat(c))
 m.position.z=z-d/2;p.add(m)
}
function marquee(p,word,w,y,body,edge,fg='#fff2b4',h=.88,z=2.54,x=0){
 const g=group(p,x,y,z);g.rotation.x=-.34
 box(g,0,-.04,-.095,w+.3,h+.31,.3,coal,.134)
 box(g,0,0,.045,w+.19,h+.19,.176,edge,.087)
 box(g,0,0,.123,w,h,.132,body,.065)
 for(const a of sides){
  const end=a*(w*.5-.177)
  face(g,end,0,.197,.102,.038,coal,10)
  face(g,end,0,.222,.074,.044,lit(0xffefa9),10)
 }
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
 const tw=w-.593,th=h-.069
 cv.width=768;cv.height=Math.round(cv.width*th/tw)
 ctx.font='160px Fat, sans-serif'
 const metrics=ctx.measureText(word)
 const ht=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
 ctx.translate(cv.width/2,cv.height/2)
 ctx.scale(Math.min(736/metrics.width,cv.height/ht*1.15),cv.height/ht*.81)
 ctx.textAlign='center';ctx.fillStyle=fg
 const baseline=metrics.actualBoundingBoxAscent-ht/2
 ctx.lineJoin='round';ctx.strokeStyle='#321e37';ctx.lineWidth=7
 ctx.strokeText(word,0,baseline+2)
 ctx.fillText(word,0,baseline)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const text=new T.Mesh(new T.PlaneGeometry(tw,th),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 text.position.z=.204;g.add(text)
}
function windowPane(p,x,y,z,w,h,trim,shade=0xffbf59){
 const g=group(p,x,y,z)
 box(g,0,0,0,w+.17,h+.16,.19,coal,.065)
 box(g,0,0,.091,w,h,.144,trim)
 box(g,0,0,.176,w-.168,h-.177,.063,lit(shade))
 box(g,0,.178*h,.216,w-.083,.082,.052,trim)
 box(g,0,0,.219,.078,h-.06,.053,trim)
 box(g,0,-.5*h,.092,w+.29,.149,.361,trim,.051)
 for(const a of sides)box(g,a*w*.21,h*.29,.224,.31*w,.082,.039,lit(0xffed9b))
 return g
}
function hall(p,h,color,post,trim){
 box(p,0,.245,0,6.33,.49,4.37,iron,.092)
 box(p,0,(h+.411)/2,0,6.124,h-.41,4.172,color)
 for(let j=0;j<3;j++)box(p,0,.64+j*.213,0,6.218,.16,4.246,post)
 for(const a of sides){
  for(const b of sides){
   box(p,a*3.025,h/2+.19,b*2.023,.269,h-.38,.244,post)
   windowPane(p,a*3.072,1.906,b*.866,1.219,1.354,trim).rotation.y=a*PI/2
  }
  windowPane(p,a*1.873,1.946,-2.073,1.59,1.284,trim).rotation.y=PI
  box(p,1.067*a,h/2+.18,2.103,.153,h-.36,.204,post)
 }
 box(p,0,h-.102,0,6.407,.226,4.513,post)
 box(p,0,h-.285,0,6.32,.112,4.441,trim)
}
function wings(p,trim,tint){
 for(const a of sides)windowPane(p,a*2.011,1.887,2.103,1.368,1.388,trim,tint)
}
function door(p,color,trim,glass=0xffc05a){
 const g=group(p,0,1.524,2.168)
 box(g,0,0,0,1.976,2.607,.293,coal,.082)
 box(g,0,0,.127,1.797,2.516,.195,trim,.075)
 box(g,0,-.044,.232,1.572,2.352,.104,color)
 box(g,0,.342,.29,1.348,1.201,.068,coal)
 for(const a of sides){
  box(g,a*.307,.343,.335,.533,1.045,.055,lit(glass))
  box(g,a*.305,.612,.379,.587,.069,.05,color)
  box(g,a*.373,-.802,.293,.51,.364,.069,trim,.03)
  ball(g,a*.177,-.405,.359,.091,.091,.098,gold,8)
 }
 box(g,0,0,.353,.064,2.325,.068,color)
 for(let j=0;j<2;j++){
  const y=.078+j*.151,z=2.539-j*.163,w=2.425-j*.334
  box(p,0,y,z,w,.155,.836,wood,.05)
  box(p,0,y+.043,z+.402,w-.052,.051,.046,copper)
 }
}
function gable(p,y,rise,c,edge,trim){
 panel(p,[[-3.131,y],[0,y+rise],[3.131,y]],0,4.382,edge)
 for(const a of sides){
  const x=3.45*a,u=y-.114,v=y+rise+.096
  beam(p,x,u,0,v,0,.262,4.919,c)
  for(let j=1;j<5;j++){
   const t=j/5
   box(p,x*t,v+(u-v)*t+.105,0,.141,.16,4.9,edge)
  }
  for(const b of sides){
   beam(p,x,u,0,v,2.42*b,.31,.222,edge)
   beam(p,x,u-.064,0,v-.064,2.521*b,.085,.059,trim)
  }
 }
 box(p,0,y+rise+.137,0,.291,.296,5.143,edge,.094)
}
function mushroom(p,x,z,s,c){
 const g=group(p,x,.021,z);g.scale.setScalar(s)
 cyl(g,0,.225,0,.097,.146,.443,butter,8)
 ball(g,0,.516,0,.355,.231,.35,c,8)
 ball(g,0,.456,0,.35,.114,.345,lit(0xffdaa2),8)
 for(const a of sides)ball(g,a*.138,.654,.164,.063,.057,.066,cream,6)
}
function awning(p,x,h,c1,c2){
 const g=group(p,x,h,2.439);g.rotation.x=.352
 for(let j=-2;j<=2;j++){
  const c=j%2?c2:c1
  box(g,j*.346,0,0,.346,.122,.869,c)
  ball(g,j*.346,-.051,.392,.18,.137,.087,c,8)
 }
}
// The putt-putt course lives in an old mill.
function golf(p){
 const green=0x32764e,grass=0x84c34b
 hall(p,3.13,teal,green,cream);wings(p,cream);door(p,red,butter)
 box(p,0,3.166,0,6.839,.252,4.88,wood,.107)
 box(p,0,3.325,0,6.852,.208,4.854,grass,.099)
 box(p,0,3.424,0,6.645,.14,4.661,green,.056)
 for(const a of sides){
  awning(p,a*2.036,2.756,red,cream)
  for(const b of sides){
   ball(p,a*2.444+b*.256,3.523,-.741,.684,.41+b*.146,.651,grass)
   for(let i=0;i<3;i++)ball(p,a*2.444+b*.251+i*.135-.135,3.863+b*.131,-.435+(i%2)*.106,.067,.067,.064,lit(i%2?gold:cream),6)
   mushroom(p,a*2.38+.444*b,2.544,b===a?1.34:.83,red)
  }
 }
 const mill=group(p,-.73,3.479,-.073)
 cyl(mill,0,.836,0,.693,1.052,1.784,cream,10)
 cyl(mill,0,.38,0,.98,1.012,.14,red)
 cyl(mill,0,1.673,0,.833,.833,.179,wine)
 cyl(mill,0,2.077,0,.063,.978,.791,red)
 ball(mill,0,2.52,0,.136,.169,.136,gold,8)
 face(mill,0,1.326,.874,.17,.62,wood)
 for(const a of sides){
  const pane=group(mill,.679*a,.94,.48)
  pane.rotation.y=a*.93
  face(pane,0,0,0,.188,.169,wood)
  face(pane,0,0,.096,.129,.061,lit(butter))
 }
 for(let j=0;j<4;j++){
  const arm=group(mill,0,1.326,1.122);arm.rotation.z=.61+j*PI/2
  box(arm,0,.89,0,.117,1.82,.157,wood)
  box(arm,-.257,1.138,0,.386,1.244,.109,cream)
  for(let k=0;k<3;k++)box(arm,-.242,.614+.482*k,.061,.4,.061,.05,copper)
 }
 face(mill,0,1.326,1.251,.24,.2,red);face(mill,0,1.326,1.38,.106,.097,lit(gold))
 cyl(p,1.864,3.537,.287,.444,.444,.031,coal)
 cyl(p,1.864,4.708,.287,.038,.058,2.353,butter)
 panel(p,[[1.86,5.89],[2.998,5.55],[1.86,5.151]],.287,.045,red)
 ball(p,1.864,5.96,.287,.095,.11,.095,gold)
 ball(p,1.202,3.825,1.138,.358,.358,.358,cream,12)
 shadow(p,1.202,1.138,.546,.411,.55,3.499)
 for(let k=0;k<5;k++)cyl(p,1.577+k*.201,3.507,1.383-.028*k*k,.06,.061,.026,cream,8)
 marquee(p,'MINI GOLF',4.959,3.349,green,lit(0xbbff80))
}
function pinball(p){
 const pink=0xf14489,violet=0x713e83,neon=lit(0xff6daa),aqua=lit(0x67ffff)
 hall(p,3.585,violet,plum,pink);wings(p,mint,0x77efef);door(p,pink,mint,0xf6a6c2)
 for(let j=0;j<3;j++){
  const w=6.981-j*.384,d=4.83-j*.192
  box(p,0,3.536+j*.217,0,w,.227,d,plum,.113)
  box(p,0,3.579+j*.217,0,w+.035,.086,d+.022,j===1?aqua:neon,.041)
 }
 for(const a of sides){
  const x=a*3.024
  box(p,x,1.632,2.211,.385,2.683,.422,iron,.12)
  box(p,x,1.648,2.421,.141,2.297,.119,neon,.058)
  for(let j=0;j<3;j++)beam(p,a*2.867,3.098+j*.26,a*2.272,3.282+j*.26,2.354,.136,.164,j===1?neon:aqua)
  let last
  for(let i=0;i<=7;i++){
   const phi=i*PI/7,point=[a*(2.193+.668*cos(phi)),4.159,-.586-.733*sin(phi)]
   if(last)rod(p,last,point,.048,aqua)
   if(i%2===0)ball(p,...point,.092,.092,.092,lit(cream),6)
   last=point
  }
  ball(p,a*2.234,4.536,-.622,.484,.484,.484,silver,14)
  ball(p,a*2.234-.137,4.784,-.241,.11,.113,.089,lit(cream),8)
  shadow(p,a*2.234,-.622,.676,.6,.55,4.089)
  beam(p,a*2.766,4.03,a*1.138,4.542,1.41,.384,.353,pink,.171)
  beam(p,a*2.697,4.076,a*1.258,4.544,1.573,.106,.067,neon)
 }
 const rat=group(p,0,4.921,.424);rat.rotation.x=-.191
 for(const a of sides){
  face(rat,a*.895,.633,-.138,.525,.427,plum)
  face(rat,a*.895,.633,.071,.38,.165,neon)
 }
 ball(rat,0,0,0,1.17,1.099,.907,zinc,16)
 for(const a of sides){
  ball(rat,a*.448,.144,.812,.119,.216,.101,coal)
  ball(rat,a*.475,.227,.883,.052,.061,.045,lit(cream),6)
  box(rat,a*.144,-.634,1.03,.266,.312,.149,cream,.045)
  ball(rat,a*.278,-.33,.855,.422,.345,.313,cream)
  for(const b of sides)beam(rat,a*.494,-.38+b*.078,a*1.24,-.322+b*.242,1.068,.041,.05,coal)
 }
 ball(rat,0,-.123,1.17,.259,.18,.196,pink)
 marquee(p,'RATBALL',4.316,3.412,coal,neon,'#79ffff',.961)
}
function rescue(p){
 const coral=0xfc7257,roof=0xc93845
 hall(p,3.025,0xfaa757,wood,cream);wings(p,cream);door(p,teal,cream)
 gable(p,3.049,2.204,coral,roof,cream)
 // Enamel paw medallion
 const g=group(p,0,4.448,2.46);g.rotation.x=-.29
 face(g,0,0,0,.702,.31,wine,20);face(g,0,0,.154,.62,.114,cream,20)
 ball(g,0,-.141,.219,.265,.217,.071,red)
 for(const a of sides){
  ball(g,a*.343,.081,.214,.111,.151,.077,red,8).rotation.z=-a*.411
  ball(g,a*.124,.299,.214,.106,.14,.079,red,8)
 }
 for(const a of sides){
  for(const b of sides)box(p,a*2.094,.497+.304*b,2.59,1.648,.131,.127,cream)
  for(let j=-2;j<=2;j++){
   const x=a*2.118+j*.35
   box(p,x,.468,2.717,.254,.926,.139,cream,.034)
   cyl(p,x,.988,2.718,.049,.176,.155,cream,4).rotation.y=.785
  }
  mushroom(p,a*3.142,2.27,1.156,teal)
  mushroom(p,a*2.939,2.592,.722,red)
  // Residents peek over the sill.
  const pet=group(p,2.028*a,1.636,2.396)
  const fur=a<0?copper:zinc
  for(const b of sides){
   if(a>0)cyl(pet,b*.269,.237,0,.011,.201,.491,fur,5)
   else ball(pet,b*.375,0,.028,.152,.316,.158,wood).rotation.z=.37*b
  }
  ball(pet,0,0,0,.431,.372,.262,fur)
  for(const b of sides){
   ball(pet,b*.147,.053,.242,.046,.067,.04,coal,8)
   ball(pet,b*.147-.01,.076,.275,.018,.02,.016,lit(cream),6)
   ball(pet,b*.243,-.295,.128,.114,.093,.144,cream,8)
  }
  ball(pet,0,-.071,.246,.13,.094,.069,cream)
  ball(pet,0,-.034,.306,.057,.048,.042,coal,6)
 }
 marquee(p,'PET RESCUE',4.637,3.232,teal,cream,'#fff8ce',.791)
}
function crate(p,x,y,z,s){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 box(g,0,.5,0,.983,.979,.931,wood,.047)
 for(const a of sides){
  box(g,a*.434,.5,0,.134,1.018,1.033,copper)
  box(g,0,.5+a*.432,0,.857,.134,1.033,copper)
  beam(g,-.39,.5-.392*a,.39,.5+.392*a,.481,.127,.087,butter)
 }
}
function freight(p){
 const mustard=0xf0972e,blue=0x306375
 hall(p,3.254,0xbc4537,darkwood,mustard)
 box(p,0,3.282,0,6.921,.291,4.865,blue,.085)
 box(p,0,3.151,0,6.822,.128,4.768,mustard)
 box(p,0,3.725,-.585,5.814,.888,2.468,iron)
 for(let i=-3;i<=3;i++)windowPane(p,i*.776,3.764,.67,.618,.552,copper)
 box(p,0,4.176,-.57,6.297,.182,2.811,blue)
 for(let i=-5;i<=5;i++)box(p,i*.559,4.262,-.57,.062,.081,2.821,zinc)
 // Sliding doors flank an illuminated loading bay.
 box(p,0,1.452,2.116,3.235,2.497,.151,coal)
 for(let j=-3;j<=3;j++)box(p,j*.366,1.626,2.21,.301,2.071,.106,lit(j%2?0xffca5e:0xffb54c))
 for(const a of sides){
  box(p,a*2.06,1.44,2.24,1.748,2.396,.186,blue)
  box(p,a*2.06,1.462,2.346,1.547,2.153,.071,wood)
  for(const b of sides){
   box(p,a*2.06,1.416+b*.96,2.401,1.471,.139,.138,copper)
   beam(p,a*2.06-.709,1.424-b*.937,a*2.06+.709,1.424+b*.937,2.422,.136,.081,copper)
   face(p,a*2.06+b*.535,2.791,2.432,.128,.191,iron)
  }
  box(p,0,1.435+1.233*a,2.428,6.321,.134,.211,zinc)
  for(const b of sides)face(p,a*2.06+.535*b,2.791,2.535,.064,.049,mustard,8)
 }
 for(let i=-4;i<=4;i++)box(p,i*.61,.113,2.491,.348,.201,.876,wood)
 for(const a of sides)box(p,a*.754,.181,2.526,.112,.129,.909,silver)
 crate(p,2.351,.064,2.652,.638);crate(p,2.319,.719,2.674,.584)
 for(let j=0;j<3;j++)crate(p,1.605+j*.587,3.432,1.638,.578)
 const crane=group(p,-2.214,3.465,1.403)
 cyl(crane,0,.141,0,.471,.527,.323,iron)
 box(crane,0,1.127,0,.336,1.884,.472,mustard)
 for(const a of sides)beam(crane,0,1.059,1.06,2.104,.177*a,.133,.145,wood)
 beam(crane,-.434,2.066,2.662,2.501,0,.302,.422,mustard)
 face(crane,2.422,2.465,0,.212,.511,iron)
 face(crane,2.422,2.465,.275,.093,.081,gold)
 box(crane,2.422,2.165,0,.058,.62,.073,coal)
 for(const a of sides)beam(crane,2.422,1.901,2.422+.295*a,1.671,0,.048,.075,coal)
 crate(crane,2.423,.967,0,.722)
 marquee(p,'FREIGHT',3.986,3.187,blue,mustard)
}
function clock(p){
 const patina=0x237477, brick=0xa64736
 hall(p,3.098,brick,wood,butter);wings(p,butter);door(p,patina,gold)
 for(const a of sides){
  const wing=group(p,a*2.145,0,0)
  box(wing,0,3.081,0,2.539,.241,4.707,patina,.091)
  const cap=group(wing,0,3.58,0);cap.scale.z=1.894
  cyl(cap,0,0,0,.602,1.704,.815,teal,4).rotation.y=PI/4
  box(wing,0,3.973,0,.921,.113,1.728,gold)
  for(const b of sides){
   cyl(wing,0,4.133,b*.733,.048,.144,.324,copper)
   ball(wing,0,4.293,b*.733,.096,.105,.096,lit(butter))
  }
 }
 box(p,0,3.937,.324,2.821,3.104,3.745,brick)
 for(const a of sides)for(const b of sides){
  box(p,a*1.366,4.03,.324+b*1.856,.226,2.748,.229,wood)
  box(p,a*1.366,4.21,.324+b*1.856,.251,1.942,.251,copper)
 }
 for(const a of sides){
  box(p,0,4.19+a*1.169,.324,3.074,.178,4.027,darkwood)
  box(p,0,4.19+a*1.28,.324,3.146,.098,4.156,gold)
 }
 const roof=group(p,0,5.826,.182);roof.scale.z=1.22
 cyl(roof,0,0,0,.833,2.409,.68,patina,4).rotation.y=PI/4
 box(p,0,6.198,.182,1.232,.116,1.643,gold)
 ball(p,0,6.274,.182,.191,.206,.191,lit(butter))
 for(const a of sides){
  for(const b of sides){
   windowPane(p,a*1.432,4.575,.299+b*.535,.623,1.036,patina).rotation.y=a*PI/2
   rod(p,[a*1.697,5.484,.182+b*2.068],[a*.587,6.179,.182+b*.716],.049,teal)
   rod(p,[a*3.343,3.191,b*2.266],[a*2.574,3.987,b*.804],.044,patina)
  }
  windowPane(p,a*.562,4.271,-1.558,.621,1.401,patina).rotation.y=PI
 }
 const dial=group(p,0,4.463,2.506);dial.rotation.x=-.169;dial.scale.setScalar(.921)
 face(dial,0,0,-.265,.856,.43,darkwood,24)
 face(dial,0,0,0,1.148,.314,darkwood,32)
 face(dial,0,0,.147,1.054,.183,gold,32)
 const glow=new T.MeshBasicMaterial({color:0xffe599})
 face(dial,0,0,.257,.964,.093,glow,32)
 for(let i=0;i<12;i++){
  const mark=group(dial);mark.rotation.z=i*PI/6
  box(mark,0,.795,.33,i%3===0?.088:.051,i%3===0?.231:.133,.067,darkwood)
 }
 const hour=box(dial,0,0,.383,.129,.544,.074,coal)
 const minute=box(dial,0,0,.437,.069,.734,.066,coal)
 hour.userData.dynamic=minute.userData.dynamic=true
 // A fresh mint glow marks the instant the two hands overlap.
 p.setMidnight=on=>{
  glow.color.set(on?0x80ffdf:0xffe599)
  for(const hand of [hour,minute]){
   const a=on?0:hand===hour?PI/360:PI/30
   const r=hand.scale.y/2
   hand.rotation.z=a;hand.position.x=-r*sin(a);hand.position.y=r*cos(a)
  }
 }
 p.setMidnight(false)
 face(dial,0,0,.443,.108,.102,red)
 for(const a of sides){
  const x=a*2.891
  box(p,x,1.865,2.318,.159,.152,.506,darkwood)
  rod(p,[x,1.506,2.104],[x,1.85,2.487],.057,copper)
  cyl(p,x,1.957,2.486,.066,.104,.244,darkwood)
  cyl(p,x,2.315,2.486,.208,.162,.507,lit(0xffdb83),6)
  cyl(p,x,2.661,2.486,.056,.281,.199,patina,6)
  cyl(p,x,2.037,2.486,.208,.116,.133,gold,6)
 }
 marquee(p,'1886',2.615,3.038,patina,gold,'#ffec92',.729,2.644)
}
function pipe(p,x,z,y,h,r){
 cyl(p,x,y+h/2,z,r,r,h,copper)
 for(const k of [.1,.55,.946]){
  cyl(p,x,y+h*k,z,r*1.29,r*1.29,.161,iron)
  cyl(p,x,y+.063+h*k,z,r*1.3,r*1.3,.048,gold)
 }
 cyl(p,x,y+h+.01,z,r*.85,r*.85,.025,coal)
 cyl(p,x,y+h+.03,z,r*.614,r*.614,.026,lit(0xff7527))
}
function foundry(p){
 hall(p,3.071,wood,darkwood,copper);door(p,iron,copper,0xff9f34)
 gable(p,3.015,1.362,iron,coal,copper)
 pipe(p,-2.398,-.81,3.181,2.448,.464)
 pipe(p,-1.34,-.81,3.628,2.578,.357)
 pipe(p,2.286,1.064,3.012,1.735,.227)
 pipe(p,2.898,1.064,3.012,1.383,.206)
 for(const a of sides){
  const x=2.044*a
  face(p,x,1.891,2.241,.837,.192,coal,12)
  box(p,x,1.331,2.233,1.672,1.231,.207,coal)
  for(let j=0;j<=6;j++){
   const g=group(p,x,1.869,2.332);g.rotation.z=(j-3)*PI/6
   box(g,0,.751,0,.325,.237,.176,j%2?copper:wood)
  }
  face(p,x,1.819,2.356,.543,.106,lit(0xff722a))
  box(p,x,1.515,2.362,1.072,.648,.112,lit(0xff722a))
  for(let j=-2;j<=2;j++){
   const y=1.65-j*j*.091-.084*sin(j*5)
   gem(p,x+j*.193,y-.169,2.435,.182,y-1,.121,lit(j%2?0xffb522:0xffdf60))
   box(p,x+j*.201,1.568,2.531,.044,1.03,.047,iron)
  }
  box(p,x,1.09,2.346,1.793,.204,.582,iron,.078)
  for(let j=0;j<3;j++){
   const g=group(p,x+a*.62+j*.195-.213,.191,2.546)
   g.rotation.z=(1-j)*.489
   cyl(g,0,.317,0,.152,.118,.743,teal,5)
   cyl(g,0,.819,0,0,.152,.264,lit(mint),5)
  }
 }
 // The smith's roof sign is a gilded anvil.
 box(p,.556,4.241,.767,1.474,.544,.839,coal,.046)
 const g=group(p,.553,4.526,.844);g.rotation.x=-.359
 box(g,0,.03,0,2.075,.247,.89,copper,.079)
 panel(g,[[-1,.118],[1,.118],[.392,.393],[.402,.625],[1.036,.765],[1.063,1.192],[-.931,1.192],[-.931,1.046],[-1.892,1.046],[-1.37,.696],[-.347,.59],[-.387,.363]],0,.497,gold)
 box(g,.069,1.242,0,2.112,.157,.568,butter,.056)
 for(const a of sides)face(g,.055+.693*a,.955,.247,.079,.059,copper,8)
 gem(g,.055,.943,.237,.195,.251,.086,teal)
 gem(g,.055,.943,.291,.115,.168,.057,lit(mint))
 for(let j=-1;j<=1;j++){
  const g=group(p,.486+j*.413,6.143,.343)
  g.rotation.z=-.369*j
  gem(g,0,0,0,.104,.236,.099,lit(0xffac50))
 }
 marquee(p,'FOUNDRY',4.38,3.18,coal,copper,'#ffbe52')
}
function wheel(p,x,y,z,r,spokes=true){
 const g=group(p,x,y,z)
 g.scale.setScalar(r)
 for(let j=0;j<12;j++){
  const b=group(g);b.rotation.z=j*PI/6
  box(b,0,.938,0,.219,.211,.281,copper,.028)
  if(j%2===0&&spokes)box(b,0,.5,0,.124,.876,.16,wood)
 }
 rim(g,0,0,.013,.79,.119,gold)
 face(g,0,0,0,.301,.439,iron,8)
 face(g,0,0,.237,.155,.119,gold,6)
}
function lift(p){
 const pine=0x226070
 box(p,0,.194,0,6.732,.386,4.817,iron,.157)
 box(p,0,.394,0,6.531,.11,4.711,copper)
 box(p,0,1.807,0,3.693,2.983,4.118,coal)
 // Caged lift with an amber worklight behind the concertina gate.
 for(const a of sides){
  const g=group(p,0,1.821,2.079*a);if(a<0)g.rotation.y=PI
  box(g,0,0,0,2.596,2.697,.329,wood)
  box(g,0,0,.116,2.338,2.455,.163,lit(0xffbd51))
  for(let j=-2;j<=2;j++){
   box(g,j*.478,0,.257,.06,2.579,.074,iron)
   for(const b of sides)beam(g,j*.478-.231,-1.184*b,j*.478+.233,1.185*b,.282,.057,.073,iron)
  }
  for(const b of sides){
   box(g,b*1.481,0,.179,.297,2.717,.221,pine)
   face(g,b*1.481,.108,.312,.113,.106,lit(b>0?mint:red))
   for(let j=-4;j<=4;j++)box(g,.231*j,b*1.326,.22,.119,.212,.096,gold).rotation.z=.647
  }
 }
 for(const a of sides){
  for(const b of sides){
   const st=group(p,a*2.321,0,b*1.729)
   beam(st,0,.347,-a*1.193,5.419,0,.36,.437,wood)
   beam(st,0,.357,-a*1.185,5.343,.232*b,.133,.06,copper)
   box(st,0,.653,0,.521,.588,.578,iron)
   for(let j=0;j<3;j++)box(st,-a*.321*j,.871+1.364*j,0,.492,.193,.553,pine)
  }
  for(let j=0;j<3;j++){
   const y=.633+j*1.418,x=a*(2.219-j*.331)
   // Lean the truss toward the shaft, not along the deck.
   const side=group(p,x,y,0);side.rotation.set(-.231,a*PI/2,0,'YXZ')
   for(const b of sides)beam(side,-1.704,.743+b*.718,1.704,.743-b*.718,0,.18,.218,copper)
  }
  box(p,a*1.206,5.374,0,.427,.263,4.12,pine)
  box(p,a*1.206,5.489,0,.437,.082,4.16,gold)
  for(const b of sides)face(p,a*1.206,5.375,b*2.084,.094,.061,lit(gold),8)
  pipe(p,a*2.853,.069,.459,2.477,.273)
  wheel(p,a*2.574,1.882,2.059,.829)
  wheel(p,a*2.591,3.016,2.116,.418)
  for(const b of sides){
   const z=b*.52
   cyl(p,a*1.197,4.077,z,.054,.054,2.381,coal)
  }
 }
 box(p,0,3.336,0,5.33,.202,4.131,pine)
 box(p,0,3.483,0,5.224,.129,4.069,gold)
 box(p,0,4.586,0,3.658,.322,4.021,pine)
 box(p,0,4.746,0,3.544,.084,3.982,copper)
 for(const a of sides){
  const z=a*.819
  face(p,0,5.095,z,1.306,.331,iron,32)
  rim(p,0,5.095,z+.178,1.181,.065,lit(0xffb839))
  wheel(p,0,5.095,z+.235,1.231)
 }
 face(p,0,5.095,0,.242,3.04,copper)
 face(p,0,5.095,1.549,.181,.089,gold,6)
 marquee(p,'MINE LIFT',4.273,3.338,pine,gold)
}
function star(p,x,y,z,r,c){
 const pts=[]
 for(let j=0;j<10;j++){
  const a=PI/2+j*PI/5,d=j%2?r*.461:r
  pts.push([x+d*cos(a),y+d*sin(a)])
 }
 panel(p,pts,z,.183,c)
}
function stage(p){
 const ruby=0xbb2545,rose=lit(0xff5258)
 hall(p,3.748,ruby,wine,gold)
 box(p,0,3.806,0,6.745,.258,4.773,wine,.122)
 box(p,0,3.929,0,6.653,.128,4.652,gold,.055)
 for(let j=0;j<3;j++){
  const w=5.495-j*1.253,d=3.669-j*.541,y=4.256+j*.474
  box(p,0,y,.361+j*.232,w,.619,d,j===2?ruby:wine,.119)
  box(p,0,y+.271,.361+j*.232,w+.111,.126,d+.111,gold,.053)
  box(p,0,y+.349,.361+j*.232,w-.142,.071,d-.161,ruby,.032)
  box(p,0,y+.115,.361+j*.232,w+.055,.088,d+.046,rose,.038)
 }
 for(const a of sides){
  const x=2.937*a
  cyl(p,x,2.203,2.109,.362,.362,4.031,wine,12)
  for(let i=-1;i<=1;i++)box(p,x+.153*i,2.189,2.452-.033*i*i,.073,3.297,.073,i?lit(gold):rose)
  for(const b of sides){
   cyl(p,x,2.176+b*1.749,2.109,.402,.398,.271,gold,12)
   cyl(p,x,2.176+b*1.935,2.109,.449,.447,.137,ruby,12)
  }
  ball(p,x,4.325,2.109,.229,.229,.229,lit(butter),12)
  windowPane(p,a*1.883,1.77,2.114,1.091,1.869,gold,0xff8847)
  for(const b of sides){
   const curtain=group(p,a*1.876+.282*b,1.814,2.407)
   cyl(curtain,0,.381,0,.239,.093,.827,ruby)
   cyl(curtain,0,-.404,0,.106,.229,.792,ruby)
   cyl(curtain,0,-.026,0,.137,.14,.111,gold)
   const px=a*1.952+b*.586
   cyl(p,px,.557,2.746,.047,.064,1.068,gold)
   cyl(p,px,.113,2.746,.079,.177,.221,copper)
   ball(p,px,1.086,2.746,.102,.102,.102,gold)
   beam(p,px,1.012,a*1.952,.821,2.75,.098,.113,ruby)
  }
 }
 door(p,ruby,gold)
 for(let j=-4;j<=4;j++){
  const ray=group(p,0,4.244,2.294);ray.rotation.z=j*.294
  beam(ray,0,.435,0,j%2?1.369:1.822,0,.118,.176,gold)
  face(ray,0,j%2?1.369:1.822,.074,.096,.142,lit(cream),8)
 }
 const badge=group(p,0,4.654,2.497);badge.rotation.x=-.243
 face(badge,0,0,0,.808,.267,wine,24)
 rim(badge,0,0,.147,.757,.064,gold)
 star(badge,0,0,.188,.699,lit(0xffe167))
 box(p,0,3.383,2.09,5.501,.967,.809,ruby,.16)
 for(const a of sides){
  box(p,0,3.372+a*.567,2.483,5.092,.215,.173,wine,.064)
  for(let j=-7;j<=7;j++)face(p,j*.337,3.372+a*.607,2.598,.074,.104,lit(j%2?0xffad32:0xffef9d),8)
 }
 marquee(p,'THEATRE',4.935,3.393,wine,gold,'#ffffc5',.807,2.651)
}
const plans={golf,pinball,rescue,freight,clock,foundry,lift,stage}
export function lowerBuilding(id){
 const p=group()
 plans[id](p)
 wireLights(p)
 return p
}
