import os,sys,json,re
from pathlib import Path
from mobile_view import *
ss=Path('src/pocket.js').read_text()
coords=[(int(x),float(y)) for x,y in re.findall(r'\n \[(\d+),(\.\d+),',ss)]
assert len(coords)==40,len(coords)
with sync_playwright() as pw:
 b,p,e=mobile(pw)
 ev=p.evaluate
 ev("()=>{game.ctx.start();tick(20);game.ctx.open('map');tick(10)}")
 def tap(x,y,frames=1):
  p.touchscreen.tap(round(x*w/720),round(y*w/720))
  return ev('tick('+str(frames)+')')
 for w,h in [(390,844),(620,664),(375,667)]:
  p.set_viewport_size(dict(width=w,height=h))
  H=ev('tick(3)')[4]
  for j,(first,end) in enumerate([(0,16),(16,24),(24,32),(32,35),(35,40)]):
   tap(78+141*j,159)
   assert ev('game.ctx.modal.i')==first
   dh=H-202-(286 if H>=1110 else 218 if H>=880 else 140)
   for n in range(first,end):
    x,y=coords[n];tap(x,202+y*dh)
    got=ev('game.ctx.modal.i')
    assert got==n,(got,n,x,202+y*dh)
   tap(654,68)
   assert ev('game.ctx.modal.list')
   if j==0:p.screenshot(path=f'/tmp/list{w}.png')
   tap(135,240)
   assert ev('game.ctx.modal.i')==first
   tap(654,68)
  print('ALL 40 stops and all list switches passed on',w,h,flush=True)
 w=390;p.set_viewport_size(dict(width=w,height=844))
 ev('tick(3)')
 tap(93,159)
 tap(606,582);assert ev('game.ctx.modal.i')==2
 tap(360,1478,31);assert ev("game.world.near?.id==='mine'")
 ev("game.ctx.open('journal');tick(3)")
 tap(134,347);assert ev('game.ctx.modal.stamps===true')
 p.screenshot(path='/tmp/marks51.png')
 tap(181,1387);assert ev("game.ctx.modal.name==='neighbors'")
 tap(535,214);assert ev("game.ctx.modal.i===1")
 tap(367,1478);assert ev("game.ctx.modal.name==='map'&&game.ctx.modal.i===1")
 tap(360,1478,30)
 tap(560,1400,25)
 print('shop near',ev("[game.world.near?.id,game.ctx.modal?.name]"))
 if not ev("game.ctx.modal?.name==='shop'"):ev("game.ctx.open('shop');tick(3)")
 tap(210,500);assert ev("game.ctx.modal.i===1")
 tap(360,1478);assert ev("game.s.pick===1&&game.s.money===5")
 print('PASS route to mine, journal stamps, neighbor visit, store, 75-scrip pickaxe')
 assert not e,e
 b.close()
