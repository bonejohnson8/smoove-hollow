"""Amber pocket QA. Build the mine alone and drive normal inputs from its entrance."""
from pathlib import Path
import os,subprocess,tempfile
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
scratch=tempfile.TemporaryDirectory()
out=Path(scratch.name)
subprocess.run(['node_modules/.bin/esbuild','qa/amber.js','--bundle','--outfile='+str(out/'amber.js')],check=True)
fonts=[]
for n,f in [('lilita-one','Fat'),('fredoka','Body'),('luckiest-guy','Title')]:
 p=Path('assets')/(n+'.woff2')
 if p.exists(): fonts.append('@font-face{font-family:'+f+';src:url('+p.resolve().as_uri()+')}')
(out/'amber.html').write_text('<style>'+''.join(fonts)+'body{margin:0}</style><script defer src="./amber.js"></script>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((out/'amber.html').resolve().as_uri())
 p.wait_for_function("typeof u==='function'");p.evaluate("document.fonts.ready")
 def shot(name,action):
  print(name,p.evaluate(action),flush=True)
  if os.environ.get('SHOTS'):p.screenshot(path=f'qa/amber-{name}.png')
 shot('spawn','start()')
 shot('start',"tap('KeyR')")
 shot('middle','solve(3)')
 shot('done','solve(2)')
 for i in [1,2,3]:
  shot('win'+str(i),f"start({i},false,true);tap('KeyR',4,false);solve()")
 print(p.evaluate('touch()'))
 print(p.evaluate('check()'))
 assert not errors,errors
 b.close()
