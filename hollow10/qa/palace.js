import * as T from 'three'
import {palace} from '../src/palace.js'
const canvas=document.createElement('canvas'),plate=document.createElement('canvas')
document.body.append(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1280,720)
plate.width=1280;plate.height=720
const c=plate.getContext('2d'),p=c.createLinearGradient(0,0,0,720)
p.addColorStop(0,'#281649');p.addColorStop(.65,'#9261ac');p.addColorStop(.995,'#ffa967')
c.fillStyle=p;c.fillRect(0,0,1280,720)
c.fillStyle='#fff4bc';c.beginPath();c.arc(640,510,91,0,Math.PI*2);c.fill()
for(let j=0;j<4;j++){
 c.fillStyle=['#ab6094','#8f4e7f','#54266b','#271943'][j]
 c.beginPath(); c.moveTo(0,720)
 for(let x=0;x<=1280;x+=20)c.lineTo(x,405+j*62+30*Math.cos(x*.011+2*j)+94*Math.sin(x*.0061+3.7)+25*Math.sin(x*.025+j))
 c.lineTo(1280,720);c.fill()
}
c.fillStyle='#fff4bc';c.font='120px Fat';c.textAlign='center';c.fillText('Picture Show',640,277)
c.font='44px Fat';c.fillText('S M O O V E   H O L L O W',640,136)
const tex=new T.CanvasTexture(plate)
tex.colorSpace=T.SRGBColorSpace
const scene=new T.Scene(),mat=new T.MeshBasicMaterial({map:tex}),{camera,screen,update}=palace(scene,mat)
if(screen.material!==mat)throw Error('screen material')
window.paint=([t,seat,reaction,color])=>{
 update(t,seat,new T.Color(color),reaction)
 renderer.render(scene,camera)
 const a=new T.Vector3(-8,11.25,0).project(camera),b=new T.Vector3(8,2.25,0).project(camera)
 console.log(seat,renderer.info.render.calls,renderer.info.render.triangles,'screen pixels',[(1+a.x)*640,(1-a.y)*360,(1+b.x)*640,(1-b.y)*360].map(Math.round))
 return canvas.toDataURL()
}
// A clear film image under every hat. Check the nearest projected vertices in
// the audience without needing visual judgements on individual animation frames.
import {newLook} from '../src/fashion.js'
window.hats=()=>{
 const margins=[Infinity,Infinity,Infinity]
 const v=new T.Vector3()
 for(let hat=0;hat<8;hat++){
  newLook(hat)
  const s=new T.Scene(),{camera,screen,update}=palace(s,mat)
  let folks=s.getObjectByName('Picture Show audience')
  if(!folks)throw Error('No seats present')
  const ranges=[Infinity,Infinity,Infinity]
  for(let seat=0;seat<3;seat++){
   for(let j=0;j<=7;j++){
    update(1.943*j,seat,new T.Color(0xffbddd),0)
    s.updateMatrixWorld(true)
    const a=new T.Vector3(-8,11.25,0).project(camera),b=new T.Vector3(8,2.25,0).project(camera)
    folks.traverse(o=>{
     if(!o.isMesh)return
     const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld)
     const pos=o.geometry.attributes.position
     for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(m)
      if(v.x<a.x||v.x>b.x||v.z>=1||v.z<=0)continue
      let d=(b.y-v.y)*360
      if(d<ranges[seat])ranges[seat]=d
      if(d<margins[seat])margins[seat]=d
     }
    })
   }
  }
  console.log('hat',hat,ranges.map(v=>v.toFixed(1)))
 }
 if(margins.some(v=>!Number.isFinite(v)||v<4))throw Error('Audience overlaps film')
 return margins
}
// Supply a real HTMLVideoElement with an in-memory capture stream and verify
// that the lit house never contaminates film pixels, even with a white wash.
window.checkFilm=async()=>{
 const video=document.createElement('video'),source=document.createElement('canvas')
 video.muted=true;video.playsInline=true
 source.width=320;source.height=180
 const q=source.getContext('2d')
 const stream=source.captureStream(0)
 video.srcObject=stream
 const track=stream.getVideoTracks()[0],film=new T.VideoTexture(video)
 film.colorSpace=T.SRGBColorSpace
 mat.map=film;mat.needsUpdate=true
 const capture=document.createElement('canvas')
 capture.width=1280;capture.height=720
 const ctx=capture.getContext('2d',{willReadFrequently:true})
 const old=tex
 try{
  let start=video.play()
  for(let color of ['black','white','rgb(38,87,179)']){
   const next=new Promise(r=>video.requestVideoFrameCallback(()=>r()))
   q.fillStyle=color;q.fillRect(0,0,320,180);track.requestFrame()
   await Promise.all([start,next])
   for(let i=0;i<3;i++){
    update(1.26,i,new T.Color(0xffffff),0)
    renderer.render(scene,camera)
    ctx.drawImage(canvas,0,0)
    let a=new T.Vector3(-8,11.25,0).project(camera),b=new T.Vector3(8,2.25,0).project(camera)
    let x=Math.ceil((1+a.x)*640),y=Math.ceil((1-a.y)*360)
    let w=Math.floor((1+b.x)*640)-x,h=Math.floor((1-b.y)*360)-y
    if(y<76||y+h>644)throw Error('Film outside safe area')
    const pixels=ctx.getImageData(x,y,w,h).data
    const center=Array.from(ctx.getImageData(640,360,1,1).data).slice(0,3)
    if(color==='black'&&Math.max(...center)>3)throw Error('Bad black level')
    if(color==='white'&&Math.min(...center)<249)throw Error('Bad white level')
    if(color.startsWith('rgb')&&Math.max(...center.map((v,i)=>Math.abs([38,87,179][i]-v)))>8)throw Error('Video color space mismatch')
    let delta=0,failed=0
    for(let j=0;j<pixels.length;j+=4){
     const d=Math.max(Math.abs(pixels[j]-center[0]),Math.abs(pixels[j+1]-center[1]),Math.abs(pixels[j+2]-center[2]))
     delta=Math.max(delta,d);if(d>2)failed++
    }
    if(failed)throw Error('House lights or props altered '+failed+' film pixels')
    console.log('Film',color,'seat',i,'center',center,'max deviation',delta,'outliers',failed,'of',w*h)
   }
  }
 }finally{
  mat.map=old;mat.needsUpdate=true;film.dispose()
  track.stop();video.pause();video.srcObject=null
 }
}
