"""Check County rail using actual mouse, touchscreen and keyboard targets."""
from ast import literal_eval
from pathlib import Path
from mobile_view import sync_playwright, page, mobile

edges = [0, 16, 24, 32, 35, 40]
atlas = Path('src/rail.js').read_text()
nodes = literal_eval(atlas.split('const nodes=')[1].split('const lines=')[0])
assert len(nodes) == edges[-1]

def signal_link(p, tap, x, y):
    # Beacons can be lit in any order. Also check the return link after launch.
    for mask, index in enumerate([36, 38, 36, 39, 36, 38, 36, 35, 35]):
        p.evaluate('''mask => {
            game.ctx.open("map", 37)
            const radio=game.s.broadcast||={}
            radio.mask=Math.min(mask,7)
            radio.live=mask===8
            tick(5)
        }''', mask)
        tap(x, y)
        assert p.evaluate('game.ctx.modal?.i') == index, (mask, index)

with sync_playwright() as pw:
    b, p, errors = page(pw)
    ev, click = p.evaluate, p.mouse.click
    ev('''() => {
        const g=game
        g.ctx.start()
        window.tick=(n=1,key)=>{
            if(key)g.hit(key)
            for(let i=0;i<n;i++)g.step(1/60,i===n-1)
            return g.ctx.modal?.i
        }
        tick(30)
        window.clips=[]
        const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText
        proto.fillText=function(txt,x,y,...rest){
            if(g.ctx.modal?.name==="map"&&x===1029&&y>396&&y<535){
                let width=this.measureText(txt).width
                if(width>310||y>512)clips.push([g.ctx.modal.i,txt,width,x,y])
            }
            return draw.call(this,txt,x,y,...rest)
        }
    }''')
    ev('game.ctx.open("map", 35);tick(5)')
    for d, first in enumerate(edges[:-1]):
        click(437 + 151*d, 77)
        assert ev('tick(2)') == first, d
    for key, stops in [('KeyS', [0,16,24,32,35]), ('KeyW', [32,24,16,0,35]),
                       ('KeyD', [36,37,38,39,0]), ('KeyA', [39,38,37,36,35])]:
        for index in stops:
            assert ev(f'tick(2, "{key}")') == index, (key,index)
    print('Tab navigation and district and station key wraps passed.', flush=True)
    # First click selects a marker. Second click on its label travels.
    for d, (first, end) in enumerate(zip(edges, edges[1:])):
        scale = [.74, 1.05, .99, 1.32, .96][d]
        for i in range(first, end):
            x, y = nodes[i]
            other = first if i != first else i+1
            ev(f'game.ctx.open("map",{other});tick(5)')
            click(x, y)
            assert ev('tick(2)') == i, i
            click(x, y+39*scale+14)
            stop = ev('''i=>{
                const {s,sites,ctx,world}=game,a=sites[i]
                return {id:a.id,visited:!!s.visits[a.id],closed:!ctx.modal,
                        landed:s.x===a.x&&s.z===a.y&&world.can(s.x,s.z)}
            }''', i)
            assert all(stop.values()), stop
    assert not ev('clips'), ev('clips')
    print('40 markers, labels, travel coordinates, visit stamps and note bounds passed.', flush=True)
    signal_link(p, click, 194, 182)
    ev('window.valeTrips=0;game.ctx.vale=()=>valeTrips++;tick(2)')
    click(1000,650)
    assert ev('valeTrips===1')
    assert not errors, errors
    b.close()

    b, p, errors = mobile(pw)
    ev = p.evaluate
    ev('game.ctx.start();tick(30);window.valeTrips=0;game.ctx.vale=()=>valeTrips++;true')
    for trip, (w,h) in enumerate([(390,844),(620,664)],1):
        p.set_viewport_size(dict(width=w,height=h))
        H = ev('tick(4)')[4]
        def tap(x,y):
            p.touchscreen.tap(round(x*w/720),round(y*w/720))
        signal_link(p,tap,135,260)
        ev('tick(3)')
        tap(577,H-(237 if H>=1110 else 169 if H>=880 else 82))
        assert ev('valeTrips')==trip,(trip,w,h,H,ev('valeTrips'))
    print('Signal shortcuts and Cinder Vale links passed on desktop, phone and compact tablet.')
    assert not errors, errors
    b.close()
