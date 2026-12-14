import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,tempfile
go=Path(__file__).resolve().parent
subprocess.run(['node_modules/.bin/esbuild','qa/golfView.js','--bundle','--outfile=qa/golf-min.temp'],cwd=go.parent,check=True)
s=(go/'golf-min.temp').read_text()
(go/'golf-min.temp').unlink()
fonts={}
for n,m in [('lilita-one',400),('fredoka',600),('luckiest-guy',400)]:
 import base64
 font=go.parent/'assets'/(n+'.woff2')
 fonts[n]='url(data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode()+')' if font.exists() else 'local(Arial)'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 g=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 g.on('pageerror',lambda m:errors.append(str(m)))
 g.set_content(f"""<style>*{{margin:0}}@font-face{{font-family:Fat;src:{fonts['lilita-one']}}}@font-face{{font-family:Title;src:{fonts['luckiest-guy']}}}@font-face{{font-family:Body;src:{fonts['fredoka']}}}</style>""")
 g.evaluate("Promise.all(['Fat','Title','Body'].map(f=>document.fonts.load('30px '+f)))")
 g.add_script_tag(content=s)
 def play(action='',n=1,touch=False,snap=''):
  import json
  q=g.evaluate('trip('+str(n)+','+json.dumps(action)+','+json.dumps(touch)+',1/60,'+str(bool(snap)).lower()+')')
  print(action,'->',q['index'],q['strokes'],q['mode'],q['end'],q['start'],q['card'],flush=True)
  if snap:g.screenshot(path=str(Path(tempfile.gettempdir())/('golf'+snap+'.png')))
  return q
 def putt(aim=None,touch=False,snap=''):
  if aim: play(aim,touch=touch,snap=snap)
  play([912,654] if aim else 'Space',touch=touch)
  return play('until',420,touch=touch)
 def next_hole(snap=''):
  return play('',155,snap=snap)
 initial=play(snap='0')
 print(initial)
 assert putt()['state']['golf']['holes']==1
 play('',36,snap='ace')
 next_hole('1')
 putt([0,-4.5],snap='bank')
 next_hole('2')
 play('wait',360)
 putt()
 next_hole('3')
 putt([-4,-3.8],True,'touch')
 putt([4,-3.8],True)
 putt()
 next_hole('4')
 putt([-4.5,-3.86])
 putt([5.7,-3.86])
 putt()
 next_hole('5')
 putt([-3.65,-2.5])
 putt([-1.23,-2.6])
 putt([-1.11,2.9])
 putt([4.05,2.75])
 putt()
 end=next_hole('results')
 assert end['mode']=='results' and end['card']==[1,1,1,3,3,5]
 assert end['state']=={'money':188,'golf':dict(holes=6,plays=1,best=14,lastPrize=108,aces=3)}
 assert play('',490)['state']==end['state']
 assert play('Space')['mode']=='aim'
 # Change power and direction independently, then test a splash and a capped hole.
 assert play('KeyW')['distance']>initial['distance']
 assert play('KeyD')['dir']>initial['dir']
 for i in range(8):
  q=putt([.4,-3.27])
  assert q['start']==initial['start'] and q['strokes']==i+1
 assert q['mode']=='limit' and q['card']==[9] and q['state']==end['state']
 assert play('Escape')['exits']==1
 assert not errors,errors
 print('Six cups, exactly one payout, replay, water, shot cap and escape passed.')
 b.close()
