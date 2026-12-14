"""Tap through a first calibration in portrait. On a post-festival test
fixture, check all seven callers and inject only the activity counters to
isolate predicates and duplicate-claim behavior from the full campaign test.
"""
from mobile_view import *
import json
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 ev=p.evaluate
 p.set_default_timeout(90000)
 def tap(x,y,wait=2):
  p.touchscreen.tap(round(x*390/720),round(y*390/720))
  ev('tick('+str(wait)+')')
 def snap(name):
  if '--shots' in sys.argv:p.screenshot(path='/tmp/request-'+name+'.png')
 h=ev('tick(12)[4]')
 tap(508,62)
 assert ev('game.ctx.radioOpen')
 tap(120,798)
 assert ev("game.s.broadcast.mode==='pin'&&game.ctx.music.position().id==='disc1'")
 tap(120,h-68)
 assert ev("game.s.broadcast.mode==='zone'&&game.ctx.music.position().id==='disc6'")
 tap(511,150)
 snap('missions')
 tap(330,766,45)
 assert ev("!game.ctx.radioOpen&&game.world.near?.id==='vinyl'")
 tap(528,h-145,30)
 assert ev("game.mode==='vinyl'")
 tap(348,461)
 assert ev("game.stage.dial.hits===0")
 for n in range(3):
  ev("""()=>{
   const g=game
   for(let j=0;j<330;j++){
    let a=g.stage.dial,d=a.angle-a.target
    if(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.08)break
    g.step(1/60,false)
   }
   tick(1)
  }""")
  tap(348,450)
  assert ev('game.stage.dial.hits')==n+1
 snap('master')
 tap(63,66,29)
 assert ev("game.s.broadcast.mask===1&&game.s.money===100&&!game.mode")
 print('PASS portrait radio, pinned selection, auto, travel, missed cue, three hits on disc and exit.',flush=True)
 # Exercise the same request logic with quick activity fixtures.
 ev('Object.assign(game.s.broadcast,{mask:7,live:true});tick(2)')
 for day,(name,spot,track,finish) in enumerate([
  ('Mr Peck','mine',7,'s.coal+=3'),('Mabel','diner',2,'s.diner.served+=2'),
  ('Old Lou','fish',3,'s.fish.total=(s.fish.total||0)+1'),('Red','cart',1,'s.cart.plays++'),
  ('Clover','glide',5,'s.broadcast.glide.wins=(s.broadcast.glide.wins||0)+1'),('Wally','golf',4,'s.golf.holes++'),
  ('Crumbs','vinyl',0,'s.broadcast.vinyl.wins++')],1):
  money=ev('game.s.money')
  if day>1:ev('game.ctx.elapse(24);tick(2)')
  tap(455,67)
  tap(535,154)
  if day==1:snap('before')
  tap(330,780,37)
  assert ev('[game.s.day,game.ctx.goal()[1],game.s.broadcast.disc,game.world.near?.id]')==[day,spot,track,spot],name
  tap(511,h-145,7)
  assert ev('game.mode')==spot,(name,ev('game.mode'))
  ev('game.ctx.exit();tick(18)')
  assert ev('game.s.money')==money
  for n in range(2):
   ev("tick(6,'Space')")
   assert ev("game.mode")==spot
   ev('()=>{const s=game.s;'+finish+';game.ctx.exit();tick(22)}')
   assert ev('[game.s.money,game.s.broadcast.day,game.s.broadcast.letters]')==[money+60,day,day],(name,n,ev('[game.s.money,game.s.broadcast]'))
  if day==1:
   tap(455,66);tap(535,154);snap('after')
   tap(650,60,6)
  print(name,'PASS incomplete, paid once, no duplicate',flush=True)
 assert not e,e
 b.close()
