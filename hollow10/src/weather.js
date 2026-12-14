// County weather follows the save's clock, including after a trip or a nap.
// The forecast is pure. No system time, background timers or random save data.
import * as T from 'three'
import {sites} from './places.js'
const {sin,cos,PI,min,max,abs,floor}=Math
const clip=v=>min(1,max(0,v))
const fade=v=>{v=clip(v);return v*v*(3-2*v)}
const wrap=(v,n)=>v-n*floor(v/n)
const showers=[[14,15.5],[9.5,11.75],[20,21.75],[0,0],[15.5,17],[5,7.5],[0,0]]
function sky(day,h){
 const [start,end]=showers[wrap(day-1,showers.length)]
 const rain=end?fade((h-start)*4)*fade((end-h)*4):0
 const dew=end?fade((h-end+.24)*4)*fade(end+1.63-h):0
 const dark=max(fade((h-17.75)/2.26),fade((7.25-h)/2.32))
 const gold=sin(dark*PI)
 const gust=.46+.54*sin(day*1.254+h*1.57-1.6)
 return {rain,dew,dark,gold,gust}
}
export function forecast(day,hour){
 const {rain,dew,dark,gold,gust}=sky(day,hour)
 if(rain>.12)return dark<.4&&day%2?'Sunshower':'Light rain'
 if(dew>.2)return 'After rain'
 if(gold>.26)return hour>12?'Golden hour':'Sunrise'
 if(dark>.6)return 'Fireflies'
 return gust>.74?'Breezy':'Blue skies'
}
function stamp(star=false){
 const cv=document.createElement('canvas');cv.width=cv.height=96
 const c=cv.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 for(const [r,a] of [[0,1],[.08,.96],[.23,.59],[.55,.14],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 if(star){
  c.fillStyle='#fff';c.translate(48,48);c.beginPath()
  for(let i=0;i<4;i++){c.lineTo(0,-46);c.quadraticCurveTo(6,-6,46,0);c.rotate(PI/2)}
  c.fill()
 }
 return new T.CanvasTexture(cv)
}
function batch(group,geometry,opts,count){
 const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(opts),count)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.count=0;group.add(mesh)
 return mesh
}
// The source lamps supply the locations of the town's streetlights and
// original house windows. Additional pairs match panes on the shop fronts.
function lightAnchors(map){
 const dots=[]
 if(!map?.lightsAtNight)return dots
 for(const item of map.lightsAtNight.children){
  if(!item.isSprite)continue
  const {x,y,z}=item.position
  if(y>3){dots.push({x,y,z,r:2.76});continue}
  const shop=sites.find(a=>abs(a.x-x)<2.4&&abs(z-a.z-2.83)<.68)
  if(!shop)continue
  const prop=map.blocks.find(b=>b.x===shop.x&&b.z===shop.z)
  if(['shop','fish','coast','museum','station','hall','union','diner','lodge','race'].includes(shop.id)){
   for(const d of [-1,1])dots.push({x:x+d*(shop.kind==='east'?1.917:2.04),y:1.94,z:shop.z+2.632,r:2.46,prop})
  }else dots.push({x,y,z,r:item.scale.x*1.14,prop})
 }
 return dots
}
export function weather(scene){
 const group=new T.Group()
 group.name='Surface weather';group.visible=false
 scene.add(group)
 const additive={blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}
 const sheet=new T.PlaneGeometry(1,1)
 const glow=batch(group,sheet,{...additive,map:stamp()},340)
 const stars=batch(group,sheet,{...additive,map:stamp(true)},96)
 // Bent almond petals with two differently facing halves.
 const petal=new T.BufferGeometry()
 petal.setAttribute('position',new T.Float32BufferAttribute([0,0,-1,-.57,.24,-.15,-.39,.34,.63,0,.1,1,.43,.31,.62,.57,.27,-.12,0,-.08,.06],3))
 petal.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6])
 const petals=batch(group,petal,{side:T.DoubleSide},96)
 const rain=batch(group,new T.CylinderGeometry(.12,.5,1,3,1,true),{transparent:true,depthWrite:false,color:0xc6efff,opacity:.44},680)
 const ripples=batch(group,new T.RingGeometry(.807,1,11),{...additive,color:0xcef4ff},140)
 const frame=new T.Object3D(),color=new T.Color(),tmp=new T.Color()
 const amber=new T.Color(0xffad48),pale=new T.Color(0xffd883),mint=new T.Color(0xd6ff8c),white=new T.Color(0xfff9cc)
 const petalsInk=[0xffa6a7,0xffca9a,0xffe6eb,0xffa6ca,0xfff2b2].map(v=>new T.Color(v))
 // The miner's little pool of warm light follows the feet, not the camera.
 const lantern=new T.PointLight(0xffc886,0,6.3,1.68)
 group.add(lantern)
 let anchors=null
 let seed=8546
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const seeds=Array.from({length:680},()=>({u:r(),v:r(),phase:r()*2*PI,a:r(),b:r()}))
 const batches=[glow,stars,petals,rain,ripples]
 function add(mesh,x,y,z,w,h,d,c){
  if(mesh.count>=mesh.instanceMatrix.count)return
  frame.position.set(x,y,z);frame.scale.set(w,h,d);frame.updateMatrix()
  mesh.setMatrixAt(mesh.count,frame.matrix)
  if(c)mesh.setColorAt(mesh.count,c)
  mesh.count++
 }
 return function update(t,x,z,s,lt,intro,photo,map){
  group.visible=!intro&&x<200
  if(!group.visible)return
  if(!anchors&&map?.lightsAtNight)anchors=lightAnchors(map)
  if(map?.lightsAtNight&&anchors?.length)map.lightsAtNight.visible=false
  const {rain:wet,dew,dark,gold,gust}=sky(s.day,s.hour)
  const dusk=dark*(1-.17*wet),storm=wet*(1-dark*.78)
  // Preserve the day palette, with apricot at the horizon and blue-violet shade.
  scene.background.set(0x9be9f3).lerp(tmp.set(0x384267),dark).lerp(tmp.set(0xffb488),gold*.92).lerp(tmp.set(0x8398b9),storm*.7)
  scene.fog.color.copy(scene.background)
  scene.fog.far=40-3.81*storm
  lt.sky.color.set(0xfff6ea).lerp(tmp.set(0x8bacff),dark).lerp(tmp.set(0xffdbb2),gold*.52)
  lt.sky.groundColor.set(0xeec4b5).lerp(tmp.set(0xa57dd1),dark)
  lt.sky.intensity=2.04-.55*dark-.16*wet
  lt.sun.color.set(0xfff2d3).lerp(tmp.set(0xb19efe),dark).lerp(tmp.set(0xffae70),gold*.77)
  lt.sun.intensity=2.07-1.22*dark-1.08*storm
  lt.rim.color.set(0xb9dcff).lerp(tmp.set(0x8ecaff),dark)
  lt.rim.intensity=.78+.85*dark
  lantern.position.set(x+.59,3.15,z+1.91)
  lantern.intensity=dark*3.85+.38*gold+.32*wet
  for(const b of batches)b.count=0
  const yaw=photo?.yaw||0,pitch=photo?-.226:-.579
  function bill(a,b,c,w,h,tint,alpha,mesh=glow){
   if(alpha<.015)return
   frame.rotation.set(pitch,yaw,0,'YXZ')
   add(mesh,a,b,c,w,h,1,color.copy(tint).multiplyScalar(alpha))
  }
  if(dusk>.01&&anchors){
   for(const item of anchors){
    const {x:a,y:b,z:c,r:sz,prop}=item
    if(prop&&!prop.g.visible||abs(a-x)>22||abs(c-z)>23)continue
    const k=(.9+.025*sin(a*2.7+t*3.3)+.021*sin(t*5.1+c))*dusk
    bill(a,b,c+.152,sz,sz*.92,amber,k*.84)
    bill(a,b,c+.213,sz*.45,sz*.46,pale,k*.71)
    frame.rotation.set(-PI/2,0,0)
    add(glow,a,.05,c+(prop?.9:.1),5.9,prop?3.68:5.91,1,color.copy(amber).multiplyScalar(k*(prop?.252:.41)))
   }
  }
  // Fixed world anchors on a wrapping field avoid swimming with the player.
  const sx=photo?sin(yaw):0,sz=photo?cos(yaw):1
  for(let i=0;i<seeds.length;i++){
   if(i>=92&&wet<.003)break
   const {u,v,phase,a,b}=seeds[i]
   const at=t+phase
   if(i<92){
    const px=wrap(u*36-x+17.98,36)-17.98+x
    const pz=wrap(v*32-z+15.94,32)-15.94+z
    const l=px-x,q=pz-z,dp=l*sx+q*sz
    const edge=fade((16-abs(l))*.32)*fade((14-abs(q))*.32)*fade((l*l+q*q-1.36)*.37)*fade((photo?1.25:7.6)-dp)
    if(edge>.003){
     const glint=(.5+.5*sin(at*2.63+phase))**8
     if(dusk>.015){
      const pulse=.5+.5*cos(phase+at*(1.81+a))
      const xx=px+.65*cos(at*.91),zz=pz+.5*sin(at*.7),yy=.58+a*a*2.58+.45*sin(at*1.82)
      const shine=edge*dusk*(.125+.87*pulse*pulse)
      bill(xx,yy,zz,1.218,1.21,i%4?amber:mint,shine*.68)
      bill(xx,yy,zz,.185,.179,white,shine*3.3)
      if(glint>.52)bill(xx,yy,zz,.365,.462,pale,shine*glint,stars)
     }
     const sparkle=edge*glint*(.24+1.54*dew+.17*gold)*(1-wet)
     if(sparkle>.058)bill(px,.177+b*.416,pz,.395,.501,white,sparkle,stars)
    }
    if(dark<.98&&wet<.87){
     const turn=(.121+.057*a)*t+b
     const dx=wrap(u*35+turn*7.67-x+17.5,35)-17.5
     const dz=wrap(v*32+turn*1.91-z+16,32)-16
     const h=1-wrap(turn,1)
     const amount=fade((16-abs(dx))*.45)*fade((14-abs(dz))*.51)*fade((photo?.2:5)-dx*sx-dz*sz)*fade((dx*dx+dz*dz-3)*.192)
     const size=(.052+.067*a)*amount*fade(h*6)*fade((1-h)*5)*(1-dark)*(1-wet)*(.67+.44*gust)
     if(size>.008){
      frame.rotation.set(at*2.61,at*2.53,a+sin(t*1.4))
      add(petals,x+dx+.58*sin(at*1.9),.17+5.3*h+.17*sin(3.2*at),z+dz+.55*sin(at*1.073),size,size,size,petalsInk[i%5])
     }
    }
   }
   if(wet<.003)continue
   const cycle=t*(1.237+a*.49)+b,k=cycle-floor(cycle)
   const dx=wrap(u*31+floor(cycle)*3.472-x+15.5,31)-15.5
   const dz=wrap(v*25+floor(cycle)*1.837-z+12.5,25)-12.5
   const margin=fade((15-abs(dx))*.51)*fade((12-abs(dz))*.56)*fade((photo?.42:6.21)-dx*sx-dz*sz)*fade((dx*dx+dz*dz-1)*.29)
   if(margin<=.025)continue
   if(k<.811){
    const h=1-k/.811
    const f=margin*fade(h*16)*fade((1-h)*6)*wet
    frame.rotation.set(.027,0,.147)
    add(rain,x+dx-h,6.82*h+.12,z+dz+.18*h,.026*f,(.37+.22*b)*f,.027*f)
   }else{
    const m=(k-.811)/.189
    const size=(.051+.186*m)*margin*wet
    frame.rotation.set(-PI/2,0,0)
    add(ripples,x+dx,.092,z+dz,size,size,1,color.setScalar(.39*(1-m)))
   }
  }
  rain.material.opacity=(photo?.31:.46)*wet
  for(const b of batches){
   b.visible=!!b.count
   if(!b.visible)continue
   b.instanceMatrix.needsUpdate=true
   if(b.instanceColor)b.instanceColor.needsUpdate=true
  }
 }
}
