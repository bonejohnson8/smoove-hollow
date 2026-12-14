from pathlib import Path
from playwright.sync_api import sync_playwright
import os,time,sys
from PIL import Image
os.chdir(Path(__file__).resolve().parents[1])
url=(Path.cwd().parent/'Smoove-Hollow-10.html').as_uri()
def page(pw,live=False):
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-background-timer-throttling'])
 p=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e: (print('PAGE ERROR',e, e.stack[:300]),errors.append(str(e))))
 p.on('console',lambda e:print('CONSOLE',e.type,e.text[:300]) if e.type in ['error','warning'] else None)
 p.goto(url+('' if live else '#qa'))
 p.wait_for_function("document.querySelector('#loading').style.display==='none'||document.getElementById('loading').innerText.includes('Could not')")
 assert 'Could not' not in p.locator('#loading').inner_text(),p.locator('#loading').inner_text()
 return b,p,errors
def shot(p,name):
 p.screenshot(path='qa/'+name+'.png')
 im=Image.open('qa/'+name+'.png');im.thumbnail((800,450));im.save('qa/small-'+name+'.png')
if __name__=='__main__':
 with sync_playwright() as pw:
  b,p,err=page(pw)
  print('site can',p.evaluate('game.sites.map(p=>[p.id,game.world.can(p.x,p.y)])'))
  print('GL',p.evaluate('game.renderer.info.render'))
  shot(p,'splash')
  p.keyboard.press('Enter')
  p.evaluate('''() => {let g=game;window.step=(n=1,k='',dt=.05)=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(dt,i===n-1);return [g.mode,g.ctx.modal?.name,g.world.near?.id,g.s.x,g.s.z]};step(60)}''')
  shot(p,'town')
  print('GL',p.evaluate('game.renderer.info.render'))
  for n,k in [('map','KeyM'),('journal','KeyI')]:
   print(n,p.evaluate("step(2,'"+k+"')"));shot(p,'main-'+n)
  print(p.evaluate("step(2,'Escape')"))
  for i in [2,1,3,4,6,7,0,13,14,9,10,8,11,12,15,5]:
   print('warp',i,p.evaluate('game.ctx.open("map",'+str(i)+');game.ctx.choose();step(9)'))
   if i in [2,4,3,6,13,9,15]:shot(p,'street'+str(i))
   print('enter',p.evaluate("step(7,'Space')"))
   if i==5:
    p.wait_for_timeout(3100);shot(p,'cabinet');p.locator('#back').click()
   else:
    shot(p,'inside'+str(i))
    print('exit',p.evaluate("step(6,'Escape')"))
  assert not err
  print('OK')
