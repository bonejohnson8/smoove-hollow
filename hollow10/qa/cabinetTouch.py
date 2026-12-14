"""Exercise actual canvas hit regions and preserve in-progress runs on rotation."""
from mobile_view import mobile,sync_playwright
with sync_playwright() as pw:
 b,p,errors=mobile(pw)
 def ev(expr):
  return p.evaluate(expr)
 def tap(x,y,n=1):
  w=p.viewport_size['width']/720
  p.touchscreen.tap(x*w,y*w)
  return ev(f'tick({n})')
 def enter(name):
  ev(f"game.ctx.enter('{name}');tick(22)")
  assert ev('game.mode')==name
 def leave():
  assert not tap(65,68,12)[0]
 def rotate():
  for w,h in [(844,390),(390,844)]:
   p.set_viewport_size({'width':w,'height':h})
   ev('tick(1)')
   assert ev('game.ctx.portrait')==(h>w)
 enter('golf')
 assert ev("game.stage.info.end==='cup'")
 tap(264,632)
 assert ev("game.stage.info.end==='rest'")
 tap(430,1385)
 assert 18<ev('game.stage.info.distance')<19
 tap(207,439)
 assert ev("game.stage.info.end==='cup'")
 tap(448,1470,16)
 rotate()
 ev('tick(125)')
 assert ev('game.s.golf.aces===1')
 ev('tick(158)')
 # Bank the second ball off the left rail.
 tap(61,730)
 assert ev("game.stage.info.end==='cup'"),ev('game.stage.info')
 tap(448,1470,200)
 assert ev('game.s.golf.aces===2')
 leave()
 print('Glow Putt passed aim, power, rotation, straight and banked aces.',flush=True)
 enter('popcorn')
 tap(360,960,85)
 assert ev("game.stage.mode==='play'")
 tap(60,1460,38)
 assert ev('game.stage.run.x < -5.5')
 tap(640,1460,62)
 assert ev('game.stage.run.x > 5.5')
 rotate()
 # Steer with the same logical x as a finger. No score or physics edits.
 ev("""()=>{for(let i=0;i<1600&&game.stage.mode==='play';i++){
   const p=game.stage.run.pieces.find(p=>!p.bounced&&p.kind)
   if(p){game.ctx.pointer.x=360+p.aim*720/16.15;game.ctx.pointer.down=true}
   game.step(1/60,false)
  }game.ctx.pointer.down=false;tick(50)}""")
 assert ev("game.stage.mode==='results'&&game.s.show.reel&&game.s.show.popcornWins===1"),ev('game.s.show')
 tap(475,960,25)
 assert ev("game.world.near?.id==='smith'||game.mode==='smith'"),ev('[game.world.near?.id,game.mode]')
 if ev('!!game.mode'):ev("tick(20,'Escape')")
 print('Popcorn Jam passed steering, reward and travel to Gus.',flush=True)
 enter('diner')
 tap(360,1388,20)
 rotate()
 for i in range(6):
  assert ev("game.stage.phase==='play'&&game.stage.ticket")==i
  for j in range(7):
   k=ev('game.stage.nextFood')
   if k is None:break
   tap(166+324*(k%2),1200+149*(k//2),13)
  assert ev("game.stage.phase==='served'")
  ev('tick(81)')
 assert ev("game.stage.phase==='result'&&game.s.diner.served===6&&game.s.diner.plays===1")
 leave()
 assert not errors,errors
 print('Crumbs’ Diner passed all six orders using the touch trays.',flush=True)
 b.close()
