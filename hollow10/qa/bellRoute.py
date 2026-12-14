"""Run following python host.py. Add --shots to capture the phone and desktop."""
from mobile_view import *
driver=Path('qa/bellRun.js').read_text()
setup=Path('qa/gamepad.py').read_text().split('setup="""')[1].split('"""')[0]
def snap(p,name):
 if '--shots' in sys.argv:
  p.evaluate("f(1,'',true)")
  p.screenshot(path='qa/bell-'+name+'.png')
with sync_playwright() as pw:
 b,p,e=page(pw)
 ev=p.evaluate
 ev(driver)
 ev("run(3,true)")
 print('PASS three stages, wrong note, abort and retry, lift, capacity, haul, music')
 snap(p,'haul')
 ev("f(110,'KeyL')")
 snap(p,'whale')
 ev("""()=>{
  f(300,'KeyR');play();f(20,'Escape');check(g.stage.phone.capacity===22,'duplicate')
  const coal=g.s.coal+m().bag.coal
  f(30,'Escape');check(g.s.coal===coal&&!m().bag.coal,'bank')
 }""")
 state=ev('g.s.mine')
 p.reload();p.wait_for_function('!!window.game')
 ev(driver)
 assert ev("m()")==state
 ev("enter();check(g.stage.phone.capacity===22,'reload')")
 assert not e,e
 print('PASS earned journal survived replay, exit, banking, reload, re-entry')
 b.close()
 b,p,e=page(pw)
 ev=p.evaluate
 ev(driver);ev('enter();dig(3)')
 ev(setup)
 ev("""()=>{
  press([],5);tap(3,190);eq(w()?.mode,'answer','pad enter')
  tap(2);eq(w().mode,'listen','pad replay');press([],200)
  tap(0);tap(15);tap(15);tap(0);tap(14);tap(0,80)
  eq(w().mode,'won','stick selection');tap(1,20)
  eq(g.stage.phone.capacity,18,'pad back')
 }""")
 print('PASS Standard Gamepad Y / X / A / B and D-pad')
 assert not e,e
 b.close()
 b,p,e=mobile(pw,390,844)
 ev=p.evaluate;ev(driver)
 ev("enter();dig(9)")
 H=ev('game.ctx.phoneH')
 def touch(x,y,wait=4):
  p.touchscreen.tap(round(x*390/720),round(y*844/H))
  ev("f("+str(wait)+",'',true)")
 ev("f(1,'',true)") # Build the touch regions even without screenshots.
 snap(p,'mine')
 touch(360,245,90)
 assert ev("w()?.mode")== 'listen'
 snap(p,'listen')
 muted=ev("g.s.muted")
 touch(654,66);assert ev("g.s.muted")!=muted
 touch(654,66);assert ev("g.s.muted")==muted
 for j in range(3):
  ev("f(300,'',true)")
  assert ev("w().mode")=="answer"
  if not j:
   touch(360,H-50)
   assert ev('w().mode')=='listen'
   ev("f(260,'',true)")
  for i in ev('w().notes'):
   touch(*ev("w().targets["+str(i)+"]"),14)
  assert ev('m().bell.songs')==j+1
  ev("f(95,'',true)")
  if j<2: touch(360,H-93)
 snap(p,'phone')
 touch(528,H-93,32)
 assert ev('!w()&&g.stage.phone.capacity===22')
 assert not e,e
 print('PASS phone touch, nine cuts in first gallery, mute, replay, chained echoes, finish and return')
 b.close()
