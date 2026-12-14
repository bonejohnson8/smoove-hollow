"""Hosted game install and offline check, with two consecutive releases on loopback.
Run python host.py then python qa/install.py [path-to-host-zip]."""
import os, sys, json, time, io, zipfile, hashlib
from pathlib import Path
from urllib.parse import urlsplit
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from threading import Thread
from PIL import Image
from playwright.sync_api import sync_playwright
bundle=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'Grand-Tour-Host.zip'
csp="default-src 'none'; script-src 'self'; style-src 'self'; frame-src 'self'; media-src 'self' blob:; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'self'; base-uri 'none'; object-src 'none'; require-trusted-types-for 'script'; trusted-types sloptv"
def run(tmp):
    with zipfile.ZipFile(bundle) as z:
        assert z.testzip() is None
        z.extractall(tmp)
    root=tmp/'picture-show'
    manifest=json.loads((root/'manifest.webmanifest').read_text())
    for size in [180,192,512]:
        with Image.open(root/f'icon-{size}.png') as image:assert image.size==(size,size)
    assert manifest.get('orientation','any')=='any'
    assert manifest['start_url']==manifest['scope']=='./' and manifest['display']=='standalone'
    requests=[]
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(tmp),**kw)
        def log_message(self,*a):pass
        def end_headers(self):
            self.send_header('Content-Security-Policy',csp)
            self.send_header('Cache-Control','no-cache')
            super().end_headers()
        def do_GET(self):
            path=urlsplit(self.path).path
            requests.append(path)
            if path in ('/live','/picture-show/unrelated','/favicon.ico'):
                self.send_response(204);self.end_headers();return
            super().do_GET()
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(server.server_port)+'/picture-show/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
            hand=bool(os.getenv('PHONE'))
            context=b.new_context(viewport={'width':390,'height':844} if hand else {'width':960,'height':540},has_touch=hand,is_mobile=hand,accept_downloads=True,service_workers='allow')
            p=context.new_page()
            errs=[]; responses=[]
            p.on('console',lambda m:print(m.type,m.text[:220],flush=True) if m.type in ('error','warning') else None)
            p.on('pageerror',lambda err:errs.append(str(err)))
            p.on('response',lambda r:responses.append((urlsplit(r.url).path,r.from_service_worker)))
            def wait(code):
                start=time.monotonic()
                while time.monotonic()-start<50:
                    if p.evaluate(code):return
                    p.wait_for_timeout(180)
                raise TimeoutError(code)
            p.goto(url+'#qa')
            wait('!!window.game')
            wait('!!navigator.serviceWorker.controller')
            assert p.evaluate("async()=> (await navigator.serviceWorker.ready).scope")==url
            wait("async()=> (await caches.keys()).length===1")
            keys=p.evaluate('caches.keys()')
            app=keys[0]
            contents=p.evaluate("async()=> (await (await caches.open((await caches.keys())[0])).keys()).map(r=>r.url)")
            assert len(contents)==11 and all(u.startswith(url) for u in contents),contents
            assert not any('runner' in u or 'matinee' in u or '/live' in u for u in requests)
            print('Installed',len(contents),'files,',sum((tmp/urlsplit(u).path[1:]).stat().st_size for u in contents),'bytes. No arcade or film preloads.',flush=True)
            assert p.evaluate("async()=>{const r=await fetch('/live');return r.status===204}") and p.evaluate("async()=>{const r=await fetch('./unrelated');return r.status===204}")
            assert not any(sw for path,sw in responses if path in ('/live','/picture-show/unrelated'))
            print('Outside URLs and unrelated files bypass worker',flush=True)
            context.set_offline(True)
            p.reload()
            wait('!!window.game')
            if hand:
                assert p.evaluate('game.ctx.portrait && game.ctx.phoneH===1558')
                p.touchscreen.tap(195,710)
                p.evaluate('()=>{for(let i=0;i<33;i++)game.step(1/60,i===32)}')
                p.touchscreen.tap(325,765)
                assert p.evaluate('()=>{for(let i=0;i<24;i++)game.step(1/60,i===23);return !game.ctx.intro && game.s.money===100 && game.s.fire.book[0]===1}')
                print('Portrait offline touch launch and first catch passed.')
            else:
                assert p.evaluate("()=>{game.ctx.start();game.step(1/60);return !game.ctx.intro}")
            assert any(sw and path=='/picture-show/game.js' for path,sw in responses)
            print('Offline reboot and entering the game passed',flush=True)
            context.set_offline(False)
            # Roll a second version with changed but harmless CSS.
            newname='smoove-hollow:/picture-show/:test-next'
            file=root/'game.css';old=file.read_bytes();new=old+b'\n:root{--test-release: two}'
            file.write_bytes(new)
            worker=root/'worker.js'
            js=worker.read_text().replace(app.split(':')[-1],newname.split(':')[-1]).replace(hashlib.sha256(old).hexdigest(),hashlib.sha256(new).hexdigest())
            worker.write_text(js)
            p.evaluate("async()=>{await caches.open('unrelated-cache');await (await navigator.serviceWorker.ready).update()}")
            wait("""async()=>{const a=await caches.keys();return a.length===2&&a.includes('unrelated-cache')&&a.includes('smoove-hollow:/picture-show/:test-next')}""")
            context.set_offline(True)
            p.reload()
            wait('!!window.game')
            assert p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--test-release').trim()")=='two'
            if hand:assert p.evaluate('game.ctx.portrait && game.ctx.hasSave && game.s.fire.book[0]===1 && game.s.money===100')
            assert not errs,errs
            print('Offline reboot with second release passed. Previous game cache replaced, unrelated cache intact.',flush=True)
            b.close()
    finally:server.shutdown();server.server_close()
if __name__=='__main__':
    with TemporaryDirectory() as d:run(Path(d))
