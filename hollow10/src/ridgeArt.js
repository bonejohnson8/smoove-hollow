// The five hilltop landmarks. All architecture is in local coordinates,
// looking down the mountain (+Z). The middle arches are real footpaths.
import * as T from 'three'
import {group,box,ball,gem,rod,cyl,ring,label,bake} from './geo.js'
const {PI,sin,cos,abs}=Math,TAU=PI*2,dirs=[-1,1]
const night=0x20334d,shade=0x30526a,water=0x2ca4ab,turquoise=0x4adae0,
 foam=0xd9ffe5,red=0xe74f34,plum=0x5a3249,ivory=0xfff0c7,honey=0xffb333,
 orange=0xef7e33,cherry=0xb63733,slate=0x355879,moss=0x24685c,
 pine=0x16495b,mid=0x976043,wood=0x593436,peach=0xfdbf80,saffron=0xffda78
function circle(g,x,y,z,r,d,col,n=20){
 return rod(g,[x,y,z-.5*d],[x,y,z+.5*d],r,col,r,n)
}
function rim(g,x,y,z,r,d,col){
 const m=ring(g,x,y,z,r,d,col);m.rotation.x=0;return m
}
function jewel(g,x,y,z,r,col){
 for(let i of [0,.5*PI])gem(g,x,y,z,r*.33,r,r*.21,col).rotation.z=i
}
function marquee(g,x,y,z,w,h,str,col=night,fg='#fff5c7',trim=honey){
 box(g,x,y,z,w+.19,h+.17,.21,wood,.08)
 box(g,x,y,z+.095,w+.101,h+.115,.092,trim,.047)
 box(g,x,y,z+.16,w,h,.076,col,.038)
 label(g,str,x,y+.016,z+.206,w-.18,h*.874,fg)
}
function windowpane(g,x,y,z,w,h,c=water){
 box(g,x,y,z,w+.164,h+.18,.155,night,.062)
 box(g,x,y+.015,z+.075,w,h,.088,c,.038)
 // A stripe and two highlights, scaled to stay inside the sash.
 box(g,x,y+h*.41,z+.125,w,.126*h,.014,shade)
 for(let i=0;i<2;i++)box(g,x+(.17-i*.18)*w,y,z+.127,w*(i?.05:.13),h*.72,.014,c===water?turquoise:saffron).rotation.z=-.45
 box(g,x,y-h*.5-.06,z+.084,w+.29,.143,.26,ivory,.046)
}
function platform(g,w,d,y){
 box(g,0,y-.244,0,w,d>.1?.39:.2,d,wood,.069)
 box(g,0,y-.248,0,w+.046,.097,d+.052,honey)
 box(g,0,y,0,w+.18,.17,d+.138,mid,.052)
 for(let j=0;j<10;j++)box(g,(j-4.5)*(w/10),y+.085,0,w/10-.036,.094,d-.024,j%3?peach:orange)
}
function booth(g,w,d,h,col,a=0){
 box(g,0,h*.5,0,w,h,d,col,.14)
 for(const x of dirs)for(const z of dirs){
  box(g,x*(w*.5-.091),h*.5,z*(d*.5-.085),.28,h+.086,.26,wood,.07)
  for(let y of [.23,h-.22])box(g,x*(w*.5-.091),y,z*(d*.5-.085),.32,.166,.3,honey)
 }
 for(let i=0;i<a;i++)box(g,0,.27+i*.268,0,w+.03,.026,d+.044,mid)
 box(g,0,.124,0,w+.2,.233,d+.124,wood,.051)
}
function loudspeaker(g,x,y,z,r){
 circle(g,x,y,z,r,.34,night)
 rim(g,x,y,z+.191,.91*r,.061*r,peach)
 circle(g,x,y,z+.19,r*.743,.11,shade)
 circle(g,x,y,z+.24,r*.513,.083,night)
 circle(g,x,y,z+.315,r*.292,.08,honey)
}
function boothLight(g,x,y,z){
 box(g,x,y,z,.126,.76,.112,wood)
 cyl(g,x,y+.166,z,.189,.204,.395,saffron,8)
 cyl(g,x,y+.45,z,.086,.253,.18,night,8)
 ball(g,x,y+.55,z,.068,.092,.068,orange,6)
}
function canopy(g,y,w,d,c,h,isMetal=false){
 // Broad hipped roof with standing seams.
 const profile=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[-w*.275,h,0],[w*.275,h,0]]
 const vertices=[]
 for(const tri of [[0,4,5],[5,1,0],[1,5,2],[2,5,4],[2,4,3],[3,4,0]]){
  for(let i of tri)vertices.push(...profile[i])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals()
 const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));roof.position.y=y;g.add(roof)
 box(g,0,y-.15,0,w-.19,.27,d-.143,wood,.042)
 box(g,0,y-.02,0,w+.047,.145,d+.015,c,.04)
 const edge=isMetal?0x52a594:cherry
 for(let i=0;i<4;i++){
  const [x,,z]=profile[i]
  rod(g,[x,y+.037,z],[Math.sign(x)*w*.275,y+h+.043,0],.083,edge)
 }
 for(let j=-4;j<=4;j++)rod(g,[j*w*.061,y+h+.033,0],[j*w*.061,y+.031,d*.5],.036,edge)
 box(g,0,y+h,0,w*.602,.17,.18,edge,.062)
}
function station(g,parts,animate,light,state,portals){
 const top=3.191
 for(let d of dirs){
  const g=group(portals)
  for(let z of [-1,1]){
   const x=d*2.76
   rod(g,[x,.01,z*1.72],[2.2*d,top,1.48*z],.262,wood,.207,8)
   cyl(g,x,.38,z*1.72,.316,.44,.76,mid,8)
   cyl(g,x,.76,z*1.72,.359,.365,.147,honey,8)
   cyl(g,x,.162,z*1.72,.484,.526,.28,night,8)
   rod(g,[x,.91,z*1.71],[d*1.15,top-.158,z*1.476],.14,mid,.147,6)
   rod(g,[x,.64,z*1.73],[d*3.48,top-.126,z*1.7],.145,mid,.148,6)
  }
  for(let z of dirs)rod(g,[d*2.68,.5,z*1.56],[d*2.31,top-.25,-1.57*z],.118,mid)
  box(g,d*2.638,1.68,1.788,1.07,1.613,.475,wood,.118)
  loudspeaker(g,d*2.638,1.403,2.023,.425)
  loudspeaker(g,d*2.638,2.039,2.023,.204)
 }
 platform(g,7.53,4.42,top)
 const hut=group(g,0,top+.133,-.312)
 booth(hut,5.6,3.31,2.065,honey,2)
 for(let i=-2;i<3;i++)windowpane(hut,i*1.022,1.041,1.676,.813,1.148,orange)
 for(let d of dirs)for(let j=-1;j<=1;j++){
  let side=group(hut,2.82*d,1.041,j*.929)
  side.rotation.y=d*PI*.5;windowpane(side,0,0,0,.666,1.148)
 }
 for(const d of dirs){
  box(g,d*3.618,top+.743,0,.094,.111,4.12,wood)
  for(let i=-2;i<=2;i++)box(g,d*3.618,top+.421,i,.12,.804,.114,wood)
  for(let i=0;i<3;i++)box(g,d*(3.618-i*.545),top+.412,2.026,.103,.761,.114,wood)
  box(g,d*3.022,top+.716,2.025,1.43,.117,.118,wood)
  boothLight(g,d*3.618,top+1,2.026)
  light(g,d*3.618,top+1.197,2.17,1.35,0xffaa54,.63)
 }
 canopy(hut,2.113,6.86,4.34,red,.92)
 marquee(g,0,3.238,2.35,4.572,.932,'SMOOVE  FM',red,'#fff9d8',saffron)
 // A physical three-lamp readout is visible on the eave even at the station.
 for(let i=0;i<3;i++){
  const x=(i-1)*.612,y=4.052,col=[0x88ffd3,0xffdd6e,0xff7355][i]
  circle(g,x,y,2.29,.294,.218,wood)
  circle(g,x,y,2.425,.245,.121,honey)
  circle(g,x,y,2.5,.203,.092,night)
  const lamp=group(parts,x,y,2.57)
  const lens=new T.MeshBasicMaterial({color:col})
  ball(lamp,0,0,0,.19,.19,.11,lens,8)
  light(lamp,0,0,.128,1.254,col,.74)
  animate(t=>{lamp.visible=!!((state.broadcast?.mask||0)&(1<<i))||!!state.broadcast?.live})
 }
 // Roof antenna and a tiny meter that comes to life with the broadcast.
 for(let i=0;i<6;i++)cyl(g,-1.34,6.57+i*.482,-.36,.11,.13,.515,i%2?ivory:red,8)
 for(const d of dirs){
  rod(g,[-1.34,8.665,-.36],[-1.34+1.844*d,5.643,.99],.033,shade)
  for(let j=0;j<2;j++)rod(g,[-1.34,8.68-j*.506,-.36],[-1.34+d*(.71+j*.42),8.68-j*.506,-.36],.058,night)
 }
 ball(g,-1.34,9.311,-.36,.176,.203,.176,red,8)
 const bulb=light(parts,-1.34,9.327,-.242,1.66,0xff6446,.65)
 animate(t=>{bulb.material.opacity=.43+.35*sin(t*4)})
 const dish=group(g,1.233,6.493,.045);dish.rotation.x=-.67;dish.rotation.y=.414
 rod(g,[1.233,5.961,-.4],[1.233,6.493,.045],.072,night)
 rod(dish,[0,0,-.448],[0,0,0],.2,ivory,.833,18)
 circle(dish,0,0,.011,.742,.064,slate,18);rim(dish,0,0,.055,.799,.046,ivory)
 for(let i=0;i<3;i++)rod(dish,[.81*sin(i*TAU/3),.81*cos(i*TAU/3),.04],[0,0,.516],.024,saffron)
 circle(dish,0,0,.531,.113,.225,red)
 const bars=new T.InstancedMesh(new T.BoxGeometry(.245,.583,.131),new T.MeshLambertMaterial(),11)
 const bar=new T.Object3D()
 for(let i=0;i<11;i++)bars.setColorAt(i,new T.Color(i%2?ivory:honey))
 bars.position.set(0,4.373,1.457);bars.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parts.add(bars)
 animate(t=>{
  bars.visible=!!state.broadcast?.live
  if(!bars.visible)return
  for(let i=0;i<11;i++){
   bar.position.x=.42*(i-5)
   bar.scale.y=.14+.81*(.5+.5*sin(4*t+i*.91))
   bar.updateMatrix();bars.setMatrixAt(i,bar.matrix)
  }
  bars.instanceMatrix.needsUpdate=true
 })
 const badge=group(parts,0,5.391,1.889)
 marquee(badge,0,0,0,1.795,.548,'ON AIR',red,'#fff6bd',ivory)
 bake(badge)
 animate(t=>{badge.visible=!!state.broadcast?.live})
}
function vinyl(g,parts,animate,light){
 booth(g,6.69,4.16,3.52,moss,10)
 canopy(g,3.67,7.73,4.98,0x19837f,1.066,true)
 const door=group(g,0,0,2.121)
 box(door,0,1.375,0,1.79,2.75,.18,honey,.075)
 box(door,0,1.276,.125,1.412,2.452,.16,cherry,.061)
 windowpane(door,0,1.79,.189,1.015,1.02)
 circle(door,.412,.951,.201,.091,.187,saffron)
 for(const d of dirs){
  windowpane(g,d*2.07,1.72,2.13,1.67,1.584)
  boothLight(g,d*3.278,2.612,2.236)
  light(g,d*3.278,2.885,2.377,1.65,honey,.42)
  const rack=group(g,d*2.19,0,2.514)
  box(rack,0,.392,0,1.831,.785,.812,mid,.06)
  for(let j of dirs)box(rack,.899*j,.739,0,.051,.478,.816,wood)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   const x=(j-.5)*.826,z=i*.17-.29,y=1.062-i*.073,r=group(rack,x,y,z)
   r.rotation.x=-.229
   const c=[cherry,water,ivory,honey,red,turquoise,plum,orange][i*2+j]
   circle(r,0,.06,0,.341,.054,night)
   box(r,0,-.034,.026,.75,.67,.047,c)
   if(j===1)jewel(r,0,.038,.078,.255,foam)
   else circle(r,0,.035,.071,.262,.053,peach)
  }
  loudspeaker(g,d*2.78,3.188,2.215,.377)
 }
 marquee(g,0,3.258,2.486,4.137,.903,'NEEDLE DROP',plum,'#ffde81',orange)
 const spin=group(parts,0,4.616,1.61)
 circle(spin,0,0,0,1.423,.188,night,32)
 for(let i=0;i<5;i++)rim(spin,0,0,.115,.762+i*.121,.022,shade)
 rim(spin,0,0,.092,1.41,.045,honey)
 circle(spin,0,0,.121,.663,.119,0xff654a)
 circle(spin,0,0,.192,.125,.119,ivory)
 for(let d of dirs){
  const r=group(spin,0,0,.191);r.rotation.z=d===1?.61:PI+.61
  for(let i=0;i<2;i++)box(r,i*.19,1.03,0,i?.064:.135,.523,.03,0x5d839a)
  jewel(spin,0,.399*d,.235,.156,ivory)
 }
 bake(spin)
 animate(t=>{spin.rotation.z=-t*.78})
 circle(g,1.4,5.153,1.558,.166,.981,wood)
 circle(g,1.4,5.153,2.054,.133,.143,honey)
 rod(g,[1.4,5.153,2.034],[1.22,4.256,2.073],.052,ivory)
 rod(g,[1.22,4.256,2.073],[.883,4.101,2.067],.052,ivory)
 box(g,.867,4.09,2.053,.302,.192,.166,honey,.03).rotation.z=.489
}
function gondola(g,col){
 const cabin=group(g)
 box(cabin,0,0,0,2.102,1.786,1.432,col,.206)
 box(cabin,0,.18,0,2.146,.94,1.46,night,.153)
 for(let d of dirs){
  for(let x of dirs)box(cabin,d*.487,.21,x*.73,.826,.724,.081,water,.04)
  box(cabin,d*1.063,.235,0,.086,.685,1.176,turquoise,.04)
 }
 box(cabin,0,.908,0,2.164,.166,1.493,ivory,.081)
 box(cabin,0,-.422,0,2.113,.145,1.45,ivory)
 box(cabin,0,-.837,0,1.947,.156,1.302,night,.065)
 rod(cabin,[.71,1.01,0],[.62,1.232,0],.078,night)
 rod(cabin,[.62,1.232,0],[-.33,1.336,0],.077,night)
 rod(cabin,[-.33,1.336,0],[-.33,1.644,0],.083,night)
 for(let d of dirs)circle(cabin,-.33+.177*d,1.61,0,.14,.178,night)
 circle(cabin,0,-.501,.729,.221,.152,honey)
 bake(cabin)
 return cabin
}
function tram(g,parts,animate,light,state,portals){
 for(let d of dirs){
  const wing=group(portals,d*2.732,0,0)
  booth(wing,2.21,3.774,3.65,red,3)
  windowpane(wing,0,1.792,1.945,1.549,1.289)
  box(wing,0,.961,2.025,1.926,.122,.489,ivory,.05)
  for(let i=-1;i<=1;i++)box(wing,i*.59,3.05,1.912,.472,.62,.09,ivory,.045)
  for(let i=0;i<2;i++){
   const x=i===0?-1:1
   box(wing,.982*x,1.88,2.03,.169,3.695,.264,wood,.047)
   boothLight(wing,.982*x,2.46,2.231)
   light(wing,.982*x,2.652,2.355,1.33,honey,.42)
  }
  for(let i=0;i<3;i++)box(wing,d*1.104,1.635,i*1.167-1.167,.128,1.508,.846,water,.035)
 }
 canopy(g,3.974,8.55,4.692,0x157475,1.294,true)
 box(g,0,3.576,0,7.491,.551,3.729,mid,.072)
 marquee(g,0,3.577,2.167,5.984,.889,'CLOUDLINE  DEPOT',night,'#ffefc4',honey)
 const clock=group(g,0,4.765,1.708)
 circle(clock,0,0,0,.869,.419,wood)
 circle(clock,0,0,.205,.765,.176,ivory)
 rim(clock,0,0,.266,.802,.058,honey)
 for(let i=0;i<12;i++){
  let a=i*PI/6
  box(clock,.6*sin(a),.6*cos(a),.306,.046,.126,.043,mid).rotation.z=-a
 }
 const hour=group(parts,0,4.765,2.039),minute=group(parts,0,4.765,2.111)
 box(hour,0,.176,0,.1,.4,.078,night,.036)
 box(minute,0,.24,0,.071,.554,.063,red,.025)
 circle(minute,0,0,.04,.082,.04,honey)
 animate((t,s)=>{hour.rotation.z=-s.hour*TAU/12;minute.rotation.z=-s.hour*TAU})
}
function kite(g,parts,animate,light){
 // Aligned takeoff slats, a canvas glider banked slightly into the wind.
 for(let i=-7;i<=7;i++){
  box(g,.526*i,.128,-.14,.47,.256,4.43,i%3?mid:peach)
  for(let d of dirs)cyl(g,.526*i,.263,d*1.791,.061,.06,.048,wood,7)
 }
 for(let d of dirs){
  const x=3.62*d
  cyl(g,x,1.975,.261,.061,.127,3.93,wood)
  ball(g,x,4.077,.261,.132,.165,.132,saffron,6)
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   box(g,x+d*(.173+j*.261),3.736-i*.261,.261+.126*sin(j*1.43),.279,.263,.077,(i+j)%2?ivory:cherry)
  }
  for(let z of [-1.933,1.627])boothLight(g,x,.709,z)
 }
 const wing=group(parts,0,1.327,-.027)
 for(let d of dirs){
  const x=d*.424
  rod(wing,[x,-.33,-1.988],[x,-.33,1.292],.125,night)
  rod(wing,[x,-.33,1.292],[x,-.016,1.537],.124,night,.097)
  rod(wing,[0,1.856,.785],[d*1.266,-.146,.624],.074,mid)
  rod(wing,[d*1.266,-.164,.624],[d*3.602,1.119,-.142],.032,shade)
  rod(wing,[0,1.463,-1.853],[d*3.564,1.113,-.335],.027,night)
  for(let i=0;i<7;i++){
   const t=i/7,u=(i+1)/7
   const pts=[]
   function point(f,v){
    pts.push(f*d*3.87,2.066-.863*f-.282*v,1.396-1.97*f-v*(2.65-1.472*f))
   }
   point(t,0);point(u,0);point(t,1);point(u,0);point(u,1);point(t,1)
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));geometry.computeVertexNormals()
   wing.add(new T.Mesh(geometry,new T.MeshLambertMaterial({color:[red,honey,ivory,turquoise,water,ivory,red][i]})))
   rod(wing,[t*d*3.87,2.066-.863*t,1.396-1.97*t],[u*d*3.87,2.066-.863*u,1.396-1.97*u],.086,i===2||i===5?ivory:honey)
  }
  rod(wing,[d*3.84,1.215,-.529],[d*3.84,.921,-1.781],.08,red)
 }
 rod(wing,[0,1.454,-2.121],[0,2.013,1.335],.095,mid)
 box(wing,0,-.002,-.055,1.183,.57,1.842,cherry,.182)
 box(wing,0,.267,.304,.991,.077,.885,honey,.024)
 for(let x of dirs)rod(wing,[x*.524,.204,.63],[x*.125,1.668,-1.317],.056,peach)
 circle(wing,0,.281,1.113,.409,.959,cherry)
 const fan=group(wing,0,.279,1.676)
 for(let d of dirs)ball(fan,.465*d,0,0,.464,.126,.061,ivory,8)
 circle(fan,0,0,.054,.152,.133,honey)
 wing.remove(fan);bake(wing);wing.add(fan)
 animate(t=>{fan.rotation.z=.87*t;wing.rotation.z=.038*sin(t*1.87);wing.position.y=1.327+.061*sin(t*1.87)})
 const placard=group(g,0,0,.265)
 for(let d of dirs){
  rod(placard,[d*3.62,3.95,0],[d*1.746,4.279,0],.068,night)
  for(let j=0;j<4;j++){
   const x=3.35-.366*j
   ball(placard,x*d,3.888+.061*j,.023,.108,.121,.101,[red,saffron,water,ivory][j],7)
  }
 }
 marquee(placard,0,4.359,.042,3.749,.822,'KITE  BLUFF',water,'#fffddb',saffron)
}
function stars(g,parts,animate,light){
 const indigo=0x443561,purple=0x6657a4,lilac=0x9174c3
 cyl(g,0,.25,0,3.383,3.556,.5,night,22)
 cyl(g,0,1.706,0,3.051,3.199,2.81,indigo,24)
 for(let i=0;i<16;i++){
  const a=TAU*i/16,r=3.128
  let p=group(g,r*sin(a),0,r*cos(a));p.rotation.y=a
  box(p,.588,1.666,0,.127,2.51,.223,lilac)
  if(i===0)continue
  box(p,0,1.684,.009,.719,1.755,.115,night,.051)
  box(p,0,1.681,.109,.517,1.496,.122,i%7?honey:peach,.045)
  box(p,0,1.687,.187,.684,.092,.1,mid)
  box(p,0,1.687,.188,.083,1.722,.081,wood)
  box(p,0,.872,.157,.806,.13,.29,lilac)
  if(i%2>0)light(p,0,1.649,.218,2.18,0xffbe65,.41)
 }
 for(let y of [.441,2.856,3.21])cyl(g,0,y,0,3.391,3.377,.116,honey,28)
 box(g,0,1.276,3.091,1.638,2.427,.544,lilac,.245)
 box(g,0,1.207,3.239,1.364,2.326,.36,plum,.174)
 jewel(g,0,1.822,3.491,.4,honey)
 circle(g,.39,.965,3.492,.082,.152,honey)
 marquee(g,0,3.988,3.222,3.869,.9,'STARFALL',night,'#ffe58f',lilac)
 for(let d of dirs){
  jewel(g,d*2.252,3.226,2.741,.284,saffron)
  light(g,d*2.252,3.226,2.822,1.141,0xffde93,.68)
  light(g,d*1.233,1.642,3.192,2.42,0xff9b3d,.6)
 }
 const dome=group(parts,0,3.209,0)
 ball(dome,0,0,0,3.021,2.525,3.018,purple,24)
 for(let i=0;i<12;i++){
  const a=TAU*i/12,arch=group(dome)
  arch.rotation.y=a
  for(let j=0;j<6;j++){
   let t=PI*j/12,u=PI*(j+1)/12
   rod(arch,[0,2.54*sin(t),3.062*cos(t)],[0,2.54*sin(u),3.062*cos(u)],.056,lilac,.058,6)
  }
  jewel(arch,0,.626,2.982,.137,honey)
  if(i%2===0){
   jewel(arch,.363,1.376,2.593,.195,saffron)
   jewel(arch,-.358,1.726,2.235,.107,ivory)
  }
 }
 ball(dome,0,2.512,0,.362,.166,.362,honey,10)
 const scope=group(dome,0,1.078,.404)
 scope.rotation.x=-.51
 for(let [z,h,r,k] of [[2.157,1.082,.894,night],[2.649,.293,.963,honey],[3.47,1.294,.676,slate],[3.025,.153,.771,saffron],[4.139,.452,.779,honey],[4.334,.13,.653,night],[4.401,.149,.534,water]])circle(scope,0,0,z,r,h,k)
 rim(scope,0,0,4.489,.482,.043,turquoise)
 ball(scope,-.14,.141,4.485,.172,.092,.053,foam,9)
 bake(dome)
 animate(t=>{dome.rotation.y=.826+.236*sin(t*.386)})
}
export function landmark(g,id,listen,light,state){
 const stone=group(g),parts=group(g)
 // The tower and depot have walk-through arches. Give both halves their
 // own visibility so a walker sees the supports even beneath the cutaway roof.
 const portals=id===0||id===2?group(g.parent,0,0,g.position.z):null
 const make=[station,vinyl,tram,kite,stars][id]
 make(stone,parts,listen,light,state,portals)
 bake(stone)
 if(portals)for(let wing of portals.children)bake(wing)
 return portals
}
export function cable(parent,grow,listen){
 // Each car follows the support cable. Supporting ropes and cabins share a
 // continuous sag function so the carriage never slides off the wire.
 const length=39,half=length/2
 const height=x=>7.002+1.674*(x/half)**2
 const k=group(parent),cableZ=17.317
 function coord(x){return [x,height(x),cableZ]}
 for(let i=0;i<24;i++)rod(k,coord(i/24*length-half),coord((i+1)/24*length-half),.044,night)
 for(let d of dirs){
  const x=half*d
  for(let l of dirs){
   rod(k,[x+l*1.941,-12,cableZ],[x+l*.174,height(x),cableZ],.244,red,.141,6)
   for(let i=-3;i<2;i++)rod(k,[x+l*(1.15-.315*i),3.363*i,cableZ],[x-l*(1.15-.315*(i+1)),3.363*(i+1),cableZ],.112,cherry)
  }
  box(k,x,height(x)-.088,cableZ,2.682,.176,.3,night)
 }
 bake(k)
 for(let j=0;j<4;j++){
  const car=gondola(parent,[red,honey,moss,red][j])
  listen(t=>{
   const x=((j*.25+t*.047)%1)*length-half
   car.position.set(x+.33,height(x)-1.61,cableZ)
   car.rotation.z=sin(t*2.25+j)*.043
   car.visible=abs(x)<half-.65
  })
 }
}
