from pathlib import Path
import os,subprocess,tempfile
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
scratch=tempfile.TemporaryDirectory()
out=Path(scratch.name)
subprocess.run(['node_modules/.bin/esbuild','qa/mineTest.js','--bundle','--outfile='+str(out/'mineCheck.js')],check=True)
fonts=[]
for n,w,f in [('lilita-one',400,'Fat'),('fredoka',600,'Body')]:
 p=Path('assets')/(n+'.woff2')
 if p.exists(): fonts.append('@font-face{font-family:'+f+';src:url('+p.resolve().as_uri()+')}')
(out/'mineCheck.html').write_text('<style>'+''.join(fonts)+'body{margin:0}</style><script type=module src="./mineCheck.js"></script>'.replace('type=module','defer'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 g=b.new_page(viewport={'width':1280,'height':720})
 g.on('pageerror',lambda e: print('err',e));g.on('console',lambda e: print('msg',e.text[:225]) if e.type in ('error','warning') else None)
 g.goto((out/'mineCheck.html').resolve().as_uri())
 g.wait_for_timeout(150)
 for i,expr in enumerate(["u(15)","u(250,['KeyW','Space'])", "u(485,['KeyW','Space'])","u(150,['KeyW','Space']);u(1,[],['Space'])","restart(3)","u(42,['KeyW']);u(1,[],['Space'])","u(212,['KeyW'])"]):
  state,pos,calls,tris=g.evaluate(expr)
  print(i,state,pos,calls,tris)
  if i==2: assert pos[2]<-14.31 and state['mine']['bag']['coal']>0
  if i==3: assert state['coal']>0 and state['flags']['deep']
  if i==5: assert state['money']==100 and state['flags']['timecard']
  if i==6: assert pos[2]<-14.31 and state['money']==100
  if os.environ.get('SHOTS'): g.screenshot(path=f'qa/mine{i}.png')
 # A cart must bank the exact haul and subsequent taps must never duplicate it.
 dig=g.evaluate("restart(0);u(55,['Space'])")[0]['mine']['bag']['coal']
 assert dig>0
 saved=g.evaluate("u(65,['KeyA']);u(1,[],['Space']);u(50);u(1,[],['Space'])")[0]
 assert saved['coal']==dig and saved['mine']['bag']['coal']==0
 # A returning player can pass the pedestal, but cannot earn back pay twice.
 saved=g.evaluate("restart(3);u(50,['KeyW']);u(1,[],['Space']);u(1,[],['Escape']);u(50,['KeyW']);u(1,[],['Space'])")[0]
 assert saved['money']==100
 print('stress steps',g.evaluate('stress()'))
 assert g.evaluate("checkBath()") and g.evaluate("checkReload()")
 print("Northbound seconds at most",g.evaluate("checkNorth()"))
 for pick,fps in [(0,60),(1,30),(2,40),(3,24)]:
  run=g.evaluate(f'collectionJourney({pick},{fps})')
  print('All 12 exhibits, pick',pick+1,'frames',run['frames'],'deliveries',run['exits'],'inventory',run['depths'][-1])
 b.close()
