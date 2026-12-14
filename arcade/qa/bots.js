const R=require('../engine.js'),assert=require('assert').strict;
const policies=['idle','mash','greedy','rapid','save','human','skilled','random','bursty','switch','expert'];
function trial(seed,p){
 let s=R.create(seed),rng=R.rand(seed+782345),lastBank=0,done=new Set();
 for(let row of s.rows){
   if(row.tiles.length!==3||row.tiles.every(v=>v==='rock'))throw Error('bad row')
   const go=(t)=>{R.advance(s,t);if(s.x<0||s.x>2||s.t>R.END||s.i>s.rows.length||s.bag<0||s.bank<lastBank||s.bag+s.bank!==s.gross-s.spilled)throw Error('state');lastBank=s.bank};
   if(p==='idle')continue;
   if(p==='random'||p==='switch'||p==='bursty'||p==='mash'){
    for(let j=0;j<7;j++){
     go(row.t-.66+.101*j)
     if(p==='mash'){R.action(s,'slam');continue}
     R.action(s,Math.floor(rng()*3));R.action(s,'slam');
     if(p==='switch')R.action(s,'right');
     if(p==='bursty'){R.action(s,'left');R.action(s,5);R.action(s,'slam');R.action(s,NaN);R.action(s,null)}
    }
   }else{
    let opts={fries:14,coal:10,coin:5,seam:25,gold:25,fiesta:75,bank:p==='save'||p==='human'||p==='skilled'&&s.risk>=2?4:1,dare:2};
    let good=row.tiles.reduce((best,k,i)=>(opts[k]||0)>(opts[row.tiles[best]]||0)?i:best,1);
    let accuracy=p==='human'?.77:p==='skilled'?.92:1;
    go(row.t-.51);
    if(rng()<accuracy)R.action(s,good);
    if(p==='rapid'){for(let a=-.463;a<.228;a+=.051){go(row.t+a);R.action(s,'slam')}continue}
    go(row.t+(rng()*2-1)*(p==='human'?.24:p==='skilled'?.148:0));
    if(rng()<accuracy&&p!=='greedy')R.action(s,'slam');
   }
   for(let e of R.drain(s)){if(e.type==='loot'||e.type==='bank'||e.type==='exit'){if(done.has(e.id))throw Error('dupe');done.add(e.id)}}
 }
 R.advance(s,1e4);if(!s.end||s.i!==119||s.bag||s.bank!==s.gross-s.spilled)throw Error('softlock')
 return s.bank;
}
if(require.main===module){
 let n=Number(process.argv[2]||100),report={};
 for(let p of policies){
  let a=[];
  for(let i=0;i<n;i++){let seed=i*311+1;try{a.push(trial(seed,p))}catch(e){require('fs').writeFileSync('failure-'+p+'-'+seed+'.json',JSON.stringify({p,seed,error:String(e)}));console.log({p,seed});throw e}}
  a.sort((x,y)=>x-y);
  report[p]={min:a[0],median:a[n>>1],max:a[n-1],win:a.filter(v=>v>=R.GOAL).length/n}
 }
 console.table(report);
}
module.exports=trial;
