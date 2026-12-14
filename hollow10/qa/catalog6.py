"""Open all independent activities on the current build and save a contact sheet."""
from mobile_view import *
import base64,io
from PIL import ImageDraw
keys=['guide','flight','cinema','smith','popcorn','golf','pinball','freight','rescue','stage','clock','foundry','cart','diner','hall','market','wheel','mine','fish','coast','race','bowl','grove','fair','museum','home','vale']
with sync_playwright() as pw:
 b,p,e=page(pw)
 dest=Path('qa/catalog');dest.mkdir(exist_ok=True)
 sheet=Image.new('RGB',(1200,244*9),'#252136');p.evaluate('game.ctx.start();game.s.projects.wheel=true;game.s.projects.bath=true')
 for i,k in enumerate(keys):
  d=p.evaluate("""k=>{
   const g=game
   for(let j=0;g.stage&&j<4;j++){g.hit('Escape');g.step(.016,false)}
   g.ctx.enter(k)
   for(let j=0;j<32;j++)g.step(.033,j===31)
   const canvas=document.createElement('canvas')
   canvas.width=1280;canvas.height=720
   const c=canvas.getContext('2d')
   c.drawImage(g.renderer.domElement,0,0,1280,720);c.drawImage(document.getElementById('hud'),0,0,1280,720)
   return [g.mode,canvas.toDataURL('image/jpeg',.94).split(',')[1]]
  }""",k)
  print(k,d[0],flush=True)
  out=dest/(k+'.jpg');out.write_bytes(base64.b64decode(d[1]))
  im=Image.open(out);im.thumbnail((398,225));sheet.paste(im,(400*(i%3),244*(i//3)))
  ImageDraw.Draw(sheet).text((400*(i%3)+4,244*(i//3)+226),d[0])
  if i%3==2:sheet.save(dest/'all.jpg',quality=90)
  assert k==d[0],d[0]
 assert not e
 b.close()
