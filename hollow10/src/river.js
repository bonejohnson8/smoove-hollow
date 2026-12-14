import * as T from 'three'
import {group,ball,box,cyl,gem,rod,bake,ring,label,shadow} from './geo.js'
import {orchards} from './places.js'
const {PI,cos,sin,abs}=Math
const navy='#254563',honey='#fac756',red='#e25137',trim='#913732',cream='#fff1be'
function bridge(root,z,color,planks=true){
 let g=group(root,62,0,z)
 box(g,0,.039,0,12.42,.128,4.01,'#7c4136')
 for(let j=-13;j<=13;j++)box(g,j*.455,.101,0,.434,.051,3.84,planks?j%2?'#df985b':'#d08945':'#824632')
 for(let d of [-1,1]){
  box(g,0,.72,d*1.96,12.12,.138,.17,color)
  box(g,0,.325,d*1.96,12.12,.106,.139,color)
  for(let j=-6;j<=6;j++){
   let h=j%2?.8:1.013;if(!j&&d===1)h=.724
   box(g,j,h/2,1.945*d,.136,h,.148,color)
   if(j%2===0&&(j!==0||d===-1)){
    box(g,j,1,1.945*d,.224,.114,.231,honey)
    if(abs(j)===6||abs(j)===2&&d===-1){
     box(g,j,1.38,1.945*d,.412,.59,.421,'#ffe891',.042)
     cyl(g,j,1.797,1.945*d,.064,.476,.289,navy,4).rotation.y=PI/4
     box(g,j,1.088,1.945*d,.532,.136,.513,navy)
     gem(g,j,1.974,1.945*d,.092,.146,.093,honey)
    }
   }
  }
 }
 return bake(g)
}
export function wheel(parent,x=0,z=0){
 const base=group(parent,x,0,z),r=4.21,h=5.12
 for(let side of [-1,1])for(let k of [-1,1]){
  box(base,k*2.38,.25,side*.87,1.151,.47,1.26,navy,.108)
  rod(base,[k*2.38,0,side*.87],[0,h,side*.77],.188,red,.149)
  rod(base,[k*1.21,2.39,side*.828],[0,1.4,side*.81],.082,honey)
 }
 box(base,0,.126,0,6.7,.25,3.578,'#bf7042',.092)
 for(let i=-2;i<=2;i++)box(base,i*.57,.398,1.522,.534,.37,.532,honey)
 cyl(base,0,h,0,.34,.34,2.396,navy).rotation.x=PI/2
 bake(base)
 const rotor=group(base,0,h,0),cabins=[]
 for(let side of [-1,1]){
  for(let k of [1,.897]){
   let hoop=new T.Mesh(new T.TorusGeometry(r*k,k===1?.107:.069,6,48),new T.MeshLambertMaterial({color:k===1?'#197684':honey}))
   hoop.position.z=.376*side;rotor.add(hoop)
  }
 }
 for(let j=0;j<12;j++){
  let a=j*PI/6,b=r*cos(a),y=r*sin(a)
  rod(rotor,[0,0,.13],[b,y,.13],.069,cream)
  rod(rotor,[0,0,-.24],[b,y,-.24],.063,red)
  for(let i=0;i<3;i++)ball(rotor,r*cos(a+i*PI/18),r*sin(a+i*PI/18),.472,.095,.095,.107,cream,6)
 }
 cyl(rotor,0,0,.92,.921,.921,.341,honey,16).rotation.x=PI/2
 cyl(rotor,0,0,1.128,.68,.68,.203,red,16).rotation.x=PI/2
 for(let j=0;j<5;j++)gem(rotor,.267*cos(j*PI*.4),.267*sin(j*PI*.4),1.247,.33,.098,.094,cream).rotation.z=j*PI*.4
 bake(rotor)
 for(let j=0;j<12;j++){
  let a=j*PI/6,c=group(rotor,r*cos(a),r*sin(a)),col=[red,'#fab435','#249f95','#ef7181'][j%4]
  box(c,0,-.612,0,1.221,.483,1.142,col,.114)
  box(c,0,-.366,0,1.248,.099,1.163,cream)
  for(let k of [-1,1])for(let side of [-1,1])
    rod(c,[k*.471,-.391,side*.488],[k*.439,.306,side*.491],.035,navy)
  cyl(c,0,.317,0,.515,.86,.265,col,8)
  bake(c);cabins.push(c)
 }
 return {base,rotor,cabins,update(t){rotor.rotation.z=t*.171;for(let c of cabins)c.rotation.z=-rotor.rotation.z}}
}
function orchard(root,x,z){
 let q=group(root,x,0,z),fruit=group(root,x,0,z)
 cyl(q,0,.95,0,.206,.313,1.861,'#945131')
 for(let i of [-1,1])rod(q,[0,.71,0],[i*.623,1.85,.094],.11,'#7b432a')
 for(let j=0;j<4;j++){
  let a=PI/2*j+.324
  ball(q,.51*cos(a),1.967,.538*sin(a),.834,.855,.851,j%2?'#7eaa33':'#5ba342')
 }
 ball(q,0,2.492,0,1.143,.939,1.028,'#96c43a')
 for(let j=0;j<12;j++){
  let y=1.73+(j%3)*.49,a=2.4*j,d=y>2.5?1.12:1.298
  ball(fruit,d*cos(a),y,d*sin(a),.181,.181,.171,'#ec4538',8)
  gem(fruit,d*cos(a),y+.183,d*sin(a),.134,.079,.076,'#23562c').rotation.z=.74
 }
 bake(q);bake(fruit);shadow(q,0,0,1.76,1.51)
 return {q,fruit}
}
export function river(s,collide){
 const root=group(s),bank=group(root),crests=group(root),falls=group(root,62,0,-28.69),stream=group(root,62,0,-28.69),drops=group(root,62,0,-28.67)
 let seed=3453,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const stones=['#665260','#8b6a61','#715663','#917169']
 // A sandy shallows gradient follows the same strip as the rocky banks.
 const swatch=document.createElement('canvas');swatch.width=256;swatch.height=4
 let ink=swatch.getContext('2d'),gradient=ink.createLinearGradient(0,0,256,0)
 for(let [pos,c] of [[0,'#abefd0'],[.069,'#46c7be'],[.29,'#28aab4'],[.58,'#178cb0'],[.82,'#2ab8b4'],[.935,'#62d7bb'],[1,'#baf1cd']])gradient.addColorStop(pos,c)
 ink.fillStyle=gradient;ink.fillRect(0,0,256,4)
 let ramp=new T.CanvasTexture(swatch);ramp.colorSpace=T.SRGBColorSpace
 let bed=new T.Mesh(new T.PlaneGeometry(10.71,81.6),new T.MeshLambertMaterial({map:ramp}))
 bed.rotation.x=-PI/2;bed.position.set(62,.0415,7.5);root.add(bed)
 for(let j=0;j<700;j++){
  let x=rand()*10.38+56.81,z=rand()*77-30
  box(crests,x,.059,z,.041+rand()*.097,.012,.11+rand()*.68,j%2?'#60d2cc':'#61bcb9')
 }
 for(let i of [-1,1]){
  for(let n=0;n<79;n++){
   let z=n-31
   ball(bank,62+i*5.38,.013,z,.417,.079,.731,'#c4f4d9',6)
   if([-19.76,-2,10.35,32].some(k=>abs(z-k)<2.71))continue
   gem(bank,62+i*(5.57+.25*rand()),0,z,.512,.203+rand()*.481,.769,stones[n%4])
   if(n%3===0)for(let j=-2;j<=2;j++)gem(bank,62+i*(5.63+rand()*.422),.198,z+.084*j,.113,.336+rand()*.46,.102,'#8da133').rotation.z=j*.227
  }
 }
 for(let j=-6;j<=6;j++){
  let h=8.7+rand()*4-abs(j)*.886,x=j*1.357
  gem(falls,x,0,-2.4,3.56,h+1.196,4.28,stones[abs(j)%4])
  if(abs(j)>=3){
   let d=Math.sign(j)
   for(let k=0;k<4;k++){
    let hh=h*.391+rand()*1.711
    gem(falls,x-.42*d+rand(),k+.69,-.95+rand(),1.44+k*.066,hh,1.668,stones[(k+abs(j))%4])
    ball(falls,x+.334*d,hh+k,-.86,1.557,.708,1.57,k%2?'#839831':'#b8be46',8)
   }
  }
 }
 for(let j=-8;j<=8;j++){
  let x=j*.536,h=7.98-.028*abs(j)
  box(falls,x,h*.5,.78+rand()*.17,.589,h,.82,['#49bbd2','#78dee2','#41cdda','#56d9dd'][(j+8)%4])
  ball(falls,x,h,1.03,.412,.463,.647,'#acf0ee')
  for(let k=0;k<6;k++)box(stream,x+.288*rand(),k*1.65-.95+rand()*.59,1.391,.058+.116*rand(),.29+.72*rand(),.077,k%2?'#c6fcf5':'#e1fbf0')
  ball(falls,x,.136,1.219,.82,.568+rand()*.57,.912,'#ddfff6')
 }
 for(let i=0;i<120;i++){
  let x=rand()*9-4.5,z=rand()**2*3
  ball(drops,x,.074+rand()*.397/(1+z),z+1.65,.177+rand()*.454,.103+.17*rand(),.435+rand()*.221,i%3?'#b0f9e9':'#e9fcff',7)
 }
 // Flowers on the mossy ledges at the foot of the falls.
 for(let d of [-1,1])for(let i=0;i<9;i++){
  let x=d*(5.111+i*.281),z=2.576+.423*sin(i+d)
  gem(falls,x,.398,z,.631,.669,.625,i%2?'#6ca546':'#86b243')
  gem(falls,x+.119,.733,z+.126,.31,.206,.253,'#aaca42')
  if(i%2===1)for(let j=0;j<5;j++){
   gem(falls,x+.138*cos(j*1.256),.996,z+.138*sin(j*1.256),.105,.112,.131,i%3?'#ffbf5b':'#fc9491')
  }
 }
 for(let g of [falls,stream,drops,bank,crests])bake(g)
 const spray=mist(root)
 const pearls=lanterns(root)
 const front=bridge(root,-19.76,'#a62e24')
 bridge(root,-2,'#29706c')
 let south=bridge(root,32,'#d64932'),ruins=group(root,62,0,32)
 for(let i of [-1,1]){
  box(ruins,i*5.11,.1,0,1.98,.293,3.484,'#82482b')
  box(ruins,i*5.283,.624,0,.202,.471,3.633,'#e3a842')
  for(let k of [-1,1])cyl(ruins,i*5.29,.728,k*1.424,.146,.172,1.462,'#764632',7)
 }
 bake(ruins)
 // Bridge deck sits directly below sleepers, just above the water, with riveted side trusses.
 const trestle=group(root,62,0,10.35)
 box(trestle,0,.017,0,12.327,.104,2.609,navy)
 for(let d of [-1,1]){
  box(trestle,0,.159,d*1.292,12.3,.223,.107,'#524153')
  for(let i=-6;i<=6;i++){
   box(trestle,i,.21,d*1.292,.232,.318,.151,'#744a34')
   gem(trestle,i,.24,d*1.394,.077,.074,.046,'#ecaf4e')
  }
 }
 bake(trestle)
 const west=group(root,55.5,0,-3.282)
 cyl(west,0,1.149,0,.096,.129,2.19,'#733930')
 box(west,0,1.93,0,3.356,.792,.143,'#9e492c',.066)
 label(west,'COPPER FALLS   ›',0,1.944,.09,3.09,.621,'#ffffe2','#9e492c')
 bake(west)
 const trees=orchards.map(([x,z])=>orchard(root,x,z))
 const fair=wheel(root,107,34),works=group(root,107,0,34)
 box(works,0,.173,0,6.83,.312,3.518,'#be794c',.115)
 for(let i of [-1,1]){
  box(works,i*1.94,1.189,0,.226,2.316,.226,navy)
  for(let j=0;j<4;j++)box(works,2.59*i,.37+j*.517,.95,1.74,.426,.689,j%2?red:honey)
 }
 box(works,0,1.579,.114,4.29,1.49,.241,navy,.087)
 label(works,'JUBILEE PIER',0,1.86,.251,3.866,.826,cream,'#254563')
 label(works,'FUND AT UNION HALL',0,1.254,.251,3.87,.545,honey,'#254563')
 bake(works)
 collide.push([107,34,3.819,2.38])
 let mill=group(root,108,0,-4.9)
 for(let j of [-1,1]){ball(mill,j*2.877,1.897,2.703,.307,.488,.307,'#ff4a39');cyl(mill,j*2.877,2.329,2.679,.171,.192,.152,navy)}
 bake(mill)
 let steam=Array.from({length:7},(_,i)=>ball(root,108,5,-4.5,.32,.27,.26,'#fff8e6',7))
 return {can(x,z,projects){
  if(abs(x-62)<5.476&&!(abs(z+19.76)<1.583||abs(z+2)<1.583||projects.bridge&&abs(z-32)<1.583))return false
  if(z< -25.52&&abs(x-62)<8.723)return false
  return !projects.orchard||!orchards.some(([a,b])=>Math.hypot(a-x,b-z)<.636)
 },update(t,x,z,state,intro){
  let p=state.projects
  root.visible=x>28&&x<160
  if(!root.visible)return
  let h=state.hour,dim=h>18?Math.min(1,(h-18)/2.1):h<7?Math.min(1,(7-h)/2.1):0
  spray(t,dim,abs(x-62)<32&&z<5)
  pearls(t,dim,z,p.bridge,abs(x-62)<23)
  front.visible=true
  stream.position.y=-(t*5%1.65)
  drops.position.z=-28.61+.181*sin(t*2.7)
  drops.position.y=.052*sin(t*3.481)
  crests.position.z=(t*1.56)%2.57
  south.visible=!!p.bridge;ruins.visible=!p.bridge
  let visible=abs(x-107)<26&&z>19&&!(abs(x-107)<5&&z<34)
  fair.base.visible=visible&&!!p.wheel;works.visible=visible&&!p.wheel
  if(fair.base.visible)fair.update(t)
  mill.visible=!!p.bath
  steam.forEach((a,i)=>{
   a.visible=!!p.bath
   let k=(t*.492+i/7)%1
   a.position.set(106.4+1.23*k*k,4.7+k*2.631,-5.21)
   a.scale.setScalar(.376*sin(k*PI))
  })
  trees.forEach(({q,fruit},i)=>{q.visible=!!p.orchard&&!(q.position.z>z&&q.position.z<z+4&&abs(q.position.x-x)<1.271)
   fruit.visible=q.visible&&state.apples[i]!==state.day;fruit.rotation.y=.092*sin(t+i)})
 }}
}

