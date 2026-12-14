import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,sys
os.chdir(Path(__file__).resolve().parent.parent)
subprocess.run(['node_modules/.bin/esbuild','qa/palace.js','--bundle','--outfile=qa/palace-preview.js'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:250]))
 errors=[]
 p.on('pageerror',lambda m:errors.append(str(m)))
 font=Path('assets/lilita-one.woff2')
 if font.exists():
  p.evaluate('''async src=>{const f=new FontFace("Fat","url("+src+")");document.fonts.add(f);await f.load()}''','data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
 p.add_script_tag(path='qa/palace-preview.js')
 Path('qa/palace-preview.js').unlink()
 for i,a in enumerate([[3,0,0,'#ffdc95'],[3,1,0,'#cf4c75'],[3,2,0,'#34cfff'],[3,1,.61,'#87c8ff']]):
  png=p.evaluate('a=>paint(a)',a)
  Path(f'qa/palace{i}.png').write_bytes(base64.b64decode(png.split(',')[1]))
 print("minimum headroom",p.evaluate("hats()"))
 p.evaluate("Promise.race([checkFilm(),new Promise((_,r)=>setTimeout(()=>r(Error('Video timeout')),18000))])")
 assert not errors,errors
 b.close()
