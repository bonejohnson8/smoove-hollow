// Run node qa/cartSim.cjs in the source folder. Probe the exact game's track generation,
// lane acquisition, obstacle collision, score and payout rules without GPU draws.
const fs=require('fs'),assert=require('assert/strict')
const s=fs.readFileSync(__dirname+'/../src/cart.js','utf8').split('// Paint the distant')[0].replace(/^import .*$/mg,'')
const {start,move,reward}=new Function(s+'\nreturn {start,move,reward}')()
const cases=['perfect','late','idle','mash','fixed rail','fuzz']
let runs=0
for(let style of cases){
 let wins=0,earned=0,take=0,pts=0
 for(let seed=0;seed<200;seed++){
  let p=start(seed),k=seed+173,random=()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)
  let dt=[1/15,1/20,1/30,1/60,1/90][seed%5]
  for(let i=0;i<90/dt&&!p.done;i++){
   let left=0,jump=false
   if(style==='perfect'||style==='late'){
    const target=p.events.find(e=>e.kind==='coal'&&!e.passed)
    const gate=p.events.find(e=>e.kind==='gate'&&!e.passed&&e.jump)
    if(target&&target.d-p.d<(style==='perfect'?15:3))left=Math.sign(target.lane-p.goal)
    if(gate&&gate.d-p.d<p.v*(style==='perfect'?.39:.17)&&!p.jump)jump=true
   }else if(style==='fuzz'){left=Math.floor(random()*3)-1;jump=random()<.05}
   else if(style==='mash')jump=i%3===0
   else if(style==='fixed rail')left=seed%2?1:-1
   const n=Math.ceil(dt*90)
   for(let j=0;j<n;j++){
    let d=p.d;move(p,dt/n,left,!j&&jump,()=>{})
    if(!Number.isFinite(p.d+p.score+p.lane+p.count+p.v)||p.d<d||Math.abs(p.lane)>1||p.count<0||p.score<0)throw Error('Invalid cart state')
   }
  }
  assert.equal(p.d,760)
  const r=reward(p)
  assert(r.coal<=10&&r.pay<=80&&r.coal>=0&&r.pay>=0)
  if(style==='perfect'){
   assert.deepEqual([p.hits,p.count,p.score,r.coal,r.pay],[0,75,2210,10,80])
  }
  if(style==='idle'||style==='mash')assert.deepEqual(r,{win:false,coal:0,pay:0})
  const state=JSON.stringify(p);move(p,.01,1,true,()=>{});assert.equal(JSON.stringify(p),state)
  wins+=r.win;earned+=r.pay;take+=r.coal;pts+=p.score;runs++
 }
 console.log(style,{wins,scrip:earned/200,coal:take/200,points:pts/200})
}
console.log('PASS',runs,'rides')
