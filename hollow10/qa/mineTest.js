import * as T from 'three';
import {create} from '../src/mining.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1280,720);document.body.appendChild(r.domElement);
const cv=document.createElement('canvas');cv.width=1280;cv.height=720;cv.style='position:absolute;top:0;left:0';document.body.appendChild(cv);const c=cv.getContext('2d');
let store={money:80,coal:0,gems:0,pick:0,mine:{},flags:{}},held=[],hit=[],quit=false;
const ctx={state:store,save(){},tone(){},toast(){},exit(){quit=true},held:k=>held.includes(k),hit:k=>hit.includes(k),touch:false,time:0}
let a=create(ctx);
window.u=(frames,keys=[],start=[],show=true)=>{
 held=keys;hit=start;
 for(let j=0;j<frames;j++){
  a.update(1/60);hit=[];
  if(quit){ctx.state=JSON.parse(JSON.stringify(ctx.state));a=create(ctx);quit=false;}
 }
 if(show){r.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c)}
 return [ctx.state,a.scene.children[0].position.toArray(),r.info.render.calls,r.info.render.triangles]
}
window.restart=(depth,pick=0)=>{ctx.state={money:0,coal:0,gems:0,pick,mine:{depth,cut:[],damage:{},bag:{coal:0,gems:0}},flags:{}};a=create(ctx);return u(10)}
u(1);
window.stress = () => {
 let seed=213628, steps=0;
 const next=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0);
 const moves=['','KeyW','KeyS','KeyA','KeyD'];
 for(let pick=0;pick<4;pick++){
   for(let depth=0;depth<4;depth++){
     restart(depth,pick);
     for(let i=0;i<625;i++){
       const press=next()%5;
       const move=[moves[next()%5],moves[next()%5]];
       if(press)move.push('Space');
       const [state,[x,_,z]]=u(4,move,press===1?['Space']:[],false);
       const {cut,bag}=state.mine;
       if(!Number.isFinite(x+z)||Math.abs(x)>11.52||z< -16.717||z>5.956||new Set(cut).size!==cut.length||bag.coal<0||bag.gems<0||bag.coal+bag.gems>16+pick*4)
          throw Error(JSON.stringify({seed,x,z,state}));
       if(state.mine.depth%4!==3){
         const id=(Math.round(x/2.19)+5)+11*Math.round(-z/2.19);
         if(z>-14.16&&z<1.05&&id>=0&&id<77&&!cut.includes(id)&&Math.abs(x-(id%11-5)*2.19)<1.06) throw Error(JSON.stringify({seed,x,z,id,state}));
       }
       steps++;
     }
     const {bag}=ctx.state.mine;
     const {money,coal,gems}=ctx.state;
     const ore=bag.coal, crystals=bag.gems;
     const [state]=u(1,[],['Escape'],false);
     if(coal+ore!==state.coal||gems+crystals!==state.gems||money!==state.money||state.mine.bag.coal||state.mine.bag.gems)throw Error('Unbalanced cart');
   }
 }
 return steps;
}

