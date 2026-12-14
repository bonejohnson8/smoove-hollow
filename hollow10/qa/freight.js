import * as T from 'three'
import {create,buildYards} from '../src/freight.js'
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
gl.setSize(1280,720);document.body.appendChild(gl.domElement)
const overlay=document.createElement('canvas')
overlay.style='position:fixed;top:0;left:0;width:1280px;height:720px'
overlay.width=1280;overlay.height=720
document.body.appendChild(overlay)
let key='',saves=0,exits=0
const ctx={state:{money:80,freight:{}},touch:false,time:0,save(){saves++},exit(){exits++},tone(){},hit:k=>key===k,held:k=>key===k,pointer:{x:-1,y:-1,hit:false}}
let a=create(ctx),active=0
const c=overlay.getContext('2d')
window.trip=(n=1,hit='',pointer=[-1,-1],isTouch=false,render=true)=>{
 ctx.touch=isTouch
 for(let i=0;i<n;i++){
  key=i?'':hit
  Object.assign(ctx.pointer,{x:pointer[0],y:pointer[1],hit:!i&&pointer[0]>=0})
  ctx.time+=1/45;a.update(1/45)
  if(a.mode==='ride')active=ctx.state.freight.level
  if(a.mode==='ride'||a.mode==='win'){
   const engines=a.scene.children.filter(t=>t.visible&&t.name.startsWith('freight-engine-'))
   for(let j=0;j<engines.length;j++){
    const {position:p}=engines[j]
    if(Math.abs(p.x)>9||Math.abs(p.z)>4.3)throw Error('Off the board')
    for(let k=0;k<j;k++){
     if(p.distanceTo(engines[k].position)<2.6)throw Error('Engine clearance')
    }
   }
   if(a.mode==='win'){
    const order=engines.sort((a,b)=>a.position.z-b.position.z).map(t=>+t.name.slice(-1))
    if(order.join()!==window.plans[active].target.join())throw Error('Wrong physical arrival')
   }
  }
 }
 if(render){gl.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c)}
 return {state:ctx.state,mode:a.mode,saves,exits,calls:gl.info.render.calls,tris:gl.info.render.triangles}
}
window.plans=buildYards()
window.restart=()=>{a=create(ctx)}
// Replay a deterministic keyboard walk on each board. Independently simulate
// occupants by lane, whereas game logic follows the route of each engine.
window.audit=()=>{
 let observations=0,tries=0,boards=0
 for(const [index,plan] of window.plans.entries()){
  const local={...ctx,state:{money:0,freight:{best:Array(index).fill(3),level:index}},pointer:{x:-1,y:-1,hit:false}}
  const b=create(local)
  let current=plan.start,seed=31337+index
  function press(k){key=k;local.time+=1/60;b.update(1/60)}
  for(let i=0;i<1250;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const exhaustive=i<1<<plan.count
   const want=exhaustive?i^(i>>>1):seed>>>(32-plan.count)
   press('KeyW')
   for(let k=0;k<plan.count;k++){
    if(k>0)press('KeyD')
    if((current^want)&(1<<k))press('Space')
   }
   current=want
   let expected=plan.target.map((_,j)=>j)
   for(const column of plan.cols)for(const p of column){
    if(want&(1<<p.lever))expected.splice(p.row,2,expected[p.row+1],expected[p.row])
   }
   const correct=expected.filter((t,j)=>t===plan.target[j]).length
   if(b.matched!==correct)throw Error('Bad signal '+[index,want,b.matched,correct])
   if(correct!==expected.length){
    press('KeyS');press('Space');tries++
    if(b.mode!=='plan'||local.state.money)throw Error('Unsafe dispatch '+[index,want])
   }
   if(exhaustive)boards++
   observations++
  }
 }
 return {observations,boards,tries}
}
