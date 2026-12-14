"""Play the last echo via the published game. Record each third simulation frame."""
from boot import *
import base64,json
out=Path('qa/bellframes')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate(Path('qa/bellRun.js').read_text())
 p.evaluate("""()=>{
  run(2);dig(8)
  const canvas=document.createElement('canvas')
  canvas.width=1280;canvas.height=720
  const C=canvas.getContext('2d')
  window.eventList=[]
  let frame=0
  c.tone=(...args)=>eventList.push([frame,'tone',...args])
  let boat=-1,first=-1
  g.hold('KeyD');g.hold('Space')
  window.shoot=draw=>{
   if(first<0&&m().bell.cuts===9){first=frame;g.reset();boat=first+27;eventList.push([boat,'greet'])}
   if(frame>65&&boat<0)throw Error('seam')
   const a=frame-boat
   if(boat>=0){
    if(!a)g.hit('KeyL')
    const line=[0,2,1,2,3]
    for(let j=0;j<5;j++){
     if(a===Math.floor((.53+.72*j)*20))eventList.push([frame,'strike',line[j]])
     const step=a-94-12*j
     if(step===-5)steer(line[j])
     if(step===0){
      g.hit('Space');eventList.push([frame,'strike',line[j]])
      if(j===4)eventList.push([frame,'solved',3],[frame,'breach'])
     }
    }
   }
   f(3,'',draw)
   if(boat>=0&&a>144)check(w().mode==='festival','final note')
   let data=''
   if(draw){
    C.drawImage(g.renderer.domElement,0,0,1280,720);C.drawImage(document.getElementById('hud'),0,0)
    data=canvas.toDataURL('image/jpeg',.963).split(',')[1]
   }
   frame++
   return [data,boat>=0&&a>=251]
  }
 }""")
 n=0;start=time.time()
 while True:
  im,end=p.evaluate("shoot",'--test' not in sys.argv)
  if im:(out/f'{n:04d}.jpg').write_bytes(base64.b64decode(im))
  n+=1
  if n%25==0:print(n,round(time.time()-start,1),flush=True)
  if end:break
 assert not e,e
 result=dict(frames=n,events=p.evaluate('eventList'))
 print(result)
 (out/'track.json').write_text(json.dumps(result))
 b.close()
