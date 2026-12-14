"""Capture a few portrait UI states and combine with two frames of the phone run."""
from mobile_view import *
import base64
frame=Path('qa/valeHand')
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 p.evaluate("""()=>{const g=game
 let out=document.createElement('canvas'),c=out.getContext('2d')
 out.width=720;out.height=g.ctx.phoneH
 window.shot=()=>{
  c.drawImage(g.renderer.domElement,0,0,720,out.height)
  c.drawImage(document.getElementById('hud'),0,0)
  return out.toDataURL('image/png').split(',')[1]
 }
 }""")
 for name,expr in [('town',"tick(60,'Space')"),('map',"game.ctx.open('map',2);tick(25)"),('book',"game.ctx.close();tick(35,'KeyG')")]:
  p.evaluate(expr)
  (frame/(name+'.png')).write_bytes(base64.b64decode(p.evaluate('shot()')))
 assert not e
 b.close()
images=[Image.open(frame/x) for x in ['0020.jpg','town.png','map.png','0416.jpg']]
w,h=images[0].size
combined=Image.new('RGB',(w*4+12*3,h),'#211c35')
for i,im in enumerate(images):
 assert im.size==(w,h)
 combined.paste(im,(i*(w+12),0))
combined.save('../Hollow-Radio-Mobile.jpg',quality=94,subsampling=0)
print('Saved mobile gameplay strip',combined.size)
