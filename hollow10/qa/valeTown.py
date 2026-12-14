"""Walk to the Vale, check the shortcut keys and crown dialogue."""
from boot import *
with sync_playwright() as pw:
 b,p,err=page(pw)
 ev=p.evaluate
 ev("""()=>{const g=game,s=g.s
 window.tick=(n=1,k)=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/60,i===n-1)}
 tick(50)
 }""")
 p.mouse.click(159,587);ev('tick(30)');assert ev("game.mode==='vale'")
 ev("tick(21,'Escape');tick(6,'KeyH')")
 assert ev("game.ctx.modal.name==='controls'")
 p.mouse.click(500,560);ev("tick(37)")
 assert ev("game.mode==='vale'")
 ev("tick(21,'Escape');game.world.warp('mine');tick(60)")
 ev("""()=>{const g=game;g.hold('KeyD')
 for(let j=0;j<135&&g.world.near?.id!=='vale';j++)g.step(1/60,false)
 g.up('KeyD');tick(20)}""")
 print('Approach on foot',ev('[game.s.x,game.s.z,game.world.near?.id]'))
 assert ev("game.world.near?.id==='vale'")
 ev("tick(30,'Space')");assert ev("game.mode==='vale'")
 print('PASS entrance from Mine No. 1 on foot, title click and help panel.')
 ev("""()=>{const g=game;tick(20,'Escape')
 Object.assign(g.s.vale,{wins:1,best:21,crown:true})
 for(let j=0;j<10;j++){
  g.ctx.act({id:g.world.folk[j].kind,kind:'villager',extra:j})
  if(!g.ctx.modal?.text||!g.s.flags['sawCrown_'+g.world.folk[j].kind])throw Error('missing greeting')
  if(j===0&&!g.ctx.modal.text.includes('Your Majesty'))throw Error('missing first greeting')
  g.ctx.choose();if(g.ctx.modal)g.ctx.choose()
 }
 g.world.warp('home');tick(90)
 }""")
 p.screenshot(path='qa/crown.png')
 ev("game.ctx.act({kind:'villager',extra:0});tick(30)")
 assert ev("!game.ctx.modal.text.includes('Your Majesty')")
 print('PASS all 10 crown reactions, no repeat greeting for Mr Peck.')
 p.set_viewport_size({'width':1920,'height':1080});ev('game.ctx.close();tick(2)')
 assert ev('document.getElementById("hud").width===1920')
 p.mouse.click(1094*1.5,50*1.5);ev('tick(15)')
 assert ev("game.ctx.modal.name==='map'")
 print('PASS 1920×1080 crisp HUD and transformed map pointer')
 assert not err
 b.close()
