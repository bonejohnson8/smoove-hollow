from mobile_view import *
with sync_playwright() as pw:
 b,p,err=mobile(pw)
 v=p.evaluate
 v("game.ctx.enter('bowl');tick(48)")
 def shot(s):p.screenshot(path='/tmp/bowl51-'+s+'.png')
 shot('aim')
 p.touchscreen.tap(312,698)
 v('tick(5)');shot('spin')
 p.touchscreen.tap(199,794)
 v('tick(32)');shot('roll')
 v('tick(42)');shot('hit')
 v('tick(31)');shot('stop')
 v('tick(110)')
 for x,h in [(375,667),(768,1024),(440,475)]:
  p.set_viewport_size(dict(width=x,height=h));v('tick(2)');shot(str(x))
 assert not err,err
 print('PASS')
 b.close()
