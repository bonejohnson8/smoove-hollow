from playwright.sync_api import sync_playwright
from pathlib import Path
import os,time,sys
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('BROWSER','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 ev=page.evaluate
 page.goto((root/'Bootyhole-First.html').as_uri())
 wait=page.wait_for_timeout
 key=page.keyboard.press
 click=page.mouse.click
 def image(f):
  wait(189)
  page.screenshot(path='/tmp/g'+f+'.png')
 page.wait_for_function("loaded&&buttons.length>0")
 image('home')
 click(383,602);image('help');assert ev("screen==='help'")
 click(642,582);wait(260);assert ev("screen==='play'")
 key('ArrowRight');wait(150);assert ev('game.lane===2')
 key('ArrowLeft');wait(120);assert ev('game.lane===1')
 click(78,623);assert ev('game.lane===0')
 click(640,467);assert ev("game.lane===1")
 page.wait_for_function('game.t>1.984')
 key('Space');wait(255);print('first hit',ev('[game.t,game.bag,game.best,game.stomp,game.tilt]'))
 key('Escape');image('pause');pt=ev('game.t')
 click(642,405);image('help2');key('Escape');wait(121)
 assert ev('game.t')==pt
 key('KeyM');assert ev('music.muted')
 key('Enter');wait(51);key('KeyM')
 wait(250);assert ev("!music.paused&&game.t>0.11+"+str(pt))
 click(1232,52);wait(181);assert ev("screen==='pause'")
 click(631,490);wait(128);assert ev("screen==='home'")
 key('Enter');wait(180)
 ev("simOnly=true;music.pause();syncTo(106.185)");wait(812);image('loss')
 assert ev("screen==='done' && !report.win")
 s=ev('game.seed')
 click(487,508);wait(150);assert ev("screen==='play' && game.seed==="+str(s))
 ev("syncTo(106.185)");wait(900);click(813,511);wait(128)
 assert ev("screen==='play' && game.seed!=="+str(s))
 print('keyboard and pointer, score, replay, help and pause passed',errors)
 assert not errors;page.close()
 mobile=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
 mobile.on('pageerror',lambda e:errors.append(str(e)))
 mobile.goto((root/'Bootyhole-First.html').as_uri());mobile.wait_for_function('loaded&&buttons.length>0');mobile.wait_for_timeout(219)
 screen=mobile.evaluate("({w:innerWidth,h:innerHeight,b:cv.getBoundingClientRect().toJSON()})")
 print('phone',screen)
 def tap(x,y):
  box=screen['b'];mobile.touchscreen.tap(box['right']-y*box['width']/720,box['top']+x*box['height']/1280)
  mobile.wait_for_timeout(120)
 tap(395,506);tap(86,626);tap(1154,612)
 print(mobile.evaluate('[game.lane,game.stomp,screen,music.paused]'))
 assert mobile.evaluate('game.lane===0 && game.stomp>=0')
 tap(1237,53);assert mobile.evaluate("screen==='pause'")
 mobile.set_viewport_size({'width':844,'height':390});mobile.wait_for_timeout(210);assert mobile.evaluate("!vertical && screen==='pause'")
 print('touch and resize passed',errors)
 assert not errors;b.close()
