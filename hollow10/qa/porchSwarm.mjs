import assert from 'node:assert/strict'
import {neighbors,book,validPorch,join,endShow,requestPay,memory} from '../src/porchBook.mjs'
const start=()=>({broadcast:{live:false},money:83,mine:{},flags:{}})
for(const p of [null,1,[],{}, ...[{shows:1},{best:2},{mask:9},{replies:2},{mask:7,shows:1,best:9},{mask:1.5},{mask:7,shows:-2}].map(q=>({mask:0,replies:0,shows:0,best:0,...q}))])assert(!validPorch(p,true))
let heard=new Set()
for(let seed=1;seed<=10000;seed++){
 let s=start(),r=seed
 const roll=n=>((r=Math.imul(r,1664525)+1013904223>>>0)>>>8)%n
 assert.equal(book(s),undefined);assert(!join(s,1,true));assert(!endShow(s,8))
 s.broadcast.live=true
 let top=0,total=0,picks=new Map()
 for(let j=0;j<60;j++){
  let a=roll(6)
  if(a<3){
   const reply=roll(2)
   assert.equal(join(s,a,reply),!picks.has(a))
   if(!picks.has(a))picks.set(a,reply)
  }else if(a===3)s=structuredClone(s)
  else{
   const score=roll(9)
   assert.equal(endShow(s,score),picks.size===3&&!total)
   if(picks.size===3){top=Math.max(top,score);total++}
  }
  const p=book(s)
  assert(validPorch(p,true)&&!validPorch(p,false))
  assert.equal(p.shows,total);assert.equal(p.best,top)
  assert.equal(s.money,total?171:83);assert.equal(requestPay(s),total?80:60)
 }
 if(total){
  heard.add(s.porch.replies)
  for(const [i,answer] of picks){
   const n=neighbors[i]
   assert.equal(memory(s,n.kind),n.later[answer])
   assert.equal(memory(s,n.kind),undefined)
  }
 }
}
assert.equal(heard.size,8)
console.log('PASS 10,000 histories × 60 steps. All 8 response combinations, no duplicate payment, best clap count, reload, request boost and personal memories.')
