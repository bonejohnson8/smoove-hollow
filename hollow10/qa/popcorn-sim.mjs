// node qa/popcorn-sim.mjs [seed count] [first seed]
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('src/popcorn.js','utf8')
const api=src.slice(src.indexOf('const {abs'),src.indexOf('// Art direction')<0?undefined:src.indexOf('// Art direction'))
const {dt,step,goal,duration,shift,bound,prize}=new Function(api+';return {dt,step,goal,duration,shift,bound,prize}')()
const n=Number(process.argv[2])||10000,start=Number(process.argv[3])||1
let result={},events={}
for(let seed=start;seed<start+n;seed++){
 let g=shift(seed),dir=0
 const style=['idle','sweep','drag','keys','lazy','chaos'][seed%6]
 let peaks=0,hits=0,coal=0,pops=0
 const fx=(event,p)=>{
  if(event==='catch'){hits++;pops+=p.kind}
  if(event==='coal')coal++
  events[event]=1+(events[event]||0)
 }
 for(let f=0;!g.done&&f<duration/dt+2;f++){
  if(style==='sweep')dir=(f%245<120)?1:-1
  if(style==='chaos'&&f%15===0)dir=Math.round(Math.sin(seed*347+f*419))
  if(style==='drag'||style==='keys'||style==='lazy'){
   if(f%(style==='lazy'?61:7)===0){
    let a=g.pieces.find(q=>!q.bounced&&q.kind)
    if(a&&style==='drag')g.target=a.aim
    else dir=a&&Math.abs(a.aim-g.x-g.v*.067)>.32?Math.sign(a.aim-g.x):0
   }
  }
  step(g,dir,fx)
  peaks=Math.max(peaks,g.pieces.length)
  assert.ok(Number.isFinite(g.x+g.v)&&Math.abs(g.x)<=bound&&peaks<=8)
  for(let p of g.pieces)assert.ok(Number.isFinite(p.x+p.y)&&Math.abs(p.x)<=bound&&p.y>=0&&p.y<8)
 }
 let reward=prize(g)
 assert.ok(g.done&&g.time===24&&g.caught===hits&&g.score===pops&&reward>=0&&reward<=55)
 let r=result[style]??={wins:0,runs:0,min:100,max:0,total:0,peak:0}
 if(g.score>=goal)r.wins++
 r.runs++;r.min=Math.min(r.min,g.score);r.max=Math.max(r.max,g.score);r.total+=g.score;r.peak=Math.max(r.peak,peaks)
 for(let j=0;j<39;j++)step(g,dir,fx)
 assert.ok(g.time===24&&g.caught===hits&&g.score===pops&&prize(g)===reward)
}
for(let [n,r] of Object.entries(result))console.log(n,r.runs,r.wins,r.min,r.max,(r.total/r.runs).toFixed(1),r.peak)
console.log(events)

// Regression for the unattended side-hopper exploit.
for(let i=0;i<2500;i++){
 const g=shift(i+1)
 g.target=bound*(2*(i%101)/100-1)
 while(!g.done)step(g,0,()=>{})
 assert.equal(prize(g),0,'Parked cart earned a prize on '+(i+1))
}
console.log('No unattended payouts in 2500 parked-cart replays.')
