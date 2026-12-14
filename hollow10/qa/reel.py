"""Scripted montage of gameplay from the WebGL build. Prepared scene starts and deterministic film seeks."""
from boot import *
import base64,json
frames=Path('qa/picture-frames')
frames.mkdir(exist_ok=True)
clips=[('intro',39),('plaza',50),('job',58),('lens',61),('dig',43),('pops',71),('reel',31),('forge',100),('opening',46),('award',39),('lobby',40),('movie',126),('home',47)]
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate("""()=>{
 let g=game,s=g.s,C=g.ctx,ui=document.getElementById('hud'),gl=document.getElementById('world')
 let w=960,h=540,cv=document.createElement('canvas'),c=cv.getContext('2d')
 cv.width=w;cv.height=h;g.renderer.setSize(w,h,false)
 const tick=(n=1,k='')=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/60,false)}
 function warp(id,enter=true){
  if(C.intro){C.start();tick(172)}
  g.reset()
  if(g.stage)tick(1,'Escape')
  if(C.modal)C.close()
  g.world.warp(id);tick(29)
  if(enter){tick(20,'Space');if(!g.stage)throw Error('Missed '+id)}
 }
 const kernels=()=>{
  let a=g.stage.run,first=a.pieces.find(p=>p.kind&&!p.bounced&&p.age>.122&&p.y>1.802)
  let d=first?first.aim-a.x:0
  if(Math.abs(d)>.60)g.hit(d>0?'KeyD':'KeyA')
 }
 let at=null,records=[],ring=0
 window.effects=records
 C.tone=(...args)=>{if(at!==null)records.push([at,...args])}
 window.prime=k=>{
  at=null
  if(k==='plaza'){
   warp('cinema',false);s.x=500;s.z=1.68;g.world.warp();tick(44);g.hold('KeyW')
  }
  if(k==='job')warp('smith')
  if(k==='lens'){
   tick(23,'Space');warp('mine')
   g.hold('KeyD');tick(48);g.up('KeyD');tick(17,'Space')
  }
  if(k==='dig'){
   if(!s.show.lens)throw Error('missed lens')
   tick(32,'Space');g.hold('KeyA');tick(48);g.up('KeyA')
   g.hold('KeyW');g.hold('Space');tick(28)
  }
  if(k==='pops'){
   for(let i=0;i<900&&s.mine.bag.coal<5;i++)tick()
   warp('popcorn');tick(1,'Space')
   for(let r=0;r<555;r++){kernels();tick()}
  }
  if(k==='reel'){
   for(let r=0;r<1500&&g.stage.mode==='play';r++){kernels();tick()}
   if(!s.show.reel)throw Error('missed reel')
   tick(17)
  }
  if(k==='forge'){warp('smith');tick(4,'Space')}
  if(k==='opening'){
   if(!s.show.built)throw Error('missed forge')
   warp('cinema')
  }
  if(k==='award')tick(117)
  if(k==='lobby'){warp('cinema')}
  if(k==='movie'){tick(1,'KeyD');tick(1,'Space');g.stage.video.pause();tick(1,'KeyH')}
  if(k==='home'){tick(1,'Escape');warp('home');tick(32)}
  return [g.mode,g.stage?.mode,g.stage?.source,s.coal,s.x,s.z]
 }
 window.frame=async(k,j,draw,start)=>{
  if(k==='movie'&&draw){
   let v=g.stage.video
   await new Promise((ok,fail)=>{v.onseeked=ok;v.onerror=fail;v.currentTime=12+j*.05})
  }
  for(let r=0;r<3;r++){
   let f=j*3+r;at=start/20+r/60
   if(k==='plaza'&&f===64)g.up('KeyW')
   if(k==='lens'&&f%17===11)g.hit(['KeyD','KeyD','Space','KeyA','Space','KeyA','KeyA','KeyA','Space'][Math.floor(f/17)]||'')
   if(k==='pops')kernels()
   if(k==='forge'&&g.stage.ready&&++ring>10){g.hit('Space');ring=0}
   if(k==='movie'){
    if([7,76,158,259,341].includes(f))g.hit('KeyC')
    if(f===131||f===289){g.hit(f===131?'KeyD':'KeyA');g.hit('KeyH')}
   }
   g.step(1/60,r===2&&draw)
  }
  if(!draw)return
  c.drawImage(gl,0,0,w,h);c.drawImage(ui,0,0,w,h)
  return cv.toDataURL('image/jpeg',.964).split(',')[1]
 }
 }""")
 n=0
 for k,f in clips:
  print(k,n,p.evaluate('prime("'+k+'")'),time.strftime('%H:%M:%S'),flush=True)
  if k=='movie':
   p.wait_for_function('game.stage.video.readyState>=2')
   p.evaluate('game.stage.video.pause()')
  for j in range(f):
   out=frames/f'{n:04d}.jpg'
   draw=not out.exists() or os.getenv('FULL')=='1'
   if os.getenv('TEST')=='1':draw=j==f//2
   data=p.evaluate('frame("'+k+'",'+str(j)+','+json.dumps(draw)+','+str(n)+')')
   if draw:out.write_bytes(base64.b64decode(data))
   n+=1
  if k==os.getenv('STOP'):break
 assert not e
 Path('qa/picture-effects.json').write_text(json.dumps(p.evaluate('window.effects')))
 Path('qa/clips.json').write_text(json.dumps(clips))
 print(n,'frames')
 b.close()
