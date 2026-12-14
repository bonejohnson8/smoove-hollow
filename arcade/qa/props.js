const R=require('../engine.js'),assert=require('node:assert/strict');
for(let seed=0;seed<500;seed++){
 let s=R.create(seed),q=R.create(seed),rng=R.rand(seed);
 for(let i=0;i<140;i++){
  const t=i*.79+Math.floor(rng()*17)*.002,dir=['left','right','slam',0,1,2,3,-1,Infinity,null,NaN,undefined][Math.floor(rng()*12)];
  while(q.t+.061<t&&q.t<R.END)R.advance(q,q.t+.016);
  R.advance(s,t);R.advance(q,t);
  R.action(s,dir);R.action(q,dir);
  assert.ok(Math.abs(s.x-q.x)<1e-7);assert.deepEqual(R.drain(s),R.drain(q));
  assert.deepEqual([s.bag,s.bank,s.spilled,s.i],[q.bag,q.bank,q.spilled,q.i]);
 }
 R.advance(s,1000);const hash=JSON.stringify(s);
 for(let t of [-1,4,Infinity,NaN,105,106.185,107,1e10]){R.advance(s,t);R.action(s,'slam');assert.equal(hash,JSON.stringify(s))}
}
for(const offset of [-.173,-.172,-.08,0,.08,.172,.173]){
 let s=R.create(27),t=s.rows[0].t;
 R.advance(s,t+offset);R.action(s,'slam');R.action(s,'slam');R.advance(s,t+.39);
 assert.equal(s.i,1);assert.equal(s.hits,Math.abs(offset)<=.172?1:0);
}
console.log('500 deterministic replays plus timing and finality boundaries passed');
