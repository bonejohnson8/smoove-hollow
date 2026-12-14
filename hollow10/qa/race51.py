import sys
from mobile_view import *
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 session=p.context.new_cdp_session(p)
 def snap(name,n=3):
  print(name, p.evaluate('n=>{tick(n);let q=game.stage?.run.field[0];return [game.stage?.mode,q?.d,q?.r,q?.burst,q?.vy,q?.rank,game.s.money]}',n),flush=True)
  p.screenshot(path='/tmp/race51-'+name+'.png')
 def fingers(*pairs):
  z=p.viewport_size['width']/720
  session.send("Input.dispatchTouchEvent",{"type":'touchStart' if pairs else 'touchEnd',"touchPoints":[{'x':round(x*z),'y':round(y*z),'id':i+1} for i,(x,y) in enumerate(pairs)]})
 p.evaluate("game.ctx.enter('race')");snap('ready',40)
 p.touchscreen.tap(195,785);snap('start',107)
 snap('drive',52)
 fingers((121,1405),(592,1405));snap('left',21)
 assert p.evaluate('game.stage.run.field[0].vy<0&&game.stage.run.field[0].burst>0')
 fingers();fingers((286,1405));snap('right',42)
 assert p.evaluate('game.stage.run.field[0].vy>0')
 fingers();snap('turn',96);snap('curve',132)
 p.set_viewport_size({'width':768,'height':1024});snap('tiny',95)
 p.set_viewport_size({'width':844,'height':390});snap('wide',120)
 p.set_viewport_size({'width':390,'height':844});snap('far',1140)
 snap('result',2900)
 assert p.evaluate('game.s.race.finishes===1 && game.s.money===80+game.s.race.lastPrize')
 p.touchscreen.tap(195,785);snap('again',125)
 p.touchscreen.tap(35,35);snap('leave',36)
 assert p.evaluate("game.mode===''&&game.s.race.finishes===1")
 assert not e,e
 b.close()
