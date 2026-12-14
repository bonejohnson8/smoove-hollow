from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,os
subprocess.run(['node_modules/.bin/esbuild','qa/pin-demo.js','--bundle','--outfile=qa/pin-art.js'],check=True)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  p=b.new_page()
  p.on('console',lambda m:print(m.text[:185]))
  p.on('pageerror',lambda m:print(m))
  for family,name in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
   data=base64.b64encode(Path('assets/'+name+'.woff2').read_bytes()).decode()
   p.evaluate("async([name,uri])=>{const font=new FontFace(name,uri);document.fonts.add(font);await font.load()}",[family,'url(data:font/woff2;base64,'+data+')'])
  p.add_script_tag(path='qa/pin-art.js')
  for i,step in enumerate(["advance(16)","advance(31,'Space')","multi()","finishMatch()","touchMode();advance(60);advance(30,'Space')","flippers()","finishMatch(false)"]):
   print(step,p.evaluate(step))
   data=p.evaluate("shot()")
   Path('qa/pin'+str(i)+'.png').write_bytes(base64.b64decode(data.split(',')[1]))
  print(p.evaluate('check()'))
  b.close()
finally:
 Path("qa/pin-art.js").unlink(missing_ok=True)
