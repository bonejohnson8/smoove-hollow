"""Start and leave the bundled screening before decode and after playback."""
from boot import *
with sync_playwright() as pw:
 b,p,errs=page(pw)
 p.on('crash',lambda _:print('Renderer crashed',flush=True))
 p.evaluate("""()=>{
  game.renderer.setSize(640,360,false)
  window.stepKey=(k,n=1,draw=true)=>{
   if(k)game.hit(k)
   for(let i=0;i<n;i++)game.step(1/60,draw&&i===n-1)
   return game.stage?.mode||game.mode
  }
 }""")
 for i in range(20):
  assert p.evaluate("stepKey('KeyC',28)")=='lobby'
  assert p.evaluate("stepKey('KeyD');stepKey('Space')")=='movie'
  if i%3==2:p.wait_for_function("game.stage.video?.currentTime>.15")
  if i%3==1:p.wait_for_timeout(16)
  assert p.evaluate("stepKey('Escape',24)")=='lobby'
  assert p.evaluate("stepKey('Escape',28)")=='' 
  p.evaluate("game.s.x=290;game.s.z=23.12;game.world.warp();stepKey('KeyI',28)")
  with p.expect_download() as dl:p.mouse.click(882,590)
  print('Exit',i+1,dl.value.suggested_filename,flush=True)
  p.evaluate("stepKey('Escape',3)")
 assert not errs,errs
 b.close()
