from pathlib import Path
from playwright.sync_api import sync_playwright
import os, base64, subprocess, tempfile
folder=Path(__file__).resolve().parents[1]
os.chdir(folder)
code=subprocess.check_output(['node_modules/.bin/esbuild','qa/flight-view.js','--bundle'])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 g=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 g.on('pageerror',lambda e:errors.append(str(e)))
 g.set_content('<style>*{margin:0}</style>')
 for name,file in [('Fat','lilita-one'),('Title','luckiest-guy'),('Body','fredoka')]:
  src='url(data:font/woff2;base64,'+base64.b64encode(Path('assets/'+file+'.woff2').read_bytes()).decode()+')'
  g.evaluate('async a=>{let font=new FontFace(...a);document.fonts.add(font);await font.load()}',[name,src])
 g.add_script_tag(content=code.decode())
 if os.getenv('SWARM'):
  print('Flight stress',g.evaluate('n=>swarm(n)',int(os.environ['SWARM'])),flush=True)
  assert not errors,errors
  b.close()
  quit()
 def trip(action='',n=1,touch=False,dt=1/60,snap=''):
  r=g.evaluate('args=>trip(...args)',[n,action,touch,dt,bool(snap)])
  if snap:
   print(snap,r,flush=True)
   g.screenshot(path=str(Path(tempfile.gettempdir())/('fly'+snap+'.png')))
  return r
 if os.getenv('PHONE'):
  g.set_viewport_size({"width":720,"height":1690})
  def phone(height,filename):
   g.evaluate('h=>phoneScene(h)',height)
   g.screenshot(path=str(Path(tempfile.gettempdir())/f'flight-{filename}.png'),clip={'x':0,'y':0,'width':720,'height':height})
  trip('',45)
  phone(1558,'ready')
  trip('Space')
  trip('',25)
  for i in [768,960,1100,1281,1558,1650]:phone(i,i)
  for i in range(24):
   g.evaluate('''i=>{
    phoneScene([960,1281,1558][i%3],true)
    for(let j=0;j<61;j++){
     let r=trip(1,"",true,.05,false)
     if(r.score>i)return
    }
    throw Error('Missed '+i)
   }''',i)
  r=trip('',64,True,.05)
  phone(1558,'win')
  assert not errors and r['score']==24 and r['flies']==24
  print('Portrait',r)
  trip('Space')
  steady=trip('steady',46,True)
  assert steady['steady'] and 5<steady['vx']<6
  assert not trip('',1,True)['steady']
  b.close()
  quit()
 assert trip(snap='ready')['mode']=='ready'
 trip('Space',1)
 trip('keys',70,snap='first')
 trip('keys',231,snap='up')
 trip('keys',99,snap='sun')
 trip('keys',520,snap='shift')
 trip('keys',216,snap='rapid')
 trip('keys',1000,snap='late')
 w=trip('keys',600,snap='win')
 assert w['mode']=='results' and w['score']==24 and w['flies']==24 and w['state']['money']==170
 assert w['state']['fire']['flight']==dict(best=24,wins=1,plays=1)
 assert trip([181,612],1,True,.07,'tap')['mode']=='play'
 trip('drag',210,True,.07,'drag')
 u=trip('drag',450,True,.07,'dragWin')
 assert u['mode']=='results' and u['score']==24 and u['flies']==24 and u['state']['money']==260
 trip('Space')
 idle=trip('',2800,snap='idle')
 assert idle['state']['money']==260 and idle['state']['fire']['flight']==dict(best=24,wins=2,plays=3)
 assert idle['saves']==3 and idle['score']==0
 trip('Space')
 trip('keys',240,snap='again')
 q=trip([86,48])
 assert q['exits']==1 and q['saves']==3 and q['state']==idle['state']
 assert trip('Escape')['exits']==1
 assert not errors,errors
 b.close()
