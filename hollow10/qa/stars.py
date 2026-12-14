"""Exercise all eight Starfall charts, in-session switching, reload, and real touch."""
from mobile_view import mobile, page, sync_playwright


def atlas(p):
    result = p.evaluate("""()=>{
        const g=game,s=g.s,frame=(n=1,render=false)=>{
          for(let i=0;i<n;i++) g.step(1/60, render&&i===n-1)
        }
        const original=g.ctx.beacon,calls=[]
        g.ctx.beacon=bit=>{calls.push(bit);original(bit)}
        const before=s.money,start=performance.now()
        g.ctx.enter('stars')
        const entryMs=Math.round(performance.now()-start)
        frame(24,true)
        const durations=[],awards=[],traces=[]
        for(let i=0;i<8;i++){
          if(g.stage.chart!==i)throw Error('Wrong chart '+g.stage.chart)
          if(g.stage.mode!=='find')throw Error('Chart already solved '+i)
          let frames=0
          // A real D-pad has eight headings and can hold A for a whole trace.
          g.hold('Space')
          while(g.stage.mode!=='chart'&&frames++<720){
            const {dx,dy}=g.stage.focus
            if(Math.abs(dx)>.45*Math.abs(dy))g.hit(dx>0?'KeyD':'KeyA')
            if(Math.abs(dy)>.45*Math.abs(dx))g.hit(dy>0?'KeyS':'KeyW')
            frame()
          }
          g.up('Space')
          if(g.stage.mode!=='chart')throw Error('Stuck '+i+' '+JSON.stringify(g.stage.focus))
          frame(14,true)
          durations.push(frames)
          awards.push(s.money-before)
          traces.push(g.stage.traced)
          if(i<7){g.hit('Space');frame()}
        }
        g.ctx.beacon=original
        return {entryMs,durations,awards,traces,calls,mask:s.broadcast.stars.mask}
    }""")
    print('Atlas', result, flush=True)
    assert result['mask'] == 255 and result['calls'] == [4]
    assert result['awards'] == [20, 40, 60, 80, 100, 120, 140, 280]
    assert result['traces'] == [6, 8, 8, 8, 9, 9, 9, 10]

    p.keyboard.press('Escape')
    p.evaluate("game.step(1/60,false)")
    assert p.evaluate("game.mode") == ''
    p.reload()
    p.wait_for_function("!!window.game", timeout=60000)
    assert p.evaluate("""()=>{
        const g=game, start=g.s.money, book=g.s.broadcast.stars
        if(book.mask!==255||book.index!==7)return false
        g.ctx.enter('stars')
        for(let i=0;i<9;i++){
          g.hit('Space'); g.step(1/60,false)
          if(g.stage.mode!=='chart'||g.stage.chart!==i%8)return false
        }
        g.hit('KeyR');g.step(1/60,false)
        if(g.stage.mode!=='find')return false
        for(let i=0;i<600&&g.stage.focus;i++){
          const {dx,dy}=g.stage.focus
          if(Math.abs(dx)>.45*Math.abs(dy))g.hit(dx>0?'KeyD':'KeyA')
          if(Math.abs(dy)>.45*Math.abs(dx))g.hit(dy>0?'KeyS':'KeyW')
          g.hit('Space');g.step(1/60,false)
        }
        return g.stage.mode==='chart'&&g.s.money===start&&book.mask===255
    }""")


def portrait(p):
    p.evaluate("game.ctx.enter('stars');tick(25)")

    def tap(x, y):
        w = p.viewport_size['width']
        p.touchscreen.tap(x*w/720, y*w/720)
        p.evaluate('tick(18)')

    def star():
        a = p.evaluate("game.stage.focus")
        tap(a['x'], a['y'])

    # Drag the initial finder's sky to center the reference star.
    session = p.context.new_cdp_session(p)
    for action, x, y in [('touchStart', 360, 820), ('touchMove', 212, 759), ('touchEnd', 0, 0)]:
        points = [{'x': x*390/720, 'y': y*390/720}] if x else []
        session.send('Input.dispatchTouchEvent', {'type': action, 'touchPoints': points})
        p.evaluate('tick(2)')
    assert p.evaluate("game.stage.traced") == 1

    # Use an off-screen bearing, pick two stars, then return via chart arrows.
    tap(630, 1310)
    assert p.evaluate("game.stage.chart") == 1
    star()
    assert p.evaluate("game.stage.mode") == 'find'
    star()
    star()
    assert p.evaluate("game.stage.traced") == 2
    tap(90, 1310)
    assert p.evaluate("game.stage.chart") == 0
    tap(630, 1310)
    assert p.evaluate("game.stage.traced") == 2
    for w, h in [(844, 390), (375, 667)]:
        p.set_viewport_size({'width': w, 'height': h})
        p.evaluate('tick(10)')
        assert p.evaluate("game.stage.traced") == 2
    for i in range(6):
        star()
    assert p.evaluate("game.stage.mode") == 'chart'
    assert p.evaluate("game.s.broadcast.stars.mask") == 2
    tap(65, 65)
    assert p.evaluate("game.mode") == ''
    print('Portrait touch, chart switch, rotate, save, exit OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        for create, test in [(page, atlas), (mobile, portrait)]:
            browser, tab, errors = create(pw)
            test(tab)
            assert not errors, errors
            browser.close()
