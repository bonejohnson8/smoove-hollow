"""Exercise the first transmission, record controls and an unpaid encore."""
from tempfile import gettempdir
from boot import sync_playwright, page
from pathlib import Path

with sync_playwright() as pw:
    b, p, errors = page(pw)
    ev, click = p.evaluate, p.mouse.click
    ev('''() => {
        const g=game
        g.ctx.start()
        window.step=(n=1,k='')=>{
            if(k)g.hit(k)
            for(let i=0;i<n;i++)g.step(1/60,i===n-1)
            return [g.mode,g.stage?.mode,g.stage?.track,g.s.broadcast.live,g.s.money,g.ctx.radioOpen]
        }
        step(30)
        g.ctx.open("map",35)
        g.ctx.choose()
        step(21)
        g.s.broadcast.mask=7
        g.s.broadcast.disc=6
    }''')
    def step(n, key=''):
        return ev(f'step({n},"{key}")')
    def capture(name):
        p.screenshot(path=str(Path(gettempdir())/('hollow-radio-'+name+'.png')))
    assert ev('game.world.near?.id') == 'radio'
    money = ev('game.s.money')
    assert step(7,'Space')[5]
    assert step(21,'Space')[:2] == ['onAir','countdown']
    assert step(21,'Escape')[3:5] == [False,money]
    assert step(5,'Space')[5]
    assert step(82,'Space')[:2] == ['onAir','countdown']
    assert step(97)[:5] == ['onAir','live',6,True,money+250]
    print('Early exit unpaid. First broadcast paid 250 scrip.',flush=True)
    capture('premiere')
    assert step(3,'KeyD')[2] == 7
    assert step(2,'KeyD')[2] == 0
    assert step(2,'KeyA')[2] == 7
    click(505,650)
    assert step(3)[2] == 0
    click(94,650)
    assert step(3)[2] == 7
    click(1222,56)
    step(2)
    assert ev("game.s.muted")
    click(1222,56)
    step(2)
    assert not ev("game.s.muted")
    step(42,'Space')
    p.set_viewport_size(dict(width=390,height=844))
    step(50)
    step(1)
    capture('portrait')
    H = ev('game.ctx.phoneH')
    def tap(x,y):
        click(round(x*390/720),round(y*390/720))
    tap(635,H-219)
    assert step(3)[2] == 0
    tap(360,H-85)
    step(22)
    capture('cheer')
    tap(68,65)
    assert step(20)[0] == ''
    ev('game.ctx.enter("onAir")')
    assert step(265)[3:5] == [True,money+250]
    assert step(6,'Escape')[0] == ''
    saved=ev("JSON.parse(localStorage.getItem('smoove.hollow.county.5'))")
    assert saved['broadcast']['live'] and saved['money']==money+250
    assert not errors,errors
    print('Record wrap, pointer controls, mute, portrait, encore and save passed.')
    b.close()
