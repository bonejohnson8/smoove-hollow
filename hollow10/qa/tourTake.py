"""Record the release title, arrival and lantern flight under scripted controls."""
from boot import *
import base64
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate("""()=>{
 const g=game,ui=document.querySelector('#hud'),canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=720
 const c=canvas.getContext('2d')
 window.capture=([kind,i])=>{
  if(!i&&kind==='flight'){g.hit('KeyL');for(let j=0;j<46;j++)g.step(1/60,false);g.hit('Space')}
  if(!i&&kind==='walk'){g.hit('Space');for(let j=0;j<27;j++)g.step(1/60,false)}
  for(let j=0;j<3;j++){
   if(kind==='flight'){
    const r=g.stage.run,b=r.next
    if(b)for(const [axis,hi,lo] of [['x','KeyD','KeyA'],['y','KeyW','KeyS']]){
     let d=b[axis]-r[axis]-r['v'+axis]*.12
     if(Math.abs(d)>.27)g.hit(d>0?hi:lo)
    }
   }
   if(kind==='walk'){
    if(i===5&&!j)g.hit('KeyB')
    if(i>27)g.hit('KeyD')
   }
   g.step(1/60,j===2)
  }
  c.drawImage(g.renderer.domElement,0,0);c.drawImage(ui,0,0)
  return canvas.toDataURL('image/jpeg',.958).split(',')[1]
 }
}""")
 for name in sys.argv[1:] or ['title','walk','flight']:
  out=Path('qa/shots10')/name;out.mkdir(exist_ok=True,parents=True)
  for i in range(dict(title=95,walk=55,flight=110)[name]):
   (out/f'{i:04d}.jpg').write_bytes(base64.b64decode(p.evaluate('capture',[name,i])))
  print(name,p.evaluate('[game.mode,game.s.money,game.stage?.run?.score]'),flush=True)
 assert not e,e
 b.close()
