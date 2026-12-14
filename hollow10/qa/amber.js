import * as T from 'three'
import {create} from '../src/mining.js'
import {slab} from '../src/amber.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1280,720);document.body.appendChild(r.domElement)
const overlay=document.createElement('canvas')
overlay.width=1280;overlay.height=720;overlay.style='position:absolute;top:0;left:0';document.body.appendChild(overlay)
let c=overlay.getContext('2d'),a,hit=[],held=[],quit,saves,buttons=[]
let ctx={time:0,touch:false,held:k=>held.includes(k),hit:k=>hit.includes(k),tone(){},toast(){},exit(){quit++},descend(){quit++},save(){saves++},button(x,y,w,h,f){buttons.push({x,y,w,h,f});return false}}
window.u=(count,keys=[],presses=[],draw=true)=>{
 held=keys;hit=presses
 for(let i=0;i<count;i++){a.update(1/60);hit=[]}
 if(draw){
  buttons.length=0;r.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c)
 }
 return [a.amber?.mode,a.amber?.pieces,a.amber?.mistakes,a.amber?.safe,ctx.state.money,r.info.render.calls,r.info.render.triangles]
}
window.start=(depth=0,draw=true,touch=false)=>{
 quit=0;saves=0;ctx.touch=touch
 ctx.state={flags:{},show:{},money:0,coal:0,gems:0,pick:0,mine:{depth,cut:[],damage:{},bag:{coal:0,gems:0}}}
 a=create(ctx)
 return u(30,[],[],draw)
}
window.tap=(key,n=16,draw=true)=>u(n,[],[key],draw)
window.solve=(n=5)=>{
 for(let i=0;i<n;i++){tap('KeyR',1,false);tap('Space',14,false)}
 return u(18)
}
window.check=()=>{
 const assert=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify(ctx.state))},press=k=>tap(k,20,false)
 let tests=0
 for(let seed=0;seed<10000;seed++){
  const slab0=slab(seed*83)
  const rnd=(n)=>((seed+n*947)*17209)%n
  for(let j=0;j<5;j++){
   let valid=[...slab0.open].filter(i=>slab0.answer.has(i))
   assert(slab0.answer.has(slab0.safe()),'bad clue')
   assert(slab0.chip(valid[rnd(valid.length)])===1,'bad chip')
  }
  assert(!slab0.open.size,'incomplete');tests++
 }
 start(0,false)
 for(let depth=0;depth<8;depth++){
  ctx.state.mine={depth,cut:[],damage:{},bag:{coal:5,gems:1}};a=create(ctx)
  press('KeyR');assert(a.amber?.mode==='play','entry')
  const b=slab(depth*83+ctx.state.fire.amber.plays*197+13)
  let trap=[...b.open].filter(i=>!b.answer.has(i)).slice(0,3)
  for(let ix of trap){
   while(a.amber.selected%5!==ix%5)press('KeyD')
   while(Math.floor(a.amber.selected/5)!==Math.floor(ix/5))press('KeyS')
   press('Space')
  }
  assert(a.amber.mode==='lost'&&ctx.state.money===depth*60,'loss')
  u(20,[],[],false);press('Space')
  for(let i=0;i<5;i++){press('KeyR');press('Space')}
  assert(a.amber.mode==='won'&&ctx.state.money===(depth+1)*60,'win')
  u(28,[],[],false);press('Space');assert(!a.amber&&quit===0,'exit')
  assert(ctx.state.mine.bag.coal===5&&ctx.state.mine.bag.gems===1,'banked unexpectedly')
  ctx.state=JSON.parse(JSON.stringify(ctx.state));a=create(ctx);press('KeyR')
  assert(a.amber.mode==='claimed'&&ctx.state.money===(depth+1)*60,'duplicate')
  press('Escape');assert(!a.amber&&quit===0,'resume')
 }
 assert(ctx.state.fire.amber.mask===15,'all four fossil types')
 return {tests,record:ctx.state.fire.amber}
}
window.click=(x,y)=>{
 const b=buttons.findLast(k=>x>=k.x&&x<=k.x+k.w&&y>=k.y&&y<=k.y+k.h)
 if(!b)throw Error('Missing tap target '+x+','+y)
 b.f()
 return u(30)
}
window.touch=()=>{
 start(3,true,true);click(150,128)
 for(let i=0;i<5;i++){click(901,618);let id=a.amber.selected;click(265+95*(id%5),193+95*Math.floor(id/5))}
 if(a.amber.mode!=='won')throw Error('tap failed')
 click(122,42)
 if(a.amber)throw Error('tap close')
 return true
}
