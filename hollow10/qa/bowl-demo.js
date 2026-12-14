import * as T from 'three'
import {create} from '../src/bowling.js'
const cv=document.createElement('canvas'),ui=document.createElement('canvas'),c=ui.getContext('2d')
const host=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true})
host.setSize(1280,720);ui.width=1280;ui.height=720
let presses=[],h=[],saved=0,exit=0
const ctx={state:{money:80,day:1},time:0,held:k=>h.includes(k),hit:k=>presses.includes(k),tone:()=>{},save:()=>{saved++},exit:()=>{exit++}}
const g=create(ctx)
window.advance=(n,k='',keys=[])=>{h=keys;presses=[k];for(let i=0;i<n;i++){ctx.time+=1/60;g.update(1/60);presses=[]}}
window.finishMatch=()=>{
 for(let i=0;i<3000;i++){
  advance(1,i%17===0?'Space':'')
  if(saved)break
 }
 if(!saved)throw Error('match never ended')
 const first=JSON.parse(JSON.stringify(ctx.state))
 advance(300)
 if(saved!==1||first.money!==ctx.state.money||first.money!==80+first.bowling.lastPrize)throw Error('duplicate prize or mismatch')
 if(first.bowling.best>36||first.bowling.strikes>3)throw Error('out of range')
 
}
window.touchMode=()=>{ctx.touch=true}
window.shot=()=>{host.render(g.scene,g.camera);c.drawImage(cv,0,0);g.draw(c);return ui.toDataURL()}
window.check=()=>{
 for(let i=0;i<2900;i++)advance(1,i%17===0?'Space':'')
 const before=ctx.state.money
 advance(10,'Escape')
 if(saved<2||exit!==1||ctx.state.money!==before||ctx.state.bowling.plays!==saved)throw Error('bad reward or exit')
 return {saved,exit,stats:ctx.state.bowling,money:ctx.state.money}
}
