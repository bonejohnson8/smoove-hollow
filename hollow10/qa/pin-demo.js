import * as T from 'three'
import {create} from '../src/pinball.js'
const cv=document.createElement('canvas'),ui=document.createElement('canvas'),c=ui.getContext('2d')
const host=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true})
host.setSize(1280,720);ui.width=1280;ui.height=720
let presses=[],h=[],saved=0,exit=0
const ctx={state:{money:80,day:1},time:0,pointer:{},held:k=>h.includes(k),hit:k=>presses.includes(k),tone:()=>{},save:()=>{saved++},exit:()=>{exit++}}
const g=create(ctx)
window.advance=(n,k='',keys=[])=>{h=keys;presses=[k];for(let i=0;i<n;i++){ctx.time+=1/60;g.update(1/60);presses=[];ctx.pointer.hit=false}}
window.finishMatch=(bot=true)=>{
 const before=saved,base=ctx.state.money
 for(let i=0;i<12000;i++){
  const keys=bot&&g.mode==='play'&&g.run.balls.some(b=>b.vz>0&&b.z>5.4-b.vz*.039&&b.z<6.3)?'Space':''
  advance(1,g.mode==='ready'?'Space':keys)
  if(saved>before)break
 }
 if(saved===before)throw Error('match never ended')
 const first=JSON.parse(JSON.stringify(ctx.state))
 advance(300)
 if(saved!==before+1||first.money!==ctx.state.money||first.money!==base+first.pinball.lastPrize)throw Error('duplicate prize or mismatch')
 if(first.pinball.lastPrize>85||first.pinball.lastPrize<0)throw Error('out of range')
 return [g.mode,g.run.t,first]
}
window.touchMode=()=>{ctx.touch=true}
window.multi=()=>{for(let i=0;i<3000;i++){advance(1,g.mode==='ready'?'Space':'');if(g.run.balls.length>1)return true}return false}
window.shot=()=>{host.render(g.scene,g.camera);c.drawImage(cv,0,0);g.draw(c);console.log('render',host.info.render.calls,host.info.render.triangles);return ui.toDataURL()}
window.check=()=>{
 const before=ctx.state.money
 advance(10,'Escape')
 if(saved<2||exit!==1||ctx.state.money!==before||ctx.state.pinball.plays!==saved)throw Error('bad reward or exit')
 return {saved,exit,stats:ctx.state.pinball,money:ctx.state.money}
}
window.flippers=()=>{
 for(const touch of [false,true]){
  ctx.touch=touch
  for(const x of [240,990]){
   ctx.pointer={hit:true,down:true,x,y:560}
   advance(6,touch?'':'Space',touch?[]:['Space'])
   if(g.run.flips[x<640?0:1]>=0||g.run.flips[x<640?1:0]<=0)throw Error('bad click '+touch)
   ctx.pointer={};advance(12)
  }
 }
 return true
}
