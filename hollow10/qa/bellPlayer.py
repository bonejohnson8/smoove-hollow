"""Navigate the ordinary release without the QA interface or a simulated clock."""
from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw,True)
 assert not p.evaluate('!!window.game')
 def wait(n):
  p.evaluate("""n=>new Promise(ok=>{function go(){if(--n<1)return ok();requestAnimationFrame(go)}requestAnimationFrame(go)})""",n)
 def key(k,n=3):
  p.keyboard.press(k);wait(n)
 slot="JSON.parse(localStorage.getItem('smoove.hollow.county.5'))"
 def state(q):
  p.wait_for_function("()=>{const s="+slot+";return s&&("+q+")}",polling=150,timeout=85000)
 key('Enter',10);key('m');key('ArrowRight');key('ArrowRight');key('Enter',11)
 state('s.visits.mine')
 key('Space',8)
 state('s.mine.bag')
 print('PASS release clock, keys to Mine No. 1')
 p.keyboard.down('w');p.keyboard.down('Space')
 state('s.mine.bell.cuts>=3')
 p.keyboard.up('w');p.keyboard.up('Space')
 wait(4);key('l',5)
 p.wait_for_timeout(3000);wait(44)
 print('First three seams',p.evaluate(slot+'.mine.bell'))
 p.mouse.click(247,484);wait(3)
 key('ArrowRight');key('ArrowRight');key('Space')
 key('ArrowLeft');key('Space')
 state('s.mine.bell.songs===1')
 key('Escape',8);key('Escape',7)
 state('s.coal>0&&s.mine.bag.coal===0')
 p.reload();p.wait_for_function("document.querySelector('#loading').style.display==='none'")
 key('Enter',8)
 state('s.mine.bell.songs===1&&s.coal>0')
 print('PASS release keyboard, direct bell click, banking and restart',p.evaluate(slot+'.mine.bell'))
 assert not e,e
 b.close()
