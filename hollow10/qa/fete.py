from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,os,subprocess,sys
os.chdir(Path(__file__).resolve().parents[1])
src=subprocess.check_output(['node_modules/.bin/esbuild','qa/fete.js','--bundle']).decode()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 for family,j in [('Title','luckiest-guy'),('Body','fredoka'),('Fat','lilita-one')]:
  p.evaluate("""async ([name,t])=>{const f=new FontFace(name,'url('+t+')');document.fonts.add(f);await f.load()}""",[family,'data:font/woff2;base64,'+base64.b64encode(Path('assets/'+j+'.woff2').read_bytes()).decode()])
 p.add_script_tag(content=src)
 for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 1):
  data,calls,tris=p.evaluate('paint',[i*1.81,-1 if i==9 else i%8,i<8])
  Path('qa/fete-%s.png'%i).write_bytes(base64.b64decode(data.split(',')[1]))
  print(i,calls,tris)
 b.close()
