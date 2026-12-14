"""Capture the release game at a fixed timestep, with a scripted route and game score."""
from mobile_view import *
import base64,subprocess
hand='--desktop' not in sys.argv
plan='--plan' in sys.argv
dest=Path('qa/hand' if hand else 'qa/wide');dest.mkdir(exist_ok=True)
clips=[('welcome',36),('porch',42),('guide',44),('map',28),('mine',38),('amber',46),('fish',34),('pin',32),('flight',140)]
with sync_playwright() as pw:
 b,p,e=mobile(pw,396,792) if hand else page(pw)
 p.evaluate("""hand=>{
  const g=game,s=g.s,w=g.world,ctx=g.ctx,gl=g.renderer.domElement,ui=document.getElementById('hud')
  const frame=document.createElement('canvas'),c=frame.getContext('2d')
  const W=frame.width=hand?720:1136,H=frame.height=hand?1440:639
  function wait(n,key){if(key)g.hit(key);for(let j=0;j<n;j++)g.step(1/60,false)}
  function aim(id){
   for(let j=0;j<110&&w.net.target?.id!==id;j++){
    let a=w.net.spots.find(p=>p.id===id),x=a.x-s.x,z=a.z-s.z
    if(Math.abs(x)>.17)g.hit(x>0?'KeyD':'KeyA')
    if(Math.abs(z)>.17)g.hit(z>0?'KeyS':'KeyW')
    wait(1)
   }
  }
  window.cut=k=>{
   g.reset()
   if(k==='welcome')wait(72)
   if(k==='porch'){ctx.start();wait(180);w.setZoom(-.05);aim(0)}
   if(k==='guide')wait(13,'KeyG')
   if(k==='dusk'){wait(28,'Space');aim(3);g.hold('KeyA');wait(8);g.up('KeyA')}
   if(k==='map'){wait(3,'Escape');ctx.open('map',2)}
   if(k==='mine'){ctx.choose();w.warp('mine');wait(24);wait(36,'Space');g.hold('Space')}
   if(k==='amber')wait(15,'KeyR')
   if(k==='fish'){wait(2,'Escape');wait(3,'Escape');ctx.enter('fish');wait(103)}
   if(k==='pin'){wait(2,'Escape');ctx.enter('pinball');wait(34);wait(18,'Space')}
   if(k==='flight'){wait(2,'Escape');if(g.mode)wait(2,'Escape');wait(20,'KeyL')}
   return [g.mode,g.stage?.amber?.mode,w.net.target?.id,s.hour,s.fire.book.slice(0,4)]
  }
  window.grab=([name,j,draw])=>{
   for(let f=0;f<3;f++){
    let i=j*3+f
    if((name==='porch'||name==='dusk')&&i===39)g.hit('KeyB')
    if(name==='porch'&&i===79)w.setZoom(.08,true)
    if(name==='guide'&&[30,55,78].includes(i))g.hit('KeyD')
    if(name==='fish'&&i===36)g.hit('Space')
    if(name==='pin'&&i%30===6)g.hit('Space')
    if(name==='amber'&&i<100){
     if(i%20===2)g.hit('KeyR')
     if(i%20===10)g.hit('Space')
    }
    if(name==='flight'){
     if(i===45)g.hit('Space')
     const r=g.stage.run,b=r.next
     if(b)for(let [q,hi,lo] of [['x','KeyD','KeyA'],['y','KeyW','KeyS']]){
      let delta=b[q]-r[q]-r['v'+q]*.12
      if(Math.abs(delta)>.27)g.hit(delta>0?hi:lo)
     }
    }
    g.step(1/60,draw&&f===2)
   }
   if(!draw)return
   let top=H*(parseFloat(gl.style.top)||0)/100,h=H*(parseFloat(gl.style.height)||100)/100
   c.fillStyle='#1c2138';c.fillRect(0,0,W,H)
   c.drawImage(gl,0,top,W,h);c.drawImage(ui,0,0,W,H)
   return frame.toDataURL('image/jpeg',.963).split(',')[1]
  }
 }""",hand)
 n=0
 for k,d in clips:
  print(k,n,p.evaluate('cut',k),flush=True)
  for j in range(d):
   pic=p.evaluate('grab',[k,j,not plan or j in [0,d//2,d-1]])
   if pic:(dest/('%04d.jpg'%n)).write_bytes(base64.b64decode(pic))
   n+=1
  print('end',p.evaluate('[game.mode,game.stage?.amber?.mode,game.stage?.run?.score,game.stage?.mode,game.world.catchNote?.id]'),flush=True)
 assert not e
 b.close()
if not plan:
 out='../Cinder-Vale-'+('Mobile' if hand else 'Gameplay')+'.mp4'
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','20','-i',str(dest/'%04d.jpg'),'-i','qa/music-firefly.wav','-i','qa/music-flight.wav','-filter_complex','[1:a]atrim=0:15.35,asetpts=PTS-STARTPTS[a];[2:a]atrim=0:7.35,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=0.7,volume=1.8,afade=t=out:st=21.3:d=0.7[aud]','-map','0:v','-map','[aud]','-vf','scale='+('720:1440' if hand else '1280:720')+':flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','17','-preset','fast','-threads','6','-c:a','aac','-ar','48000','-b:a','168k','-t','22','-movflags','+faststart',out],check=True)
