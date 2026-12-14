"""Actual pointer gestures on the portrait flight scene across rotations."""
from mobile_view import mobile,sync_playwright
import sys

def run(pw):
    browser, page, errors = mobile(pw)
    try:
        ev=page.evaluate
        touch=page.touchscreen
        session=page.context.new_cdp_session(page)
        ev("game.ctx.enter('flight')")
        def frame(n=1,shot=None):
            ev("n=>tick(n)",n)
            if shot and '--shots' in sys.argv:page.screenshot(path='/tmp/flight51-'+shot+'.png')
            return ev("""()=>{
             const r=game.stage?.run
             return {mode:game.mode,phase:game.stage?.mode,
                     score:r?.score,flies:r?.flies,hoops:r?.index,
                     bank:game.s.money,plays:game.s.fire.flight.plays}
            }""")
        def tap(x,y):
            touch.tap(round(x*page.viewport_size['width']/720),round(y*page.viewport_size['width']/720))
        def aim():
            return ev("""()=>{
             const s=game.stage,r=s.run,q=s.portrait.project(r.next)
             return [q.x,q.y,Math.ceil((r.next.at-r.time)*60)+4]
            }""")
        def fingers(event,x=0,y=0):
            k=page.viewport_size['width']/720
            session.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":[] if event=='touchEnd' else [{'x':x*k,'y':y*k,'id':1}]})
        def rotate(w,h):
            page.set_viewport_size({'width':w,'height':h})
            before=ev("game.stage.run.index")
            frame(4,'play'+str(h))
            assert ev('game.ctx.portrait')==(w<h)
            assert ev('game.stage.run.index')==before
        ready=frame(46,'ready')
        assert ready['phase']=='ready'
        height=ev('game.ctx.phoneH')
        tap(360,height-103)
        assert frame(75,'play')['phase']=='play'
        for j in range(24):
            if j==3:
                rotate(844,390)
                rotate(375,667)
            if j==6:rotate(768,1024)
            if j==9:rotate(390,844)
            x,y,n=aim()
            if j==0:
                # Drag into the first gate. A release should preserve the target.
                fingers('touchStart',403,943)
                frame(3)
                fingers('touchMove',x,y)
                frame(35,'align')
                fingers('touchEnd')
                n-=38
            else:tap(x,y)
            result=frame(n,'score'+str(j))
            assert result['hoops']==result['score']==result['flies']==j+1,result
            if j in (0,2,5,8,23):
                print('Clear',j+1,'of 24',page.viewport_size,'flies',result['flies'],flush=True)
        result=frame(142,'win')
        assert result['phase']=='results' and result['bank']==ready['bank']+90
        assert result['plays']==1 and ev("game.s.fire.flight.wins===1")
        print('Perfect run, 24 hoops, 24 fireflies, 90 scrip.',flush=True)
        for w,h in [(768,1024),(802,855),(360,630),(390,844)]:
            rotate(w,h)
            assert frame(5,'win'+str(w))['bank']==result['bank']
        tap(360,height-103)
        assert frame(52,'retry')['phase']=='play'
        tap(65,68)
        end=frame(25)
        assert end['mode']!='flight' and end['bank']==result['bank'] and end['plays']==1
        assert not errors,errors
        print('PASS   Portrait launch, direct drag, single taps, rotation, retry, Back without second payout. No page errors.')
    finally:
        browser.close()

if __name__=='__main__':
    with sync_playwright() as pw:run(pw)
