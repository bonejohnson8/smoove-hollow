const vm=require('vm'),T=require('three'),read=require('fs').readFileSync;
let r={T,Math};vm.runInNewContext(read(__dirname+'/../src/racing.js','utf8').split('// scenery')[0].replace(/^import .+$/gm,'')+';initCircuit();this.pub={createHeat,onward,L,gates,hazards,at,mod,bend,finish}',r)
const {createHeat,onward,L,gates,hazards,at,mod,bend,finish}=r.pub;
if(process.argv.includes('--trace')){
 // Capture one repeatable path as ordinary 30 Hz steering and turbo inputs.
 let keys=[],s=createHeat(0),p=s.field[0]
 for(let i=0;i<2000&&!p.rank;i++){
  const g=gates.find(k=>k.d>mod(p.d,L))||gates[0]
  const dx=mod(g.d-p.d,L)<23?g.r-p.r:-.5*p.r
  const steer=Math.abs(dx)<.83?0:Math.sign(dx),boost=i%13===0
  keys.push([steer,boost])
  for(let j=0;j<4;j++)onward(s,1/120,steer,!j&&boost)
 }
 if(p.rank!==1)throw Error('no winning route')
 console.log(JSON.stringify(keys));process.exit(0)
}
console.log('length',L,'gates',gates.map(({r,d})=>r+':'+d.toFixed(1)), 'hazards',hazards.map(({r,d})=>r+':'+d.toFixed(1)))
let sims=0
for (let level of [0,1,2,3]) for(let style of ['idle','mash','avoid','casual','follow','fuzz']){
 let out=[],won=0
 for(let seed=0;seed<(style==='casual'?20:style==='fuzz'?226:1);seed++){
  let s=createHeat(level),q=s.field[0],a=0,b=0,rand=(seed+1)*5123
  for(let tick=0;tick<90*120&&!q.rank;tick++){
    if(tick%18===0){
      let goal=gates.find(k=>k.d>mod(q.d,L))||gates[0],td=mod(goal.d-q.d,L);
      let dx=td<22?(goal.r-q.r):-.5*q.r;
      if(style==='avoid')dx=2.5*bend(q.d+3)-q.r;
      if(style==='casual'){rand=(Math.imul(rand,1664525)+1013904223)>>>0;dx+=(rand/2**32-.5)*2.6}
      a=style==='idle'||style==='mash'?0:Math.abs(dx)<.83?0:Math.sign(dx)
    }
    if(style==='fuzz'&&tick%((seed%64)+3)===0){rand=(Math.imul(rand,1664525)+1013904223)>>>0;a=rand%3-1}
    b=style!=='idle'&&tick%(style==='casual'?131:15)===0
    const prev=q.d
    onward(s,1/120,a,b)
    if(q.d<prev||q.gas<0||q.gas>1||q.pads>22)throw Error('progress or turbo invariant')
    if(s.field.some(k=>!Number.isFinite(k.r)||Math.abs(k.r)>7.251||k.d<0||k.v<0))throw Error('OOB')
  }
  if(!q.rank)throw Error('DID NOT FINISH')
  if((style==='idle'||style==='mash')&&q.rank===1)throw Error('AFK win')
  if(style==='follow'&&q.rank!==1)throw Error('active driving should reliably win')
  if(s.events.filter(v=>v==='lap').length!==1)throw Error('lap count')
  const first=q.finish;onward(s,1/120,1,true)
  if(first!==q.finish||s.time-first>.009)throw Error('duplicate finish')
  sims++
  if(q.rank===1)won++
  out.push([q.rank,q.finish.toFixed(1),q.pads])
 }
 console.log(level,style,out.slice(0,4),won,'/',out.length)
}

console.log('PASS',sims,'two-lap heats')
