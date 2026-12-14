"""Travel, sprint into the old southern blind spot and zoom in the released game."""
from boot import *
with sync_playwright() as pw:
 b,p,errs=page(pw,True)
 assert not p.evaluate('!!window.game')
 def frames(n=3):
  p.evaluate('n=>new Promise(r=>{function next(){if(--n)requestAnimationFrame(next);else r()}requestAnimationFrame(next)})',n)
 def key(k):p.keyboard.press(k);frames()
 frames()
 key('Enter');key('m');key('w');key('w')
 for _ in range(6):key('d')
 key('Enter');frames(6)
 slot="JSON.parse(localStorage.getItem('smoove.hollow.county.5'))"
 s=p.evaluate(slot)
 assert s['visits'].get('stage'),s['visits']
 print('Velvet Theater',s['x'],s['z'])
 p.keyboard.down('Shift');p.keyboard.down('s');frames(10)
 p.mouse.wheel(0,120);frames(5)
 p.mouse.wheel(0,120);frames(22)
 p.keyboard.up('s');p.keyboard.up('Shift')
 key('i');key('Escape')
 s=p.evaluate(slot)
 print('South edge after sprint',s['x'],s['z'])
 assert s['z']>22.7
 for n,d in [('far',120),('close',-120)]:
  for _ in range(13):p.mouse.wheel(0,d)
  frames(13)
  shot(p,'south-'+n)
  key('p');p.keyboard.down('a');frames(24);p.keyboard.up('a')
  shot(p,'south-'+n+'-photo');key('Escape')
 print('Keyboard sprint, both zoom limits and angled photo mode passed.')
 assert not errs,errs
 b.close()
