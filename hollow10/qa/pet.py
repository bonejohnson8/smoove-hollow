from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, subprocess, os
os.chdir(Path(__file__).resolve().parents[1])
temp=Path('qa/pet-temp.js')
subprocess.run(['node_modules/.bin/esbuild','qa/pet.js','--bundle','--outfile='+str(temp)],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:900]))
 p.on('pageerror',lambda m:print(m))
 for name,id in [('Fat','lilita-one'),('Body','fredoka')]:
  p.evaluate('async ([name,src])=>{let f=new FontFace(name,"url("+src+")");document.fonts.add(f);await f.load()}',[name,'data:font/woff2;base64,'+base64.b64encode(Path('assets/'+id+'.woff2').read_bytes()).decode()])
 p.add_script_tag(path=str(temp))
 temp.unlink()
 for i,args in enumerate([["",0,0,False,61],["KeyD",0,0,False,74],["KeyD",0,0,False,89],["KeyD",0,0,False,46],["Space",912,368,False,31],["Space",928,432,False,32],["",928,517,True,34]]):
  img=p.evaluate('a=>frame(...a)',args)
  Path('qa/pet%d.png'%i).write_bytes(base64.b64decode(img.split(',')[1]))
 p.evaluate("check()")
 b.close()
