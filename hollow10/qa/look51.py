from mobile_view import *
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 def shot(k,cmd):
  print(k,p.evaluate(cmd),flush=True)
  p.screenshot(path='/tmp/pk-'+k+'.png')
 shot('movie1',"tick(30,'KeyC')")
 shot('movie2','game.stage.playItem(1);tick(2)')
 p.wait_for_function('game.stage.video?.readyState>=2')
 shot('movie3','tick(22)')
 shot('movie4',"tick(12,'KeyD')")
 shot('out',"tick(25,'Escape');tick(30,'Escape');game.world.warp('home');tick(33)")
 shot('photo2',"tick(33,'KeyP')")
 for k in ['home','smith','race','cart','bowl','golf','rescue','freight']:
  shot(k+'2',"tick(28,'Escape');game.ctx.enter('"+k+"');tick(45)")
 assert not e
 b.close()
