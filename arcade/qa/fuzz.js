/* 10,000 distinct courses. Run again with a single integer argument to replay a failing seed. */
const R=require('../engine.js'),fs=require('fs'),assert=require('assert/strict');
let total=0,rows=0,events=0;
function exercise(seed){
 let g=R.create(seed),rnd=R.rand(seed^0x6029B0),n=0,credit=0,time=0,terminal=0;
 let prev=g.bank,ids=new Set();
 let choices=['left','right','slam',0,1,2,'slam',null,-1,3,20,undefined,NaN];
 function check(){
  for(let e of R.drain(g)){
   events++;
   if(['bank','exit','skip','dare','guard','spill','loot'].includes(e.type)){
    assert(!ids.has(e.id));ids.add(e.id);rows++;
    if(e.type==='bank')credit+=e.bonus;
    if(e.type==='loot')credit+=e.value;
    if(e.type==='spill')credit-=e.value;
   }else if(e.type==='end')terminal++;
  }
  assert(g.bag>=0&&g.bank>=prev&&g.bank+g.bag===credit);
  assert(g.lane>=0&&g.lane<=2&&g.x>=0&&g.x<=2&&Number.isFinite(g.vel));
  assert(g.i===ids.size&&g.t>=time&&g.t<=R.END);prev=g.bank;time=g.t;
 }
 while(!g.end){
  const b=rnd();let t=time+(b<.02?1.15:b<.42?.012:.167)*rnd();
  if(b<.002)t=time-1;
  R.advance(g,t);check();
  for(let j=0;j<(b<.1?7:1);j++){R.action(g,choices[Math.floor(rnd()*choices.length)]);check()}
  if(++n>=5000)throw Error('No settlement')
 }
 assert.equal(terminal,1);assert.equal(g.bag,0);assert.equal(g.bank,g.gross-g.spilled);assert.equal(ids.size,119);
 let snap=JSON.stringify(g);R.advance(g,0);R.action(g,'slam');R.advance(g,Infinity);R.advance(g,108);
 assert.equal(snap,JSON.stringify(g));total++;
}
for(let i=0;i<(process.argv[2]?1:10000);i++){
 let seed=process.argv[2]?Number(process.argv[2]):2147483647-i*53101;
 try{exercise(seed)}catch(e){
  fs.appendFileSync('failures.jsonl',JSON.stringify({seed,err:String(e),run:'node fuzz.js '+seed})+'\n');
  throw e
 }
}
console.log({total,rows,events})
