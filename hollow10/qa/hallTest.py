from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,os,base64
from PIL import Image
os.chdir(Path(__file__).resolve().parents[1])
subprocess.run(['node_modules/.bin/esbuild','qa/hallTest.js','--bundle','--outfile=qa/hall.tmp'],check=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 page.on('pageerror',lambda e:errors.append(e))
 fonts=''
 for name,face in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
  data=base64.b64encode(Path('assets/'+face+'.woff2').read_bytes()).decode()
  fonts+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+data+')}'
 page.set_content('<style>'+fonts+'body{margin:0}canvas{position:absolute;top:0;left:0}</style><canvas></canvas><canvas width=1280 height=720 id=overlay></canvas>')
 page.add_script_tag(content=Path('qa/hall.tmp').read_text())
 Path('qa/hall.tmp').unlink()
 page.evaluate("""Promise.all([document.fonts.load('32px Title'),document.fonts.load('32px Body'),document.fonts.load('32px Fat')])""")
 ev=page.evaluate
 def shot(name):
  path='qa/hall'+name+'.png'
  page.screenshot(path=path);im=Image.open(path);im.thumbnail((800,450));im.save('qa/hallsmall'+name+'.png')
 ev('run()');print(ev('sim(76)'));shot('guest')
 assert ev('ctrl.state.money===20 && ctrl.saved===0')
 ev('run(3)');print(ev('sim(38)'));shot('award')
 assert ev('ctrl.state.money===70&&ctrl.saved===1')
 ev('run(3,true)');ev('sim(80)');assert ev('ctrl.state.money===20&&ctrl.saved===0')
 ev('run(6,true)');ev('sim(340)');assert ev('ctrl.state.money===120&&ctrl.saved===1')
 ev('run(12,true)');ev('sim(340)');assert ev('ctrl.state.money===320&&ctrl.saved===1')
 ev('run(12,true)');ev('sim(80)');assert ev('ctrl.state.money===20&&ctrl.saved===0')
 ev('run(12,false)');print(ev('sim(329)'));assert ev('ctrl.state.money===470&&ctrl.saved===1')
 for i in range(12):
  if i:print(ev("sim(47,'KeyD')"))
  shot(str(i))
 ev("sim(113,'Space')");shot('close')
 ev("sim(54,'Space');sim(40);sim(31,'Space')");shot('watch')
 ev("sim(42,'KeyW')");assert ev('ctrl.state.hall.last===8')
 ev("sim(42,'KeyS')");assert ev('ctrl.state.hall.last===11')
 ev("sim(5,'Escape')");assert ev('ctrl.quit')
 ev('run(5,false,true)');ev('sim(310)');ev("sim(46,'Space',{x:1186,y:220,hit:true})");shot('touch')
 assert ev('ctrl.state.hall.last===8')
 assert not errors,errors
 b.close();print('Pass')
