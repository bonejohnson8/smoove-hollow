from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess
import base64
import os
os.chdir(Path(__file__).resolve().parents[1])
subprocess.run(['node_modules/.bin/esbuild','qa/fishdemo.js','--bundle','--outfile=qa/fishdemo.bundle'],check=True)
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
 page.add_script_tag(content=Path('qa/fishdemo.bundle').read_text())
 Path('qa/fishdemo.bundle').unlink()
 page.evaluate("""Promise.all([document.fonts.load('32px Title'),document.fonts.load('32px Body'),document.fonts.load('32px Fat')])""")
 ev=page.evaluate
 print(ev("verifyFishing(834)"))
 for spot in ['lake','coast','deep']:
  ev("run('"+spot+"')")
  ev("sim(19)")
  def shot(suffix):
   page.screenshot(path='qa/fish'+spot+suffix+'.png')
  shot('start')
  ev("sim(13,'Space')")
  ev("()=>{for(let i=0;i<160&&a.phase!=='bite';i++)sim(1,'',false,false);draw()}")
  shot('bite')
  print(ev("sim(16,'Space',true)"))
  shot('reel')
  print(ev("""()=>{for(let i=0;i<645&&a.phase==='reel';i++)sim(1,'',a.tension<.644,false);if(a.phase!=="landed")throw Error(a.phase);sim(24);return [a.phase,ctrl.state] }"""))
  shot('result')
 b.close()
