// Hand-built shopfronts. Local +Z is the street side, and all measurements use town units.
import * as T from 'three'
import {mat,box,ball as orb,cyl,group as createGroup} from './geo.js'
const {PI,sin,cos,atan2,hypot}=Math
const sides=[-1,1]
const cocoa=0x5b3541,oaky=0x934f32,oak=0xb76a3e,pine=0xe69850,honey=0xffbd47,vanilla=0xffebba,clay=0xe24f37,berry=0xab333c,slate=0x41435d,glass=0xffc65a,glint=0xffe89e,leaf=0x639841,bud=0x99bf45
const geomCache=new Map()
function geo(id,fn){if(!geomCache.has(id)){const g=fn();g.userData.shared=true;geomCache.set(id,g)}return geomCache.get(id)}
function group(p,x=0,y=0,z=0,ry=0){const g=createGroup(p,x,y,z);g.rotation.y=ry;return g}
function under(p,ge,x,y,z,a,b,d,col){let m=new T.Mesh(ge,mat(col));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m}
function gem(p,x,y,z,w,h,d,col){return under(p,geo('gem',()=>new T.DodecahedronGeometry(1,0)),x,y,z,w,h,d,col)}
function tire(p,x,y,z,r,h,col,tilt=0,n=12){
 const m=cyl(p,x,y,z,r,r,h,col,n);m.rotation.x=tilt;return m
}
function wheel(p,x,y,z,r,d,col,n=16){return tire(p,x,y,z,r,d,col,PI/2,n)}
function bar(p,x,y,a,b,z,t,d,col,r=0){let m=box(p,(x+a)/2,(y+b)/2,z,hypot(x-a,y-b),t,d,col,r);m.rotation.z=atan2(b-y,a-x);return m}
function seed(n){let t=n;return ()=>((t=(Math.imul(t,1664525)+1013904223)>>>0)>>>8)/16777216}
function plaque(p,word,x,y,z,w,h,dark=cocoa,bright=vanilla,border=honey){
 const f=group(p,x,y,z);f.rotation.x=-.16
 box(f,0,-.04,-.076,w+.2,h+.21,.22,cocoa,.092)
 box(f,0,0,.04,w+.12,h+.12,.11,border,.047)
 box(f,0,0,.105,w,h,.086,dark,.043)
 for(const s of sides)wheel(f,s*(w/2-.13),0,.171,.047,.025,border,7)
 const a=document.createElement('canvas');a.width=768;a.height=Math.round(768*(h-.05)/(w-.51))
 const ctx=a.getContext('2d')
 ctx.fillStyle=new T.Color(bright).getStyle()
 ctx.font="180px 'Fat','Arial Black','DejaVu Sans',sans-serif"
 const ts=ctx.measureText(word)
 ctx.scale(Math.min(755/ts.width,a.height/138),a.height/175)
 ctx.textAlign='center';ctx.textBaseline='alphabetic'
 const tx=384/ctx.getTransform().a
 ctx.fillText(word,tx,152)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w-.52,h-.052),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))
 m.position.z=.163;f.add(m);return f
}
function gable(p,w,z,h,rise,body,col,eaves,trim){
 const sp=new T.Shape();sp.moveTo(-w,0);sp.lineTo(w,0);sp.lineTo(0,rise);sp.closePath()
 under(p,geo(['gable',w,z,rise].join(':'),()=>new T.ExtrudeGeometry(sp,{depth:z*2,bevelEnabled:false})),0,h,-z,1,1,1,body)
 const len=hypot(w,rise),theta=atan2(rise,w),n=6
 for(const s of sides){
  const g=group(p,0,h+rise,0);g.rotation.z=-s*theta
  box(g,s*len*.54,.017,0,len*1.135,.238,z*2+.564,eaves,.072)
  for(let j=0;j<n;j++){
   const m=group(g,s*(j+.5)*(len*1.101/n),.168,0);m.rotation.z=s*.068
   box(m,0,0,0,len*1.114/n,.114,z*2+.66,col,.052)
   box(m,-s*(len*1.078/n)*.5,.053,0,.028,.014,z*2+.606,eaves)
   for(let k=0;k<5;k++)box(m,0,.056,-1.98+k*.916+j%2*.453,len*1.081/n,.022,.031,eaves)
  }
  for(const f of sides)box(g,s*len*.534,.062,f*(z+.365),len*1.138,.36,.164,trim,.065)
  box(g,s*len*1.103,.113,0,.149,.302,z*2+.81,trim,.064)
 }
 box(p,0,h+rise+.182,0,.404,.25,z*2+.835,eaves,.101)
 box(p,0,h+rise+.244,0,.341,.192,z*2+.882,col,.087)
}
function shell(p,col,trim,accent,h=3.27,vertical=false){
 box(p,0,.244,0,6.52,.483,4.862,slate,.092)
 box(p,0,h/2+.204,0,6.24,h-.348,4.514,col)
 box(p,0,.556,0,6.413,.168,4.72,trim)
 for(let j=0;j<8;j++){
  let y=.72+(h-.57)/8*j
  let c1=new T.Color(col).multiplyScalar(j%2?.93:1.05).getHex()
  if(!vertical)box(p,0,y,0,6.283,(h-.62)/8,4.566,c1)
  else for(const s of sides){
   box(p,(j-3.5)*.731,h/2+.2,s*2.28,.092,h-.45,.08,c1)
   box(p,3.126*s,h/2+.2,(j-3.5)*.528,.071,h-.45,.073,c1)
  }
 }
 box(p,0,h-.114,0,6.414,.239,4.745,trim)
 for(const s of sides){
  for(const j of sides){
   box(p,s*3.073,h*.5+.151,2.225*j,.234,h-.279,.251,trim,.04)
   box(p,s*3.071,.569,2.225*j,.324,.217,.34,accent)
  }
  for(const j of sides){
   const a=group(p,s*3.146,0,j*1.023,s*PI/2)
   windowpane(a,0,1.894,0,1.224,1.324,trim,accent)
  }
 }
}
function windowpane(p,x,y,z,w,h,frame,accent,lit=glass){
 const g=group(p,x,y,z)
 box(g,0,0,.045,w+.173,h+.188,.118,frame,.048)
 box(g,0,0,.139,w,h,.135,accent,.063)
 box(g,0,0,.206,w-.172,h-.189,.09,lit)
 box(g,0,-h*.06,.251,w-.13,.064,.044,frame)
 box(g,0,0,.247,.078,h-.189,.069,frame)
 box(g,0,-h*.5-.022,.184,w+.19,.128,.248,frame,.049)
 for(let i of sides){
  box(g,i*w*.206,h*.291,.254,(w-.288)*.445,.074,.024,glint)
  box(g,i*w*.206,-h*.327,.254,(w-.288)*.445,.11,.024,0xef963c)
 }
 return g
}
function door(p,body,trim=vanilla,sill=oak){
 box(p,0,.106,2.684,2.11,.224,.897,sill,.079)
 box(p,0,.298,2.495,1.954,.164,.697,sill,.049)
 box(p,0,1.605,2.316,1.877,2.732,.221,cocoa,.106)
 box(p,0,1.586,2.41,1.683,2.587,.123,trim,.052)
 box(p,0,1.566,2.478,1.426,2.331,.129,body,.051)
 for(let j of [-1,0,1])box(p,j*.338,1.224,2.541,.034,1.574,.026,cocoa)
 for(let i of sides) box(p,0,1.421+i*.636,2.574,1.232,.076,.085,trim)
 wheel(p,0,2.069,2.556,.435,.088,cocoa)
 wheel(p,0,2.069,2.622,.368,.095,honey)
 wheel(p,0,2.069,2.677,.28,.053,glint)
 orb(p,.463,1.271,2.616,.128,.122,.115,honey)
}
function lamp(p,x,y,z){
 box(p,x,y+.29,z-.108,.159,.174,.444,cocoa)
 box(p,x,y,z,.316,.459,.316,honey,.057)
 for(let i of sides)tire(p,x,y+i*.227,z,.245,.119,cocoa,0,8)
 box(p,x-.08,y,z+.159,.07,.272,.018,0xfff7c4)
}
function flowers(p,x,y,z,width){
 box(p,x,y,z,width,.345,.55,oak,.043)
 box(p,x,y+.147,z,width+.111,.073,.61,pine)
 for(let i=0;i<6;i++){
  let xx=x+(i-2.5)*width/6,yy=y+.276+.079*sin(3.52*i)
  orb(p,xx,yy,z,.245,.217,.226,i%2?leaf:bud)
  gem(p,xx-.018,yy+.14,z+.148,.133,.138,.147,[vanilla,clay,honey,0xf7819f][i%4])
 }
}
function chimney(p,x,z,h){
 box(p,x,h-.933,z,.724,1.876,.648,0xc96548,.069)
 for(let j=1;j<=4;j++)box(p,x,h-.327*j,z,.739,.044,.668,0xf49567)
 box(p,x,h,z,.844,.218,.782,0xad4d41,.071)
 box(p,x,h+.111,z,.572,.045,.527,cocoa)
}
function hut(p,isHome){
 const tiles=isHome?0x35a9a8:0xd85e38,shade=isHome?0x287081:0x883637,doorway=isHome?0x298787:0x9b4731
 if(isHome)shell(p,0xf1be74,oaky,pine)
 else{
  shell(p,pine,oaky,pine)
  for(let j=0;j<7;j++){
   const c=j%2?0xd68646:0xc07644
   box(p,0,.744+j*.377,0,6.247,.371,4.636,c,.071)
   for(let s of sides){
    wheel(p,3.079*s,.744+j*.377,2.356,.195,.184,c,9)
    wheel(p,3.079*s,.744+j*.377,2.453,.124,.035,0xf6ba75,9)
   }
  }
 }
 gable(p,3.221,2.305,3.27,1.939,vanilla,tiles,shade,shade)
 chimney(p,isHome?-2.15:2.17,-.59,5.372)
 door(p,doorway)
 if(!isHome)for(let s of sides)bar(p,0,3.368,1.516*s,4.221,2.317,.137,.156,oaky)
 wheel(p,0,4.004,2.319,.493,.126,shade)
 wheel(p,0,4.004,2.403,.382,.089,glass)
 for(let i of [0,1])box(p,0,4.004,2.457,.746,.078,.06,shade).rotation.z=i*PI/2
 for(let s of sides){
  windowpane(p,s*2.073,1.924,2.301,1.479,1.227,oaky,vanilla)
  flowers(p,s*2.071,1.126,2.551,1.682)
 }
 lamp(p,1.13,2.486,2.525)
 if(isHome){
  const m=group(p,-2.887,0,2.76,-.309)
  box(m,0,.57,0,.142,1.17,.162,oaky)
  box(m,0,1.222,0,.575,.48,.681,clay,.162)
  box(m,0,1.28,.348,.347,.061,.055,cocoa)
  box(m,.326,1.488,0,.073,.397,.081,vanilla)
  box(m,.415,1.677,0,.257,.16,.077,clay)
 }else{
  const logs=group(p,-2.409,0,2.729)
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
   let x=(i-(2-j)*.5)*.482,y=.244+j*.408,z=.041*sin(i*6+j)
   wheel(logs,x,y,z,.238,.69,cocoa,9)
   wheel(logs,x,y,z+.324,.188,.065,pine,9)
   wheel(logs,x,y,z+.349,.084,.044,oak,7)
  }
 }
}
export function building(kind,id){
 const p=group(null)
 switch(kind){
 case 'home':hut(p,true);break
 case 'tavern':arcade(p,id==='bowl');break
 case 'shop':store(p);break
 case 'mine':portal(p);break
 case 'fish':boathouse(p);break
 case 'garage':garage(p);break
 case 'museum':museum(p);break
 case 'station':station(p);break
 case 'cabin':hut(p,false);break
 default:hut(p,false)
 }
 return p
}
function flatroof(p,h,trim,col){
 box(p,0,h,0,6.837,.276,5.104,trim,.126)
 box(p,0,h+.196,0,6.641,.22,4.92,col,.108)
 for(const i of sides){
  box(p,0,h+.401,2.335*i,6.683,.236,.28,trim,.075)
  box(p,3.193*i,h+.401,0,.28,.236,4.611,trim,.075)
 }
 for(let i=-5;i<=5;i++)box(p,i*.53,h+.321,0,.067,.074,4.305,trim)
}
function awning(p,wide,height,shade,c1,c2){
 const m=group(p,0,height,2.243);m.rotation.x=.389
 const n=13,w=wide/n
 for(let j=0;j<n;j++){
  let x=(j-(n-1)/2)*w,c=j%2?c1:c2
  box(m,x,0,.429,w,.133,.992,c,.036)
  box(m,x,-.08,.867,w,.232,.132,c,.052)
  orb(m,x,-.155,.873,w*.481,.132,.074,c)
 }
 for(let j of sides)box(p,(wide/2-.185)*j,height-.476,2.657,.11,.112,.984,shade).rotation.x=-.58
}
function provisions(g,x){
 let m=group(g,x,0,2.61)
 for(let q=0;q<2;q++)box(m,0,.261+.282*q,0,1.51,.239,.836,oak,.051)
 for(let i of sides)box(m,.611*i,.37,.422,.12,.642,.075,pine)
 box(m,0,.652,.014,1.635,.095,.875,pine)
 for(let i=-2;i<=2;i++){
  for(let j=0;j<2;j++){
   let q=group(m,i*.283+.076*j,.716+.073*cos(i*2+j),.18-j*.388)
   orb(q,0,0,0,.17,.17,.17,x>0?(i%2?0x95c447:0xffc831):(j%2?0xf23a2a:0xff6a22))
   orb(q,.06,.147,.02,.08,.055,.031,leaf)
  }
 }
}
function store(p){
 shell(p,0xd85435,oaky,vanilla,3.748,true)
 flatroof(p,3.766,0x416963,0x508e83)
 door(p,0x317c71)
 for(let i of sides){
  windowpane(p,i*2.076,1.971,2.268,1.624,1.835,oaky,vanilla)
  provisions(p,2.045*i)
  box(p,i*2.985,2.214,2.421,.214,3.814,.198,vanilla)
  box(p,i*2.982,4.05,2.431,.337,.28,.346,honey,.069)
 }
 awning(p,6.585,3.56,oaky,0xf44a39,vanilla)
 const m=group(p,-1.95,4.521,-.719)
 box(m,0,0,0,1.615,.9,1.029,0x738579,.063)
 for(let i=-3;i<=3;i++)box(m,i*.189,0,.515,.106,.627,.038,slate)
 box(m,0,.447,0,1.754,.174,1.202,0x4e6362,.047)
 plaque(p,'COMPANY STORE',0,4.264,2.572,5.608,1.035,0x7e252c,0xfff6db,0xf5b244)
}
function arcade(p,lanes){
 shell(p,lanes?0x09687b:0x3f486d,0x312742,lanes?0x31c7cc:0xae5ea7,4.106,true)
 flatroof(p,4.106,0x452851,0x665073)
 for(let i of sides){
  for(let j=0;j<2;j++){
   let x=i*(2.934-j*.211)
   box(p,x,2.19,2.356,.106,3.727,.104,j?0xff5e93:0x4be4e3,.043)
  }
  const m=group(p,1.919*i,1.951,2.352)
  box(m,0,0,0,1.47,2.009,.208,0x2f183f,.102)
  box(m,0,0,.123,1.256,1.839,.062,0xb461af)
  box(m,0,0,.167,1.138,1.702,.064,0x38345e)
  if(lanes){
   orb(m,0,-.274,.236,.37,.467,.112,0xfff9df)
   orb(m,0,.38,.229,.184,.38,.132,0xfff9df)
   orb(m,0,.118,.256,.202,.093,.145,0xff394f)
   continue
  }
  const t=i===1?0x7dfbf0:0xff738d
  for(let j of sides){
   box(m,j*.184,.14,.243,.182,.222,.103,0xffefc1)
   box(m,j*.35,-.456,.243,.22,.229,.103,t)
   box(m,j*.428,-.085,.217,.173,.617,.113,t)
   box(m,j*.232,.369,.217,.192,.151,.11,t)
   box(m,j*.507,-.277,.217,.159,.215,.11,t)
  }
  box(m,0,-.085,.21,.878,.617,.121,t)
  box(m,0,.287,.212,.599,.245,.118,t)
  for(let j of sides)box(m,j*.153,.01,.299,.1,.226,.074,0x312742)
 }
 door(p,0x843d80,0xf47b96,0x473652)
 box(p,0,3.356,2.582,6.78,.449,.99,0xe13e6a,.101)
 box(p,0,3.344,3.06,6.479,.324,.062,0x852845)
 for(let j=-9;j<10;j++)wheel(p,j*.336,3.345,3.118,.098,.111,j%2?0xffef92:0xffb34e,8)
 plaque(p,lanes?'LANES':'ARCADE',0,4.514,2.677,5.171,1.338,0x5e2356,0xffeda3,0xfa648b)
 for(let s of sides){
  wheel(p,s*2.876,4.484,2.572,.453,.218,0x392041)
  wheel(p,s*2.876,4.484,2.712,.35,.176,0x32daf2)
  wheel(p,s*2.876,4.484,2.805,.181,.106,0xf7ffb5)
 }
 if(lanes){
  for(let x of [-1,0,1]){
   orb(p,x,5,.84,.41,.5,.351,0xffffff)
   orb(p,x,5.57,.84,.245,.415,.221,0xfff7de)
   cyl(p,x,5.31,.84,.247,.26,.129,0xec4530)
  }
  return
 }
 // Joystick and button sculpture on the roof.
 const a=group(p,.298,4.541,.266)
 box(a,0,0,0,2.51,.23,1.535,0x3c1e41,.105)
 tire(a,.535,.25,0,.341,.312,0x26d2da)
 tire(a,-.602,.287,0,.382,.383,0xfe925b)
 tire(a,-.758,.568,0,.105,1.094,0xffde9d).rotation.z=.398
 orb(a,-1,.993,0,.455,.455,.455,0xf34862)
 orb(a,-1.123,1.22,.336,.09,.1,.069,0xffddd0)
}
function portal(p){
 const r=seed(644)
 box(p,0,1.594,-.452,5.8,3.233,3.463,0x4e4552,.394)
 const rock=[0x57485a,0x645a66,0x5a5263,0x726370,0x413849]
 for(let j=0;j<65;j++){
  let x=r()*5.211-2.605,z=r()*3.023-1.522,y=Math.max(.26,3.981-Math.abs(x)*.178-.251*Math.abs(z)+r()*.738)
  let v=gem(p,x,y,z,.53+r()*.69,.638+r()*.467,.75+r()*.628,rock[Math.floor(r()*5)])
  v.rotation.set(r(),r(),r())
 }
 for(let j=0;j<37;j++){
  let x=5*r()-2.5,z=r()*2.918-1.349,y=4.724-.215*Math.abs(x)-.101*Math.abs(z)
  gem(p,x,y,z,.658+r()*.691,.512+r()*.604,.602+r()*.668,[0x61883f,0x567e46,0x719c43,0x82a644][j%4]).rotation.z=x*.211
 }
 const cave=group(p,0,0,2.042)
 box(cave,0,1.858,-.422,5.248,3.755,.649,0x3b2e40,.248)
 box(cave,0,1.729,-.123,3.916,3.52,.193,0x1b1528,.096)
 box(cave,0,1.413,-.022,2.469,2.86,.093,0x0e101f,.045)
 for(let i=0;i<4;i++)box(cave,0,.071,.213+i*.252,1.664,.089,.139,oak)
 for(let j of sides){
  box(cave,j*.625,.136,.576,.114,.083,1.134,0x908596)
  const t=group(cave,1.8*j,0,.083)
  t.rotation.z=.043*j
  box(t,0,1.83,.104,.476,3.785,.575,oaky,.057)
  box(t,-j*.134,1.841,.396,.065,3.411,.037,oak)
  for(let y of [.5,3.151]){
   box(t,0,y,.08,.546,.33,.674,slate,.051)
   wheel(t,0,y,.431,.093,.052,honey,6)
  }
  bar(cave,j*1.79,2.092,j*.609,3.829,.134,.291,.31,oak)
  bar(cave,j*1.672,2.267,j*.772,3.457,.246,.245,.275,oak)
  lamp(cave,j*1.33,2.756,.461)
  for(let k=0;k<5;k++){
   for(let l=0;l<6;l++){
    let m=gem(p,j*(2.495+r()*.271),k*.792+.15,l*.746-1.711,.785+r()*.266,.74+r()*.287,.808+r()*.188,rock[Math.floor(r()*5)])
    m.rotation.set(r()*.49,r(),r()*.245)
   }
  }
  for(let i=0;i<15;i++){
   let x=2.108+r()*1.209,h=3.641-r()*.48+.234*(3.381-x)
   gem(p,j*x,h,2.095,.334,.565,.491,i%2?0x54843c:leaf)
   gem(p,j*x,.269,j<0?2.392:2.109,.313+r()*.249,.381+r()*.247,.633,i%2?0x262039:slate)
  }
  if(j<0)for(let i=0;i<3;i++){
   let m=group(cave,j*(2.33+i*.383),.39,.648)
   m.rotation.z=j*(i-.939)*(-.279)
   let col= i%2?0x35b7be:0x2092a7
   tire(m,0,.44,0,.193,i===1?1.268:.794,col,0,5)
   under(m,geo('crystal',()=>new T.ConeGeometry(1,1,5)),0,i===1?1.226:.994,0,.194,.38,.194,0x6ffff5)
  }
 }
 // A coal trolley on the siding. Keep the through track open.
 const m=group(p,2.634,0,2.646,-.064)
 for(let s of sides){
  wheel(m,s*.465,.272,.346,.267,.186,0x29263b)
  wheel(m,s*.465,.272,.465,.113,.082,0xa48572,8)
 }
 box(m,0,.516,.024,1.444,.211,.842,cocoa)
 box(m,0,.926,.024,1.411,.722,.824,0x806475,.082)
 for(let i=0;i<2;i++)box(m,0,.791+.27*i,.426,1.381,.243,.087,i?oak:oaky)
 for(let s of sides){
  box(m,s*.584,.896,.469,.169,.762,.089,slate)
  for(let y of [.742,1.075])wheel(m,s*.586,y,.535,.054,.071,honey,6)
 }
 box(m,0,1.249,.024,1.564,.168,.983,slate,.068)
 for(let i=0;i<14;i++){
  let x=r()*1.063-.531
  let a=gem(m,x,1.445+r()*.189-.249*Math.abs(x),r()*.597-.299,.292,.292,.249,i%2?0x252538:0x393446)
  a.rotation.set(r(),r(),r())
 }
 // Lichen, trailing vines and young conifers on the crag.
 for(let s of sides){
  for(let n=0;n<3;n++){
   let x=2.201+n*.459
   for(let j=0;j<4-n%2*2;j++){
    let tx=(x+.073*cos(j*3))*s,ty=3.877-j*.277,tz=2.472+j*.076
    gem(p,tx,ty,tz,.224,.314,.295,(n+j)%2?0x59913e:0x87b53f)
   }
  }
  let m=group(p,s*2.612,4.051,s===1?.66:-.219)
  if(s<0)m.scale.setScalar(.758)
  else m.scale.setScalar(.926)
  tire(m,0,.36,0,.149,.858,oaky)
  for(let i=0;i<3;i++)cyl(m,0,.795+i*.394,0,.033,.689-.12*i,.995,[0x265642,0x39794e,0x53a149][i],7)
 }
 for(let i=0;i<15;i++){
  let x=r()*3.981-1.992
  let y=4.742-.181*Math.abs(x)
  let m=group(p,x,y,.433+r()*.798)
  gem(m,0,.163,0,.511,.443,.451,i%2?leaf:0x699f44)
  if(i%3===1){
   gem(m,.073,.473,.123,.153,.146,.134,honey)
   gem(m,-.156,.523,-.052,.168,.158,.134,vanilla)
  }
 }
 box(cave,0,3.696,.176,4.857,.426,.624,oak,.077)
 for(let s of sides){
  box(cave,s*2.116,3.688,.181,.24,.555,.709,slate)
  wheel(cave,s*2.115,3.688,.56,.064,.085,0xd3b980)
 }
 // Canary perched on the entrance timber
 const b=group(p,-2.112,3.955,2.51)
 orb(b,0,.179,0,.244,.254,.21,0xffb829)
 orb(b,.028,.432,0,.205,.201,.194,0xffd24b)
 orb(b,-.091,.143,.156,.162,.113,.097,0xf48625)
 orb(b,.108,.478,.166,.034,.047,.032,0x3e2535)
 orb(b,.226,.398,.108,.097,.055,.08,0xf27033)
 plaque(p,'MINE No. 1',0,4.104,2.602,3.506,.939,0x482f31,0xffea93,pine)
}

