// BOOTYHOLE FIRST. This deliberately has no DOM, clock, sound or file dependencies.
const Runner=(()=>{
const pulses=[0.43084,1.25624,2.01361,2.88889,3.75964,4.55329,5.34240,6.16327,7.03401,7.88662,8.69841,9.55000,10.40000,11.22400,12.14059,13.02300,13.91837,14.77098,15.62358,16.51701,17.39683,18.28118,19.12925,20.00900,20.85714,21.72336,22.57596,23.44300,24.30839,25.14739,26.00907,26.84354,27.70068,28.55782,29.42857,30.27211,31.16553,31.99546,32.87528,33.73696,34.55782,35.43764,36.31293,37.16553,38.03628,38.91610,39.77324,40.64399,41.52834,42.39909,43.26531,44.12245,44.95692,45.84127,46.72109,47.59184,48.42177,49.28798,50.17687,51.04308,51.90930,52.75737,53.62358,54.47619,55.35601,56.19955,57.07483,57.90930,58.78458,59.62358,60.52608,61.37868,62.26757,63.14739,64.02268,64.87982,65.77324,66.61224,67.51020,68.38095,69.25170,70.09524,70.92517,71.90600,72.96599,73.81406,74.69841,75.56463,76.40816,77.27891,78.17234,79.05215,79.90476,80.78458,81.65079,82.51701,83.39229,84.29478,85.17007,86.06349,86.89342,87.76417,88.63946,89.52834,90.39456,91.26531,92.13152,92.99773,93.84127,94.73469,95.60998,96.48526,97.34240,98.23129,99.11565,99.98639,100.87075,101.77324,102.66667,103.57370,104.45805];
const END=106.185,CRASH=71.556,WINDOW=.172,PERFECT=.079,COOLDOWN=.490,GOAL=1950;
pulses[83]=CRASH;
const gates=[17,35,54,73,93,109];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rand(seed){let n=seed>>>0;return()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296}}
function course(seed){
 const rng=rand(seed),choose=n=>Math.floor(rng()*n);
 let rows=[],good=1;
 for(let j=2;j<pulses.length;j++){
  let t=pulses[j],tiles=['','',''];
  if(j===83)t=CRASH;
  let k=gates.indexOf(j);
  if(j===120)tiles.fill('exit');
  else if(k>=0){
    tiles.fill('dare');tiles[(k%2)*2]='bank';
  }else if(j===83)tiles.fill('fiesta');
  else if(j===82||j===84||j===119||gates.includes(j+1)||gates.includes(j-1))tiles.fill('coal');
  else if(j<11){
    good=[1,1,0,0,1,2,2,1,1][j-2];
    tiles[good]=j>6&&j!==9?'seam':'coal';
    if(j===6||j===10)tiles[2]='rock';
  }else{
    // Adjacent rewards, never a forced hit. More threats in the chorus.
    const hot=j>=55&&j<=82||j>=95, p=rng();
    if(p<.79)good=good===1?choose(2)*2:1;
    let other=[0,1,2].filter(i=>i!==good);
    if(choose(2))other.reverse();
    tiles[good]=j===44||j===45||j===46||j===47||j===48||j===49?'fries':
     ((j%4===2||rng()<(hot?.37:.23))?'seam':rng()<.115?'gold':'coal');
    if(rng()<(hot?.94:.75))tiles[other[0]]='rock';
    if(rng()<(hot?.44:.17))tiles[other[1]]='rock';
    else if(tiles[good]==='seam'||rng()<.20)tiles[other[1]]='coin';
  }
  rows.push({j,t,tiles});
 }
 return rows;
}
function create(seed=1){
 return {seed:seed>>>0,t:0,x:1,lane:1,i:0,rows:course(seed),events:[],end:false,
         bag:0,bank:0,gross:0,spilled:0,risk:1,combo:0,best:0,hits:0,perfect:0,bonks:0,guards:0,
         stomp:-2,bounce:-2,hurt:-2,attempt:-2,tap:-2,committed:-1,lock:-1,waiting:false,tilt:0,vel:0};
}
function emit(s,type,d={}){s.events.push({type,t:s.t,id:s.i,lane:s.lock,...d})}
function drain(s){const a=s.events;s.events=[];return a}
function scale(s){return 1+.34*Math.sqrt(Math.min(1,s.bag/1400))}
function move(s,t){
 const dt=t-s.t;
 if(dt<=0)return;
 // Preserve current velocity when reversing. Closed-form spring is stable
 // across frame rates; logical lane requests never depend on frame counts.
 let w=31/scale(s),f=s.x-s.lane,h=s.vel+w*f,q=Math.exp(-w*dt);
 s.x=clamp(s.lane+(f+h*dt)*q,0,2);
 s.vel=(s.vel-w*h*dt)*q;
 if(s.x===0&&s.vel<0||s.x===2&&s.vel>0)s.vel=0;
 s.tilt=clamp(s.vel*.044,-.4,.4);s.t=t;
}
function bank(s,bonus){
 s.bank+=s.bag+bonus;s.gross+=bonus;s.bag=0;s.risk=1;
}
function resolve(s){
 const row=s.rows[s.i],k=row.tiles[s.lock],diff=Math.abs(row.t-s.stomp),hit=diff<=WINDOW+1e-8&&s.committed!==s.i;
 if(hit)s.committed=s.i;
 const precise=hit&&diff<=PERFECT+1e-8;
 if(k==='exit'){
    let value=s.bag;bank(s,0);emit(s,'exit',{value,score:s.bank});
 }else if(k==='bank'){
    let bonus=Math.floor(s.bag*.12),value=s.bag+bonus;
    bank(s,bonus);s.guards=1;
    emit(s,'bank',{value,bonus});
 }else if(k==='dare'){
    s.risk=Math.min(3,s.risk+1);
    emit(s,'dare',{value:s.risk});
 }else if(k==='rock'||(k==='seam'&&!hit)){
    s.combo=0;
    if(s.guards>0){s.guards--;emit(s,'guard',{k});}
    else{
      const loss=Math.ceil(s.bag*(k==='rock'?.37+.08*s.risk:.13+.05*s.risk));
      s.bag-=loss;s.spilled+=loss;s.hurt=s.t;s.bonks++;
      s.risk=1;emit(s,'spill',{value:loss,k});
    }
 }else if(k){
    // Basic hauling needs no timing. Slamming in time doubles or triples the haul.
    const base=({coal:10,seam:25,fries:14,fiesta:75,coin:5,gold:25})[k];
    s.combo=hit?s.combo+1:0;
    s.best=Math.max(s.combo,s.best);
    const value=(base*(precise?3:hit?2:1)+Math.min(15,s.combo*2))*s.risk;
    s.bag+=value;s.gross+=value;
    if(hit){s.bounce=s.t;s.hits++;if(precise)s.perfect++}
    emit(s,'loot',{value,k,hit,precise,combo:s.combo});
 }else{
    s.combo=0;emit(s,'skip');
 }
 s.lock=-1;s.waiting=false;s.i++;
}
function advance(s,t){
 if(s.end||!Number.isFinite(t)||t<s.t)return s;
 t=Math.min(t,END);
 while(s.i<s.rows.length){
  const r=s.rows[s.i];
  if(t<r.t)break;
  if(!s.waiting){
   move(s,r.t);
   // Human latency allowance for a last-millisecond directional tap.
   s.lock=Math.abs(s.lane-s.x)<1.08?s.lane:Math.round(s.x);
   s.waiting=true;
  }
  const k=r.tiles[s.lock];
  if(k&&k!=='rock'&&k!=='exit'&&k!=='bank'&&k!=='dare'&&Math.abs(s.stomp-r.t)>WINDOW+1e-8){
   if(t<=r.t+WINDOW)break;
   move(s,r.t+WINDOW);
  }
  resolve(s);
 }
 move(s,t);
 if(t>=END){s.end=true;emit(s,'end',{score:s.bank,win:s.bank>=GOAL})}
 return s;
}
function action(s,a){
 if(s.end||s.i===s.rows.length)return false;
 if(a==='slam'){
   const gap=s.t-s.tap;s.tap=s.t;
   s.fast=gap<.59?(s.fast||0)+1:0;
   if(s.fast>=2||gap<.188||s.t-s.attempt<COOLDOWN)return false;
   s.attempt=s.t;s.stomp=s.t;
   const q=s.rows[s.i];
   emit(s,'slam',{timed:Math.abs(s.stomp-q.t)<=WINDOW});
   if(s.waiting)resolve(s);
 }else{
   let lane=a==='left'?s.lane-1:a==='right'?s.lane+1:a;
   if(!Number.isInteger(lane)||lane<0||lane>2||s.lane===lane)return false;
   s.lane=lane;emit(s,'move',{to:lane});
 }
 return true;
}
function beat(t){
 let lo=0,hi=pulses.length-1;
 while(lo+1<hi){let k=(lo+hi)>>1;if(t<pulses[k])hi=k;else lo=k}
 return lo+(t-pulses[lo])/(pulses[hi]-pulses[lo]);
}
function visible(s,span=3.15){
 const arr=[];
 for(let i=s.i;i<s.rows.length;i++){
  const r=s.rows[i];if(r.t>s.t+span)break;
  arr.push({t:r.t,j:r.j,tiles:r.tiles,eta:Math.max(0,r.t-s.t)});
 }
 return arr;
}
return {pulses,END,GOAL,CRASH,WINDOW,PERFECT,COOLDOWN,gates,course,create,advance,action,drain,beat,visible,scale,rand}
})();
if(typeof module!=='undefined')module.exports=Runner;
if(typeof window!=='undefined')window.Runner=Runner;
