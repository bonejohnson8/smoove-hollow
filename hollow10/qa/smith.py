from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import base64,os,subprocess
os.chdir(Path(__file__).resolve().parents[1])
f=Path('qa/smith.temp')
subprocess.run(['node_modules/.bin/esbuild','qa/smith.js','--bundle','--outfile='+str(f)],check=True)
data=f.read_text();f.unlink()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=browser.new_page()
 p.on('pageerror',lambda err:print(err))
 p.on('console',lambda item: print(item.text[:230]) if item.type=='error' else None)
 for family,name in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
  p.evaluate("async([name,uri])=>{const font=new FontFace(name,uri);document.fonts.add(font);await font.load()}",[family,'url(data:font/woff2;base64,'+base64.b64encode(Path('assets/'+name+'.woff2').read_bytes()).decode()+')'])
 p.add_script_tag(content=data)
 def shot(name,js):
  url,calls,tris,state=p.evaluate(js+';render(true)')
  out=Path('qa/smith-'+name+'.png');out.write_bytes(base64.b64decode(url.split(',')[1]));im=Image.open(out);im.thumbnail((760,428));im.save('qa/smith-'+name+'-sm.png')
  print(name,calls,tris,state)
 shot('offer',"reset();run(39)")
 shot('list',"run(53,'Space')")
 shot('ready',"reset({coal:8,show:{started:true,lens:true,reel:true}});run(18)")
 shot('forge',"run(15,'Space');light()")
 shot('strike',"run(7,'Space')")
 shot('reveal',"light();run(12,'Space');light();run(43,'Space')")
 shot('finished',"run(77)")
 shot('paints',"reset({coal:3,show:{started:true,lens:true,reel:true,built:true,style:0}});run(45,'KeyD')")
 print('QA',p.evaluate('judge()'))
 shot('cabin',"cabin(0)")
 shot('night',"cabin(2,true)")
 print('Cabin',p.evaluate('cabinJudge()'))
 browser.close()
