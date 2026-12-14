"""Local film playback, corruption handling and the direct cinema link in Chromium."""
from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.on('filechooser',lambda event: print('File picker opened'))
 remote=[]
 p.on('request',lambda req: remote.append(req.url) if req.url.startswith('http') else None)
 p.evaluate("""() => {
  window.tick=(k='',n=1)=>{
   if(k)game.hit(k)
   for(let i=0;i<n;i++)game.step(1/60,i===n-1)
   let a=game.stage
   return [a?.mode,a?.source,!!a?.video?.paused,a?.flat,a?.seat,!!a?.video?.muted]
  }
 }""")
 assert p.evaluate("tick('KeyC',25)")[0]=='lobby'
 p.set_input_files('#film',{'name':'broken.webm','mimeType':'video/webm','buffer':b'broken'})
 p.wait_for_function("game.stage.mode==='lobby'")
 assert p.evaluate("tick()[0]")=='lobby'
 print('Invalid file returns to the program')
 with p.expect_file_chooser(timeout=6500) as picker:
  p.mouse.click(884,452)
 picker.value.set_files('assets/matinee.webm')
 p.wait_for_function("game.stage.video?.currentTime>0.05&&game.stage.video.readyState>=2")
 print('Playing local WebM',p.evaluate('tick()'))
 assert p.evaluate("tick('Space')[2]")
 assert p.evaluate("tick('KeyV')[5]&&game.stage.video.paused")
 assert p.evaluate("!tick('KeyV')[5]&&game.stage.video.paused")
 assert p.evaluate("tick('KeyD')[4]===2&&tick('KeyA')[4]===1")
 assert p.evaluate("tick('KeyB')[3]")
 p.mouse.click(635,651)
 p.wait_for_function('!game.stage.video.seeking')
 assert 51<p.evaluate('game.stage.video.currentTime')<54
 assert not p.evaluate("tick('Space')[2]")
 p.evaluate("window.oldVideo=game.stage.video;tick('Escape')")
 assert p.evaluate("!oldVideo.getAttribute('src')&&!oldVideo.srcObject&&game.stage.mode==='lobby'")
 print('Pause, mute, seats, flat mode, seek, resume and cleanup passed')
 p.goto(url+'#cinema')
 p.reload()
 p.wait_for_function("document.querySelector('#loading').style.display==='none'")
 p.wait_for_timeout(1000)
 with p.expect_file_chooser() as picker:
  p.keyboard.press('l')
 picker.value.set_files('assets/matinee.webm')
 p.wait_for_timeout(1000)
 p.keyboard.press('f')
 p.wait_for_function('!!document.fullscreenElement')
 print('Cinema link, keyboard picker and fullscreen passed')
 assert not remote and not e,(remote,e)
 b.close()
