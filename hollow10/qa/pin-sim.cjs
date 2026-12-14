// node qa/pin-sim.cjs 2500 for 10,000 runs; append mode and seed index for a single replay.
const source=require('fs').readFileSync('src/pinball.js','utf8')
const {step,newRun,launch,dt}=new Function(source.slice(source.indexOf('const {sin'),source.indexOf('function cabinet('))+';return {step,newRun,launch,dt}')()
const assert=require('node:assert/strict')
function simulate(i,mode){
 let seed=i+1
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/2**32
 let g=newRun(),left=0,right=0,nudges=0,saves=0,limit=200/dt
 const fx=k=>{if(k==='nudge')nudges++;if(k==='save')saves++}
 for(let j=0;j<3;j++){
  g.life=j+1;launch(g,r()*10)
  while(g.balls.length&&limit-->0){
   if(mode==='random'){left=left>0?left-1:r()<.01?18:0;right=right>0?right-1:r()<.01?18:0}
   if(mode==='bot'){
    left=left>0?left-1:g.balls.some(b=>b.vz>0&&b.x<.1&&b.z>5.4-b.vz*.039&&b.z<6.3)?20:0
    right=right>0?right-1:g.balls.some(b=>b.vz>0&&b.x>-.1&&b.z>5.4-b.vz*.039&&b.z<6.3)?20:0
   }
   step(g,mode==='hold'||left,mode==='hold'||right,fx)
   for(let b of g.balls)if(!isFinite(b.vx+b.vz+b.x+b.z)||b.z< -8.45||b.x< -5.25||b.x>6.55)throw Error('bounds '+i)
   if(g.balls.length>2||g.multi>g.life||saves>g.life)throw Error('multiball or saver overrun')
   if(g.score>=20000)break
  }
  if(g.score>=20000)break
 }
 assert.ok(g.score>=100*g.hits&&g.score%25===0)
 return [Math.round(g.t),g.score,g.hits,g.multi,nudges,saves,Number(limit<=0)]
}
const modes=['idle','hold','random','bot'],failed=[]
if(process.argv[3]){
 assert.ok(modes.includes(process.argv[3]))
 console.log(simulate(Number(process.argv[4]||0),process.argv[3]))
 process.exit(0)
}
console.log('Columns: seconds, points, bumper hits, multi, nudges, saves, timeout')
for(const mode of modes){
 const count=+process.argv[2]||100
 let result=Array.from({length:count},(_,i)=>{
  try{
   let row=simulate(i,mode)
   assert.ok(!row[6],'stall after 200 seconds')
   return row
  }catch(error){
   failed.push({mode,seed:i,error:error.message})
   return [0,0,0,0,0,0,1]
  }
 })
 console.log(mode,count,'avg, min, max, failures')
 console.log(result[0].map((_,j)=>+(result.reduce((s,x)=>s+x[j],0)/count).toFixed(2)).join(),result[0].map((_,j)=>Math.min(...result.map(x=>x[j]))).join(),result[0].map((_,j)=>Math.max(...result.map(x=>x[j]))).join(),result.map((x,i)=>x[6]?i:null).filter(x=>x!==null).slice(0,5))
}
if(failed.length){
 require('fs').writeFileSync('qa/pin-failures.json',JSON.stringify(failed,null,2))
 throw Error('Replay seeds written to qa/pin-failures.json')
}
