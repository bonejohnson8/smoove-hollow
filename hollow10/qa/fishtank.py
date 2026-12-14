from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess
import base64
import os
os.chdir(Path(__file__).resolve().parents[1])
subprocess.run(['node_modules/.bin/esbuild','qa/fishtank.js','--bundle','--outfile=qa/fishtank.bundle'],check=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':720})
 page.on('pageerror',lambda e:print('error',e))
 page.on('console',lambda e:print(e.text[:800]) if e.type=='error' else None)
 fonts=''
 for name,face,wt in [('Fat','lilita-one',400),('Body','fredoka',600),('Title','luckiest-guy',400)]:
  font=Path('assets')/(face+'.woff2')
  if not font.exists(): continue
  font=font.read_bytes()
  fonts+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+base64.b64encode(font).decode()+')}'
 page.set_content('<style>'+fonts+'canvas{position:absolute;top:0;left:0}</style><canvas></canvas><canvas width=1280 height=720 id=overlay></canvas>')
 page.add_script_tag(content=Path('qa/fishtank.bundle').read_text())
 Path('qa/fishtank.bundle').unlink()
 page.evaluate("""Promise.all([document.fonts.load('32px Title'),document.fonts.load('32px Body'),document.fonts.load('32px Fat')])""")
 ev=page.evaluate

 def shot(suffix):
  page.screenshot(path='qa/fishtank'+suffix+'.png')
 ev("run()");print(ev("sim(67)"));shot('guest')
 assert ev("labels.includes('Bluegill') && ctrl.state.money===0")
 ev("sim(19,'Space',{x:1140,y:313,hit:true})");shot('next')
 assert ev("labels.includes('Red Snapper')")
 ev("sim(29,'Space')");shot('snack')
 assert ev("labels.includes('Red Snapper')")
 ev("run([18,4,132,111]);sim(21)")
 assert ev("!ctrl.saved && ctrl.state.money===0")
 ev("run([113])")
 print(ev("sim(44)"));shot('record')
 assert ev("ctrl.saved && ctrl.state.money===100")
 ev("run([18,4,132,111,113,47,15],true)")
 ev("sim(10);sim(58,'KeyA')");shot('touch')
 assert ev("!ctrl.saved && ctrl.state.money===100")
 ev("sim(5,'Escape')")
 assert ev("ctrl.quit")
 print(ev("()=>{run(Array.from({length:144},(_,i)=>i));sim(28,'',{},false);for(let i=0;i<144;i++)sim(9,'KeyD',{},false);return sim(50)}"));shot('full')
 assert ev("labels.includes('Bluegill')")
 ev("sim(22,'KeyS')")
 assert ev("labels.includes('Mirror Carp')")
 ev("sim(22,'KeyW')")
 assert ev("labels.includes('Bluegill')")
 b.close()
