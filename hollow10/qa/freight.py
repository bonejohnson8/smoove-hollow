import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys
go=Path(__file__).resolve().parent
subprocess.run(['node_modules/.bin/esbuild','qa/freight.js','--bundle','--outfile=qa/freight-min.temp'],cwd=go.parent,check=True)
s=(go/'freight-min.temp').read_text()
(go/'freight-min.temp').unlink()
fonts={}
for n,m in [('lilita-one',400),('fredoka',600),('luckiest-guy',400)]:
 import base64
 font=go.parent/'assets'/(n+'.woff2')
 fonts[n]='url(data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode()+')' if font.exists() else 'local(Arial)'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 g=b.new_page(viewport={'width':1280,'height':720})
 g.on('console',lambda m:print(m.text[:320]));g.on('pageerror',lambda m:print(m))
 g.set_content(f"""<style>*{{margin:0}}@font-face{{font-family:Fat;src:{fonts['lilita-one']}}}@font-face{{font-family:Title;src:{fonts['luckiest-guy']}}}@font-face{{font-family:Body;src:{fonts['fredoka']}}}</style>""")
 g.evaluate("Promise.all(['Fat','Title','Body'].map(f=>document.fonts.load('30px '+f)))")
 g.add_script_tag(content=s)
 def run(*args):return g.evaluate('(args)=>trip(...args)',list(args))
 def screenshot(name):g.screenshot(path=str(go/f'freight-{name}.jpg'),quality=91)
 def inputkey(key):return run(1,key,[-1,-1],False,False)
 plans=g.evaluate('plans')
 print('Yards',[(v['name'],v['par']) for v in plans],flush=True)
 print('Start',run(24),flush=True)
 screenshot('start')
 want=80
 for i,plan in enumerate(plans):
  pairs=[(bin(plan['start'] ^ s).count('1'),plan['start'] ^ s) for s in plan['solutions']]
  best,diff=min(pairs)
  assert best==plan['par'] and best>0
  if i==0:
   reject=run(8,'Space',[850,632])
   assert reject['mode']=='plan' and reject['saves']==0
   assert run(10,'Space',[0,500])['mode']=='plan'
   run(13,'Space',[640,343])
   screenshot('ready')
   assert run(2,'Space',[898,642])['mode']=='ride'
  elif i==1:
   run(12,'',[528,275],True)
   run(12,'',[758,410],True)
   assert run(3,'',[897,643],True)['mode']=='ride'
  else:
   if i in (4,7):
    run(8);screenshot(str(i))
   for j in range(plan['count']):
    if j>0:inputkey('KeyD')
    if diff & (1<<j):inputkey('Space')
   if i==7:
    run(12);screenshot('last')
   inputkey('KeyS')
   assert inputkey('Space')['mode']=='ride'
  frame=run(96)
  if i in (0,4,7):screenshot(f'run{i}')
  x=run(260)
  if i==4:screenshot('won')
  want+=plan['reward']
  assert x['state']['money']==want and x['saves']==i+1
  assert x['state']['freight']['solved']==i+1 and x['mode']=='win'
  assert x['state']['freight']['best'][i]==best
  assert run(500,'',[-1,-1],False,False)['state']==x['state']
  print(i,x,flush=True)
  if i==1:g.evaluate('restart()')
  else:inputkey('Space')
 inputkey('Space')
 inputkey('KeyS')
 assert inputkey('Space')['mode']=='ride'
 x=run(270)
 assert x['state']['money']==want+5 and x['state']['freight']['solved']==len(plans)
 assert inputkey('Escape')['exits']==1
 print('Every level solved at par. Retry, mouse, touch, keyboard, save, replay and escape passed.',flush=True)
 audit=g.evaluate('audit()')
 assert audit['observations']==10000
 print('Checked all switch states, plus seeded keyboard walks.',audit)
 b.close()
