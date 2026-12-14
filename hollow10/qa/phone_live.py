"""Touch the game under its normal animation clock, change orientation and reload."""
from mobile_view import *
with sync_playwright() as pw:
 b,p,errors=mobile(pw,live=True)
 assert not p.evaluate('!!window.game')
 def paint(n=2):
  p.evaluate('n=>new Promise(ok=>{function step(){if(--n<=0)ok();else requestAnimationFrame(step)}requestAnimationFrame(step)})',n)
 slot="JSON.parse(localStorage.getItem('smoove.hollow.county.5'))"
 def wait(q):p.wait_for_function(q,timeout=55000)
 def state():return p.evaluate(slot)
 paint(3)
 assert p.evaluate("document.body.classList.contains('hand')")
 p.touchscreen.tap(195,710);paint(7)
 assert state()['money']==80
 p.touchscreen.tap(325,765);paint(5)
 assert state()['fire']['book'][0]==1 and state()['money']==100,state()['fire']
 print('Real-time move in and touch net passed. Saved 100 scrip.',flush=True)
 p.set_viewport_size({'width':844,'height':390});wait("document.getElementById('hud').height===720")
 paint(2)
 p.set_viewport_size({'width':390,'height':844});wait("document.getElementById('hud').height===1558")
 paint(2);p.reload()
 wait("document.querySelector('#loading').style.display==='none'")
 paint(2);p.touchscreen.tap(195,710);paint(3)
 assert state()['money']==100 and state()['fire']['book'][0]==1
 p.touchscreen.tap(45,36);paint()
 with p.expect_download(timeout=30000) as d:p.touchscreen.tap(96,808)
 import json
 copy=json.loads(d.value.path().read_text())
 assert copy['version']==5 and copy['money']==100 and copy['fire']['book'][0]==1
 assert not errors,errors
 print('PASS normal animation clock, touch, rotation, reload, Continue and journal download without #qa.')
 b.close()
