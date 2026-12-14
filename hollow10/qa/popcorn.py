from pathlib import Path
from playwright.sync_api import sync_playwright
import os, base64, subprocess, tempfile
folder=Path(__file__).resolve().parents[1]
os.chdir(folder)
code=subprocess.check_output(['node_modules/.bin/esbuild','qa/popcorn-view.js','--bundle'])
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
 def trip(action='',n=1,touch=False,dt=1/60,snap=''):
  r=g.evaluate('args=>trip(...args)',[n,action,touch,dt,bool(snap)])
  if snap:
   print(snap,r,flush=True)
   g.screenshot(path=str(Path(tempfile.gettempdir())/('pop'+snap+'.png')))
  return r
 assert trip(snap='ready')['mode']=='ready'
 trip('Space',1)
 trip('keys',267,snap='white')
 trip('keys',57,snap='gold')
 trip('keys',621,snap='shift')
 trip('keys',216,snap='rapid')
 trip('keys',135,snap='late')
 w=trip('keys',196,snap='win')
 q=w['state']['show']
 assert w['mode']=='results' and q['reel'] and q['popcornWins']==1 and q['popcornPlays']==1
 assert w['state']['money']==80+q['popcornPrize'] and w['saves']==1
 assert trip('',500)['state']==w['state']
 assert trip([494,461],1,True)['mode']=='play'
 a=trip('drag',375,True,.07,snap='touch')
 assert a['mode']=='results' and a['state']['show']['popcornWins']==2
 assert trip([778,467],1,True)['rides']==['smith']
 assert trip('KeyD')['mode']=='play'
 z=trip('',1555,snap='idle')
 assert z['state']['show']['popcornWins']==2 and z['saves']==3
 assert z['state']['show']['popcornPlays']==3 and z['state']['show']['reel']
 assert z['state']['money']==a['state']['money']
 assert trip('KeyD')['mode']=='play'
 assert trip('keys',1130)['pops']>=18
 early=trip('Escape')
 assert early['exits']==1 and early['saves']==4 and early['state']['show']['popcornWins']==3
 assert trip('',700)['state']==early['state']
 assert not errors,errors
 print('Passed keyboard, pointer, repeat play, touch, idle, rewards and quest routing')
 b.close()
