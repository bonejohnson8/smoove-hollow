import os,subprocess,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
bundle=Path('qa/diner.bundle.js')
subprocess.run(['node_modules/.bin/esbuild','qa/diner.js','--bundle','--outfile='+str(bundle)],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.on('console',lambda m:print(m.text[:150]))
 for name,f in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
  data=base64.b64encode(Path('assets/'+f+'.woff2').read_bytes()).decode()
  p.evaluate('async src=>{let f=new FontFace("'+name+'","url("+src+")");document.fonts.add(f);await f.load()}','data:font/woff2;base64,'+data)
 p.add_script_tag(path=str(bundle))
 bundle.unlink()
 for i,code in enumerate(['advance(55)','step("Space");advance(40)','step("Space");advance(30);step("KeyD");step("Space");advance(30)','step("Space",940,568);advance(38)','advance(42);ctx.touch=true;advance(34)','advance(4000)']):
  png=p.evaluate(code+';draw()')
  Path('qa/diner'+str(i)+'.png').write_bytes(base64.b64decode(png.split(',')[1]))
  print(p.evaluate('figures()'))
 print(p.evaluate("testShifts()"))
 b.close()
