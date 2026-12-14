import * as T from 'three'
import {create} from '../src/diner.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),cv=document.createElement('canvas')
cv.width=1280;cv.height=720
const c=cv.getContext('2d');renderer.setSize(1280,720)
let cash=0,save=0,quit=0,hit='',ctx={pointer:{},tone(){},hit(k){return k===hit},time:0,save(){save++},exit(){quit++},state:{diner:{},money:0}}
let game=create(ctx)
function step(key='',x,y,dt=1/60){hit=key;ctx.time+=dt;ctx.pointer={hit:x!=null,x,y};game.update(dt)}
function advance(n){for(let i=0;i<n;i++)step()}
function draw(){
 renderer.render(game.scene,game.camera)
 c.drawImage(renderer.domElement,0,0)
 game.draw(c)
 return cv.toDataURL()
}
window.draw=draw;window.step=step;window.advance=advance;window.ctx=ctx
window.figures=()=>[renderer.info.render.calls, renderer.info.render.triangles]
window.testShifts=()=>{
 function must(b,s){if(!b)throw Error(s)}
 let n=0,correct=0,total=ctx.state.diner.served,best=ctx.state.diner.best,bots={}
 for(let style of ['mouse','keys','touch','idle','spam','wrong']){
  let gain=0,successes=0
  ctx.touch=style==='touch'
  for(let rep=0;rep<40;rep++){
   let money=ctx.state.money,served=ctx.state.diner.served,plays=ctx.state.diner.plays,times=save
   advance(60)
   if(ctx.touch)step('',611,661)
   else step('Space')
   must(game.phase==='play','failed start')
   for(let j=0;j<2300&&game.phase!=='result';j++){
    const k=game.nextFood,x=k*200+340,pause=game.phase!=='play'||j%3!==0
    let a=['',null,null]
    if(!pause&&style!=='idle'){
     if(style==='wrong')a=['Space',(k+1)%4*200+340,550]
     else if(style==='spam')a=['Space',340+j%4*200,550]
     else if(style==='keys'&&k!==game.tray)a=['KeyD',null,null]
     else if(k!==0||Math.abs(game.grill)<.34)a=style==='keys'?['Space',null,null]:[ctx.touch?'':'Space',x,553]
    }
    step(...a,.054)
   }
   let d=ctx.state.diner
   must(game.phase==='result'&&save===times+1&&d.plays===plays+1,'end')
   must(d.best>=best&&d.lastPrize<=90&&d.lastPrize>=0&&ctx.state.money-money===d.lastPrize,'score/payout')
   must(d.served-served<=6&&d.served>=served,'count')
   if(style==='idle'||style==='wrong')must(d.served===served&&d.lastPrize===0,'idle/incorrect rewarded')
   if(['keys','mouse','touch'].includes(style))must(d.served-served===6,'missed correct order')
   successes+=d.served-served;gain+=d.lastPrize
   best=d.best;total=d.served
   let snapshot=JSON.stringify(ctx.state)
   for(let j=0;j<100;j++)step()
   must(snapshot===JSON.stringify(ctx.state)&&save===times+1,'double pay')
   n++
  }
  bots[style]=[successes,gain]
 }
 const old=JSON.stringify(ctx.state)
 step('Space');advance(90);step('Escape')
 must(quit===1 && JSON.stringify(ctx.state)===old,'partial payout')
 return {n,bots,stats:ctx.state}
}
