from playwright.sync_api import sync_playwright
from pathlib import Path
import os,time,json,sys
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BROWSER','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1280,'height':720})
 err=[]
 page.on('pageerror',lambda e:err.append(str(e)))
 page.goto((root/'Bootyhole-First.html').as_uri())
 page.wait_for_function("loaded&&buttons.length>0")
 page.mouse.click(380,510)
 page.wait_for_function('game&&game.t>.03')
 print('started',page.evaluate('[screen,music.paused,music.currentTime,ac.state,game.seed]'),flush=True)
 page.evaluate("""()=>{
 window.framesLogged=[];window.bad=[];let prev=performance.now();function audit(){if(screen==='play'){
 let tm=performance.now();framesLogged.push(tm-prev);prev=tm;
 if(game.bag!==game.gross-game.bank-game.spilled||game.x<0||game.x>2||Math.abs(game.t-music.currentTime)>.21)bad.push([game.t,game.x,music.currentTime])
 requestAnimationFrame(audit)}}audit();
 let bb=0,ss=0;
 function ev(code){window.dispatchEvent(new KeyboardEvent('keydown',{code}));window.dispatchEvent(new KeyboardEvent('keyup',{code}))}
 let tick=setInterval(()=>{
 if(screen==='done'){clearInterval(tick);return}
 if(screen!=='play')return
 let a=game.rows[game.i];if(!a)return;
 let t=music.currentTime;
 if(t>a.t-.412&&bb!==a.j){
  bb=a.j;
  let dest=a.tiles.indexOf('bank');if(dest>=0){if(game.risk===1)dest=1}
  if(dest<0)dest=a.tiles.findIndex(k=>['coal','seam','fries','gold','fiesta'].includes(k))
  if(dest>=0)ev('Digit'+(dest+1))
 }
 if(t>a.t-.03&&ss!==a.j){ev('Space');ss=a.j}
 },9)
}""")
 for j in range(10):
  time.sleep(10)
  print('tick',page.evaluate('[screen,game.t,game.i,game.bank,game.bag,game.perfect,game.bonks,music.currentTime,disabled]'),flush=True)
 page.wait_for_function("screen==='done'",timeout=17000)
 page.wait_for_timeout(1000)
 obj=page.evaluate("""()=>{let f=framesLogged;f.sort((a,b)=>a-b);return {seed:game.seed,report,n:f.length,fps:f.length*1000/f.reduce((x,y)=>x+y,0),median:f[f.length>>1],p95:f[Math.floor(f.length*.95)],errors:bad.length,examples:bad.slice(0,3),noAudio:disabled}}""")
 page.screenshot(path='/tmp/livegame.png')
 obj['pageErrors']=err
 print(json.dumps(obj,indent=2),flush=True)
 assert not err and not obj['noAudio'] and obj['report']['win']
 b.close()
