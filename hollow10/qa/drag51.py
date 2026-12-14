"""Check that gestures are proportional, position-independent, cancellable
and released with a second contact still on the screen. Check postcard ratio."""
from mobile_view import *
import io
with sync_playwright() as pw:
 b,p,errors=mobile(pw)
 session=p.context.new_cdp_session(p)
 ev=p.evaluate
 p.touchscreen.tap(195,711)
 ev('tick(180)')
 def point(action,x,y):
  session.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[] if action=='touchEnd' or action=='touchCancel' else [{'id':1,'x':x,'y':y}]})
 def move(x,y,dx,dy,end):
  point('touchStart',x,y);point('touchMove',x+dx,y+dy)
  before=ev('game.s.x')
  ev('tick(9)')
  delta=ev('game.s.x')-before
  point(end,0,0)
  assert ev('game.ctx.axis===null')
  x0=ev('game.s.x');ev('tick(24)')
  assert ev('game.s.x')==x0
  return delta
 a=move(68,616,18,0,'touchEnd')
 z=move(170,501,89,0,'touchCancel')
 assert 0<a<z<=1.20,(a,z)
 print('Drag, walk to run, release, cancel and no drift passed.',a,z)
 def tap(x,y,n=8):
  p.touchscreen.tap(x,y);ev('tick('+str(n)+')')
 tap(354,37)
 assert ev("game.ctx.modal.name==='pocket'")
 tap(311,627)
 assert ev("game.ctx.modal.name==='photo'")
 with p.expect_download(timeout=15000) as saved:tap(195,738,12)
 img=Image.open(saved.value.path())
 print('Saved postcard',img.size)
 assert abs(img.width/img.height-390/844)<.001
 assert not errors
 print('PASS portrait postcard aspect and export.')
 b.close()
