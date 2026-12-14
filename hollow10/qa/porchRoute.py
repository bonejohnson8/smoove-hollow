"""Earn the live station, play the event, check carryover and replay on three inputs."""
from mobile_view import *
driver=Path('qa/porchRun.js').read_text()
air=Path('qa/airRoute.js').read_text()
pad=Path('qa/gamepad.py').read_text().split('setup="""')[1].split('"""')[0]
def snap(p,name):
 if '--shots' in sys.argv:
  p.evaluate("f(2,'',true)")
  p.screenshot(path='qa/porch-'+name+'.png')
with sync_playwright() as pw:
 b,p,e=page(pw)
 ev=p.evaluate;ev(air);ev(driver)
 ev("""()=>{
  c.enter('porch');check(!g.mode&&!s.porch,'locked')
  air();porch();answer(0,true);f(20,'Escape')
  check(g.world.near?.id==='home','door clear')
  check(s.porch.mask===1&&s.porch.replies===1,'first answer')
 }""")
 before=ev('s.money')
 p.reload();p.wait_for_function('!!window.game');ev(driver)
 ev("""()=>{
   check(s.porch.mask===1,'reload');f(40,'Space')
   g.hold('KeyD');f(22);g.reset();f(4);check(g.world.near?.id==='porch','radio by door')
   f(25,'Space');check(g.stage.index===1,'resume')
   answer(1);answer(2,true)
   f(30,'Space');f(24,'Escape')
   check(!s.porch.shows,'partial set')
   porch();dance();f(45,'Space')
   check(s.porch.shows===1&&s.porch.best===8&&s.porch.replies===5,'first set')
 }""")
 assert ev('s.money')==before+88
 snap(p,'home')
 print('PASS locked before premiere, fresh campaign, partial invitation, reload, cabin radio, aborted set, 8 claps and 88 scrip')
 ev("""()=>{
   for(let stop of ['home','shop','fish','station']){
    f(1,'KeyM')
    for(let i=0;i<g.sites.length&&g.sites[c.modal.i].id!==stop;i++)f(1,'KeyD')
    f(45,'Space')
    check(g.world.near?.id===stop,'arrival '+stop)
    check(g.world.scene.getObjectByName('Porchlight '+stop)?.parent.visible,'radio '+stop)
   }
   f(2,'KeyR');f(2,'KeyD');f(25,'Space')
   check(g.world.near.id==='mine','request')
   f(24,'Space')
   for(let i=0;i<1300&&s.mine.bag.coal<3;i++){g.hit('KeyW');g.hit('Space');if(i>500)g.hit('KeyD');f()}
   f(30,'Escape')
   check(s.broadcast.letters===1,'paid caller')
 }""")
 assert ev('s.money')==before+88+80
 print('PASS all four radios, unobstructed arrivals, first restored-station request paid 80')
 ev(pad)
 ev("""()=>{
   press([],6);tap(9);tap(15);tap(12);tap(12);tap(0,36)
   eq(g.mode,'porch','gamepad entry')
   tap(0,18);tap(9);let age=g.stage.age;press([],50)
   eq(age,g.stage.age,'pause')
   tap(0);press([],420);eq(g.stage.mode,'finish','pad set')
   tap(14);tap(0);eq(g.stage.mode,'ready','retry')
   tap(1,28);eq(g.mode,'','leave')
   eq(c.music.position().id,'disc7','pinned track')
 }""")
 assert ev('s.money')==before+88+80
 assert ev('s.porch.shows===2&&s.porch.best===8')
 print('PASS simulated Standard Gamepad, pause, retry, no repeat reward, pinned track')
 ev('noPad()')
 ev("""()=>{
  f(1,'KeyM')
  for(let i=0;i<g.sites.length&&c.modal.i!==3;i++)f(1,'KeyD')
  f(30,'Space')
  for(let i=0;i<85&&g.world.near?.id!=='bear';i++){
   let a=g.world.folk[3].n.position
   if(Math.abs(a.x-s.x)>.1)g.hit(a.x>s.x?'KeyD':'KeyA')
   if(Math.abs(a.z-s.z)>.1)g.hit(a.z>s.z?'KeyS':'KeyW')
   f()
  }
  check(g.world.near?.id==='bear','found Lou')
  f(15,'Space');check(c.modal?.text.includes('boats'),'remembered first choice')
 }""")
 print('PASS walked to Old Lou, matching post-show dialogue',ev('c.modal.text'))
 snap(p,'lou')
 assert not e,e
 b.close()
 b,p,e=mobile(pw,390,844)
 ev=p.evaluate;ev(air);ev(driver)
 ev("air();f(160,'',true)")
 def touch(x,y,n=4):
  p.touchscreen.tap(x,y);ev("f("+str(n)+",'',true)")
 touch(245,37);touch(290,83)
 assert ev('c.radioOpen')
 snap(p,'menu')
 touch(182,768,40)
 assert ev("g.mode==='porch'")
 snap(p,'ask')
 muted=ev('s.muted')
 touch(355,36);assert ev('s.muted')!=muted
 touch(355,36);assert ev('s.muted')==muted
 for i in range(3):
  touch(102 if i==0 else 285,777,22)
  assert ev("g.stage.mode==='reply'")
  touch(190,777,24)
 assert ev('s.porch.replies===6')
 snap(p,'ready')
 touch(186,777,72)
 for i in range(8):touch(195,777,36)
 ev("f(60,'',true)")
 assert ev('s.porch.best===8&&s.porch.shows===1')
 snap(p,'finish')
 touch(286,777,28)
 assert ev("!g.mode")
 assert not e,e
 print('PASS 390 × 844 phone, touch radio, mute, full conversation and all eight claps')
 b.close()
