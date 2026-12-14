"""Scripted real-time camera tour. Each cut starts in a prepared position."""
from boot import *
import base64, subprocess
dest=Path('qa/walk');dest.mkdir(exist_ok=True)
clips=[('south',68),('bridge',76),('station',61),('ratball',55),('portrait',58)]
test='--plan' in sys.argv
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate("""()=>{
 const g=game,s=g.s,w=g.world,C=g.ctx
 const cv=document.createElement('canvas'),cx=cv.getContext('2d'),ui=document.getElementById('hud')
 cv.width=960;cv.height=540;g.renderer.setSize(960,540,false)
 C.start();s.flags.midnight=true;s.flags.timecard=true;s.forge.boots=true;s.day=9;s.hour=20.15;s.coal=8;s.hat=1;s.hats=[0,1];s.money=936
 for(let j=0;j<200;j++)g.step(1/60,false)
 window.cut=k=>{
   g.reset();C.modal=null;s.pets.active=null
   let [x,z,a]=({south:[10,13.58,1.13],bridge:[-13.8,15.36,1.17],station:[-18.5,-19.95,.972],ratball:[19.25,14.75,1.04],portrait:[10,-10.76,1]})[k]
   s.x=x+300;s.z=z;w.warp();w.setZoom(-4);w.setZoom(a-.681)
   if(k==='station'){
    let travel=(134+(x+14-3.5)-w.time*7.21%134)%134
    for(let j=0;j<Math.floor(travel*60/7.21);j++)g.step(1/60,false)
   }
   if(k==='portrait'){s.pets.owned=[0];s.pets.active=0;C.photo();C.modal.yaw=-1.27;C.modal.zoom=1.08;C.modal.pose=1}
   for(let j=0;j<12;j++)g.step(1/60,false)
   if(k==='south')g.hold('KeyS')
   if(k==='bridge'){g.hold('ShiftLeft');g.hold('KeyD')}
   if(k==='station'||k==='ratball')g.hold('KeyD')
   return [s.x,s.z,w.time]
 }
 window.picture=([k,j,draw])=>{
   for(let i=0;i<3;i++){
    const f=j*3+i
    if(k==='south'){
     if(f===30)w.setZoom(-.134,true)
     if(f===84){g.up('KeyS');g.hold('KeyA')}
     if(f===184)g.up('KeyA')
    }
    if(k==='bridge'){
     if(f===52)w.setZoom(-.17,true)
     if(f===154){g.up('KeyD');g.up('ShiftLeft');g.hold('KeyW')}
     if(f===170)g.up('KeyW')
    }
    if(k==='station'&&f===116)g.up('KeyD')
    if(k==='ratball'&&f===114)g.up('KeyD')
    if(k==='portrait')C.modal.yaw=-1.27+.789*(1-Math.cos(f*Math.PI/174))
    g.step(1/60,draw&&i===2)
    if(!w.can(s.x,s.z))throw Error('Illegal step')
   }
   if(!draw)return
   cx.drawImage(g.renderer.domElement,0,0,960,540)
   cx.drawImage(ui,0,0,960,540)
   return cv.toDataURL('image/jpeg',.955).split(',')[1]
 }
 }""")
 n=0
 for k,count in clips:
  print(k,n,p.evaluate('cut',k),flush=True)
  for j in range(count):
   draw=not test or j in (0,count//2,count-1)
   data=p.evaluate('picture',[k,j,draw])
   if draw:(dest/('%04d.jpg'%n)).write_bytes(base64.b64decode(data))
   n+=1
  print('end',p.evaluate('[game.s.x,game.s.z]'),flush=True)
 assert not e,e
 b.close()
if test:sys.exit()
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','20','-i',str(dest/'%04d.jpg'),'-i','qa/music-lower.wav','-t',str(n/20),'-vf','scale=1280:720:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=t=out:st=15.45:d=0.43','-af','volume=1.87,afade=t=out:st=15.1:d=0.78','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','5','-preset','fast','-crf','17','-c:a','aac','-ar','48000','-b:a','176k','-movflags','+faststart','../Lower-Smoove-4.1.mp4'],check=True)
