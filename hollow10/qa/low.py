import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,sys
subprocess.run(['node_modules/.bin/esbuild','qa/low.js','--bundle','--outfile=qa/low-preview.js'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:250]))
 p.on('pageerror',lambda m:print(m))
 font=Path('assets/lilita-one.woff2')
 if font.exists():
  p.evaluate('''async src=>{const f=new FontFace("Fat","url("+src+")");document.fonts.add(f);await f.load()}''','data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
 p.add_script_tag(path='qa/low-preview.js')
 Path('qa/low-preview.js').unlink()
 for i,a in enumerate([[0,False],[0,True],[.64,False],[2.5,True]]):
  png=p.evaluate('a=>paint(a)',a)
  Path(f'qa/low{i}.png').write_bytes(base64.b64decode(png.split(',')[1]))
 b.close()
