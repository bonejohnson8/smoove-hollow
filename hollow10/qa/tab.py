"""Offline tab-sharing check for the portable HTML. Run with python qa/tab.py.
Only our own about:blank fixture is opened. Try Chromium tab capture by title.
In headless shells that lack a picker, use the fixture video's real WebM
audio and video tracks via captureStream, supplying the missing surface hint.
"""
from boot import sync_playwright, os, Path, url
from uuid import uuid4

title='Hollow local fixture '+uuid4().hex
fixture="""(title)=>{
  game.renderer.setSize(480,270,false);
  const qa=window.tabQA={title,native:'untried',streams:[],mode:'ok',texts:[],draw:null};
  const open=window.open.bind(window);
  window.open=(address,target,flags)=>{
    qa.request=[address,target,flags];
    if(address!=='https://tv.slop.cc/live')throw Error('Unexpected player URL');
    // about:blank inherits this local file's origin. Never visit the live service.
    const tab=qa.tab=open('about:blank','_blank');
    tab.document.title=title;
    tab.document.body.style='margin:0;background:black';
    let video=qa.fixture=tab.document.createElement('video');
    video.muted=video.autoplay=video.loop=video.playsInline=true;
    video.style='width:100%;height:100vh;object-fit:contain';
    const data=Uint8Array.from(atob(document.querySelector('#matinee').textContent.trim()),c=>c.charCodeAt(0));
    video.src=URL.createObjectURL(new Blob([data],{type:'video/webm'}));
    tab.document.body.appendChild(video);
    video.play();
    return null;
  };
  const md=navigator.mediaDevices,native=md.getDisplayMedia?.bind(md);
  md.getDisplayMedia=async opts=>{
    qa.options=opts;
    let stream;
    if(qa.mode==='cancel')throw new DOMException('Cancelled test picker','NotAllowedError');
    if(qa.native==='untried'&&qa.mode==='ok'){
      try{
        stream=await native(opts);
        qa.native='captured '+stream.getVideoTracks()[0].getSettings().displaySurface;
      }catch(e){qa.native=e.name+': '+e.message}
    }
    if(!stream){
      stream=qa.fixture.captureStream();
      const track=stream.getVideoTracks()[0],settings=track.getSettings();
      const surface=qa.mode==='unknown'?undefined:qa.mode==='window'?'window':'browser';
      track.getSettings=()=>({...settings,displaySurface:surface});
    }
    qa.streams.push(stream);
    if(qa.mode==='pending')await new Promise(r=>qa.resolve=r);
    return stream;
  };
  qa.allStopped=()=>qa.streams.every(s=>s.getTracks().every(t=>t.readyState==='ended'));
  const hud=document.getElementById('hud').getContext('2d'),text=hud.fillText.bind(hud),draw=hud.drawImage.bind(hud);
  hud.fillText=(str,...a)=>{qa.texts.push(str);return text(str,...a)};
  hud.drawImage=(img,...a)=>{if(img instanceof HTMLVideoElement)qa.draw=a;return draw(img,...a)};
  window.tick=()=>{qa.texts=[];qa.draw=null;game.step(.05);return game.stage?.mode||game.mode};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),
        args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',
              '--enable-usermedia-screen-capturing','--auto-select-tab-capture-source-by-title='+title,
              '--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling'])
    context=browser.new_context(viewport={'width':1280,'height':720})
    errors=[]
    context.route('http://**',lambda r:(errors.append(r.request.url),r.abort()))
    context.route('https://**',lambda r:(errors.append(r.request.url),r.abort()))
    p=context.new_page()
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url+'#qa')
    p.wait_for_function('!!window.game')
    p.evaluate(fixture,title)
    def tick():
        return p.evaluate('tick()')
    def key(k):
        p.keyboard.press(k)
        return tick()
    def click(x,y):
        p.mouse.click(x,y)
        return tick()
    def share(mode='ok'):
        p.evaluate("m=>tabQA.mode=m",mode)
        click(812,391)
    def stopped():
        p.wait_for_function('tabQA.allStopped()',timeout=4000)
        assert p.evaluate('!game.stage?.video')
    def movie():
        share()
        p.wait_for_function("game.stage.source==='tab' && game.stage.video.readyState>=2 && !game.stage.video.paused",timeout=9000)
        assert tick()=='movie'
        assert p.evaluate("game.stage.video.srcObject===tabQA.streams.at(-1)")
    assert key('c')=='lobby'
    assert key('t')=='connect'
    with p.expect_popup() as opened:
        click(460,395)
    clip=opened.value
    assert clip.url=='about:blank' and clip.title()==title
    clip.wait_for_function('document.querySelector("video")?.currentTime>0')
    p.bring_to_front()
    p.wait_for_function('document.hasFocus()')
    assert p.evaluate('tabQA.request')==['https://tv.slop.cc/live','_blank','noopener,noreferrer']
    share('cancel')
    assert tick()=='connect' and p.evaluate("tabQA.texts.some(x=>/cancel/i.test(x))")
    opts=p.evaluate('tabQA.options')
    assert opts['audio'] and opts['video']['displaySurface']=='browser'
    for name in ('selfBrowserSurface','surfaceSwitching','systemAudio','monitorTypeSurfaces'):
        assert opts[name]=='exclude'
    assert p.evaluate('tabQA.streams.length===0')
    for mode in ('window','unknown'):
        share(mode)
        assert tick()=='connect' and p.evaluate("tabQA.texts.some(x=>/browser tab only/i.test(x))")
        stopped()
    print('Cancelled picker, non-tab and unknown-surface rejection passed.',flush=True)
    movie()
    print('Native picker:',p.evaluate('tabQA.native'),flush=True)
    print('Using captureStream fallback.' if not p.evaluate("tabQA.native.startsWith('captured')") else 'Native capture worked.')
    print('Captured tracks:',p.evaluate('tabQA.streams.at(-1).getTracks().map(t=>t.kind)'),flush=True)
    if not p.evaluate("tabQA.native.startsWith('captured')"):
        assert p.evaluate("tabQA.streams.at(-1).getAudioTracks().length===1")
    p.wait_for_function('game.stage.video.currentTime>0')
    key('b')
    assert p.evaluate('game.stage.flat && tabQA.draw.length===8')
    click(947,687)
    tick()
    x,y,w,h=p.evaluate('tabQA.draw.slice(4)')
    p.mouse.move(x+w*.25,y+h*.25)
    p.mouse.down()
    tick()
    p.mouse.move(x+w*.75,y+h*.75)
    tick()
    p.mouse.up()
    tick()
    tick()
    crop=p.evaluate('game.stage.crop')
    assert crop and all(abs(u-v)<.005 for u,v in zip(crop,[.25,.25,.5,.5])),crop
    assert p.evaluate("""()=>{const v=game.stage.video;return tabQA.draw.slice(0,4).every(
        (a,i)=>Math.abs(a-game.stage.crop[i]*(i%2?v.videoHeight:v.videoWidth))<.1)}""")
    click(947,687)
    assert p.evaluate('!game.stage.crop')
    click(947,687)
    click(630,669)
    assert p.evaluate("!game.stage.crop && tabQA.texts.includes('Crop tab')")
    key('v')
    assert p.evaluate('game.stage.video.muted')
    key('v')
    assert p.evaluate('!game.stage.video.muted')
    assert key('Escape')=='lobby'
    stopped()
    print('Projection, crop, reset, cancel, mute and return to program passed.',flush=True)
    key('t')
    movie()
    # Calling stop() from JS omits the browser's ended event, so reproduce
    # that event in the fixture and verify the game also stops the audio.
    p.evaluate("""()=>{const t=tabQA.streams.at(-1).getVideoTracks()[0];
      t.stop();t.dispatchEvent(new Event('ended'));}""")
    p.wait_for_function("game.stage.mode==='connect'",timeout=5000)
    stopped()
    assert tick()=='connect' and p.evaluate("tabQA.texts.some(x=>/sharing stopped/i.test(x))")
    clip.close()
    with p.expect_popup() as opened:
        click(460,395)
    clip=opened.value
    clip.wait_for_function('document.querySelector("video")?.currentTime>0')
    p.bring_to_front()
    movie()
    assert click(77,686)==''
    stopped()
    assert key('c')=='lobby' and key('t')=='connect'
    share('pending')
    assert key('Escape')=='lobby' and key('Escape')==''
    p.evaluate('tabQA.resolve()')
    stopped()
    assert p.evaluate("!game.mode && !game.stage")
    clip.close()
    assert not errors,errors
    print('Simulated sharing stop, reconnect, exit and late picker cleanup passed. No remote requests.',flush=True)
    browser.close()
