"""Ratball • full portrait board and multi-touch switching in the integrated game."""
from mobile_view import *
import tempfile
with sync_playwright() as pw:
    b,p,errors=mobile(pw)
    v=p.evaluate
    session=p.context.new_cdp_session(p)
    def snap(name):
        if '--shots' in sys.argv:
            p.screenshot(path=str(Path(tempfile.gettempdir())/('rat51-'+name+'.png')))
    def tick(n=2):
        return v('n=>tick(n)',n)
    def touch(*contacts):
        session.send('Input.dispatchTouchEvent', {'type':'touchStart' if contacts else 'touchEnd','touchPoints':[{'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(contacts)]})
    v("game.ctx.enter('pinball')")
    assert tick(45)[0]=='pinball'
    assert v('game.stage.mode')=='ready'
    snap('start')
    for width,height in [(768,1024),(430,472),(375,667),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        tick()
        assert v("game.ctx.portrait && game.stage.camera.top-game.stage.camera.bottom>=17")
        snap(str(width))
    print('Ready in four portrait sizes.',flush=True)
    p.touchscreen.tap(195,781)
    tick(16)
    assert v('game.stage.mode')=='play'
    snap('live')
    for buttons in [(0,),(1,),(0,1)]:
        touch(*[(76+241*i,786) for i in buttons])
        tick(6)
        a=v("game.stage.run.flips")
        assert all((a[i]<0)==(i in buttons) for i in range(2)),(a,buttons)
        snap('held'+str(len(buttons)))
        touch()
        tick(10)
        assert all(i>0 for i in v("game.stage.run.flips"))
    print('Left, right, and both flippers moved and released independently.',flush=True)
    for j in range(120):
        if v('game.stage.run.score>0'):break
        p.touchscreen.tap(85+220*(j%2),500)
        tick(9)
    score=v('game.stage.run.score')
    assert score>0
    snap('points')
    p.set_viewport_size(dict(width=844,height=390))
    tick()
    assert v("!game.ctx.portrait&&game.stage.camera.top===9&&game.stage.camera.left===-16")
    snap('wide')
    p.set_viewport_size(dict(width=390,height=844))
    tick()
    assert v("game.ctx.portrait&&game.stage.run.score")>=score
    print('Scored',score,'and retained score on rotation.',flush=True)
    for j in range(4):
        mode=v("""()=>{for(let k=0;k<7000&&(game.stage.mode==='play'||game.stage.mode==='drain');k++)game.step(1/60,false);tick();return game.stage.mode}""")
        if mode=='done':break
        assert mode=='ready'
        p.touchscreen.tap(144,632)
        tick(2)
    assert v("game.stage.mode==='done'&&game.s.pinball.plays===1&&game.s.money===80+game.s.pinball.lastPrize")
    tick(45);snap('result')
    p.touchscreen.tap(195,504)
    tick(6);assert v("game.stage.mode==='play'&&game.s.pinball.plays===1")
    p.touchscreen.tap(36,37)
    assert not tick(28)[0]
    assert not errors,errors
    print('PASS full game, one payout, rematch, touch Back. No page errors.',flush=True)
    b.close()
