// Deterministic offline replay. No production testing hooks, timers or renderer.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const src=fileURLToPath(new URL('../src/',import.meta.url))
const source=fs.readFileSync(src+'golf.js','utf8')+'\nexport {courses,shot,step,preview,STEP,X,Z,R,MAX};'
const js=buildSync({stdin:{contents:source,resolveDir:src},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const engine={exports:{}}
new Function('module','require',js)(engine,createRequire(import.meta.url))
const {courses,shot,step,preview,STEP,X,Z,R,MAX}=engine.exports
const counts={rest:0,water:0,cup:0}
let shots=0,impacts=0
for(let seed=1;seed<=10000;seed++){
 let s=seed,rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 let h=courses[seed%courses.length],start=h.tee
 for(let i=0;i<8;i++){
  let ang=i===1?Math.atan2(h.cup[1]-start[1],h.cup[0]-start[0]):rand()*Math.PI*2
  let length=i===0?MAX:.55+rand()*(MAX-.55)
  let t=rand()*100
  let p=shot(start,ang,length),guide=preview(h,start,ang,length,t,[])
  while(!p.status){
   step(h,p,t+p.age+STEP)
   if(!(Math.abs(p.x)<=X-R+1e-7&&Math.abs(p.z)<=Z-R+1e-7&&p.age<=5+STEP&&Number.isFinite(p.u+p.v))){
    throw Error(JSON.stringify({seed,i,start,p,t,ang,length}))
   }
   if(p.smack>0){impacts++;p.smack=0}
  }
  assert.equal(p.status,guide.status,'guide mismatch seed '+seed)
  assert.equal(p.x,guide.x)
  assert.equal(p.z,guide.z)
  counts[p.status]++;shots++
  if(p.status==='cup')break
  if(p.status==='rest')start=[p.x,p.z]
 }
}
console.log({seeds:10000,shots,impacts,counts})
