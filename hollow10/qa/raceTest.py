import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys
go=Path(__file__).resolve().parent
subprocess.run(['node_modules/.bin/esbuild','qa/raceHarness.js','--bundle','--outfile=qa/race-min.temp'],cwd=go.parent,check=True)
s=(go/'race-min.temp').read_text()
(go/'race-min.temp').unlink()
fonts={}
for n,m in [('lilita-one',400),('fredoka',600),('luckiest-guy',400)]:
 import base64
 font=go.parent/'assets'/(n+'.woff2')
 fonts[n]='url(data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode()+')' if font.exists() else 'local(Arial)'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 g=b.new_page(viewport={'width':1184,'height':666})
 g.on('console',lambda m:print(m.text[:320]));g.on('pageerror',lambda m:print(m))
 g.set_content(f"""<style>*{{margin:0}}@font-face{{font-family:Fat;src:{fonts['lilita-one']}}}@font-face{{font-family:Title;src:{fonts['luckiest-guy']}}}@font-face{{font-family:Body;src:{fonts['fredoka']}}}</style>""")
 g.evaluate("Promise.all(['Fat','Title','Body'].map(f=>document.fonts.load('30px '+f)))")
 g.add_script_tag(content=s)
 for i,js in enumerate(['test()','test(80,"Space")','test(38,"","KeyA")','test(50,"Space","KeyD")','test(92,"","KeyA")','test(140)','test(150)','test(2000)','test(2700)','test(3300,"Space")']):
  result=g.evaluate(js)
  print(js,result,flush=True)
  if i in [7,8]:
   assert result[0]['race']['finishes']==1 and result[0]['money']==100
  if i==9:
   assert result[0]['race']['finishes']==2 and result[0]['money']==120
  if i<8:g.screenshot(path=f'{go}/race-{i}.png')
 import json
 trace=json.loads(subprocess.check_output(['node','racePhysics.cjs','--trace'],cwd=go))
 for wins,cash in [(1,310),(2,420)]:
  state=g.evaluate('runTrace',trace)[0]
  print('trace',state,flush=True)
  assert state['race']['wins']==wins and state['money']==cash
 assert g.evaluate('test(1,"Escape")')[1]
 print('PASS no double prizes, replay, first-win bonus, exit')
 b.close()