// Play a continuous journey from Lantern Drift to Gallery 8. Follow the real
// controls for every side branch. Empty the pockets whenever they fill up,
// using Escape to re-enter the same cut and traversing it again from spawn.
window.collectionJourney=(pick=0,fps=60)=>{
 restart(0,pick);
 let frames=0,exits=0,depths=[];
 function run(keys=[],tap=[],n=1){
  hit=tap;held=keys
  for(let i=0;i<n;i++){
   a.update(1/fps);hit=[];frames++
   if(quit){ctx.state=JSON.parse(JSON.stringify(ctx.state));a=create(ctx);quit=false;exits++}
  }
 }
 const pos=()=>a.scene.children[0].position
 function go(axis,end,cut){
  const yes=axis==='x'?'KeyD':'KeyS',no=axis==='x'?'KeyA':'KeyW'
  let age=0,d=end-pos()[axis]
  while(Math.abs(d)>.06){
   if(age++>fps*45){
    const inventory=ctx.state.mine.bag;
    if(inventory.coal+inventory.gems===16+4*pick)return false;
    throw Error(JSON.stringify({error:'unable to move',pick,axis,end,pos:pos(),state:ctx.state}))
   }
   const keys=[d>0?yes:no];
   if(cut)keys.push('Space')
   run(keys);const left=end-pos()[axis]
   if(left*d<=0)break;
   d=left
  }
  return true
 }
 for(let depth=0;depth<7;depth++){
  let done=false,attempt=0
  const dir=(depth+Math.floor(depth/4))%2?-1:1;
  if(depth===3){
   go('z',-.85,false);run([],['Space']);run([],[],fps)
   if(!ctx.state.flags.timecard)throw Error('Time card missed')
  }else{
   while(!done){
    if(attempt++>8)throw Error('Too many hauls')
    done=go('z',-4.38,true)&&go('x',4.38*dir,true)&&go('x',0,false)
    if(depth>=4)done=done&&go('z',-10.95,true)&&go('x',-6.57*dir,true)&&go('x',0,false)
    done=done&&go('z',-15,true)
    if(!done)run([],['Escape'])
   }
  }
  go('z',-15,false);run([],[],fps);run([],['Space'])
  const st=ctx.state
  depths.push({depth,records:{...st.relics},money:st.money})
  if(st.mine.depth!==depth+1)throw Error('Missed lift in '+depth)
 }
 const state=ctx.state
 if(state.money!==208)throw Error('Duplicate scrip balance '+state.money)
 for(let id=0;id<12;id++){
  if(state.relics[id]!== (id<9?2:1))throw Error('Unbalanced find '+JSON.stringify(depths))
 }
 return {frames,exits,depths}
}
window.checkBath=()=>{
 for(let level=0;level<4;level++)for(let bathDay of [undefined,2,3]){
  const cap=16+level*4+(bathDay===3?6:0)
  ctx.state={day:3,bathDay,money:0,coal:0,gems:0,pick:level,mine:{depth:0,cut:[],damage:{},bag:{coal:cap-1,gems:0}},flags:{}}
  a=create(ctx)
  u(80,['Space'],[],false)
  if(ctx.state.mine.bag.coal!==cap)throw Error('Invalid capacity '+JSON.stringify(ctx.state))
  u(1,[],['Escape'],false)
  if(ctx.state.coal!==cap||ctx.state.mine.bag.coal!==0)throw Error('Invalid delivery')
 }
 return true
}
window.checkReload=()=>{
 // Opening the same gallery again must not credit any museum find twice.
 restart(0)
 u(250,['KeyW','Space'],[],false)
 u(1,[],['Escape'],false)
 const record=ctx.state.relics[0],counter=ctx.state.money
 if(!record||ctx.state.coal<1)throw Error('Missing first find')
 u(400,['KeyW','Space'],[],false)
 if(ctx.state.relics[0]!==record||ctx.state.money!==counter||ctx.state.relics[1]!==1)throw Error('Duplicate specimen')
 return true
}
window.checkNorth=()=>{
 const elapsed=[]
 for(let fps of [60,30,20,15]){
  restart(0)
  for(let depth=0;depth<=2;depth++){
   held=['Space','KeyW'];hit=['Space']
   let f=0
   for(;f<28*fps&&a.scene.children[0].position.z>=-14.4;f++){a.update(1/fps);hit=[]}
   if(f>=28*fps)throw Error('Lift blocked at '+depth+' ('+fps+' fps)')
   elapsed.push(f/fps)
   held=[];hit=[]
   for(let i=0;i<fps;i++)a.update(1/fps)
   hit=['Space'];a.update(1/fps);hit=[]
   if(ctx.state.mine.depth!==depth+1)throw Error('Lift failed')
  }
  if(Object.keys(ctx.state.relics).length!==6)throw Error('Incorrect centerline finds')
 }
 return Math.max(...elapsed)
}
