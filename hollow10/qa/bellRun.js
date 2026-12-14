// Play a fresh journal through Mine No. 1 without injecting loot or unlocks.
()=>{
 const g=game,c=g.ctx,m=()=>g.s.mine,w=()=>g.stage.water
 const f=(n=1,k='',draw=false)=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/60,draw&&i===n-1)}
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 function enter(){
  f(36,'Space');f(1,'KeyM')
  for(let i=0;i<g.sites.length&&g.sites[c.modal.i].id!=='mine';i++)f(1,'KeyD')
  f(24,'Space');f(32,'Space')
  check(g.mode==='mine','mine entrance')
 }
 function dig(target,lift=false){
  function travel(k,n){
   g.hold(k);g.hold('Space')
   for(let i=0;i<n&&m().bell.cuts<target;i++)f()
   g.reset();f(10)
  }
  travel('KeyW',800)
  if(m().bell.cuts<target&&lift){
   const depth=m().depth
   f(35,'Space');check(m().depth===depth+1,'lift')
   travel('KeyW',300)
  }else if(m().bell.cuts<target){travel('KeyD',280);travel('KeyS',310)}
  check(m().bell.cuts===target,'missed seam '+target+' '+g.stage.phone.heading+" "+JSON.stringify(m().bell))
 }
 function steer(i){
  for(let a=0;a<4&&w().focus!==i;a++)f(1,'KeyD')
  check(w().focus===i,'control focus')
 }
 function play(){
  check(w()?.mode==='answer','answer')
  for(let i of w().notes){steer(i);f(12,'Space')}
  f(65)
  check(['won','festival'].includes(w().mode),'phrase')
 }
 function run(n,viaLift=false){
  enter()
  f(10,'KeyL');check(!w(),'early lake')
  for(let j=1;j<=n;j++){
   dig(3*j,viaLift)
   const before=JSON.stringify([m().bag,m().cut,g.s.money,c.music.position().id])
   f(300,'KeyL')
   if(j===1){
    f(1,'KeyD');f(5,'Space')
    check(!w().progress,'miss counted')
    steer(0);f(5,'Space');check(w().progress===1,'first bell')
    f(6,'Escape');check(!w()&&!m().bell.songs,'interrupted song')
    f(300,'KeyL');f(1,'KeyR');check(w().mode==='listen','replay');f(300)
   }
   play();check(m().bell.songs===j,'credit')
   f(24,'Escape')
   check(g.stage.phone.capacity===16+2*j,'slots')
   check(before===JSON.stringify([m().bag,m().cut,g.s.money,c.music.position().id]),'loot or score changed')
  }
 }
 Object.assign(window,{g,c,m,w,f,enter,dig,steer,play,run,check})
}
