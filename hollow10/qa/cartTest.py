import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys
go=Path(__file__).resolve().parent
subprocess.run(['node_modules/.bin/esbuild','qa/cartView.js','--bundle','--outfile=qa/cart-min.temp'],cwd=go.parent,check=True)
s=(go/'cart-min.temp').read_text()
(go/'cart-min.temp').unlink()
fonts={}
for n,m in [('lilita-one',400),('fredoka',600),('luckiest-guy',400)]:
 import base64
 font=go.parent/'assets'/(n+'.woff2')
 fonts[n]='url(data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode()+')' if font.exists() else 'local(Arial)'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 g=b.new_page(viewport={'width':960,'height':540})
 g.on('console',lambda m:print(m.text[:320]));g.on('pageerror',lambda m:print(m))
 g.set_content(f"""<style>*{{margin:0}}@font-face{{font-family:Fat;src:{fonts['lilita-one']}}}@font-face{{font-family:Title;src:{fonts['luckiest-guy']}}}@font-face{{font-family:Body;src:{fonts['fredoka']}}}</style>""")
 g.evaluate("Promise.all(['Fat','Title','Body'].map(f=>document.fonts.load('30px '+f)))")
 g.add_script_tag(content=s)
 for j,cmd in enumerate(['trip(7)','trip(75,"Space")','trip(180)','trip(358)','trip(247)','trip(201)','trip(301)','trip(445)','trip(374)','trip(360)','trip(500)']):
  x=g.evaluate(cmd)
  print(j,cmd,x,flush=True)
  g.screenshot(path=str(go/f'cart{j}.png'))
 assert x['mode']=='results' and x['state']['cart']['wins']==1 and x['saves']==1
 assert g.evaluate('trip(30)')['state']==x['state']
 idle=g.evaluate('trip(4200,"Space",false)')
 print('idle',idle,flush=True)
 assert idle['saves']==2 and idle['state']['cart']['plays']==2 and idle['state']['cart']['wins']==1
 assert g.evaluate('trip(1,"Escape")')['exits']==1
 b.close()
