from mobile_view import *
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 print(p.evaluate('game.ctx.enter("home");tick(24)'))
 def shot(name):
  p.screenshot(path='/tmp/c51-'+name+'.png')
  print(name,p.evaluate('[game.mode,game.s.money,game.s.home.active,game.s.day]'))
 def size(w,h):
  global width
  width=w;p.set_viewport_size({'width':w,'height':h});p.evaluate('tick(12)')
 def tap(x,y):
  p.touchscreen.tap(round(x*width/720),round(y*width/720))
  p.evaluate('tick(12)')
 width=390
 shot('start')
 tap(443,1139)
 shot('roses')
 assert p.evaluate('game.s.money===80')
 tap(365,1379)
 assert p.evaluate('game.s.money===50&&game.s.home.active[0]===2')
 tap(606,961);tap(441,1138);shot('fish')
 tap(360,1379);assert p.evaluate('game.s.money===5')
 tap(282,961);tap(440,1139);tap(360,1379)
 shot('quilt')
 assert p.evaluate('game.s.money===5&&game.s.home.active[1]===0')
 tap(443,961);tap(274,1139);shot('rug')
 size(375,667);shot('short')
 size(768,1024);shot('tablet')
 size(688,714);shot('square')
 size(844,390);shot('landscape')
 size(390,844);tap(360,1489);p.evaluate('tick(24)');shot('sleep')
 p.evaluate('tick(66)');assert p.evaluate('game.s.day===2&&!game.mode')
 p.evaluate('game.s.show.premiere=true;game.s.show.style=0;game.ctx.enter("home");tick(24)');shot('cinema')
 tap(520,1489);print('watch',p.evaluate('game.mode'))
 assert p.evaluate('game.mode==="cinema"')
 print("PASS all inputs and views",e)
 b.close()
