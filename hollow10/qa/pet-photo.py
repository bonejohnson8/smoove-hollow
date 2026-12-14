from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, subprocess, os
os.chdir(Path(__file__).resolve().parents[1])
temp=Path('qa/pet-photo-temp.js')
subprocess.run(['node_modules/.bin/esbuild','qa/pet-photo.js','--bundle','--outfile='+str(temp)],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('console',lambda m:print(m.text[:900]))
 p.on('pageerror',lambda m:print(m))
 for name,id in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
  p.evaluate('async ([name,src])=>{let f=new FontFace(name,"url("+src+")");document.fonts.add(f);await f.load()}',[name,'data:font/woff2;base64,'+base64.b64encode(Path('assets/'+id+'.woff2').read_bytes()).decode()])
 p.add_script_tag(path=str(temp))
 temp.unlink()
 for i,name in enumerate(['Saltwhistle Coast','Old Testament Woods','Smoove Hollow','Lower Smoove','Blackwater Lake','Jubilee Pier','Cedar Springs','Market Row','No frame']):
  with p.expect_download(timeout=5000) as d:
   img=p.evaluate('a=>snap(...a)',[name,i!=8])
   if i==0:Path('qa/pet-photo-ui.png').write_bytes(base64.b64decode(img.split(',')[1]))
  d.value.save_as('qa/pet-shot%d.png'%i)
 b.close()
from PIL import Image
a=Image.new("RGB",(820,4*88))
for i in range(8):
 im=Image.open('qa/pet-shot%d.png'%i)
 assert im.size==(1280,720)
 a.paste(im.crop((0,624,410,712)),((i%2)*410,i//2*88))
a.save('qa/pet-names.png')
assert Image.open('qa/pet-shot8.png').getpixel((0,0))!=Image.open('qa/pet-shot1.png').getpixel((0,0))
print('PASS 9 PNG exports, with and without frame, and 8 controls')
