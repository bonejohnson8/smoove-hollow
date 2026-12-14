"""Export a catch using 5.1 and import its journal via the new phone title."""
from mobile_view import *
import json,tempfile
base=Path.cwd().parent/'Smoove-Hollow-5.1.html'
if not base.exists():base=Path.cwd()/'qa/fixtures'/base.name
with sync_playwright() as pw,tempfile.TemporaryDirectory() as d:
 b,p,errs=page(pw)
 p.goto(base.as_uri()+'#qa');p.wait_for_function('!!window.game')
 assert p.evaluate("""()=>{const g=game;g.ctx.start();for(let i=0;i<38;i++)g.step(1/60,false);g.hit('KeyB');for(let i=0;i<30;i++)g.step(1/60,false);return g.s.fire.book[0]===1&&g.s.money===100}""")
 with p.expect_download() as ex:p.evaluate('game.ctx.download()')
 save=Path(d)/'game.json';ex.value.save_as(save)
 state=json.loads(save.read_text())
 state['broadcast']=dict(mode='zone',disc=6,mask=0,started=False,live=False,stars={},glide={},vinyl={},day=0,letters=0)
 state['vale']=dict(wins=0,best=0,crown=False)
 q=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 q.on('pageerror',lambda e:errs.append(str(e)))
 q.goto(url+'#qa');q.wait_for_function('!!window.game')
 with q.expect_file_chooser() as choose:q.touchscreen.tap(43,35)
 choose.value.set_files(save);q.wait_for_function('!game.ctx.intro')
 assert q.evaluate('game.s')==state
 q.reload();q.wait_for_function('!!window.game')
 assert q.evaluate('game.ctx.hasSave') and q.evaluate('game.s')==state
 assert not errs,errs
 print('PASS 5.1 export to 7 via portrait Load, exact journal and reload matched including porch butterfly and scrip.')
 b.close()
