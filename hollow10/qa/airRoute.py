"""End-to-end demo and rewards regression. Use --record to capture 20 fps frames and --phone for the native phone layout."""
from mobile_view import *
import json,base64,time
phone='--phone' in sys.argv
frames='--record' in sys.argv
shots='--shots' in sys.argv or frames
out=Path('qa/mobile7' if phone else 'qa/frames7')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b,p,errors=mobile(pw,390,844) if phone else page(pw)
 p.set_default_timeout(90000)
 clips=p.evaluate(Path('qa/airRoute.js').read_text())
 if frames:p.evaluate('scoreClock()')
 print(clips,flush=True)
 num=0; start=time.time();lengths={}
 for j,(key,count) in enumerate(clips):
  snap={'vinyl':49,'radio':42,'launch':8,'stars':78,'premiere':97,'landing':12,'valley':39,'gold':11,'night':15,'ridge':33,'mine':22}.get(key,count//2)
  lengths[key]=[num,count]
  for f in range(count):
   save=frames or shots and f==snap
   im=p.evaluate('next',[j,f,save])
   if im:
    raw=base64.b64decode(im)
    if frames:(out/f'{num:04d}.jpg').write_bytes(raw)
    if f==snap:(out/(key+'.jpg')).write_bytes(raw)
   num+=1
  print(key,num,round(time.time()-start,1),p.evaluate('status7()'),flush=True)
 (out/'chapters.json').write_text(json.dumps(lengths))
 result=p.evaluate('after()')
 print('Show, encore, daily request, 8 masters, repeat, legacy rhythm and pin',result,flush=True)
 p.reload();p.wait_for_function('!!window.game')
 assert p.evaluate('[game.s.money,game.s.coal,game.s.day,game.s.broadcast]')==result
 assert not errors,errors
 print('PASS full new-journal adventure, rewards and reload, no score or progress injection',flush=True)
 b.close()
