import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess
subprocess.run(['node_modules/.bin/esbuild','qa/housing-home.js','--bundle','--outfile=qa/housing-home-preview.js'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:250]))
 p.on('pageerror',lambda m:print(m))
 for name,f in [('Fat','lilita-one-latin-400-normal'),('Body','fredoka-latin-600-normal')]:
  font=Path('assets')/(f.split('-latin')[0]+'.woff2')
  if font.exists():
   p.evaluate('''async src=>{const f=new FontFace("'''+name+'''","url("+src+")");document.fonts.add(f);await f.load()}''','data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
 p.add_script_tag(path='qa/housing-home-preview.js')
 Path('qa/housing-home-preview.js').unlink()
 for i,name in enumerate(['first()','test()']):
  png=p.evaluate(name)
  Path(f'qa/housing-home{i}.png').write_bytes(base64.b64decode(png.split(',')[1]))
 for i,png in enumerate(p.evaluate('palettes()')):
  Path(f'qa/housing-home{i+2}.png').write_bytes(base64.b64decode(png.split(',')[1]))
 b.close()
