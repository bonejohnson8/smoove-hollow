import {ledger,valid,uncover,ready,song,earn} from '../src/bellSong.mjs'
import assert from 'node:assert/strict'
for(const bad of [null,{},[],{cuts:4,songs:2},{cuts:NaN,songs:0},{cuts:10,songs:3},{cuts:2.5,songs:0},{cuts:9,songs:-1}])assert(!valid(bad))
for(let seed=0;seed<10000;seed++){
 let v=seed
 function rand(){return (v=Math.imul(v,1664525)+1013904223>>>0)/4294967296}
 let b=ledger({cut:Array(Math.floor(rand()*10)),depth:seed%5}),paid=0
 for(let n=0;n<60;n++){
  if(rand()<.4)uncover(b)
  else if(rand()<.3)b=JSON.parse(JSON.stringify(b))
  else if(ready(b)||b.songs===3){
   let f=song(b),g=song(b)
   for(let note of f.notes){
    let before=f.index
    assert.equal(f.play((note+1)%4),'miss')
    assert.equal(f.index,before)
    if(rand()<.13)break
    f.play(note);g.play(note)
   }
   if(f.paid){paid++;assert(!earn(b,f.i));assert.equal(f.play(1),'over')}
   assert(!g.paid)
  }
  assert(valid(b)&&paid===b.songs,'seed '+seed)
 }
 while(b.cuts<9)uncover(b)
 while(ready(b)){let a=song(b);a.notes.forEach(a.play);assert(a.paid);paid++}
 assert(paid===3)
}
console.log('PASS 10,000 seeds, 600,000 steps. Abandoned phrases, parallel completions, misses, progression, old floors, reload and replay.')
