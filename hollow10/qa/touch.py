"""Landscape touch smoke test on the packaged game, using its fixed clock."""
from boot import *
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':576},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 p.goto(url+'#qa')
 p.wait_for_function('!!window.game')
 p.evaluate("window.advance=()=>{for(let i=0;i<19;i++)game.step(.048,i===18);return [game.mode,game.ctx.modal?.name,game.world.near?.id]}")
 def tap(x,y):
  p.touchscreen.tap(x*.8,y*.8)
  return p.evaluate('advance()')
 assert p.evaluate('game.ctx.touch && !game.ctx.portrait')
 tap(350,517)
 assert p.evaluate('game.s.version===5 && !game.ctx.intro')
 assert tap(1107,68)[1]=='map'
 tap(547,299);assert tap(1024,569)[2]=='mine'
 assert tap(1128,575)[0]=='mine'
 tap(150,180)
 assert p.evaluate("game.stage.amber?.mode==='play'")
 for i in range(5):
  tap(938,619)
  ix=p.evaluate('game.stage.amber.selected')
  tap(265+95*(ix%5),193+95*(ix//5))
 assert p.evaluate("game.stage.amber.mode==='won' && game.s.fire.amber.mask===1 && game.s.money===140")
 tap(122,42)
 assert p.evaluate("!game.stage.amber && game.mode==='mine'")
 tap(150,180)
 assert p.evaluate("game.stage.amber.mode==='claimed' && game.s.money===140")
 tap(974,610)
 assert p.evaluate("!game.stage.amber && game.mode==='mine'")
 print('Tap solve, claim, return, and view the same amber fossil without repeat payout passed.')
 for i in range(3):tap(1164,588)
 assert tap(42,42)[0]==''
 assert p.evaluate('game.s.coal')>0
 assert tap(85,68)[1]=='journal'
 assert tap(1175,80)[1]==None
 assert tap(1107,68)[1]=='map'
 tap(889,77)
 assert p.evaluate('game.ctx.modal.i')==32
 tap(217,334)
 assert p.evaluate('game.ctx.modal.i')==33
 assert tap(1030,584)[2]=='smith'
 assert tap(1128,575)[0]=='smith'
 tap(981,560)
 assert p.evaluate('game.s.show.started')
 assert tap(57,44)[0]==''
 assert tap(1107,68)[1]=='map'
 assert p.evaluate('game.ctx.modal.i')==32
 tap(740,77)
 assert p.evaluate('game.ctx.modal.i')==24
 assert tap(1030,584)[2]=='clock'
 assert tap(1128,575)[0]=='clock'
 assert tap(751,266)[2]=='golf'
 assert tap(1128,575)[0]=='golf'
 tap(1164,588)
 for _ in range(3):p.evaluate('advance()')
 assert p.evaluate('game.s.golf.aces')==1
 assert tap(42,42)[0]==''
 assert tap(85,68)[1]=='journal'
 assert p.evaluate('game.ctx.modal.night')
 tap(875,168)
 assert not p.evaluate('game.ctx.modal.night')
 assert tap(1175,80)[1]==None
 assert tap(1208,68)[1]=='pocket'
 # Camera is in the top-right cell of the centered pocket sheet.
 assert tap(813,397)[1]=='photo'
 tap(492,665)
 assert p.evaluate('game.ctx.modal.pose')==1
 assert tap(86,55)[1]==None
 print('Passed touch Sunset Square, Gus, Lower Smoove, clue travel, one hole in one, journal tabs, postcard pose')
 assert not errors
 print('Passed touch input, mined',p.evaluate('game.s.coal'))
 b.close()
