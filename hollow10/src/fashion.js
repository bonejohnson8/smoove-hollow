import {ball,box,group,bake,gem,cyl,ring,rod} from './geo.js'
let k=0
export function newLook(j){k=j}
export function currentLook(){return k}
export const hats=[
 ['Mullet',0,'All business. All party.'],
 ['Pit boss',30,'A bright idea for the night shift.'],
 ['Big breakfast',55,'Comes with the works.'],
 ['Rhinestone rodeo',75,'Plays well on the karaoke stage.'],
 ['Greenhorn',80,'Locally grown. Handle with care.'],
 ['King of coal',130,'An honest day’s work. A dishonest hat.'],
 ['Lucky duck',100,'For the accomplished bath enthusiast.'],
 ['Night Train',0,'A very small train. A very long shift.']
]
const stock={}
const gold='#ffb62e',brown='#603533',red='#d83d35',mint='#3e9a66',cream='#fff3c6',dark='#27263e'
export function duck(p,x=0,y=0,z=0){
 let g=group(p,x,y,z)
 ball(g,0,.225,0,.314,.237,.355,'#ffb51b')
 ball(g,0,.488,.164,.259,.237,.221,'#ffcd32')
 ball(g,0,.45,.35,.163,.066,.137,'#f3761b')
 for(let s of [-1,1]){
  ball(g,s*.114,.54,.357,.034,.044,.03,dark)
  ball(g,.269*s,.245,.008,.093,.109,.174,'#ffdb52')
 }
 return g
}
function make(id){
 let q=group(null)
 if(id===1){
  ball(q,0,.026,0,.675,.439,.681,gold,16)
  ball(q,0,-.046,.118,.757,.101,.824,'#f8a91b',16)
  for(let i of [-1,0,1])ball(q,.248*i,.077,-.045,.072,i?.374:.443,i?.511:.586,'#ffda56')
  for(let [r,z,c] of [[.205,.636,dark],[.175,.684,'#8197a5'],[.139,.721,'#fffdd0']])cyl(q,0,.168,z,r,r,.079,c,14).rotation.x=Math.PI/2
  ball(q,0,.174,.767,.114,.12,.046,'#ffffff')
 }else if(id===2){
  ball(q,0,-.01,0,.742,.171,.712,'#d68537',16)
  for(let i=0;i<20;i++)ball(q,.64*Math.cos(.314*i),.084,.631*Math.sin(.314*i),.155,.065,.148,'#7bb836',7)
  cyl(q,0,.156,0,.688,.702,.13,brown,18)
  box(q,0,.242,0,1.182,.062,1.179,'#ffd24d',.056).rotation.y=.38
  cyl(q,0,.296,0,.685,.688,.071,'#e0422a',18)
  ball(q,0,.334,0,.733,.306,.733,'#f1a044',18)
  for(let i=1;i<17;i++){
   let a=i*2.4,d=.56*Math.sqrt(i/17)
   ball(q,d*Math.sin(a),.337+.306*Math.sqrt(1-d*d/.54),d*Math.cos(a),.039,.018,.065,cream,7).rotation.y=a
  }
 }else if(id===3){
  ball(q,0,.025,.018,.989,.087,.859,'#dc7845',18)
  for(let i of [-1,1])ball(q,.811*i,.116,0,.303,.084,.68,'#d4703c',16).rotation.z=.49*i
  cyl(q,0,.207,0,.506,.683,.516,'#c96e3c',15)
  for(let i of [-1,1])ball(q,.204*i,.47,0,.279,.117,.49,'#e5924f')
  cyl(q,0,.128,0,.663,.711,.152,brown,15)
  gem(q,0,.137,.711,.169,.122,.057,'#79e2dc')
 }else if(id===4){
  ball(q,0,0,0,.708,.303,.72,'#4b9461',16)
  ring(q,0,-.04,0,.65,.077,'#226865')
  cyl(q,0,.42,0,.044,.062,.438,mint)
  for(let s of [-1,1])ball(q,.25*s,.689,.037,.33,.122,.158,s>0?'#92c938':'#7cc547').rotation.z=s*.525
 }else if(id===5){
  cyl(q,0,.073,0,.71,.647,.242,'#fbd15a',20)
  ring(q,0,-.017,0,.683,.053,'#de8021')
  ball(q,0,.16,0,.644,.303,.651,'#bb3545')
  for(let j=0;j<10;j++){
   let a=j*Math.PI/5,x=Math.sin(a),z=Math.cos(a)
   cyl(q,.659*x,.285,.659*z,.017,.22,.46,gold,5)
   ball(q,.659*x,.51,.659*z,.075,.079,.075,cream)
   gem(q,.713*x,.131,.713*z,.084,.104,.074,j%2?'#27b8cb':red)
  }
 }else if(id===6){
  ball(q,0,.013,0,.681,.272,.68,'#38adbe',16)
  ring(q,0,-.015,0,.67,.089,'#78e2dc')
  duck(q,0,.134,.126)
  for(let i=0;i<11;i++)ball(q,.49*Math.cos(i*2.4),.219,.43*Math.sin(i*2.4),.126,.139,.141,'#e3f8ff')
 }else if(id===7){
  ball(q,0,.014,0,.709,.271,.71,'#23456d',18)
  cyl(q,0,.098,0,.701,.691,.141,gold,20)
  ball(q,0,-.021,.448,.597,.067,.487,dark)
  ring(q,0,.182,0,.558,.069,'#ffcb4e')
  let loco=group(q,0,.292,0);loco.rotation.y=-.21
  box(loco,0,.043,0,1.05,.113,.515,red,.04)
  box(loco,-.282,.228,0,.395,.399,.456,mint,.048)
  box(loco,-.282,.276,0,.216,.183,.457,cream)
  box(loco,-.282,.467,0,.501,.092,.543,dark,.024)
  rod(loco,[-.1,.213,0],[.403,.213,0],.167,'#305176')
  cyl(loco,.26,.434,0,.119,.072,.195,dark)
  cyl(loco,.26,.548,0,.124,.124,.063,gold)
  for(let a of [-1,1])for(let x of [-.35,.05,.34]){
   rod(loco,[x,.038,a*.2],[x,.038,a*.269],.114,dark)
   rod(loco,[x,.038,a*.25],[x,.038,a*.282],.059,gold)
  }
 }
 bake(q);q.traverse(v=>{if(v.geometry)v.geometry.userData.shared=true});return q
}
export function model(id){
 if(!stock[id])stock[id]=make(id)
 return stock[id].clone()
}
export function dress(a,j=0){
 if(a.hatIndex===j)return
 a.hatIndex=j
 if(a.bonnet)a.bonnet.removeFromParent()
 if(!j)return
 let g=model(j)
 a.parts.head.add(g);a.bonnet=g;g.position.set(0,.524,.018);g.rotation.x=.128
}
