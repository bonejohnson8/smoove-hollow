"""Launch all three activities via county map and capture at 20fps."""
from boot import *
import base64,json
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.set_default_timeout(90000)
 start=time.time()
 for name in ['fish','pin','race']:
  out=Path('qa/shots10')/name
  out.mkdir(parents=True,exist_ok=True)
  p.evaluate(Path('qa/arcadeReel.js').read_text(),name)
  for i in range(80):
   render='--test' not in sys.argv
   data=p.evaluate('arcadeFrame',[i,render])
   if data:(out/f'{i:04d}.jpg').write_bytes(base64.b64decode(data))
   if render and i%20==0:print(name,i,round(time.time()-start,2),flush=True)
  log=p.evaluate('arcadeLog()')
  print(name,log[::10],log[-1],flush=True)
  if render:(out/'timeline.json').write_text(json.dumps(log))
  assert not e,e
 b.close()