// Two translucent bands of spray frame the low rainbow. The warm arc fades at dusk.
function mist(parent){
 const p=group(parent,62,0,-24.58)
 const cv=document.createElement('canvas');cv.width=512;cv.height=256
 let c=cv.getContext('2d')
 c.save();c.translate(256,254);c.scale(1,.914)
 const spectrum=c.createRadialGradient(0,0,158,0,0,248)
 for(let [i,k] of [[0,'#bf58ff00'],[.186,'#a672ff'],[.35,'#36b9fc'],[.492,'#52ffbd'],[.633,'#ffed76'],[.796,'#ff8873'],[1,'#ff836100']])spectrum.addColorStop(i,k)
 c.fillStyle=spectrum;c.fillRect(-257,-300,515,310);c.restore()
 let fade=c.createLinearGradient(0,115,0,255);fade.addColorStop(0,'#ffffff');fade.addColorStop(1,'#ffffff00')
 c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,512,256)
 let texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace
 let mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide})
 let arc=new T.Mesh(new T.PlaneGeometry(9.86,3.515),mat)
 arc.position.set(0,2.096,.02);p.add(arc)
 const glint=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xfffee2}),51)
 glint.frustumCulled=false;p.add(glint)
 const ob=new T.Object3D()
 return (t,dim,on)=>{
  p.visible=on
  if(!on)return
  mat.opacity=(1-dim)*(.568+.059*cos(t*.933))
  glint.material.color.set(dim>.54?0x90f1fb:0xfffee2)
  for(let i=0;i<51;i++){
   let k=(i*.618+t*(.253+i%4*.174))%1
   ob.position.set(4.78*cos(i*2.63)+.279*sin(t*.649+i),.34+(1.13+i%5*.328)*4*k*(1-k),-.964+1.748*k)
   let h=(.028+(i%7)*.0047)*sin(PI*k)
   ob.scale.set(h,h*(2.193+sin(i+t*4.23)),h);ob.updateMatrix();glint.setMatrixAt(i,ob.matrix)
  }
  glint.instanceMatrix.needsUpdate=true
 }
}
function lanterns(parent){
 let cv=document.createElement('canvas');cv.width=cv.height=96
 let c=cv.getContext('2d'),q=c.createRadialGradient(48,48,0,48,48,48)
 for(let [k,h] of [[0,'#ffffbe'],[.18,'#ffbe6eb5'],[.45,'#ffb54d61'],[1,'#ff8c3500']])q.addColorStop(k,h)
 c.fillStyle=q;c.fillRect(0,0,96,96)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 let diffuse=new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const glow=new T.InstancedMesh(new T.PlaneGeometry(1,1),diffuse,12)
 glow.frustumCulled=false;parent.add(glow)
 let frame=new T.Object3D(),sites=[]
 for(let d of [-1,1])for(let j of [-6,-2,2,6])if(abs(j)===6||d<0)sites.push([62+j,d*1.945])
 return (t,dim,z,open,visible)=>{
  let a=z<-11?-19.76:z<15?-2:32
  glow.visible=visible&&dim>.074&&(a!==32||!!open)
  if(!glow.visible)return
  diffuse.opacity=.901*dim
  for(let i=0;i<sites.length;i++){
   let [x,w]=sites[i],h=2.41+.153*sin(t*2.733-i)
   frame.position.set(x,1.502,a+w+.201);frame.rotation.x=-.639;frame.scale.setScalar(h)
   frame.updateMatrix();glow.setMatrixAt(i*2,frame.matrix)
   frame.position.set(x,.149,a+w*.91);frame.rotation.x=-PI/2;frame.scale.set(h*1.677,h*1.559,1)
   frame.updateMatrix();glow.setMatrixAt(i*2+1,frame.matrix)
  }
  glow.instanceMatrix.needsUpdate=true
 }
}
