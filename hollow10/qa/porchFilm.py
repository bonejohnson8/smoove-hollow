"""Capture the restored-station event in the rebuilt, playable game."""
from boot import *
import json,base64
out=Path('qa/porchFrames')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b,p,e=page(pw)
 for name in ['airRoute','porchRun']:p.evaluate(Path('qa/'+name+'.js').read_text())
 p.evaluate("""()=>{
  air();porch()
  const dst=document.createElement('canvas'),d=dst.getContext('2d')
  dst.width=1280;dst.height=720
  window.cues=[]
  window.capture=([i,render])=>{
   let key=''
   const before=g.stage.mode,mask=s.porch.mask
   if([38,134,230].includes(i))key='KeyD'
   if([54,98,150,194,246,290,343].includes(i))key='Space'
   if(before==='dance'&&i>=367&&i<=451&&(i-367)%12===0)key='Space'
   const prev=g.stage.score
   f(3,key,render)
   if(before!==g.stage.mode||prev!==g.stage.score||!i)cues.push([i,g.stage.mode,s.porch.mask,s.porch.replies,g.stage.score])
   if(!render)return
   d.drawImage(g.renderer.domElement,0,0);d.drawImage(document.getElementById('hud'),0,0)
   return dst.toDataURL('image/jpeg',.96).split(',')[1]
  }
 }""")
 total=523
 capture='--test' not in sys.argv
 start=time.time()
 for i in range(total):
  data=p.evaluate('capture',[i,capture])
  if data:(out/f'{i:04d}.jpg').write_bytes(base64.b64decode(data))
  if i%50==0:print(i,round(time.time()-start,2),flush=True)
 assert p.evaluate("s.porch.shows===1&&s.porch.best===8&&s.porch.replies===7")
 assert not e,e
 cue=p.evaluate("cues")
 print(cue)
 (out/'track.json').write_text(json.dumps(dict(frames=total,events=cue)))
 b.close()
