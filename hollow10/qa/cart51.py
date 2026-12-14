from mobile_view import *
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 def tap(x,y):p.touchscreen.tap(round(x*390/720),round(y*390/720))
 p.evaluate("game.ctx.enter('cart');tick(30)")
 tap(360,1432);p.evaluate("tick(12)")
 for j in range(200):
  action=p.evaluate("""()=>{const g=game,r=g.stage.run
  for(let i=0;i<240&&g.stage.mode==='run';i++){
   g.step(1/60,false)
   const target=r.events.find(e=>e.kind==='coal'&&!e.passed)
   const gate=r.events.find(e=>e.kind==='gate'&&!e.passed&&e.jump)
   if(target&&target.d-r.d<15&&target.lane!==r.goal)return Math.sign(target.lane-r.goal)
   if(gate&&gate.d-r.d<r.v*.39&&!r.jump)return 2
  }
  if(r.done)return 3
  return 0}""")
  if action==3:break
  if action:tap({-1:135,1:584,2:360}[action],1430)
 p.evaluate("tick(44)")
 p.screenshot(path='/tmp/cart51-win.png')
 print(p.evaluate("[game.stage.mode,game.s.cart,game.stage.run.count]"))
 assert p.evaluate("game.s.cart.wins===1 && game.s.cart.lastCoal===10 && game.s.cart.lastPrize===80 && game.stage.run.count===75")
 assert not e
 b.close()
