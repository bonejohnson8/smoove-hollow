import * as T from 'three';
import {create,fishList} from '../src/fishing.js'
const renderer=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas')});renderer.setSize(1280,720);
const c=document.querySelector('#overlay').getContext('2d');
const k={hit:new Set(),held:new Set()}
const state={money:0,rod:0,fish:{}}
window.run=(spot)=>{
 const ctrl={state,touch:false,pointer:{},tone(){},exit(){ctrl.quit=true},save(){ctrl.saved=true},hit(code){return k.hit.has(code)},held(code){return k.held.has(code)}}
 let a=create(ctrl,{spot});window.ctrl=ctrl;window.a=a;
}
window.draw=()=>{renderer.render(a.scene,a.camera);c.clearRect(0,0,1280,720);a.draw(c);}
window.sim=(n,hit='',held=false,show=true)=>{
 for(let j=0;j<n;j++){if(hit&&j===0)k.hit.add(hit);if(held)k.held.add('Space');a.update(.03333);k.hit.clear();k.held.clear()}
 if(show)draw();return [a.phase,a.progress,a.tension]
}
window.run('lake');
// Exercise the entire fishing activity through its public control interface.
window.verifyFishing=(n=100)=>{
 let seed=20952;
 const rng=Math.random;
 Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 let successes=0,failures=0;
 function must(cond,why){if(!cond)throw new Error(why+' after '+successes+' catches')}
 function step(next='',down=false){sim(1,next,down,false)}
 function expect(phase,n=150,hold=false){
  for(let i=0;i<n&&a.phase!==phase;i++)step('',hold);
  must(a.phase===phase,'expected '+phase+' got '+a.phase)
 }
 for(let spot of ['lake','coast','deep'])for(let level=0;level<4;level++){
  state.rod=level;run(spot);
  for(let i=0;i<n+4;i++){
   const prior=JSON.stringify(state);
   expect('aim');sim(5,'',false,false);step(i%2?'KeyD':'KeyA');
   step('Space');expect('wait');sim(7,'',false,false);
   if(!i)step('Space'); // premature strike
   else {
    expect('bite');
    if(i!==1)step('Space');
   }
   if(i<4){ // early, late, slack line, and excessive tension
    expect('lost',300,i===3);
    must(prior===JSON.stringify(state),'lost fish changed the ledger');failures++;
    continue;
   }
   must(a.phase==='reel','no hook');
   let prev=JSON.parse(prior);
   let hold=true;
   for(let k=0;k<520&&a.phase==='reel';k++){
    if(a.tension>.765)hold=false;
    if(a.tension<.225)hold=true;
    step('',hold);
    must(a.progress<=1&&a.tension<=1&&a.tension>=0,'line state');
   }
   must(a.phase==='landed','failed balanced reel');
   const id=state.fish.last;
   must(fishList[id].site===['lake','coast','deep'].indexOf(spot),'wrong habitat');
   const old=prev.fish.book[id],fish=state.fish.book[id];
   must(fish.count===(old?.count||0)+1&&fish.cm>=(old?.cm||0),'record decreased');
   must(state.money>prev.money&&state.fish.total===prev.fish.total+1,'bad payout');
   const after=JSON.stringify(state);
   sim(36,'Space',true,false);step('Space');
   must(JSON.stringify(state)===after,'duplicate catch');
   successes++;
  }
  step('Escape');must(ctrl.quit,'exit failed');a.leave();
 }
 Math.random=rng;
 const result={successes,failures,unique:Object.keys(state.fish.book).length,earned:state.money};Object.assign(state,{money:0,rod:0,fish:{}});return result
}
