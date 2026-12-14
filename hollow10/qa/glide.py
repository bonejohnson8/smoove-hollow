"""Cloudline integration checks. Run against a built game with python qa/glide.py."""
import base64
from mobile_view import mobile, page, sync_playwright, Path, sys

SCRIPT="""()=>{
 const g=game
 g.ctx.enter('glide')
 window.advance=(n,key)=>{
   if(key)g.hit(key)
   for(let i=0;i<n;i++)g.step(1/60,i===n-1)
   return g.stage?.mode
 }
 window.race=(distance)=>{
  for(let j=0;j<3600&&g.stage.mode==='play'&&g.stage.run.s<distance;j++){
   const r=g.stage.run,a=r.next,low=a?.kind==='split'
   const delta=(a?.x||0)*(low?-1:1)-r.x-.102*r.vx
   if(Math.abs(delta)>.74)g.hit(delta>0?'KeyD':'KeyA')
   if(low)g.hit('Space')
   g.step(1/60,false)
  }
  g.step(1/60,true)
  const r=g.stage.run
  return [g.stage.mode, Math.round(r.s), r.caught, r.cuts, r.medal, r.score]
 }
 window.snapshot=()=>{
  const out=document.createElement('canvas'),c=out.getContext('2d'),ui=document.getElementById('hud')
  out.width=ui.width;out.height=ui.height
  c.drawImage(g.renderer.domElement,0,0,out.width,out.height);c.drawImage(ui,0,0)
  return out.toDataURL('image/jpeg',.935).split(',')[1]
 }
 return advance(26)
}"""
def test(pw,hand):
 b,p,errors=mobile(pw) if hand else page(pw)
 ev=p.evaluate
 key='phone' if hand else 'desktop'
 def capture(name):
  if '--shots' in sys.argv:
   Path('/tmp/glide-'+key+'-'+name+'.jpg').write_bytes(base64.b64decode(ev('snapshot()')))
 def touch(kind,x=120,y=651):
  cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,
           touchPoints=[] if kind=='End' else [dict(id=1,x=x,y=y)]))
 assert ev(SCRIPT)=='ready'
 capture('title')
 if hand:
  cdp=p.context.new_cdp_session(p)
  p.touchscreen.tap(195,775)
  assert ev('advance(100)')=='play'
  touch('Start')
  ev('advance(3)')
  touch('Move',201,745)
  ev('advance(23)')
  assert ev('game.stage.run.x>2&&game.stage.run.y<-2')
  capture('drag')
  touch('End')
  p.touchscreen.tap(35,35)
  assert ev("advance(6)")=='pause'
  capture('pause')
  old=ev('game.stage.run.s')
  assert ev('advance(120);game.stage.run.s')==old
  p.touchscreen.tap(195,487)
  assert ev('advance(2)')=='play'
  p.set_viewport_size(dict(width=844,height=390));p.wait_for_timeout(100)
  assert ev('advance(3);game.stage.camera.aspect>1')
  p.set_viewport_size(dict(width=390,height=844));p.wait_for_timeout(100)
  assert ev('advance(3);game.stage.camera.aspect<1')
 else:
  assert ev("advance(95,'Space')")=='play'
  assert ev("advance(6,'Escape')")=='pause'
  assert ev("advance(6,'Space')")=='play'
 before=ev("game.s.money")
 assert ev("advance(3280)")=='results'
 assert ev("game.s.money")==before
 capture('loss')
 if hand:
  p.touchscreen.tap(195,487)
  assert ev("advance(2)")=='play'
 else:
  assert ev("advance(2,'Space')")=='play'
 for loc in ([58,157,256,310,352,370,383,388,392,412,501,537,610,655,885,1062,1168,1199] if '--shots' in sys.argv else [378]):
  print(key,ev('race('+str(loc)+')'),flush=True)
  capture(str(loc))
 result=ev("race(1290)")
 print(key,'finish',result,flush=True)
 assert result[0]=='results' and result[2:5]==[17,3,3]
 ev('advance(48)')
 capture('win')
 assert ev("game.s.money")==before+35
 assert ev("game.s.broadcast.glide.medal===3 && game.s.broadcast.glide.wins===1")
 assert ev("!!(game.s.broadcast.mask & 2)")
 assert ev("advance(600);game.s.money")==before+35
 if hand:p.touchscreen.tap(195,541)
 else:ev("advance(2,'Escape')")
 assert ev("advance(3);!game.mode")
 assert not errors,errors
 b.close()

if __name__=='__main__':
 with sync_playwright() as pw:
  if '--mobile' not in sys.argv:test(pw,False)
  if '--desktop' not in sys.argv:test(pw,True)
