"""Track renderer allocations across repeated trips to the flooded platform."""
from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate(Path('qa/bellRun.js').read_text())
 ev=p.evaluate
 ev("""()=>{
   run(3)
   window.mem=()=>{
     const r=g.renderer.info
     return [r.memory.geometries,r.memory.textures,r.programs.length,r.render.calls,r.render.triangles]
   }
 }""")
 samples=[]
 print('geometries, textures, programs, draws and triangles')
 for i in range(8):
  lake=ev("f(75,'KeyL',true);mem()")
  back=ev("f(3,'Escape',true);mem()")
  print(i+1,lake,back,flush=True)
  samples.append(back[:3])
 assert samples[1:]==[samples[1]]*7,samples
 assert not e,e
 b.close()
 print('PASS allocation counts stable after warm-up')