function boathouse(p){
 const blue=0x2d6378
 shell(p,0x54b0ba,blue,vanilla,3.27,true)
 gable(group(p,0,0,0,PI/2),2.344,3.198,3.27,1.377,vanilla,0xe88647,0x9c4834,0xa7492e)
 door(p,0xde5a38,vanilla,oak)
 for(let s of sides)windowpane(p,2.077*s,1.957,2.279,1.42,1.247,blue,vanilla)
 box(p,0,3.381,2.695,2.89,.308,.413,oak)
 plaque(p,'BAIT',0,3.736,2.78,2.665,.943,blue,0xfff4cd,vanilla)
 // Lifebuoy and rod barrel
 const r=group(p,2.267,1.155,2.705)
 under(r,geo('ring',()=>new T.TorusGeometry(.587,.164,7,24)),0,0,0,1,1,1,0xff5232)
 for(let j=0;j<4;j++){
  let u=group(r);u.rotation.z=j*PI/2+.79
  box(u,0,.559,0,.259,.378,.345,vanilla,.089)
 }
 let m=group(p,-2.301,0,2.713)
 tire(m,0,.552,0,.513,1.076,oak)
 for(let y of [.159,.898])tire(m,0,y,0,.534,.117,slate)
 tire(m,0,1.089,0,.445,.037,cocoa)
 for(let i=-1;i<=1;i++){
  let a=group(m,i*.106,.683,0);a.rotation.z=i*.27+.141
  tire(a,0,1,0,.046,1.98-i*.28,pine)
  tire(a,0,1.965-i*.28,0,.073,.177,berry)
 }
 // Weather vane
 let f=group(p,0,5.303,0);f.rotation.x=-.291
 tire(p,0,5.069,0,.084,.599,blue)
 orb(f,0,0,0,1.156,.59,.344,0x2388a2)
 orb(f,-.049,-.186,.061,.933,.352,.313,0x8ce7d5)
 for(let s of sides)orb(f,1.104,s*.201,0,.555,.197,.132,0x217f94).rotation.z=s*.523
 orb(f,-.572,.129,.288,.209,.217,.073,0xfff5cf)
 orb(f,-.603,.151,.333,.113,.117,.055,slate)
 orb(f,.139,-.021,.36,.369,.163,.076,0x2697a9).rotation.z=-.312
 orb(f,.158,.499,0,.419,.221,.125,blue)
}
function garage(p){
 const red=0xbe3535,dark=0x363548
 shell(p,0xd54a37,red,vanilla,3.47,true)
 gable(p,3.195,2.309,3.47,1.831,0xe6523b,slate,0x292637,vanilla)
 // Roll-up, inspection windows, and threshold
 box(p,0,1.609,2.365,4.511,3.193,.304,vanilla,.052)
 box(p,0,1.49,2.522,4.064,2.981,.167,dark)
 for(let i=0;i<6;i++)box(p,0,.282+.478*i,2.614,3.816,.444,.095,0x86a7a8,.041)
 for(let i=-1;i<=1;i++)windowpane(p,i*1.174,2.169,2.661,1.049,.627,dark,vanilla)
 box(p,0,.092,2.78,4.151,.198,.615,slate)
 for(let i=-5;i<=5;i++)box(p,i*.362,.191,2.824,.182,.027,.38,honey).rotation.y=-.448
 for(let s of sides){
  lamp(p,2.646*s,2.316,2.505)
  let m=group(p,2.736*s,0,2.596)
  for(let i=0;i<(s===1?3:2);i++){
   tire(m,0,.235+i*.424,0,.586,.419,dark)
   tire(m,0,.235+i*.424,0,.598,.18,0x4a4559)
   tire(m,0,.45+i*.424,0,.344,.084,0x211e2b)
  }
  let q=group(p,1.706*s,3.593,2.716)
  q.rotation.z=-s*.307
  tire(q,0,.901,0,.037,1.79,slate)
  orb(q,0,1.839,0,.087,.087,.087,honey)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(q,s*(.157+j*.282),1.59-k*.282,0,.285,.285,.042,(j+k)%2?dark:0xfff4d4)
 }
 plaque(p,'RACING',0,3.892,2.781,3.732,.971,0xaa2126,vanilla,honey)
}
function museum(p){
 const stone=0xdba361,patina=0x457766
 shell(p,0xc78559,stone,vanilla,3.777)
 gable(p,3.23,2.317,3.777,1.519,vanilla,0x60a285,patina,patina)
 door(p,patina,0xffe8b7,stone)
 box(p,0,.102,2.657,6.456,.229,.942,stone,.071)
 box(p,0,.274,2.466,6.276,.174,.836,0xffdf9d,.065)
 box(p,0,3.612,2.539,6.589,.486,.658,vanilla,.081)
 box(p,0,3.829,2.539,6.795,.108,.723,stone)
 for(let s of sides){
  windowpane(p,s*2.054,1.826,2.269,1.261,2.119,cocoa,patina)
  for(let a of [1.168,2.889]){
   const m=group(p,s*a,0,2.632)
   tire(m,0,1.801,0,.208,2.995,0xffebc3)
   for(let i of sides){
    box(m,0,1.846+i*1.381,0,.572,.304,.553,vanilla,.044)
    tire(m,0,1.846+i*1.162,0,.286,.184,0xffd885)
   }
  }
 }
 plaque(p,'MUSEUM',0,3.604,2.944,4.05,.983,patina,0xffefd9,honey)
 const m=group(p,0,4.755,2.623)
 wheel(m,0,0,0,.613,.226,patina)
 wheel(m,0,0,.143,.482,.117,honey)
 wheel(m,0,0,.219,.408,.043,cocoa)
 for(let s of sides){
  let b=group(m,0,0,.264);b.rotation.z=s*.755
  box(b,0,0,0,.084,.527,.06,vanilla)
  for(let j of sides)for(let k of sides)orb(b,j*.052,k*.251,0,.078,.078,.071,vanilla)
 }
}
function station(p){
 const green=0x2d6655,dawn=0xffcf76
 shell(p,dawn,green,vanilla,3.315)
 gable(group(p,0,0,0,PI/2),2.349,3.186,3.315,1.464,vanilla,0x428a69,green,green)
 door(p,0x9e3931,green)
 for(let s of sides){
  windowpane(p,1.979*s,1.947,2.311,1.423,1.456,green,vanilla)
  let m=group(p,s*2.935,0,2.687)
  box(m,0,1.513,0,.18,3.023,.174,green)
  box(m,0,.382,0,.312,.766,.326,cocoa,.05)
  bar(m,0,2.19,-s*.733,3.026,0,.158,.129,green)
  lamp(m,-s*.185,2.683,.192)
 }
 const seat=group(p,-1.979,0,2.731)
 for(let s of sides)box(seat,s*.537,.282,0,.118,.546,.424,oaky)
 for(let j of [-1,0,1])box(seat,0,.559,j*.188,1.532,.123,.163,oak,.042)
 box(p,0,3.036,2.727,6.957,.173,.622,green,.073)
 box(p,0,3.105,2.728,6.819,.123,.621,pine)
 plaque(p,'RAIL',0,3.595,2.927,2.57,.817,0x983332,vanilla,honey)
 const g=group(p,0,4.857,2.186);g.rotation.x=-.223
 box(p,0,4.014,2.067,.94,1.049,.651,green,.05)
 wheel(g,0,0,0,.879,.489,green,24)
 wheel(g,0,0,.246,.764,.133,honey,24)
 wheel(g,0,0,.329,.662,.061,vanilla,24)
 for(let i=0;i<12;i++){
  let q=group(g);q.rotation.z=i*PI/6
  box(q,0,.571,.369,.047,.087,.026,cocoa)
 }
 bar(g,-.247,.235,0,0,.389,.075,.051,cocoa)
 bar(g,.189,.455,0,0,.398,.067,.051,cocoa)
 wheel(g,0,0,.423,.079,.065,berry)
}
