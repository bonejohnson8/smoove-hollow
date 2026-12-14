// Deterministic headless flights. Pass one seed on the CLI to replay a failure.
import assert from 'node:assert/strict'
import {airfoil,soar,settle,need,route,total} from '../src/glideRun.mjs'
const trials=10000
function simulate(index){
 let seed=index>>>0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const routeType=index%10,timing=1/[18,24,30,60,90,120][index%6]
 const r=airfoil(),state={money:40,broadcast:{glide:{}}}
 let x=0,z=0,after=0,elapsed=0,signal=0,passes=0
 const policy=routeType<3?'collect':routeType<5?'beginner':routeType<7?'idle':'chaos'
 const cut=routeType!==0
 const held=routeType===5?0:Math.sign(random()-.5),tilt=random()<.3?1:0
 const event=result=>{if(result.unlock)signal++;passes++}
 while(!r.done){
  const a=r.next,dive=cut&&a?.kind==='split',delta=(a?.x||0)*(dive?-1:1)-r.x-.102*r.vx
  if(policy==='collect'){
   z=+dive;x=Math.abs(delta)>.74?Math.sign(delta):0
  }else if(policy==='idle'){
   x=held;z=tilt
  }else if(r.time>=after){
   if(policy==='beginner'){
    after=r.time+.21+random()*.32
    const dx=(a?.x||0)-r.x
    x=random()<.2||Math.abs(dx)<3?0:Math.sign(dx)
   }else{
    after=r.time+.6*random()
    x=(random()-.5)*3;z=(random()-.5)*3
   }
  }
  const old=r.s
  const dt=policy==='chaos'&&random()<.042?.19:timing
  soar(r,dt,x,z,event)
  elapsed+=dt
  if(!(r.s>old&&r.s<=total&&Math.abs(r.x)<=14.4&&r.y>=-6.4&&r.y<=6.6&&elapsed<54))throw Error('Invalid position')
 }
 assert.equal(r.s,total)
 assert.equal(passes,route.length)
 assert.equal(r.hits.length,route.length)
 assert.equal(signal,+(r.caught>=need))
 assert.equal(!!r.medal,r.caught>=need)
 if(policy==='idle')assert.equal(r.medal,0)
 if(policy==='collect'){
  assert.equal(r.caught,route.length)
  assert.equal(r.streak,route.length)
  assert.equal(r.cuts,cut?3:0)
  assert.equal(r.medal,cut?3:2)
 }
 const score=r.score
 soar(r,1,1,1,event)
 assert.equal(score,r.score)
 settle(r,state);settle(r,state)
 assert.equal(state.money,r.medal?75:40)
 assert.equal(state.broadcast.glide.plays,1)
 assert.equal(state.broadcast.glide.wins,+!!r.medal)
 assert.equal(state.broadcast.glide.best,score)
 return {policy,win:!!r.medal}
}
const results={}
for(let i=+process.argv[2]||0;i<=(process.argv[2]===undefined?trials-1:+process.argv[2]);i++){
 try{
  const {policy,win}=simulate(i)
  const bucket=results[policy]??={count:0,wins:0}
  bucket.count++;bucket.wins+=+win
 }catch(e){
  console.error('Replay with node qa/glideSim.mjs',i)
  throw e
 }
}
console.log(JSON.stringify(results))
