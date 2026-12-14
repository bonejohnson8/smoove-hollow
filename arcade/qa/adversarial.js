// Run "node adversarial.js 10000" or replay one case with "node adversarial.js 1 37".
'use strict';
const R = require('../engine.js'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const cases = ['idle','fixed','mash492','mash580','fast','alternate','scatter','edges','bank','allIn'];
const count = Number(process.argv[2] || 10000), start = Number(process.argv[3] || 0);
const stats = Object.fromEntries(cases.map(k => [k,{played:0, wins:0, min:Infinity,max:0}]));
const valid = new Set(['loot','bank','exit','guard','spill','skip','dare']);
let steps=0, rows=0, courses=new Set();
function check(ok, msg){if (!ok) throw Error(msg)}
function trial(id) {
 const mode=cases[id%cases.length], seed=Math.floor(id/cases.length)*311+1;
 const s=R.create(seed), rand=R.rand(seed+1984313);
 if(mode==='idle') courses.add(s.rows.map(r=>r.tiles.join('/')).join('|'));
 let i=0, bag=0, bank=0, spilled=0, earned=0, helmet=0, end=0, last=-10;
 function audit(){
  steps++;
  if(!(Number.isInteger(s.lane)&&s.lane>=0&&s.lane<=2&&s.x>=0&&s.x<=2&&Number.isFinite(s.vel)&&Number.isFinite(s.tilt)))throw Error('lane bounds');
  for(const e of R.drain(s)){
   if(e.type==='end'){end++;check(e.score===bank&&e.win===(bank>=R.GOAL),'incorrect verdict');continue}
   if(!valid.has(e.type))continue;
   rows++;
   check(e.id===i&&e.lane>=0&&e.lane<3,'duplicate, skipped, or invalid row');
   const q=s.rows[i++], k=q.tiles[e.lane];
   check(e.t>=q.t&&e.t<=q.t+R.WINDOW+1e-8,'incorrect resolution time');
   if(e.type==='loot'){
    check(k===e.k&&Number.isInteger(e.value)&&e.value>0,'bad loot');
    bag+=e.value;earned+=e.value;
   }else if(e.type==='bank'||e.type==='exit'){
    const bonus=k==='bank'?Math.floor(bag*.12):0;
    check(k===e.type&&e.value===bag+bonus,'banking duplicated or lost loot');
    bank+=bag+bonus;earned+=bonus;bag=0;if(k==='bank')helmet=1;
   }else if(e.type==='spill'){
    check(!helmet&&e.value>=0&&e.value<=bag,'overspend or ignored guard');
    bag-=e.value;spilled+=e.value;
   }else if(e.type==='guard'){
    check(helmet===1,'free guard');helmet=0;
   }else check(e.type==='skip'?k==='':k==='dare','wrong empty tile');
  }
  if(!(bag===s.bag&&bank===s.bank&&s.gross===earned&&spilled===s.spilled&&s.guards===helmet&&s.i===i&&bag+bank+spilled===earned))throw Error('ledger mismatch');
 }
 function go(t,a){
  R.advance(s,t);audit();
  if(a!==undefined){R.action(s,a);audit()}
 }
 const period=({mash492:.492,mash580:.580,fast:.095})[mode];
 let tick=.037;
 for(const q of s.rows){
  check(q.t-last>2*R.WINDOW&&Math.abs(R.beat(q.t)-q.j)<1e-8,'chart, timing and pulse diverged');
  last=q.t;
  const best=q.tiles.findIndex(k=>['coal','seam','gold','fries','fiesta'].includes(k));
  const gate=q.tiles.indexOf('bank');
  check(q.tiles.length===3&&(best>=0||gate>=0||q.tiles.every(k=>k==='exit')),'unplayable row');
  const lane=gate<0?Math.max(0,best):mode==='allIn'?1:gate;
  if(mode==='idle')continue;
  if(period){
   // Ideal steering, indiscriminate slams. The mash regression originally cleared all 1,000 courses.
   while(tick<q.t-.27){go(tick,'slam');tick+=period}
   go(q.t-.27,lane);
  }else if(mode==='edges'||mode==='scatter'){
   for(let j=0;j<7;j++){
    const a=mode==='edges'?['left','left','left','right','right','right','slam'][j]
      :[0,1,2,'left','right','slam','slam',-1,3,2.5,NaN,Infinity,null][Math.floor(rand()*13)];
    go(q.t-.426+j*.079,a);
   }
   // A stale frame or a nonsense timestamp must never rewind the run.
   const old=s.t;go(q.t-1);go(NaN);go(Infinity);check(s.t===old,'clock moved');
  }else{
   go(q.t-.26,mode==='fixed'?1:mode==='alternate'?q.j%2:lane);
   go(q.t,'slam');
  }
 }
 go(R.END+1);go(R.END+2,'slam');
 check(end===1&&s.end&&i===s.rows.length&&s.bag===0&&s.bank===s.gross-s.spilled,'bad final state');
 if(mode==='allIn'||mode==='bank') check(s.perfect===s.rows.length-R.gates.length-1&&bank>=R.GOAL,'perfect course failed');
 if(period||mode==='idle')check(bank<R.GOAL,'blind taps won');
 const out=stats[mode];out.played++;out.wins+=Number(bank>=R.GOAL);out.min=Math.min(out.min,bank);out.max=Math.max(out.max,bank);
}
function boundaries(){
 assert.equal(R.beat(R.CRASH),83);
 const s=R.create(1);
 for(const [t,ok] of [[1,true],[1.52,true],[2.04,false],[2.56,false],[3.16,true]]){
  R.advance(s,t);assert.equal(R.action(s,'slam'),ok);
 }
 for(const a of [3,-1,1.2,Infinity,NaN,null,'up',{}])assert.equal(R.action(s,a),false);
}
for(let id=start;id<start+count;id++)try{
 if(id===start)boundaries();
 trial(id);
}catch(e){
 const replay={id,mode:cases[id%10],seed:Math.floor(id/10)*311+1,command:'node adversarial.js 1 '+id,error:e.message};
 fs.appendFileSync(path.join(__dirname,'findings.txt'),JSON.stringify(replay)+'\n');throw e;
}
if(count>=10000)check(courses.size>=Math.floor(count/10)*.995,'course repetitions');
console.table(stats);console.log({count,rows,steps,uniqueCourses:courses.size});
