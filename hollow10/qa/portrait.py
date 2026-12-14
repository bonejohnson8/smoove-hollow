"""Use a fresh profile with actual touch events and a deterministic frame clock.
Check phone layout changes, controls, journal display, travel, two-finger inputs,
collecting, reward persistence and usable screens across orientation changes.
"""
from mobile_view import *
with sync_playwright() as pw:
 b,p,errors=mobile(pw)
 session=p.context.new_cdp_session(p)
 v=p.evaluate
 width=390
 def shot(name):
  if '--shots' in sys.argv:p.screenshot(path='/tmp/p51-'+name+'.png')
 def tick(n=2):
  return v('tick('+str(n)+')')
 def tap(x,y,n=3):
  p.touchscreen.tap(round(x*width/720),round(y*width/720))
  return tick(n)
 def resize(w,h):
  global width
  width=w
  p.set_viewport_size({'width':w,'height':h})
  tick()
  size=v('''()=>{const a=document.querySelector('main').getBoundingClientRect(),g=game;return [g.ctx.portrait,g.ctx.phoneH,a.width,a.height,g.mode,g.stage?.amber?.pieces,g.s.money]}''')
  assert size[0]==(w<h),size
  if w<h:
   assert abs(size[2]-w)<1 and abs(size[3]-h)<1 and size[1]==round(720*h/w),size
  print(w,h,size)
  return size
 def fingers(*pairs):
  session.send("Input.dispatchTouchEvent",{"type":'touchStart' if pairs else 'touchEnd',"touchPoints":[{'x':round(x*width/720),'y':round(y*width/720),'id':i+1} for i,(x,y) in enumerate(pairs)]})
 tick(18)
 H=v('game.ctx.phoneH')
 assert tap(360,H-248,180)[:2]==['',None]
 tap(600,H-145,24)
 assert v('game.s.fire.book[0]===1&&game.s.money===100')
 assert tap(655,68)[1]=='pocket'
 shot('pocket')
 assert tap(360,H-402,19)[0]=='guide'
 tap(600,919)
 assert v('game.stage.selected===3')
 shot('wish')
 resize(768,1024);shot('ipad')
 resize(844,390);shot('land')
 assert v('game.stage.selected===3')
 resize(390,844);tap(66,68,36)
 assert tap(95,68)[1]=='journal'
 shot('journal')
 tap(134,347);shot('stamps')
 assert v('game.ctx.modal.stamps')
 assert tap(180,H-171)[1]=='neighbors'
 shot('neighbors')
 assert tap(66,68)[1] is None
 assert tap(554,68)[1]=='map'
 tap(606,582)
 assert v('game.ctx.modal.i===2')
 shot('map')
 tap(350,H-81,30)
 assert v("game.world.near.id==='mine'")
 assert tap(600,H-145,24)[0]=='mine'
 shot('mine')
 fingers((143,H-232),(577,H-155));tick(102)
 assert v("game.ctx.held('KeyW')&&game.ctx.held('Space')")
 fingers();tick(8)
 assert v("!game.ctx.held('KeyW')&&!game.ctx.held('Space')&&game.s.mine.bag.coal>0")
 haul=v('game.s.mine.bag.coal')
 print("Two-finger walk and dig, coal =",haul)
 tap(590,161,20)
 assert v("game.stage.amber.mode==='play'")
 for i in range(5):
  tap(450,H-84)
  x,y=v('game.stage.amber.phoneCell(game.stage.amber.selected)')
  tap(x,y,24)
  assert v('game.stage.amber.pieces')==i+1
  if i==1:
   resize(375,667);shot('375')
   assert resize(844,390)[5]==2;shot('wideamber')
   assert resize(390,844)[5]==2
 assert v('game.s.fire.amber.wins===1&&game.s.money===160')
 print('Full amber puzzle solved across rotation, 160 scrip')
 tap(360,H-84,26)
 assert v("game.mode==='mine'&&!game.stage.amber")
 tap(66,68,22)
 assert v("game.mode===''")
 assert v("game.s.coal")==haul
 tap(554,68);tap(257,608)
 assert v('game.ctx.modal.i===1')
 tap(350,H-80,30);tap(600,H-145,12)
 assert v("game.ctx.modal?.name==='shop'")
 shot('shop')
 tap(208,500)
 assert v('game.s.pick===0&&game.ctx.modal.i===1')
 tap(360,H-80)
 assert v('game.s.pick===1&&game.s.money===85')
 tap(66,68,34)
 tap(655,68)
 assert tap(576,H-402,19)[1]=='photo'
 shot('cam')
 tap(135,H-196);assert v('game.ctx.modal.pose===1')
 tap(66,68,29)
 tap(554,68);tap(624,159);tap(360,H-80,35)
 assert v("game.world.near.id==='cinema'")
 tap(600,H-145,40);shot('cine')
 assert v("game.mode==='cinema'&&game.stage.mode==='lobby'")
 tap(330,1160,20)
 assert v("game.stage.mode==='movie'&&game.stage.source==='short'")
 p.wait_for_function('game.stage.video.readyState>=2')
 tick(40);shot('matinee');tap(360,H-88)
 assert v('game.stage.flat')
 resize(844,390)
 assert v("game.stage.flat&&game.stage.source==='short'")
 resize(390,844)
 tap(66,68);tap(66,68,24)
 assert v("game.mode===''")
 assert v("game.s.coal")==haul
 assert not errors,errors
 print('PASS portrait game, inventory, map, guide, cinema, activity and reward continuity.')
 b.close()
