import os
from playwright.sync_api import sync_playwright
from pathlib import Path
s=Path('src/music.js').read_text().replace('export function ', 'function ').replace('ac=new C()', 'ac=window._bac=new C()')
b=Path('src/bellSound.js').read_text().replace("export function ","function ")
with sync_playwright() as p:
 br=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 t=br.new_page()
 print(t.evaluate("async ()=>{"+s+';{'+b+"""
 const sleep=ms=>new Promise(done=>setTimeout(done,ms))
 const m=createMusic([])
 const lake=bellSound({music:m})
 lake.greet()
 m.tune('silent');m.unlock();await sleep(120)
 lake.tick(.16,0)
 lake.strike(1)
 await sleep(60)
 m.suspend(true)
 await sleep(110)
 const then=window._bac.currentTime
 for(let i=0;i<50;i++)lake.tick(.016,1)
 await sleep(150)
 if(then!==window._bac.currentTime)throw Error('Suspended clock moved')
 m.suspend(false)
 await sleep(150)
 if(window._bac.currentTime<=then)throw Error('Timer failed to resume')
 lake.strike(3)
 lake.solved(3)
 lake.breach()
 lake.tick(.016,1)
 m.mute(true)
 lake.leave();lake.leave()
 m.tune('mine');m.mute(false)
 await sleep(400)
 if(!m.position().playing)throw Error('Mine did not resume')
 m.suspend(true)
 return 'PASS late unlock, suspension, resume, mid-song exit, prior mine score'
 }}"""))
 br.close()
