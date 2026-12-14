import * as T from 'three'
import {lights} from '../src/geo.js'
import {fete} from '../src/fete.js'
import {splash,soundButton} from '../src/painter.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,16/9,.09,95),lt=lights(scene)
scene.background=new T.Color(0x17224d);scene.fog=new T.Fog(0x393367,10,34)
lt.sky.color.setHex(0xffecfd); lt.sky.groundColor.setHex(0xf2a6be); lt.sky.intensity=1.55; lt.sun.color.setHex(0xffda96); lt.sun.intensity=1.3; lt.rim.color.setHex(0x64deff); lt.rim.intensity=2.3
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1280,720)
const after=document.createElement('canvas'),c=after.getContext('2d')
after.width=1280;after.height=720
const hero=fete(scene);hero.root.visible=true
window.paint=([time,hat,show])=>{
 const ctx={world:{time},state:{hat:Math.max(0,hat)},button:()=>false,start(){},cinema(){},upload(){}}
 hero.update(time,camera,ctx.state)
 if(hat===-1){
  const w=360,h=800,wide=h/w,span=Math.min(856,Math.max(656,1334/wide))
  camera.setViewOffset(1280,720,954-span/2,350-span*wide*.5,span,span*wide)
  after.width=w;after.height=h;renderer.setSize(w,h)
 }
 renderer.render(scene,camera)
 c.drawImage(renderer.domElement,0,0)
 if(show){splash(ctx,c);soundButton(ctx,c)}
 return [after.toDataURL(),renderer.info.render.calls,renderer.info.render.triangles]
}
