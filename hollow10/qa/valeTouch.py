"""Real touch events, orientation changes, loss/retreat, replay and save roundtrips."""
from mobile_view import *
import tempfile,json
with sync_playwright() as pw:
 b,p,err=mobile(pw)
 ev=p.evaluate
 session=p.context.new_cdp_session(p)
 def tap(x,y,frames=8):
  p.touchscreen.tap(x,y)
  return ev('tick(%d)'%frames)
 def touch(action,*contacts):
  session.send('Input.dispatchTouchEvent',{'type':'touch'+action,'touchPoints':[dict(id=i,x=x,y=y) for i,x,y in contacts]})
 def rotate(w,h):
  p.set_viewport_size(dict(width=w,height=h))
  ev('tick(4)')
 print('Title shortcut',tap(84,785,25))
 assert ev("game.mode==='vale' && game.stage.mode==='ready'")
 # Simultaneous analog movement + Pulse + Dodge.
 walk=(0,63,704);up=(0,63,649);pulse=(1,330,750);dodge=(2,238,774)
 touch('Start',walk);touch('Move',up);touch('Start',up,pulse)
 ev('tick(12)')
 assert ev("game.stage.run.p.z<2.5 && game.stage.run.p.swing>0 && game.ctx.held('Space')")
 touch('Start',up,pulse,dodge)
 ev('tick(3)')
 assert ev("game.stage.run.p.dodge>0 && game.ctx.axis.z<-.5")
 touch('Cancel');ev('tick(2)')
 assert ev("!game.ctx.axis && !game.ctx.held('Space') && !game.ctx.held('ShiftLeft')")
 tap(34,36);assert ev("game.stage.mode==='paused'")
 before=ev('game.stage.run.time')
 rotate(844,390)
 ev('tick(60)')
 assert ev('game.stage.run.time')==before
 print('PASS 3 contacts, cancel, pause, rotation')
 tap(421,257)
 assert ev("game.stage.mode==='play'")
 tap(750,248)
 ev("tick(1100)")
 assert ev("game.stage.mode==='lost'&&game.s.money===80&&game.s.vale.wins===0")
 tap(422,255)
 assert ev("game.stage.mode==='ready'&&game.stage.run.p.hp===5")
 tap(105,29,15);assert ev("!game.mode")
 print('PASS loss, inventory, retry, walk away')
 rotate(390,844)
 tap(354,35);tap(156,412,25)
 assert ev("game.stage.mode==='ready'")
 tap(36,34,20);tap(297,36);tap(304,715,22)
 assert ev("game.mode==='vale'")
 print('PASS pocket and map shortcuts')
 ev("""()=>{const g=game
  window.play=()=>{
    for(let i=0;i<55*60;i++){
     let a=g.stage.run,p=a.p
     if(a.phase==='won'||a.phase==='lost')return a.phase
     if(a.cleared){
      if(Math.abs(p.x)>.22)g.hit(p.x>0?'KeyA':'KeyD')
      g.hit('KeyW')
     }else{
      let d=100,x=0,z=0,dodge=false
      for(let m of a.mobs){
       if(!m.hp)continue
       let dx=m.x-p.x,dz=m.z-p.z,l=Math.hypot(dx,dz)
       if(l<d){x=dx;z=dz;d=l}
       if(m.wind&&m.wind<.15&&m.aims.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<b.r+.4))dodge=true
      }
      if(d<1.9&&!dodge)x=z=0
      if(d<3.12)g.hit('Space')
      if(Math.abs(x)>.23)g.hit(x>0?'KeyD':'KeyA')
      if(Math.abs(z)>.23)g.hit(z>0?'KeyS':'KeyW')
      if(dodge)g.hit('ShiftLeft')
     }
     g.step(1/60,false)
    }
   }
 }""")
 assert ev('play()')=='won'
 ev('tick(90)')
 assert ev('game.s.money===205 && game.s.vale.crown')
 tap(194,442);assert not ev('game.s.vale.crown')
 tap(194,538)
 assert ev('game.stage.mode')=='ready'
 assert ev('play()')=='won'
 ev('tick(100)')
 assert ev('game.s.money===235 && game.s.vale.wins===2 && !game.s.vale.crown')
 tap(194,493,40)
 assert ev('!game.mode')
 with p.expect_download() as f:ev('game.ctx.download()')
 v=json.loads(f.value.path().read_text())
 p.reload();p.wait_for_function("!!window.game||document.getElementById('loading').classList.contains('error')",timeout=60000)
 assert ev('!!window.game'),p.locator('#loading').inner_text()
 assert ev('game.s')==v
 print('PASS two complete runs, payouts 125 + 30, persisted crown setting and reload',v['vale'])
 assert not err
 b.close()
