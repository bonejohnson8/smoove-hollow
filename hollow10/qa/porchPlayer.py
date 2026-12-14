"""Earn restoration in the driver, then play a gig with the normal release clock."""
from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.set_default_timeout(90000)
 for script in ['airRoute','porchRun']:p.evaluate(Path('qa/'+script+'.js').read_text())
 p.evaluate("air();g.save()")
 money=p.evaluate('game.s.money')
 p.goto('about:blank');p.goto(url)
 p.wait_for_function("document.querySelector('#loading').style.display==='none'")
 assert not p.evaluate('!!window.game')
 slot="JSON.parse(localStorage.getItem('smoove.hollow.county.5'))"
 def key(k,n=3):
  p.keyboard.press(k)
  p.evaluate("""n=>new Promise(ok=>{function tick(){if(--n<=0)ok();else requestAnimationFrame(tick)}requestAnimationFrame(tick)})""",n)
 def wait(q):p.wait_for_function('()=>{const s='+slot+';return '+q+'}',polling=250)
 key('Enter',6);key('r');key('ArrowRight');key('ArrowUp');key('Enter',6)
 wait('!!s.porch')
 for i in range(3):
  key('ArrowRight')
  key('Space');wait('s.porch.mask==='+str((1<<(i+1))-1));key('Space')
 print('PASS release radio and three live invitations')
 key('Enter')
 wait('s.porch.shows===1');key('Escape',7)
 p.reload();p.wait_for_function("document.querySelector('#loading').style.display==='none'")
 key('Enter',5)
 saved=p.evaluate(slot)
 assert saved['money']==money+88 and saved['porch']==dict(shows=1,replies=7,best=0,mask=7)
 assert not e,e
 print('PASS unassisted performance, reward, exit, reload and Continue with clock running')
 b.close()
