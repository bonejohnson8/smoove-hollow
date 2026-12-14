"""Render Sunset Square in the game camera and validate the three doors."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,sys
os.chdir(Path(__file__).resolve().parents[1])
js=Path('qa/square-render.js')
subprocess.run(['node_modules/.bin/esbuild','qa/square.js','--bundle','--outfile='+str(js)],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:450]))
 p.on('pageerror',lambda m:print(m))
 for name,font in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
  path=Path('assets/'+font+'.woff2')
  p.evaluate('''async ([name,src])=>{const f=new FontFace(name,"url("+src+")");document.fonts.add(f);await f.load()}''',[name,'data:font/woff2;base64,'+base64.b64encode(path.read_bytes()).decode()])
 p.add_script_tag(path=str(js))
 js.unlink()
 views=['intro','saved','cinema','smith','popcorn','long','roof','photo','wide']
 for v in sys.argv[1:] or views:
  png=p.evaluate('v=>paint(v)',v)
  Path(f'qa/square-{v}.png').write_bytes(base64.b64decode(png.split(',')[1]))
 b.close()
