import * as T from 'three'
import {create} from '../src/racing.js'
const renderer=new T.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1184,666)
document.body.appendChild(renderer.domElement)
const can=document.createElement('canvas')
can.style='position:fixed;left:0;top:0;width:1184px;height:666px;pointer-events:none'
can.width=1280;can.height=720
document.body.appendChild(can)
let hit='',held='',ctx={state:{money:80,race:{},motor:0},tone(){},save(){},exit(){ctx.exited=true},time:0,hit:k=>k===hit,held:k=>k===held,touch:false}
const begin=performance.now(),game=create(ctx)
console.log('setup',performance.now()-begin)
const c=can.getContext('2d')
function test(n=0,h='',k=''){
 hit=h;held=k
 for(let i=0;i<n;i++){ctx.time+=1/30;game.update(1/30);hit=''}
 renderer.render(game.scene,game.camera)
 c.clearRect(0,0,1280,720);game.draw(c)
 return [ctx.state,ctx.exited,renderer.info.render]
}
window.test=test

window.runTrace=trace=>{
 test(77,'Space')
 for(let [steer,boost] of trace){
  held=steer===1?'KeyD':steer===-1?'KeyA':''
  hit=boost?'Space':''
  ctx.time+=1/30;game.update(1/30)
 }
 return test(45)
}
