"""Cinema lens QA. Build the mine alone and drive normal inputs from its entrance."""
from pathlib import Path
import os,subprocess,tempfile
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
scratch=tempfile.TemporaryDirectory()
out=Path(scratch.name)
subprocess.run(['node_modules/.bin/esbuild','qa/lens.js','--bundle','--outfile='+str(out/'lens.js')],check=True)
fonts=[]
for n,f in [('lilita-one','Fat'),('fredoka','Body'),('luckiest-guy','Title')]:
 p=Path('assets')/(n+'.woff2')
 if p.exists(): fonts.append('@font-face{font-family:'+f+';src:url('+p.resolve().as_uri()+')}')
(out/'lens.html').write_text('<style>'+''.join(fonts)+'body{margin:0}</style><script defer src="./lens.js"></script>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((out/'lens.html').resolve().as_uri())
 p.wait_for_function("typeof u==='function'");p.evaluate("document.fonts.ready")
 def shot(name,action):
  print(name,p.evaluate(action),flush=True)
  if os.environ.get('SHOTS'):p.screenshot(path=f'qa/lens-{name}.png')
 shot('spawn',"start()")
 shot('near',"u(48,['KeyD']);u(25)")
 if not os.environ.get('BASE'):
  shot('meet',"tap('Space',30)")
  shot('align',"tap('KeyD');tap('KeyD')")
  shot('second',"tap('Space')")
  shot('third',"tap('KeyA');tap('Space')")
  shot('win',"tap('KeyA');tap('KeyA');tap('KeyA');tap('Space',37)")
  shot('after',"tap('Space',40)")
  shot('mirror',"start(3)")
  print(p.evaluate("test()"))
  print(p.evaluate("clickTest()"))
  shot("lift","start(0,false);u(970,['KeyW','Space'])")
 assert not errors,errors
 b.close()
