"""Exercise the graphics switch with real WebGL, keyboard, touch and virtual pad.
Run after build.py. Add --shots to keep title screenshots or --4k to capture
the Ultra title scene and its overlay at native 3840 × 2160.
"""
from boot import *

def exercise(page, touch=False):
    p=page
    p.set_default_timeout(90000)
    ev=p.evaluate
    def step():
        return ev("""()=>{
            game.step(.016)
            const {ctx,renderer}=game,gl=renderer.getContext(),hud=document.getElementById('hud')
            const b=document.getElementById('world').getBoundingClientRect()
            const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
            if(gl.isContextLost()||gl.getError())throw Error('WebGL error')
            if(Math.abs(w/h-b.width/b.height)>.005)throw Error('Aspect mismatch')
            return [ctx.quality,w,h,hud.width,hud.height,ctx.intro]
        }""")
    def shot(s):
        if '--shots' in sys.argv:p.screenshot(path='qa/graphics-'+s+'.png')
    def select(x,y):
        if touch:
            w,h=ev('[innerWidth,innerHeight]')
            p.touchscreen.tap(w*x/720,w*y/720)
        else:p.mouse.click(x,y)
        return step()
    if touch:
        auto=step()
        hd=select(300,65)
        ultra=select(300,65)
        assert [a[0] for a in (auto,hd,ultra)]==['Auto','HD','Ultra']
        assert auto[1]==780 and hd[1]==1080 and 1170<=ultra[1]<=1296
        assert ultra[1]*ultra[2]<=2560*1440 and ultra[3]>=hd[3]
        assert all(a[-1] for a in (auto,hd,ultra))
        assert not ev('game.ctx.radioOpen||game.s.muted')
        shot('phone')
        select(655,65)
        assert ev('game.s.muted') and not ev('game.ctx.radioOpen')
        select(513,65)
        assert ev('game.ctx.radioOpen')
        ev("game.hit('Escape')")
        step()
        assert not ev('game.ctx.radioOpen')
        p.set_viewport_size({'width':844,'height':390})
        rotated=step()
        assert rotated[1:3]==[2560,1440],rotated
        shot('landscape')
        p.set_viewport_size({'width':390,'height':844})
        assert step()==ultra
        assert select(300,65)==auto
        print('PASS touch, mute, radio, rotation, render and HUD pixel budgets',auto,hd,ultra,rotated)
        return
    auto=step()
    assert auto[:3]==['Auto',1280,720]
    hd=select(840,46)
    assert hd[:3]==['HD',1920,1080] and hd[-1]
    p.keyboard.press('Shift+v')
    ultra=step()
    assert ultra[:3]==['Ultra',3840,2160] and ultra[-1],ultra
    shot('desktop')
    p.reload()
    p.wait_for_function('!!window.game')
    assert step()==ultra
    # Simulate the standard Gamepad API. LT must cycle once while held.
    ev("""()=>{
        window.pad={mapping:'standard',index:0,id:'Standard Controller',connected:true,
                    axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))}
        Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
        game.step(.016,false)
        pad.buttons[6].pressed=true
        for(let n=0;n<10;n++)game.step(.016,false)
    }""")
    assert step()==auto
    assert ev('game.ctx.padActive')
    shot('pad')
    ev('pad.buttons[6].pressed=false')
    step()
    p.keyboard.press('Enter')
    assert not step()[-1]
    for expected in [hd,ultra]:
        p.keyboard.press('Shift+v')
        assert step()[:-1]==expected[:-1] and not ev('game.mode')
    # The postcard camera should save all the extra pixels.
    p.keyboard.press('p')
    step()
    assert ev("game.ctx.modal?.name==='photo'")
    with p.expect_download(timeout=90000) as d:
        p.keyboard.press('Space')
        step()
    with Image.open(d.value.path()) as im:
        assert im.size==(3840,2160)
    p.keyboard.press('Escape')
    step()
    p.keyboard.press('Shift+v')
    assert step()[0]=='Auto'
    p.keyboard.press('v')
    step()
    assert ev("game.mode==='vale'")
    print('PASS desktop, persistence, pad LT, 4K postcard, Shift+V, Vale',auto,hd,ultra)

with sync_playwright() as pw:
    browser,p,errors=page(pw)
    exercise(p)
    p.close()
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=3)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url+'#qa')
    p.wait_for_function('!!window.game',timeout=90000)
    exercise(p,True)
    p.close()
    if '--4k' in sys.argv:
        p=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=3)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('smoove.graphics.1','Ultra')")
        p.goto(url+'#qa')
        p.wait_for_function('!!window.game',timeout=90000)
        sizes=p.evaluate("['world','hud'].map(id=>{const c=document.getElementById(id);return [c.width,c.height]})")
        assert sizes==[[3840,2160],[3840,2160]],sizes
        path='qa/graphics-title-4k.png'
        p.screenshot(path=path,timeout=90000)
        with Image.open(path) as im:assert im.size==(3840,2160)
        print('PASS native 4K title, HUD and scene',path)
    browser.close()
    assert not errors,errors
