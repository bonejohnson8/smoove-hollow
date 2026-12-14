"""Prepare an optional demo journal via gameplay inputs. Verify by loading in an empty browser."""
from boot import *
import json
from tempfile import TemporaryDirectory
with sync_playwright() as pw, TemporaryDirectory() as tmp:
 b,p,e=page(pw)
 p.set_default_timeout(90000)
 ev=p.evaluate
 for name in ['airRoute','porchRun']:ev(Path('qa/'+name+'.js').read_text())
 ev('air()')
 ev(Path('qa/bellRun.js').read_text())
 ev("""()=>{
  f(1,'KeyM')
  for(let i=0;i<g.sites.length&&g.sites[c.modal.i].id!=='mine';i++)f(1,'KeyD')
  f(30,'Space');f(32,'Space')
  if(m().bell.cuts<9)dig(9)
  f(300,'KeyL')
  for(let i=0;i<3;i++){play();if(i<2)f(300,'Space')}
  f(30,'Escape');f(30,'Escape')
  f(1,'KeyM')
  for(let i=0;i<g.sites.length&&g.sites[c.modal.i].id!=='home';i++)f(1,'KeyD')
  f(35,'Space')
  g.hold('KeyD');f(22);g.reset();f(22)
  check(g.world.near.id==='porch','at radio')
  f(45,'KeyI',true)
 }""")
 dest=Path(tmp)/'Porchlight-Demo.json'
 with p.expect_download() as d:p.mouse.click(893,572)
 d.value.save_as(dest)
 s=json.loads(dest.read_text())
 assert s==ev("g.s") and s['broadcast']['live'] and s['mine']['bell']['songs']==3 and 'porch' not in s
 print('Earned demo journal',s['money'],s['mine']['bell'],s['broadcast']['mask'])
 p.close()
 q=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 q.on('pageerror',lambda err:e.append(str(err)))
 q.goto(url+'#qa')
 q.wait_for_function('!!window.game',timeout=90000)
 with q.expect_file_chooser() as chooser:q.touchscreen.tap(43,35)
 chooser.value.set_files(dest)
 q.wait_for_function('game.ctx.hasSave && !game.ctx.intro')
 assert q.evaluate('game.s')==s
 q.evaluate(Path('qa/porchRun.js').read_text())
 q.evaluate("f(45,'',true);check(g.world.near.id==='porch','front door')")
 q.touchscreen.tap(318,765)
 q.evaluate("f(36);check(g.mode==='porch'&&g.stage.index===0,'ready at Crumbs')")
 assert not e,e
 b.close()
 target=Path.cwd().parent/'Porchlight-Demo.json'
 with target.open('xb') as f:f.write(dest.read_bytes())
 print('PASS exact journal and one touch to first conversation')
