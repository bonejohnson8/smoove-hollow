import * as T from 'three'
import {create} from '../src/home.js'
let canvas=document.createElement('canvas'),c=canvas.getContext('2d')
canvas.width=1280;canvas.height=720
let renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1280,720)
let ctx={state:{money:80,day:1,hour:13},save(){},exit(){ctx.exits++},exits:0,tone(){},hit(code){return code===ctx.key},time:0,pointer:{hit:false}}
let game=create(ctx)
function up(k,x,y){
 ctx.key=k;ctx.time+=.05;ctx.pointer={hit:x!=null,x,y};game.update(.05)
}
function click(x,y){up('Space',x,y)}
function paint(){
 renderer.render(game.scene,game.camera)
 c.drawImage(renderer.domElement,0,0);game.draw(c)
 return canvas.toDataURL()
}
window.first=()=>{up();return paint()}
function check(b){if(!b)throw Error(JSON.stringify(ctx.state))}
window.test=()=>{
 click(634,345);click(1210,163);click(1210,163);click(1210,163)
 check(ctx.state.money===80)
 click(1060,433)
 check(ctx.state.money===35&&ctx.state.home.active[0]===3)
 up('KeyS');up('KeyD');up('Space');check(ctx.state.money===20&&ctx.state.home.active[1]===1)
 click(900,364);click(1050,436)
 check(ctx.state.money===20&&ctx.state.home.active[3]===0)
 up('Escape');check(ctx.exits===1)
 game.leave()
 ctx.state.money=250;ctx.state.hour=22
 ctx.touch=true
 game=create(ctx);check(ctx.state.home.active[0]===3)
 click(909,163);click(1190,163);click(1061,430)
 check(ctx.state.money===250)
 click(907,230);click(907,230);click(1050,436)
 click(1210,297);click(1210,297);click(1050,436)
 click(1210,364);click(1210,364);click(1050,436)
 check(ctx.state.money===145&&ctx.state.home.active.join(',')==='3,3,2,2')
 for(let i=0;i<25;i++)up()
 let p=paint()
 click(340,660);for(let j=0;j<80;j++)up()
 check(ctx.exits===2&&ctx.state.day===2&&ctx.state.hour===8)
 game.leave()
 console.log('Simulation passed')
 return p
}

window.palettes=()=>{
 let shots=[]
 for(let j of [1,2,3]){
  ctx.touch=false
  ctx.state.home.active=[j,j,j,j]
  game=create(ctx)
  up()
  for(let i=0;i<5;i++)up()
  shots.push(paint())
  up('KeyW');up('Space');game.leave()
 }
 check(ctx.exits===5)
 ctx.state.home={active:[0,0,0,0],owned:[]}
 ctx.state.money=900
 game=create(ctx)
 for(let i=0;i<4;i++){
  for(let j=0;j<3;j++){up('KeyD');up('Space')}
  up('KeyD');up('Space')
  up('KeyS')
 }
 check(ctx.state.home.owned.length===12)
 let total=ctx.state.money
 for(let k=0;k<30;k++){
  for(let i=0;i<4;i++){
   for(let j=0;j<4;j++){click(1210,163+67*i);click(1060,430)}
  }
 }
 check(ctx.state.money===total&&ctx.state.home.owned.length===12)
 click(610,665)
 check(ctx.exits===6)
 console.log('480 repeat placements passed')
 return shots
}
