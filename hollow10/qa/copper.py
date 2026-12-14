"""Exercise the new activities in one unmodified save with scripted inputs."""
from boot import *
with sync_playwright() as pw:
 b,p,err=page(pw)
 p.evaluate("""()=>{
 let g=game,ctx=g.ctx,s=g.s
 g.renderer.setSize(832,468,false)
 function tick(k='',n=1,render=false){if(k)g.hit(k);for(let j=0;j<n;j++)g.step(1/60,render&&j===n-1)}
 const flag=(k,a)=>a?g.hold(k):g.up(k)
 let inspect=()=>[g.mode,ctx.modal?.name,g.world.near?.id,s.money,s.coal]
 function warp(id,enter=true){
  if(g.stage)tick('Escape')
  if(ctx.modal)tick('Escape')
  tick('KeyM')
  ctx.modal.i=g.sites.findIndex(a=>a.id===id)
  tick('Space',22)
  if(g.world.near?.id!==id)throw Error('Bad arrival '+id+' '+inspect())
  if(enter)tick('Space',26,true)
  return inspect()
 }
 function drill(level){
  g.hold('Space');g.hold('KeyW');tick('',1560);g.reset()
  tick('Space',30,true)
  if(s.mine.depth!==level)throw Error('lift '+s.mine.depth)
  return [level,s.coal,Object.keys(s.relics)]
 }
 function cart(){
  tick('Space')
  for(let j=0;j<4500&&!s.cart.plays;j++){
   let a=g.stage,p=a.run
   if(a.mode==='run'){
    const n=p.events.find(e=>e.kind==='coal'&&!e.passed),gate=p.events.find(e=>e.kind==='gate'&&!e.passed&&e.jump)
    flag('KeyD',n&&n.d-p.d<14&&n.lane>p.goal);flag('KeyA',n&&n.d-p.d<14&&n.lane<p.goal)
    if(gate&&gate.d-p.d<p.v*.39&&!p.jump)g.hit('Space')
   }
   tick()
  }
  g.reset();tick('',121,true);return s.cart
 }
 function cook(){
  tick('Space')
  for(let j=0;j<5600&&!s.diner.plays;j++){
   let a=g.stage,k=a.nextFood
   if(a.phase==='play'&&j%14===0&&(k!==0||Math.abs(a.grill)<.35)){
    Object.assign(ctx.pointer,{hit:true,x:340+k*200,y:555});g.hit('Space')
   }
   tick()
  }
  tick('',121,true);return s.diner
 }
 function build(i){
  warp('union')
  for(let j=0;j<i;j++)tick('KeyS')
  let b=[s.money,s.coal]
  tick('Space');tick('Space')
  if(ctx.modal)tick('Escape')
  return [b[0]-s.money,b[1]-s.coal]
 }
 function red(){
  warp('cart',false)
  let n=g.world.folk[7].n.position
  // Approach and make the same interaction as a keyboard player.
  let a=0
  while(g.world.near?.id!=='fox'&&a++<55){tick('KeyA');if(!g.world.near)tick('KeyS')}
  if(g.world.near?.id!=='fox')throw Error('Red is out of range')
  tick('Space');tick('Space');tick('Space')
  return [s.friends.fox,s.favors.fox,s.besties.fox]
 }
 Object.assign(window,{warp,tick,drill,cart,cook,build,inspect,red})
 tick('Space',180)
 }""")
 ev=p.evaluate
 print('arrivals')
 for stop in ['union','cart','diner','hall','lodge','market','wheel','falls']:
  print(stop,ev('warp("'+stop+'",false)'))
 assert ev("warp('lodge')")[1]=='chat'
 assert ev("warp('wheel')")[1]=='chat'
 assert ev('build(0)')==[0,0]
 assert ev("warp('mine')")[0]=='mine'
 for i in range(1,4):print('cut',ev('drill('+str(i)+')'))
 assert ev("warp('hall')")[0]=='hall'
 print('gallery',ev('game.s.hall'))
 before=ev('game.s.money');assert ev("warp('hall')")[3]==before
 assert ev("warp('diner')")[0]=='diner'
 order=ev('cook()');print('diner',order);assert order['served']==6 and order['plays']==1
 assert ev("warp('cart')")[0]=='cart'
 stats=ev('cart()');print('cart',stats);assert stats['wins']==1 and stats['plays']==1
 print('resources',ev("inspect()"))
 for i,m in enumerate([(40,4),(65,6),(90,9),(180,15)]):
  spent=ev('build('+str(i)+')')
  assert spent==list(m),(m,spent)
  assert ev('build('+str(i)+')')==[0,0]
 print('built',ev('game.s.projects'))
 assert ev("game.world.can(62,32)")
 print('orchard income',ev('''()=>{
  warp('union',false);let before=game.s.money
  game.hold('KeyA');tick('',65);game.up('KeyA')
  game.hold('KeyW');tick('',33);game.up('KeyW')
  if(game.world.near?.id!=='apple')throw Error('no apple '+inspect())
  tick('Space');tick('Space')
  if(game.s.money-before!==18)throw Error('duplicate crop')
  return game.s.money-before
 }'''))
 assert ev("warp('market')")[0]=='market'
 ev("tick('KeyD');tick('Space')");assert ev('game.s.hat')==1
 cash=ev('game.s.money');ev("tick('Space')");assert ev('game.s.money')==cash
 assert ev("warp('lodge')")[0]=='lodge'
 ev("tick('Space',104,true)");assert ev('game.s.bathDay===game.s.day')
 assert ev("warp('wheel')")[0]=='wheel'
 ev("tick('KeyD');tick('Space',100,true)")
 print('met Red',ev('red()'))
 assert ev('!!game.s.favors.fox')
 ev("warp('home');tick('KeyS');tick('KeyS');tick('KeyS');tick('KeyS');tick('Space',100)")
 assert ev("game.s.day===2 && game.s.bathDay===1")
 print('friend',ev('red()'))
 assert ev("game.s.besties.fox")
 ev("tick('KeyQ');game.ctx.modal.i=7;tick('Space',5,true)")
 assert ev("game.s.buddy==='fox' && !game.ctx.modal")
 old=ev('game.s')
 p.reload();p.wait_for_function('!!window.game')
 assert ev("game.s")==old
 assert not err
 print('Saved and reloaded. All checks passed.')
 b.close()
