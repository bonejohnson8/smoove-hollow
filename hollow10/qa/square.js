import * as T from 'three'
import {lights,shadow} from '../src/geo.js'
import {actor} from '../src/actors.js'
import {dress} from '../src/fashion.js'
import {newFriend} from '../src/newfolk.js'
import {splash} from '../src/painter.js'
import {petModel} from '../src/rescue.js'
import {makeSquare} from '../src/square.js'
const gl=document.createElement('canvas'), cv=document.createElement('canvas')
cv.width=1280;cv.height=720
const c=cv.getContext('2d')
const render=new T.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true})
render.setSize(1280,720)
const s=new T.Scene(),lt=lights(s),cam=new T.PerspectiveCamera(38,16/9,.09,95)
s.background=new T.Color(0x372456);s.fog=new T.Fog(0x68416d,15,38)
lt.sky.intensity=1.92;lt.sky.color.set(0xedeaff);lt.sky.groundColor.set(0xc997cb)
lt.sun.color.set(0xffe1b9);lt.sun.intensity=2.26;lt.rim.color.set(0x7cd4ff);lt.rim.intensity=1.36
let game={show:{}},start=performance.now()
const town=makeSquare(s,game)
console.log('Square init ms',performance.now()-start)
const cast=[actor(),newFriend('bunny'),actor('rat'),petModel(0)]
for(let a of cast){s.add(a);shadow(a,0,0,.95,.685,.505,.031)}
const pos=[[498.69,0,4.75],[500.35,0,4.12],[497.48,0,5.39],[499.72,0,5.59]]
const context={world:{time:1},button:()=>false}
window.paint=v=>{
 let intro='intro'===v||v==='saved',photo='photo'===v
 game.show.premiere=game.show.built=photo||v==='long'||v==='wide'||v==='saved';game.show.style=2
 let x=v==='smith'?-16:v==='popcorn'?16:0,z=v==='long'?6:v==='wide'?10:v==='cinema'||photo?-2.76:.24
 for(let [i,m] of cast.entries()){
  m.visible=intro||i===0
  m.position.set(...(intro?pos[i]:[500+x,0,z]))
  m.rotation.y=intro?[-.807,-.68,.45,-.31][i]:photo?-.62:Math.PI
  m.tick(1+i,0,.538)
 }
 dress(cast[0],1)
 if(intro){cam.position.set(497.04,2.45,11.55);cam.lookAt(497.045,1.69,4.75);cam.fov=38.3}
 else if(photo){cam.position.set(500+x,2.87,z+6.04);cam.lookAt(500+x,1.31,z);cam.fov=39}
 else if(v==='wide'){cam.position.set(499.8,13.4,28.1);cam.lookAt(500,.744,-5.172);cam.fov=43}
 else if(v==='roof'){cam.position.set(500,37,11);cam.lookAt(500,.3,.1);cam.fov=46}
 else{cam.position.set(500+x,10.26,z+12.83);cam.lookAt(500+x,.86,z-.74);cam.fov=39}
 town.update(1.238,x,z,intro,photo)
 cam.updateProjectionMatrix()
 render.render(s,cam)
 c.drawImage(gl,0,0)
 if(intro)splash(context,c)
 console.log(v,render.info.render.calls,render.info.render.triangles)
 return cv.toDataURL()
}
let points=[[0,-2.76],[-16,.24],[16,.24]]
let reached=new Set(),q=[[0,0]],idx=(x,z)=>x+400*z
for(let j=0;j<q.length;j++)for(let [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
 let x=q[j][0]+u,z=q[j][1]+v,k=idx(x,z)
 if(!town.can(x/4,z/4)||reached.has(k))continue
 reached.add(k);q.push([x,z])
}
console.log('Cells checked',q.length)
for(let [x,z] of points){
 if(!town.can(x,z)||!reached.has(idx(4*x,Math.round(4*z))))throw Error('Blocked entrance '+x)
}
