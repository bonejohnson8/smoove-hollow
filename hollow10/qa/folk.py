from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, subprocess, os
os.chdir(Path(__file__).resolve().parents[1])
temp=Path('qa/folk-temp.js')
subprocess.run(['node_modules/.bin/esbuild','qa/folk.js','--bundle','--outfile='+str(temp)],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:250]))
 p.on('pageerror',lambda m:print(m))
 p.add_script_tag(path=str(temp))
 temp.unlink()
 for i,args in enumerate([[0,0,.18],[1,0,.18],[1,.71,.5,.67,.24],[1,-.42,.61,.8,.7],[1,2.47,.51,.47,.49],[0,-.42,.61,.8,.7],[1,1.56,.15,1.07,0],[1,0,.10,1.77,0],[1,-.86,.27,2.09,0]]):
  img=p.evaluate('a=>paint(a)',args)
  Path('qa/folk%d.png'%i).write_bytes(base64.b64decode(img.split(',')[1]))
 b.close()
