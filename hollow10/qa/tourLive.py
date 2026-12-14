"""Smoke test the production requestAnimationFrame path, with no game test API."""
from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw,True)
 p.set_default_timeout(120000)
 def frames(n):
  p.evaluate("n=>new Promise(r=>{const step=()=>--n?requestAnimationFrame(step):r(true);requestAnimationFrame(step)})",n)
 def play(key,n):
  p.keyboard.press(key);frames(n)
 def journal():
  return p.evaluate("JSON.parse(localStorage.getItem('smoove.hollow.county.5'))")
 frames(3)
 assert not journal() and p.evaluate('typeof game==="undefined"')
 play("t",4)
 p.screenshot(path='qa/livePicker10.png')
 play('Enter',16)
 p.keyboard.down('w');p.keyboard.down('Space')
 frames(32)
 p.keyboard.up('Space');p.keyboard.up('w')
 p.screenshot(path='qa/liveMine10.png')
 play('Escape',13)
 assert not journal()
 p.screenshot(path='qa/liveReturn10.png')
 play('Escape',12)
 play('Enter',15)
 assert journal()['day']==1 and not journal()['mine']
 print('PASS uninstrumented title, tour, mining, exit, new game journal')
 p.goto(url+'#tour');p.reload()
 p.wait_for_function("document.querySelector('#loading').style.display==='none'")
 frames(6)
 assert p.evaluate('typeof game==="undefined"')
 old=journal()
 p.mouse.click(116,192)
 frames(14)
 p.screenshot(path='qa/liveMouse10.png')
 play('Escape',12)
 assert old==journal()
 assert not e,e
 print('PASS direct #tour, mouse, no changes to existing save')
 b.close()
