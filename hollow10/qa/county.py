"""Integration. Run python qa/county.py with CHROME_BIN set after building."""
from boot import *
import json,subprocess
trace=json.loads(subprocess.check_output(['node','qa/racePhysics.cjs','--trace']))
chart=json.loads(subprocess.check_output(['node','--input-type=module'],input=(Path('src/music.js').read_text()+'\nconsole.log(JSON.stringify(liveScore().chart.map(n=>Math.round((n.at+.065)*60))))').encode()))
with sync_playwright() as pw:
 b,p,e=page(pw)
 def install():
  p.evaluate("""({trace,chart})=>{
   let g=game,s=g.s
   g.renderer.setSize(864,486,false)
   Object.assign(window,{
    ticks(n=1,key='',draw=true,dt=1/60){if(key)g.hit(key);for(let i=0;i<n;i++)g.step(dt,draw&&i===n-1);return [g.mode,g.ctx.modal?.name,g.world.near?.id,g.s.x,g.s.z]},
    call(k,down){if(down)g.hold(k);else g.up(k)},
    catchOne(){
     let a=g.stage; ticks(1,'Space',false);let hold=true
     for(let i=0;i<1400&&a.phase!=='landed';i++){
      if(a.phase==='bite')g.hit('Space')
      if(a.phase==='reel'){
       if(a.tension>.73)hold=false
       if(a.tension<.26)hold=true
       call('Space',hold)
      }
      ticks(1,'',false)
     }
     call('Space',false);ticks(68);return a.phase
    },
    drive(){
     ticks(154,'Space',false)
     for(let [steer,boost] of trace){
      call('KeyA',steer===-1);call('KeyD',steer===1)
      ticks(1,boost?'Space':'',false,1/30)
     }
     g.reset();ticks(110);return s.race
    },
    match(){
     for(let j=0;j<3000&&!s.bowling.plays;j++)ticks(1,j%17===0?'Space':'',false)
     ticks(91);return s.bowling
    },
    sing(){
     g.ctx.music.liveTime=()=>null
     ticks(1,'Space',false)
     for(let j=1;j<2290;j++)ticks(1,chart.includes(j)?'Space':'',false)
     ticks(1);return s.karaoke
    }
   })
   }""",dict(chart=chart,trace=trace))
 def key(k,n=18,render=True):
  p.keyboard.press(k);return p.evaluate('ticks('+str(n)+',"",'+str(render).lower()+')')
 def go(i,mode=None,modal=None):
  assert key('m',1,False)[1]=='map'
  for j in range(i):key('d',1,False)
  a=key('Enter',20,False)
  assert a[2]==p.evaluate(f'game.sites[{i}].id'),(i,a)
  a=key('e',30)
  assert a[0]==(mode or '') and a[1]==modal,a
 def back():
  a=key('Escape',20,False)
  assert not a[0] and not a[1],a
 install()
 key('Enter',175)
 p.keyboard.down('w');p.keyboard.down('d');p.evaluate('ticks(59,"",false)');p.keyboard.up('w')
 p.evaluate('ticks(75)');p.keyboard.up('d')
 print('walk',p.evaluate('ticks(5)'))
 assert p.evaluate('game.world.near?.id')=='mine'
 assert key('Space')[0]=='mine'
 for j in range(4):
  if j==3:
   p.keyboard.down('w');p.evaluate('ticks(42)');p.keyboard.up('w');key('Space')
   assert p.evaluate("game.s.flags.timecard")
  p.keyboard.down('Space');p.keyboard.down('w')
  p.evaluate('ticks(1700)')
  p.keyboard.up('w');p.keyboard.up('Space')
  print('floor',j,p.evaluate('[game.s.mine.bag,game.s.coal,game.s.gems,game.s.flags]'))
  key('e',39)
  assert p.evaluate('game.s.mine.depth')==j+1,p.evaluate('game.s.mine')
 back();a=p.evaluate('game.s')
 print('deep save',a['mine'],a['money'],a['flags'])
 assert a['flags']['deep'] and a['flags']['mirror'] and a['flags']['timecard'] and a['money']==180 and a['coal']>0
 p.reload();p.wait_for_function('!!window.game');install()
 assert p.evaluate('game.ctx.hasSave')
 assert p.evaluate('game.s')==a
 key('Enter')
 go(1,modal='shop')
 key('Enter');key('Enter')
 assert p.evaluate('game.s.money')==180+5*a['coal']+35*a['gems']
 key('s');key('Space'); assert p.evaluate('game.s.pick')==1
 back()
 print('sold and upgraded',p.evaluate('[game.s.coal,game.s.gems,game.s.money,game.s.pick]'))
 for i,k in [(3,'fish'),(9,'coast'),(10,'deep')]:
  go(i,k);assert p.evaluate('catchOne()')=='landed';back()
 print('fished',p.evaluate('game.s.fish'))
 assert p.evaluate('game.s.fish.total')==3
 go(7,'museum');key('d');key('Space');back()
 go(4,'race');r=p.evaluate('drive()');print('race',r);assert r['wins']==r['finishes']==1;back()
 go(6,'bowl');r=p.evaluate('match()');print('bowl',r);assert r['plays']==1;back()
 go(14,'fair');r=p.evaluate('sing()');print('choir',r);assert r['best']==100 and r['plays']==1;back()
 go(13,'grove');key('Space',3200);assert p.evaluate('game.s.lumber.plays')==1;back()
 go(12,modal='chat');back()
 p.keyboard.down('d');p.evaluate('ticks(53,"",false)');p.keyboard.up('d')
 assert p.evaluate('game.world.near?.id')=='crop'
 key('Space');print('sow',p.evaluate('game.s.crops'))
 go(0,'home');key('d');key('Space')
 day=p.evaluate('game.s.day')
 p.mouse.click(364,665);p.evaluate('ticks(100)')
 assert p.evaluate('game.s.day')==day+1
 go(12,modal='chat');back()
 p.keyboard.down('d');p.evaluate('ticks(53,"",false)');p.keyboard.up('d');old=p.evaluate('game.s.money');key('Space')
 assert p.evaluate('game.s.flags.harvest && game.s.money')==old+25
 go(15,modal='chat');back()
 assert p.evaluate('game.s.flags.light')
 go(11,modal='chat');back()
 assert p.evaluate('game.s.flags.lou')
 key('i')
 with p.expect_download() as dl:
  p.mouse.click(887,595)
 path=dl.value.path();data=json.loads(Path(path).read_text());assert data['mine']['depth']==4
 key('Escape')
 go(5,'arcade')
 p.wait_for_timeout(3300);shot(p,'fullArcade')
 assert p.frames[-1].evaluate('document.querySelectorAll("canvas").length')>0
 p.locator('#back').click();p.evaluate('ticks(25)')
 print('cabinet',p.evaluate('[game.mode,game.s.flags]'))
 assert p.evaluate('game.s.flags.arcade && !game.mode')
 assert not e,e
 b.close();print('All passed')
