"""Touch each spot, catch and sell one fish, then test rotation and recasting."""
from mobile_view import *

with sync_playwright() as pw:
    from tempfile import gettempdir
    b,p,errors=mobile(pw)
    cdp=p.context.new_cdp_session(p)
    def tick(n=1):
        return p.evaluate('n=>tick(n)',n)
    def pos(x,y):
        return round(x*width/720),round(y*width/720)
    def tap(x,y):
        p.touchscreen.tap(*pos(x,y))
    def hold(x,y):
        x,y=pos(x,y)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
    def release():
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    def snap(name):
        if '--shots' in sys.argv:
            p.screenshot(path=str(Path(gettempdir())/('angling51-'+spot+'-'+name+'.png')))
    def rotate():
        p.set_viewport_size({'width':height,'height':width})
        tick(3)
        assert p.evaluate("!game.ctx.portrait&&game.stage.camera.left===-8.89")
        snap('landscape')
        p.set_viewport_size({'width':width,'height':height})
        tick(3)
        assert p.evaluate("game.ctx.portrait")
    for i,(spot,width,height) in enumerate([('fish',390,844),('coast',375,667),('deep',768,1024)]):
        p.set_viewport_size({'width':width,'height':height})
        tick()
        # Simulate reaching the unlock on the first lift before the Sunken Pit.
        if spot=='deep':p.evaluate("game.s.flags.deep=true")
        p.evaluate('name=>game.ctx.enter(name)',spot)
        assert tick(45)[0]==spot
        assert p.evaluate('game.ctx.touch&&game.ctx.portrait')
        before=p.evaluate('[game.s.fish.total,game.s.money]')
        assert p.evaluate("game.stage.phase==='aim'")
        snap('aim')
        h=p.evaluate("game.ctx.phoneH")
        # Pick a shadow by touching its displayed world position at the fixed clock.
        if i!=1:
            x,y=p.evaluate("""()=>{let t=.751
                return game.stage.portrait.point({x:-.772+.566*Math.cos(t*.983),y:.036,z:1.24+.636*Math.sin(t*.746)})
            }""")
            tap(x,y)
        else:tap(360,h-96)
        tick(35)
        assert p.evaluate("game.stage.phase==='wait'")
        if i==0:rotate()
        snap('wait')
        p.evaluate("""()=>{for(let i=0;i<300&&game.stage.phase==='wait';i++)game.step(1/60,false);tick()}""")
        assert p.evaluate("game.stage.phase==='bite'")
        snap('bite')
        # A single continuous touch both sets the hook and reels.
        holds=0
        while holds<32:
            hold(360,h-94 if holds%2 else h/2)
            assert p.evaluate("game.ctx.held('Space')")
            holds+=1
            phase=p.evaluate("""()=>{
             const f=game.stage
             game.step(1/60,false)
             for(let i=0;i<120&&f.phase==='reel'&&f.tension<.77;i++)game.step(1/60,false)
             tick();return f.phase
            }""")
            if holds==1:snap('reel')
            release()
            if phase=='landed':break
            assert phase=='reel',phase
            assert not p.evaluate("game.ctx.held('Space')")
            p.evaluate("""()=>{const f=game.stage
             for(let i=0;i<120&&f.phase==='reel'&&f.tension>.41;i++)game.step(1/60,false)
             tick()
            }""")
        assert p.evaluate("game.stage.phase==='landed'")
        tick(53)
        snap('landed')
        if i==1:rotate()
        total,money,idx=p.evaluate('[game.s.fish.total,game.s.money,game.s.fish.last]')
        assert total==before[0]+1 and money>before[1]
        assert idx//48==i
        print(width,height,spot,'catch',idx,'holds',holds,'scrip',money-before[1],flush=True)
        tap(360,h-86)
        tick()
        assert p.evaluate("game.stage.phase==='aim'")
        tap(66,67)
        assert not tick(19)[0]
    assert not errors,errors
    print('PASS portrait touch shadow selection, casting, holds and releases, rotating, sale, recast, exit.',flush=True)
    b.close()
