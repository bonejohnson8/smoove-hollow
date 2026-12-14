import * as T from 'three'
import {group,box,ball,cyl,rod,ring,gem,bake,shadow} from './geo.js'
import {lowerBuilding} from './lowbuild.js'
import {sites} from './places.js'
import {finishStreets} from './lowfloor.js'
import {sightline} from './sight.js'
import {actor} from './actors.js'
const {sin,cos,PI,abs,hypot}=Math
const ink=0x262039,iron=0x504563,metal=0x9e6b63,brass=0xf5ab51,amber=0xffc664,road=[-9,2,15]
const xs=[-32,-10,10,32],avenues=[-32,-22,-10,10,22,32]
function streets(p,rand){
 const cv=document.createElement('canvas');cv.width=2304;cv.height=1536
 let c=cv.getContext('2d',{willReadFrequently:true})
 c.translate(1152,768);c.scale(24,24)
 c.fillStyle='#353456';c.fillRect(-48,-32,96,64)
 for(let j=-32;j<32;j++)for(let i=-32;i<32;i++){
  c.fillStyle=['#524c71','#534668','#555076','#594966','#484466'][Math.floor(rand()*5)]
  c.beginPath();c.roundRect(i*1.5+j%2*.75,j,1.49,.986,.063);c.fill()
 }
 function path(x,z,w,h){
  c.fillStyle='#393451';c.fillRect(x,z,w,h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   c.fillStyle=['#88616b','#876169','#805e70','#795e70','#905f67'][Math.floor(rand()*5)]
   c.beginPath();c.roundRect(x+i+.01,z+j+.01,.982,.983,.088);c.fill()
  }
 }
 for(let x of avenues)path(x-2,-11,4,28)
 for(let z of road)path(-42,z-2,84,4)
 function glow(x,z,r,col){
  let g=c.createRadialGradient(x,z,.1,x,z,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
 }
 for(let x of xs)for(let z of [-15,9]){
  for(let d of [-1,1])glow(x+d*4,z+3,4.5,'#f982409c')
  glow(x,z+3,5,'#ffb654ab')
  c.strokeStyle='#ffd6877a';c.lineWidth=.085
  for(let r of [1.2,1.42]){c.beginPath();c.arc(x,z+4.25,r,0,PI*2);c.stroke()}
 }
 for(let z of road)for(let x=-39;x<=39;x+=13)glow(x,z,6,'#f8994194')
 for(let d of [-1,1])for(let z=-25;z<24;z+=4)glow(3.6*d,z,5,'#25bfc755')
 for(let i=0;i<1520;i++){
  c.fillStyle=i%3?'#24164133':'#ffc8744d';c.fillRect(rand()*90-45,rand()*58-29,.12+rand()*.34,.07)
 }
 finishStreets(c)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let floor=new T.Mesh(new T.PlaneGeometry(96,64),new T.MeshLambertMaterial({map:tex}));floor.rotation.x=-PI/2;floor.position.y=-.013;p.add(floor)
}
function light(g,col=1){
 bake(g)
 g.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(col,col,col)})})
}
// A shared falloff for soft lamp halos and broken reflections on the water.
function lamplight(){
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#ffffff');g.addColorStop(.32,'#ffffff87')
 g.addColorStop(.63,'#ffffff24');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(cv)
 return new T.SpriteMaterial({map,color:0xffa248,opacity:.64,depthWrite:false,blending:T.AdditiveBlending})
}
function train(p){
 let h=group(p),g=group(h),windows=group(h)
 for(let i=0;i<4;i++){
  let x=-i*4.12
  box(g,x,.69,0,4,.32,1.65,ink)
  for(let a of [-1,1])for(let d of [-1,1]){
   rod(g,[x+a*1.23,.5,d*.6],[x+a*1.23,.5,d*.84],.456,0x523d60)
   rod(g,[x+a*1.23,.5,d*.85],[x+a*1.23,.5,d*.93],.236,brass)
  }
  const body=i?0x139296:0xb2353f
  if(i){
   box(g,x,1.54,0,3.89,1.59,1.57,body,.15)
   for(let j=-1;j<=1;j++)box(windows,x+j*1.16,1.7,0,.91,.86,1.602,0xffd97a,.116)
  }else{
   box(g,x-1.13,1.62,0,1.61,1.8,1.51,body)
   box(windows,x-1.13,1.81,0,1.11,.92,1.52,0xffed88)
   rod(g,[-.45,1.36,0],[1.9,1.36,0],.728,0x323056)
   for(let a of [-.24,1.23,1.81])rod(g,[a,1.36,0],[a+.09,1.36,0],.764,brass)
   cyl(g,1.23,2.27,0,.423,.242,.975,ink);cyl(g,1.23,2.792,0,.451,.447,.184,brass)
   ball(windows,2,1.47,0,.21,.36,.36,0xffe394)
  }
  box(g,x-(i?0:1.14),2.47,0,i?4:1.97,.49,1.87,ink,.17)
  box(g,x,.983,0,3.98,.111,1.663,brass)
 }
 bake(g);light(windows)
 return h
}
export function makeLower(scene,s){
 let p=group(scene,300),cave=group(p),shine=group(p),water=group(p)
 let seed=3277,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 streets(p,rand)
 const blocks=[],posts=[],obstacles=[],cables=[],patches=[],rails=[],sight=sightline()
 const halo=lamplight(),ripples=group(p)
 const walls=[-1,1].map(dir=>({rock:group(p),glow:group(p),dir}))
 for(let site of sites.slice(24,32)){
  const x=site.x-300,z=site.z,g=bake(lowerBuilding(site.id))
  g.position.set(x,0,z);p.add(g)
  shadow(p,x,z+.5,6.1,4.95,.735)
  // Stone foundations keep the edge of each solid footprint readable in cutaway.
  box(cave,x,.032,z,7.75,.116,5.99,iron,.05)
  box(cave,x,.106,z,7.44,.052,5.71,metal)
  box(cave,x,.141,z,7.31,.042,5.56,ink)
  for(let side of [-1,1]){
   box(cave,x+side*3.38,.17,z,.055,.033,5.07,brass)
   box(cave,x,.17,z+side*2.53,6.81,.033,.058,brass)
   for(let k of [-1,1])cyl(cave,x+side*3.38,.188,z+k*2.52,.125,.139,.086,brass,8)
  }
  // Retracted storefronts leave a brass-banded lift hatch instead of a void.
  for(let i=-4;i<=4;i++){
   box(cave,x+i*.71,.173,z,.666,.03,4.68,i%2?0x594255:0x624856)
   for(let end of [-1,1])cyl(cave,x+i*.71,.196,z+end*2.041,.048,.055,.02,brass,6)
  }
  for(let side of [-1,1]){
   box(cave,x+side*2.688,.208,z,.178,.044,4.711,iron)
   for(let j=-2;j<=2;j++)box(cave,x+side*.97,.204,z+j*.382,1.419,.039,.187,ink)
  }
  blocks.push({g,x,z});obstacles.push([x,z,3.94,3.09])
 }
 function crystal(x,z,height,pal=0,parent=shine){
  for(let j=-1;j<=1;j++){
   let h=height*(1-.515*abs(j)),g=group(parent,x+j*h*.41,0,z+abs(j)*.42)
   g.rotation.z=-j*.369+(rand()-.5)*.24
   let r=h*.158
   cyl(g,0,h*.435,0,r,r*1.26,h*.9,[0x3183ac,0x8543d5,0xfc6595][pal],5)
   cyl(g,0,h*.985,0,0,r,.215*h,[0x51f9ef,0xd7a6ff,0xffcca5][pal],5)
   cyl(g,r*.325,h*.611,r*.76,.09*r,.24*r,.51*h,0xa5ffff,4)
  }
 }
 for(let i=0;i<112;i++){
  let d=i%2?1:-1,x=i<68?(i%34-17)*2.88:45*d,z=i<68?(i<34?-29:30):(i-90)*1.55
  let h=5+rand()*10,r=2+rand()*1.85
  // The front of the cavern is a low, open cutaway. The old full-height
  // southern wall intersected the camera itself, even at the center bridge.
  const south=i>=34&&i<68,side=i>=68
  const edge=walls[d>0?1:0],rock=side?edge.rock:cave,glow=side?edge.glow:shine
  if(south){h*=.067;z=29.4}
  if(side)x=46.5*d
  cyl(rock,x,h*.325,z,r*.85,r,h,[0x282341,0x333557,0x453962,0x43324f][i%4],6)
  gem(rock,x,h*.864,z,r*1.1,south?.573:3.96,r*1.08,0x342b54)
  if(i%3===1)crystal(side?43.42*d:x*.91,z*.88,(2+rand()*3)*(south?.164:1),i%2,glow)
 }
 for(const edge of walls){bake(edge.rock);light(edge.glow)}
 // A brass edge and short marker lamps delineate the last walkable tiles.
 for(const a of [-1,1]){
  for(let i=0;i<19;i++){
   let x=a*(4.31+i*2)
   box(cave,x,.087,24.07,1.96,.35,.84,i%2?iron:0x655373,.069)
   box(cave,x,.271,24.06,1.91,.033,.078,brass)
   if(i%3===0){
    cyl(cave,x,.344,24.06,.205,.275,.205,ink,8)
    ball(shine,x,.464,24.06,.169,.127,.169,amber)
   }
  }
  for(let j=-10;j<=11;j++){
   box(cave,41.43*a,.087,j*2+.56,.79,.35,1.96,j%2?iron:0x655373,.069)
   box(cave,41.43*a,.269,j*2+.56,.078,.033,1.91,brass)
  }
 }
 // Copper viaduct and the Nine Mile Flume.
 for(let y of [1.32,1.58])box(cave,0,y,-23.4,95,.27,3,y>1.5?brass:iron)
 for(let k=-46;k<=46;k++){
  box(cave,k,1.74,-23.4,.279,.08,2.36,k%2?0x594054:0x684756)
  if(k%4===0){
   box(cave,k,1.45,-21.866,.363,.465,.144,iron)
   ball(shine,k,1.47,-21.781,.106,.106,.054,amber)
  }
 }
 for(const sign of [-1,1]){
  box(cave,0,1.82,-23.36+sign*.7,95,.136,.128,0xb5a1a2)
  box(cave,0,1.655,-23.4+sign*1.39,95,.19,.194,iron)
 }
 for(let x=-44;x<=44;x+=4){
  box(cave,x,.7,-23.4,.61,1.6,2,metal)
  for(let d of [-1,1])rod(cave,[x,.1,-22.6],[x+d*1.51,1.32,-22.6],.143,iron)
 }
 const spray=group(p),foam=group(p)
 for(let j=-7;j<=7;j++){
  for(let i=0;i<5;i++)box(spray,.431*j,2.78*i+.31*((j+11)*7%9),-24.53,.077+.041*((i+j+10)%3),.51+.19*((i+17*j+123)%4),.067,i%2?0xabffff:0x62e8ef)
  ball(foam,.39*j,.18,-21.79+.28*Math.cos(17*j),.329,.294+.069*Math.cos(j*14),.53,j%2?0x89e4ef:0x59becf,7)
 }
 light(spray);light(foam)
 for(let j=-7;j<=7;j++){
  let h=10+rand()*7,x=.431*j
  box(shine,x,h/2,-25+rand()*.2,.44,h,.41,[0x2e9abb,0x5fdedc,0x2b759e,0x81e9de][(j+8)%4])
 }
 box(cave,0,.004,0,6.08,.029,57,0x207594)
 for(let j=0;j<205;j++)box(water,rand()*5.5-2.75,.022,rand()*56-28,.16+rand()*.35,.017,.096,j%3?0x3597b0:0x91ffff)
 for(let a of [-1,1]){
  for(let z=-26;z<=26;z++){
   let bridge=road.some(k=>abs(k-z)<=2)
   if(!bridge)box(cave,3.19*a,.132,z,.534,.35,.97,z%2?iron:0x957497)
   if(!bridge&&z%4===0){
    if(z===-24){
     // Keep the old scenery seed while leaving the viaduct free of crystals.
     for(let i=0;i<4;i++)rand()
     continue
    }
    let x=3.14*a
    const g=group(p,x,0,z),h=1.11+rand(),colors=group(g)
    ball(g,0,.54,0,.49,.4,.51,iron)
    for(let k=0;k<6;k++){
     const zz=z+Math.sin(k*7.3+z)*.51
     box(ripples,(2.446+.113*Math.cos(k*17+z))*a,.043,zz,.162+.354*Math.abs(sin(3*k+z)),.011,.032+.042*(k%2),k%3?0x50c3c7:0x79ece8)
    }
    crystal(0,0,h,0,colors);light(colors);bake(g);patches.push({g,x,z,w:1,d:.71,h:h*1.1})
   }
  }
  for(let z of road){
   // Each bridge has one plank deck with an edge strip on both sides.
   for(let x=-3;x<=3;x+=.5){
    if(a===1)box(cave,x,.036,z,.465,.104,4.28,x%1?0xa4543a:0xc98354)
    cyl(cave,x,.089,z+1.831*a,.041,.041,.012,brass,7)
   }
   const fence=group(p,0,0,z+a*2.121),caps=group(fence)
   for(let side of [-1,1])for(let j=0;j<4;j++){
    box(ripples,side*1.5+.092*cos(j*22),.046,z+a*(2.41+j*.134),.15+.28*(1-j*.22),.014,.032,j%2?0xd59561:0xffdc91)
   }
   for(let x=-3;x<=3;x+=1.5){
    cyl(fence,x,.45,0,.121,.132,.935,ink)
    ball(caps,x,.995,0,.145,.155,.145,amber)
   }
   box(fence,0,.691,0,6.4,.141,.153,metal)
   light(caps);bake(fence);rails.push({g:fence,z:z+a*2.121})
  }
 }
 for(let x of [-37,-27,-16,-5,5,16,27,37])for(let z of [-11.93,-.93,12.07]){
  let g=group(p,x,0,z)
  cyl(g,0,2.732,0,.078,.125,5.61,ink);cyl(g,0,.311,0,.24,.31,.622,iron)
  cyl(g,0,3.21,0,.332,.418,.539,0xffbf39,7)
  for(let y of [.67,2.89,3.58,5.53])cyl(g,0,y,0,.196,.24,.169,brass)
  cyl(g,0,3.62,0,.156,.518,.31,0x704058,8)
  cyl(cave,x,.063,z,.338,.415,.17,iron,8)
  bake(g);ball(g,0,3.15,0,.379,.449,.379,new T.MeshBasicMaterial({color:0xffdc78}))
  const glow=new T.Sprite(halo)
  glow.position.set(0,3.28,.174);glow.scale.set(2.69,2.69,1);g.add(glow)
  posts.push({x,z,g,glow});obstacles.push([x,z,.46,.46])
 }
 // Strings over the cross streets turn polychrome when the clock starts.
 for(let z of [-11.93,-.93,12.07]){
  let wire=group(p),g=group(p),lit=group(p)
  for(let n=0;n<7;n++){
   let a=[-37,-27,-16,-5,5,16,27,37],prev=[a[n],5.55,z]
   for(let j=1;j<=10;j++){
    let x=a[n]+j*(a[n+1]-a[n])/10,y=5.55-.62*sin(PI*j/10)
    rod(wire,prev,[x,y,z],.019,ink);prev=[x,y,z]
    if(j===10)continue
    rod(wire,prev,[x,y-.12,z],.036,ink)
    ball(g,x,y-.179,z,.101,.153,.101,j%2?0xffc45e:0xfff1ad,7)
    ball(lit,x,y-.189,z,.146,.195,.146,[0xff7c9b,0x9df8d2,0xffb437,0xffed99][j%4],7)
   }
  }
  bake(wire);light(g);light(lit)
  const materials=[]
  for(let batch of [wire,g,lit])batch.traverse(m=>{
   if(!m.isMesh)return
   const mat=m.material=m.material.clone()
   mat.transparent=true;mat.depthWrite=false;mat.side=T.FrontSide
   materials.push(mat)
  })
  cables.push({wire,g,lit,z,materials})
 }
 for(let x of [-40,-26,-18,-6,6,18,26,40])for(let z of [-17,-5,6,20]){
  if(abs(x)===6&&z===6)continue
  let scale=.8+rand()*.84,cluster=group(p,x,0,z),colors=group(cluster)
  for(let j=0;j<7;j++){
   let a=rand()*2-1,b=rand()*1.34-.67
   gem(cluster,a,.135,b,.737,.269,.62,j%2?iron:0x483867)
   if(j%2){
    cyl(cluster,a,.42,b,.094,.144,.58,0xfec699)
    ball(colors,a,.74,b,.338,.219,.339,j===1?0xff8e78:0xf1b747,8)
    ball(colors,a+.13,.85,b+.21,.065,.064,.065,0xfffcba)
   }
  }
  crystal(0,0,scale*1.52,rand()<.5?0:1,colors)
  light(colors);bake(cluster);patches.push({g:cluster,x,z,w:1.32,d:.98,h:scale*1.68})
  obstacles.push([x,z,1.22,.799])
 }
 bake(cave);light(shine);light(water);light(ripples)
 let rail=train(p)
 const motes=new Float32Array(720)
 for(let i=0;i<motes.length;i+=3){motes[i]=rand()*43-21.5;motes[i+1]=rand()*7;motes[i+2]=rand()*34-17}
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(motes,3))
 let dust=new T.Points(geom,new T.PointsMaterial({color:0xffe49a,size:.045}));p.add(dust)
 let rats=[-1,1].map(a=>{
  const n=actor('rat');p.add(n);shadow(n,0,0,.72,.49,.466,.035);return n
 })
 const can=(x,z)=>abs(x)<=40.8&&z>=-20.53&&z<23.18&&
  (abs(x)>=3.71||road.some(a=>abs(a-z)<1.751))&&!obstacles.some(([a,b,w,d])=>abs(a-x)<w&&abs(b-z)<d)
 function update(t,x,z,intro,photo,camera){
  p.visible=x>200;if(!p.visible)return
  x-=300
  let on=!!s.flags.midnight
  const cam=camera?.position||{x:300+x,y:10.26,z:z+12.83}
  sight.set(x,z,cam,photo)
  for(let edge of walls){
   const scale=Math.max(.043,Math.min(1,(42.33-(cam.x-300)*edge.dir)*.424))
   edge.rock.scale.y=edge.glow.scale.y=scale
  }
  for(let b of blocks){
   const d=b.z-z
   b.g.visible=abs(b.x-x)<35&&d>-38&&d<18
   if(!b.g.visible)continue
   const show=sight.reveal(b.x,b.z,3.61,2.88,6.8,1.37,1.87)
   b.g.position.y=-(1-show)*6.74
   if(show<.021)b.g.visible=false
  }
  for(let b of posts){
   const d=b.z-z
   b.g.visible=abs(b.x-x)<32&&d>-36&&d<16
   if(b.g.visible){
    const f=sight.reveal(b.x,b.z,.456,.423,5.56,1.07,1.03)
    b.g.position.y=(f-1)*5.74
    b.glow.visible=f>.37
   }
  }
  for(let b of patches){
   b.g.visible=abs(b.x-x)<29&&b.z-z>-37&&b.z-z<13
   if(b.g.visible)b.g.position.y=(sight.reveal(b.x,b.z,b.w,b.d,b.h,.83,.99)-1)*(b.h-.111)
  }
  for(let b of rails)b.g.scale.y=.19+.81*sight.reveal(0,b.z,3.19,.173,1.1,.76,.85)
  blocks[0].g.setMidnight?.(on)
  for(const a of cables){
   const gap=z-a.z
   const fade=Math.min(1,Math.max(0,(gap-1.66)/1.64))
   a.wire.visible=fade>0&&gap<34
   a.lit.visible=on&&a.wire.visible;a.g.visible=!on&&a.wire.visible
   if(a.wire.visible)for(const m of a.materials)m.opacity=fade
  }
  ripples.visible=abs(x)<28
  ripples.position.set(.063*sin(2.44*t),0,.079*cos(t*1.86))
  ripples.scale.x=1+.029*sin(t*3.7)
  halo.opacity=.612+.044*sin(t*3.1)+.028*sin(t*5.17)
  rail.visible=on||intro;rail.position.set(-57+(t*7.21+43)%134,1.849,-23.36)
  water.position.z=sin(t*.61)*.776
  spray.position.y=-((t*4.65)%5.56)
  foam.scale.y=.96+sin(t*4.4)*.105;foam.position.z=.09*sin(t*3.32)
  dust.position.set(x+1.26*sin(.38*t),.38*cos(t*.91),z-.73*sin(t*.8))
  rats.forEach((n,j)=>{
   n.visible=on&&!intro
   let a=t*.411+j*PI
   let rx=cos(a)*34,rz=2+sin(a)*.82
   // Pass on the far side of the miner on the center bridge.
   const around=Math.max(0,1-abs(rx-x)/4.8)*Math.max(0,1-abs(z-2)/3)
   rz+=((z>=2?-1.45:1.45)+2-rz)*Math.min(1,around*1.8)
   n.position.set(rx,.04+(abs(rx)<3.34?.102:0),rz);n.rotation.y=sin(a)>0?-1.57:1.57
   n.tick(t+j,1)
  })
 }
 return {p,can,update}
}
