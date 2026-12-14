// node qa/valeSim.mjs [runs] [firstSeed]
import {expedition,reward} from '../src/valeRun.mjs'
import assert from 'node:assert/strict'
const runs=+(process.argv[2]||10000),first=+(process.argv[3]||1)
const {hypot,abs}=Math
let wins=0,knockouts=0,dodges=0,speed=0,frames=0
for(let seed=first;seed<first+runs;seed++){
 try{
  let random=seed,rand=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296)
  const g=expedition(),p=g.p,state={money:80,vale:{wins:seed%2,best:0,crown:false}}
  const loss=seed%11===0,chaos=seed%5===0
  g.step(1);assert.equal(g.phase,'ready');g.step(.04,0,.2)
  let t=0
  while(g.phase==='play'&&t<155){
   let dt=.026+rand()*.044,x=0,z=0,attack=false,dash=false
   if(!loss){
    if(chaos&&t<6){
     x=2*rand()-1;z=2*rand()-1;attack=rand()<.45;dash=rand()<.18
    }else if(g.cleared){
     x=abs(p.x)>.36?-Math.sign(p.x):0;z=-1;dash=abs(p.x)<1
    }else{
     let d=1e5
     for(const m of g.mobs){
      if(!m.hp)continue
      const dx=m.x-p.x,dz=m.z-p.z,l=hypot(dx,dz)
      if(l<d){x=dx;z=dz;d=l}
      if(m.wind>0&&m.wind<.185&&m.aims.some(b=>hypot(p.x-b.x,p.z-b.z)<b.r+.4))dash=true
     }
     if(d<1.8&&!dash)x=z=0
     attack=d<3.1
    }
   }
   g.step(dt,x,z,attack,dash);t+=dt;frames++
   assert.ok(p.hp>=0&&p.hp<=5&&g.room>=0&&g.room<=2)
   assert.ok(abs(p.x)<=5.9001&&p.z<=g.base+5.201&&p.z>=g.base-(g.cleared?14.801:5.201))
   if(p.z<g.base-5.201)assert.ok(abs(p.x)<=1.6501)
   for(let m of g.mobs)assert.ok(m.hp>=0&&m.hp<=m.max&&Number.isFinite(m.x+m.z))
   if(g.phase!=='won')assert.equal(reward(g,state),0)
  }
  assert.notEqual(g.phase,'play')
  if(loss)assert.equal(g.phase,'lost')
  if(g.phase==='won'){
   assert.equal(g.kills,8)
   const first=!state.vale.wins,amount=first?125:30
   assert.equal(reward(g,state),amount);assert.equal(state.vale.crown,first);assert.equal(state.money,80+amount)
   assert.ok(state.vale.best>0);wins++;speed+=t
  }else{knockouts++;assert.equal(state.money,80);assert.equal(p.hp,0)}
  dodges+=g.perfect
  const snapshot=JSON.stringify([state,{...g,time:0}]);g.step(1,1,1,true,true)
  assert.equal(reward(g,state),0)
  assert.equal(JSON.stringify([state,{...g,time:0}]),snapshot)
 }catch(e){console.error('Replay with node qa/valeSim.mjs 1',seed);throw e}
}
console.log({runs,first,wins,knockouts,dodges,avgWin:speed/wins,frames})
