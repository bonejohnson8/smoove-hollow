"""Local integration check for the extracted Picture Show host package.

Requires Playwright, Pillow and FFmpeg with VP8 and Opus. No Slop TV URLs are
fetched. A same-origin fixture supplies two independently decoded real videos.
"""
from boot import Path, Image, os, sys, sync_playwright
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
import subprocess, io, time

fixture = b'''<!doctype html><meta charset="UTF-8">
<style>html,body{margin:0;background:#ff00fa}video{width:64vw}</style>
<main class="onair">
<video class="lv-video" id="sunset" src="/a.webm" autoplay muted loop playsinline></video>
<video class="lv-video" id="lagoon" src="/b.webm" autoplay muted loop playsinline hidden></video>
</main>
<script>
window.switchTo = id=>{
 for(const deck of document.querySelectorAll('video')) deck.hidden=deck.id!==id;
};
</script>'''
archive=Path(sys.argv[1] if len(sys.argv)>1 else '../Grand-Tour-Host.zip').resolve()

def webm(tmp):
    for name,hue,hz in [('a','0xdb3f22',360),('b','0x19d6bd',660)]:
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',
            '-f','lavfi','-i',f'color=c={hue}:s=320x180:r=12:d=7',
            '-f','lavfi','-i',f'sine=frequency={hz}:duration=7',
            '-vf',"drawbox=x=8:y=8:w=30:h=18:color=white:t=fill",
            '-c:v','libvpx','-deadline','realtime','-pix_fmt','yuv420p',
            '-c:a','libopus','-shortest',str(tmp/(name+'.webm'))],check=True)

def extracted(tmp):
    with ZipFile(archive) as z:
        assert z.testzip() is None
        z.extractall(tmp)
    indexes=sorted(tmp.rglob('index.html'),key=lambda p:len(p.parts))
    if not indexes:raise RuntimeError('No host index.html found')
    target=next((p for p in indexes if p.parent.name=='picture-show'),indexes[0])
    return target.parent

