const fs=require('fs')
const src=fs.readFileSync('src/bowling.js','utf8').split('// END RULES')[0].replace(/import .*\n/g,'')
eval(src+`
let seed=152, rounds=2000
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function score(aim,spin,timing,x=0,mask=revive()){
 let q=launch(mask,aim,spin,timing,x)
 while(q.t<settleAt)step(q)
 return [q.hit,q.p.map(a=>!a.splat&&!a.hidden)]
}
let lined=[]
for(let i=0;i<=20;i++)lined.push(score(i/20,0,0)[0])
console.log('straight',lined)
for(let i=0;i<4;i++)console.log('hook',i*.6, Array.from({length:11},(_,j)=>score((j-5)/10,i*.6,0)[0]))
for(const k of ['boss','idle','novice','good','expert']){
 let n=0,sp=0,st=0,dist={}
 for(let i=0;i<rounds;i++){
  let tt=0
  for(let j=0;j<3;j++){
   let mask=revive(),count=0
   for(let a=0;a<2;a++){
     let args= bossRoll(mask,j,a,rand)
     if(k!=='boss'){
      let aim=!a?.201:k==='idle'?0:args[0]
      let spin=0
      let raw=k==='idle'?Math.sin(rand()*Math.PI*2):(rand()-.5)*({good:.75,novice:1.33,expert:.33})[k]
      let timing=Math.sign(raw)*Math.max(0, Math.abs(raw)-.185)*1.315
      args=[aim,spin,timing,.196]
     }
     let q=launch(mask,...args);while(q.t<settleAt)step(q)
     if(q.p.some(v=>!Number.isFinite(v.x+v.z)))throw Error('nan')
     count+=q.hit;mask=q.p.map(v=>!v.splat&&!v.hidden)
     if(k==='expert'&&count!==10)throw Error('sweet spot strike failed')
     if(count>10||mask.filter(Boolean).length+count!==10)throw Error('dupe')
     if(count===10||a===1){tt+=points(count,a+1);if(count===10){if(a)sp++;else st++}break}
   }
  }
  n+=tt;dist[Math.floor(tt/4)]=(dist[Math.floor(tt/4)]||0)+1
 }
 console.log(k,n/rounds,st,sp,dist)
}
`)
