"""Exercise the production browser loop with real keys and pointer input."""
from boot import *
import tempfile

with sync_playwright() as pw:
    a=time.time()
    b,p,errors=page(pw,True)
    print('booted at',time.time()-a,flush=True)
    assert not p.evaluate('!!window.game')
    def read():
        return p.evaluate('JSON.parse(localStorage.getItem("smoove.hollow.county.5"))')
    def wait_for(test):
        p.wait_for_function('''() => {
            const s=JSON.parse(localStorage.getItem("smoove.hollow.county.5"));
            return s&&('''+test+''');
        }''',timeout=45000,polling=150)
    def frames(n=3):
        p.evaluate('''n => new Promise(resolve=>{
          function next(){if(!--n)resolve();else requestAnimationFrame(next)}
          requestAnimationFrame(next)
        })''',n)
    def key(k):
        p.keyboard.press(k)
        frames()
    def capture(name):
        p.screenshot(path=str(Path(tempfile.gettempdir())/('firefly-nights-'+name+'.png')))
    p.set_viewport_size({'width':690,'height':970})
    frames()
    capture('portrait')
    r=p.locator('main').bounding_box()
    print('portrait',r,flush=True)
    assert 1.77 < r['width']/r['height'] < 1.78
    p.set_viewport_size({'width':1280,'height':720})
    frames()
    p.mouse.click(350,517)
    wait_for('s.day===1 && s.version===5')
    frames()
    p.mouse.click(1095,48)
    frames()
    p.mouse.click(545,305)
    frames()
    p.mouse.click(1020,580)
    wait_for('s.visits.mine')
    frames(6)
    capture('mine-stop')
    key('e')
    wait_for('s.mine.bag')
    p.keyboard.down('Space');p.keyboard.down('w')
    wait_for('s.mine.bag.coal>=1')
    p.keyboard.up('w');p.keyboard.up('Space')
    capture('mining')
    key('Escape')
    wait_for('s.coal>0 && s.mine.bag.coal===0')
    stash=read()
    print('hauled',stash['coal'],'coal',flush=True)
    key('i');capture('journal')
    key('Escape')
    key('m');key('d');key('Enter')
    wait_for('s.visits.shop')
    key('Space');key('Space')
    wait_for('s.flags.sold')
    assert read()['coal']==0 and read()['money']==stash['money']+stash['coal']*5+stash['gems']*35
    capture('store')
    key('Escape')
    print('sold for',read()['money']-stash['money'],flush=True)

    # W wraps to Signal Ridge, then Sunset Square, then Lower Smoove.
    key('m');key('ArrowUp');key('w');key('w');key('ArrowRight');key('d')
    capture('lower-map')
    key('Enter')
    wait_for('s.visits.golf')
    key('e')
    wait_for('s.golf.holes===0')
    frames(6)
    capture('golf')
    key('Space')
    wait_for('s.golf.holes===1')
    capture('ace')
    key('Escape')
    finished=read()
    assert finished['golf']['aces']==1 and finished['golf']['plays']==0
    assert finished['money']==stash['money']+stash['coal']*5+stash['gems']*35

    # S from Lower Smoove reaches the cinema. One stop right is Gus.
    key('m');key('s');key('d')
    capture('square-map')
    key('Enter')
    wait_for('s.visits.smith && s.x>400')
    key('e');key('Space')
    wait_for('s.show.started')
    capture('work-order')
    key('Escape')

    p.reload()
    p.wait_for_function("document.querySelector('#loading').style.display==='none'")
    frames()
    key('Enter')
    key('i')
    capture('reload')
    assert read()['golf']==finished['golf'] and read()['money']==finished['money']
    assert read()['show']['started'] and read()['x']>400
    assert not errors,errors
    print('Live browser keys, mouse, portrait, mining, shop, golf, Gus and reload passed.',flush=True)
    b.close()