def run(tmp):
    host=extracted(tmp)
    print('Serving',host.relative_to(tmp),'from',archive.name,flush=True)
    webm(tmp)
    class Handler(SimpleHTTPRequestHandler):
        protocol_version='HTTP/1.1'
        broken=False
        def __init__(self,*args,**kw):super().__init__(*args,directory=str(host),**kw)
        def log_message(self,*args):pass
        def end_headers(self):
            if getattr(self,'game_document',False):
                self.send_header("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; frame-src 'self'; media-src 'self' blob:; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'self'; base-uri 'none'; object-src 'none'; require-trusted-types-for 'script'; trusted-types sloptv")
            super().end_headers()
        def do_GET(self):
            path=urlsplit(self.path).path
            self.game_document=path in ('/picture-show/','/picture-show/index.html','/picture-show/runner.html')
            if path.startswith('/picture-show/') and path!='/picture-show/assets/matinee.webm':
                self.path=path[len('/picture-show'):]
                return super().do_GET()
            if path in ('/a.webm','/b.webm','/picture-show/assets/matinee.webm'):
                video=host/'assets/matinee.webm' if path.startswith('/picture-show/') else tmp/path[1:]
                data=video.read_bytes()
                byte_range=self.headers.get('Range','')
                if byte_range.startswith('bytes='):
                    first,last=byte_range[6:].split('-',1)
                    start=int(first or 0)
                    end=min(len(data)-1,int(last or len(data)-1))
                    self.send_response(206)
                    self.send_header('Content-Range',f'bytes {start}-{end}/{len(data)}')
                    data=data[start:end+1]
                else:self.send_response(200)
                # Chromium can cancel an outstanding range on movie exit.
                # The fixture needn't keep that socket open for the next request.
                self.send_header('Connection','close')
                self.send_header('Accept-Ranges','bytes')
                self.send_header('Content-Type','video/webm')
            elif path=='/live':
                data=b'<!doctype html><main>Channel offline</main>' if self.broken else fixture
                self.send_response(200)
                self.send_header('Content-Security-Policy',"frame-ancestors 'self'")
                self.send_header('Content-Type','text/html; charset=utf-8')
            else:
                data=b''
                self.send_response(204)
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            try:self.wfile.write(data)
            except (BrokenPipeError,ConnectionResetError):self.close_connection=True
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    Thread(target=server.serve_forever,daemon=True).start()
    origin='http://127.0.0.1:'+str(server.server_port)
    base=origin+'/picture-show/'
    print('Loopback only. Fixture path /live',flush=True)
    try:
      with sync_playwright() as pw:
        browser=pw.chromium.launch(
            executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),
            args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-background-timer-throttling'])
        p=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]; external=[]; bad=[]; responses={}
        p.on('response',lambda r:responses.update({urlsplit(r.url).path:r.status}))
        p.on('pageerror',lambda e:(print('JS error',e,flush=True),errors.append(str(e))))
        p.on('console',lambda m:print(m.type,m.text[:220],flush=True) if m.type=='error' else None)
        def onlylocal(r):
            url=r.request.url
            if url.startswith((origin+'/', 'blob:', 'data:')):r.continue_()
            else:external.append(url);r.abort()
        p.route('**/*',onlylocal)
        p.add_init_script('''window.policyErrors = []
            addEventListener('securitypolicyviolation', e => {
                policyErrors.push([e.effectiveDirective, e.blockedURI])
            })''')
        p.goto(base+'#qa')
        def until(code,arg=None):
            # Playwright's wait_for_function uses page-side eval on some builds.
            # Keep assertions in the test client when Trusted Types are enforced.
            start=time.monotonic()
            while time.monotonic()-start < 45:
                if p.evaluate(code,arg):return
                p.wait_for_timeout(80)
            raise TimeoutError(code)
        until("!!window.game||document.querySelector('#loading span')?.textContent.includes('Could not')")
        assert p.evaluate('!!window.game'),p.locator('#loading').inner_text()
        p.evaluate("""()=>{
          window.advance=(n=6)=>{
            for(let i=0;i<n;i++)game.step(.05,i===n-1);
            const a=game.stage,v=a?.video
            return [game.mode,a?.mode,a?.source,a?.seat,a?.flat,v?.id,game.s.muted]
          }
          window.sample=(x=640,y=333)=>Array.from(document.getElementById('hud').getContext('2d').getImageData(x,y,1,1).data)
          window.decks=()=>[...document.querySelector('iframe').contentDocument.querySelectorAll('video')].map(v=>[v.id,v.hidden,v.paused,v.muted,v.currentTime,v.readyState,v.webkitAudioDecodedByteCount||0])
        }""")
        def tick(n=6):return p.evaluate('n=>advance(n)',n)
        def key(k,n=6):p.keyboard.press(k);return tick(n)
        def expect_deck(name):
            until("""name=>{
              let f=document.querySelector('iframe')
              if(!f||!f.contentDocument)return false
              let deck=f.contentDocument.getElementById(name)
              return deck&&!deck.hidden&&deck.readyState>=2
            }""",arg=name)
            tick(10)
            # The short clips can loop between separate Playwright calls.
            # Snapshot playback and the projected pixel on the same decoded frame.
            until("""name=>{
              const v=game.stage.video
              if(v?.id!==name||v.paused||v.currentTime<=0||v.readyState<2)return false
              window.observed=[advance(6),decks(),sample()]
              return true
            }""",arg=name)
            st,decks,pixel=p.evaluate('observed')
            print('On air',st,'Decks',decks,'Projected RGB',pixel,flush=True)
            assert st[:3]==['cinema','movie','air'] and st[5]==name
            assert all(d[1] or (not d[2] and d[5]>=2) for d in decks)
            assert all(d[3]==(d[1] or st[6]) for d in decks)
            assert pixel[0]>170 and pixel[1]<110 if name=='sunset' else pixel[0]<80 and pixel[1]>170
            assert pixel[3]==255
            return decks
        until('!!navigator.serviceWorker.controller')
        assert p.evaluate("async()=> (await navigator.serviceWorker.ready).scope")==base
        print('Hosted game service worker controls /picture-show/',flush=True)
        assert key('c')[:2]==['cinema','lobby']
        assert key('t')[:3]==['cinema','movie','air']
        deck=expect_deck('sunset')
        assert deck[0][6]>0,'missing decoded fixture audio'
        p.screenshot(path='qa/projection-sunset.png')
        assert key('d')[3]==2
        assert key('a')[3]==1
        assert key('a')[3]==0
        assert key('c')[1]=='movie'
        assert key('b')[4]
        assert p.evaluate('sample(141,281)[0]')>170
        assert key('b')[4] is False
        assert key('Space')[6] is True
        assert all(d[3] for d in p.evaluate('decks()'))
        p.evaluate("document.querySelector('iframe').contentWindow.switchTo('lagoon')")
        muted=expect_deck('lagoon')
        assert all(d[3] for d in muted)
        assert key('v')[6] is False
        assert expect_deck('lagoon')[1][6]>0
        p.screenshot(path='qa/projection-lagoon.png')
        assert p.evaluate('sample(141,281)[3]')==0
        key('h')
        assert p.evaluate('sample(800,26)[3]')==0
        p.evaluate("document.querySelector('iframe').contentWindow.switchTo('sunset')")
        expect_deck('sunset')
        # The host player should never leak through landscape or portrait letterboxes.
        for w,h in [(864,960),(1320,500)]:
            p.set_viewport_size({'width':w,'height':h});tick(8)
            s=Image.open(io.BytesIO(p.screenshot())).convert('RGB')
            p0=s.getpixel((11,11))
            print('Outer margin',w,h,p0,flush=True)
            if p0!=(20,32,42):
                bad.append((w,h,p0))
                s.save('qa/projection-margin-%s.png'%w)
        p.set_viewport_size({'width':1280,'height':720})
        # Let responsive layout clear held input from the previous viewport
        # before sending Escape. The #qa clock advances only on tick().
        assert tick(1)[:3]==['cinema','movie','air']
        assert key('Escape')[1]=='lobby'
        assert p.locator('iframe').count()==0
        assert p.evaluate('game.stage.video===null')
        assert key('Escape')[0]==''
        assert key('c')[:2]==['cinema','lobby']
        Handler.broken=True
        assert key('t')[2]=='air'
        until("document.querySelector('iframe')?.contentDocument?.body?.textContent.includes('Channel offline')")
        assert tick(330)[1]=='connect'
        assert p.locator('iframe').count()==0
        assert key('Escape')[1]=='lobby'
        assert key('Escape')[0]==''
        Handler.broken=False
        assert key('c')[:2]==['cinema','lobby']
        key('d')
        assert key('Space')[:3]==['cinema','movie','short']
        until("()=>game.stage.video?.currentTime>.2&&game.stage.video.readyState>=2")
        tick()
        v=p.evaluate("()=>{const v=game.stage.video;return [v.currentSrc,v.duration,v.paused,v.muted,v.webkitAudioDecodedByteCount]}")
        print('Matinee',v,flush=True)
        assert v[0]==base+'assets/matinee.webm' and v[1]>1 and not v[2] and not v[3] and v[4]>0
        p.screenshot(path='qa/projection-short.png')
        key('Space')
        assert p.evaluate('game.stage.video.paused')
        key('Space')
        assert not p.evaluate('game.stage.video.paused')
        assert key('Escape')[1]=='lobby' and key('Escape')[0]==''
        p.evaluate("game.world.warp('arcade');advance(12)")
        assert key('Space')[0]=='arcade'
        frame=p.frame_locator('#cab iframe')
        frame.locator('canvas').wait_for(state='visible')
        frame.locator('#load').wait_for(state='hidden')
        assert p.locator('#cab iframe').evaluate('f=>f.src')==base+'runner.html'
        assets=['runner.html','runner-1.js','runner-2.js','runner.css']
        codes=[responses.get('/picture-show/'+name) for name in assets]
        print('Arcade',dict(zip(assets,codes)),flush=True)
        assert all(code==200 for code in codes)
        p.keyboard.press('Enter')
        p.wait_for_timeout(700)
        p.screenshot(path='qa/projection-cab.png')
        p.keyboard.press('Escape')
        assert tick()[0]=='' and p.locator('iframe').count()==0
        violations=p.evaluate('window.policyErrors')
        assert not errors and not external and not violations,(errors,external,violations)
        print('PASS hosted matinee projection, pause, resume, arcade open, enter, and exit',flush=True)
        print('PASS three seats, flat mode, cheer, mute and hidden decks, A→B→A, controls, clean exit, offline fallback, no external requests',flush=True)
        browser.close()
        assert not bad,('Letterbox failure',bad)
    finally:server.shutdown();server.server_close()
if __name__=='__main__':
    with TemporaryDirectory() as d:run(Path(d))
