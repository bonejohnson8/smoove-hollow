from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate("""()=>{
 const g=game
 window.run=(n,k='')=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/30,i===n-1);return g.mode||g.world.near?.id}
 window.warp=(id,play=false)=>{g.reset();if(g.stage)run(2,'Escape');g.ctx.close();g.world.warp(id);run(20);if(play)run(17,'Space');return [id,g.mode,g.world.near?.id,g.renderer.info.render.calls]}
 }""")
 p.evaluate('run(16)');shot(p,'intro3');p.evaluate('game.ctx.start();run(97);game.ctx.open("map",24);run(1)');shot(p,'map3')
 for i in ['clock','rescue','golf','pinball','stage','foundry','freight','lift']:
  print(p.evaluate('warp("'+i+'")'));shot(p,'street-'+i)
 for i in ['rescue','golf','pinball','freight']:
  print(p.evaluate('warp("'+i+'",true)'));shot(p,'play-'+i)
 p.evaluate("warp('stage');game.s.pets.active=0;game.s.buddy='bunny';game.ctx.photo();run(13)");shot(p,'camera3')
 print(e);assert not e
 b.close()
