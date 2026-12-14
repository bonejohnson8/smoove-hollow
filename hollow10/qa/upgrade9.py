"""Play a fresh v9 campaign, transfer by file, and perform both encores in v10.

Run after building. Supply Smoove-Hollow-9.html beside the new game or run
python qa/history.py to unpack it in qa/fixtures/. This driver never writes
into game state or browser storage. Its exported journal lives in a temp folder.
"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from boot import page, sync_playwright, url
from upgrade7 import compare


def driver(p, name):
    p.evaluate((Path('qa') / (name + '.js')).read_text(encoding='utf8'))


def export9(source, file):
    old = Path.cwd().parent / 'Smoove-Hollow-9.html'
    if not old.exists():
        old = Path('qa/fixtures').resolve() / old.name
    assert old.is_file(), old
    source.set_default_timeout(120000)
    source.goto(old.as_uri() + '#qa')
    source.wait_for_function('!!window.game')
    assert source.evaluate('game.ctx.intro && !game.ctx.hasSave')

    # Play the radio story, request and every master through the v9 game.
    driver(source, 'airRoute')
    source.evaluate("""() => {
        for (const [j,[,frames]] of window.list.entries())
            for (let i=0;i<frames;i++) window.next([j,i,false])
        window.after()
    }""")
    driver(source, 'bellRun')
    source.evaluate("""() => {
        f(1,'KeyM')
        for(let i=0;i<g.sites.length && g.sites[c.modal.i].id!=='mine';i++)f(1,'KeyD')
        f(30,'Space');f(32,'Space');check(g.mode==='mine','mine')
        if(m().bell.cuts<9)dig(9)
        f(300,'KeyL')
        for(let i=1;i<=3;i++){
            play()
            check(m().bell.songs===i,'echo '+i)
            if(i<3)f(300,'Space')
        }
        f(30,'Escape');check(g.stage.phone.capacity===22,'pocket slots')
        f(30,'Escape')
    }""")
    driver(source, 'porchRun')
    source.evaluate("""() => {
        const balance=s.money
        porch();answer(0,true);answer(1);answer(2,true);dance()
        f(38,'Space');check(!g.mode && s.money===balance+88,'first show')
        f(45,'KeyI',true);check(c.modal?.name==='journal','journal')
    }""")
    with source.expect_download() as download:
        source.mouse.click(893, 572)
    download.value.save_as(file)
    state = json.loads(file.read_text(encoding='utf8'))
    compare(source.evaluate('game.s'), state)
    station = state['broadcast']
    assert station['live'] and station['mask'] == 7 and station['letters'] == 1
    assert station['vinyl']['mask'] == 255 and station['glide']['medal'] == 3
    assert station['mode'] == 'pin' and station['disc'] == 7
    assert state['mine']['bell'] == dict(cuts=9, songs=3)
    assert state['porch'] == dict(mask=7, replies=5, shows=1, best=8)
    print('Exported v9 through the journal with eight masters, three echoes, '
          f'a perfect set, {state["coal"]} coal and {state["money"]} scrip.', flush=True)
    return state


def run():
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        browser, source, errors = page(pw)
        file = Path(tmp) / 'Porchlight.json'
        state = export9(source, file)
        source.close()

        # Separate contexts keep localStorage and the legacy music pin isolated.
        dest = browser.new_page(viewport={'width': 390, 'height': 844},
                                has_touch=True, is_mobile=True)
        dest.on('pageerror', lambda error: errors.append(str(error)))
        dest.set_default_timeout(120000)
        dest.goto(url + '#qa')
        dest.wait_for_function('!!window.game')
        assert dest.evaluate('game.ctx.portrait && game.ctx.intro && !game.ctx.hasSave')
        with dest.expect_file_chooser() as chooser:
            dest.touchscreen.tap(43, 35)
        chooser.value.set_files(file)
        dest.wait_for_function('game.ctx.hasSave && !game.ctx.intro')
        compare(dest.evaluate('game.s'), state)
        dest.reload()
        dest.wait_for_function('!!window.game')
        assert dest.evaluate('game.ctx.hasSave && game.ctx.intro')
        compare(dest.evaluate('game.s'), state)
        dest.touchscreen.tap(195, 710)
        driver(dest, 'porchRun')
        dest.evaluate("""() => {
            check(!c.intro,'Continue');f(35)
            check(c.music.position().id==='disc7','pin')
            porch()
            check(g.stage.mode==='ready','finished invitations')
            f(1,'',true)
        }""")
        dest.touchscreen.tap(190, 777)
        dest.evaluate("""() => {
            f(42);check(g.stage.mode==='dance','touch start')
            f(380,'',true)
            check(g.stage.mode==='finish' && g.stage.score===0,'encore')
            check(s.porch.best===8 && s.porch.shows===2,'best retained')
        }""")
        dest.touchscreen.tap(286, 777)
        dest.evaluate("""() => {
            f(35);check(!g.mode,'touch exit')
            check(c.music.position().id==='disc7','restored pin')
            f(2,'KeyR');f(2,'KeyD')
            if(s.broadcast.day!==s.day)f(2,'KeyS')
            f(212,'Space',true)
            check(g.mode==='onAir' && g.stage.mode==='live','station encore')
            f(30,'Escape')
            check(!g.mode && c.music.position().id==='disc7','station exit')
        }""")
        after = dest.evaluate('game.s')
        for key in ('money', 'coal', 'gems', 'moonstone', 'relics', 'mine', 'fire',
                    'vale', 'broadcast', 'friends', 'favors', 'besties', 'forge'):
            assert after[key] == state[key], key
        compare(after['porch'], dict(state['porch'], shows=2))
        dest.reload()
        dest.wait_for_function('!!window.game')
        for key in ('broadcast', 'mine', 'porch', 'money', 'coal', 'gems'):
            assert dest.evaluate('game.s.' + key) == after[key], key
        assert not errors, errors
        browser.close()
        print('PASS fresh v9 to v10 portrait Load, exact journal, reload, Continue, '
              'porch and station encores, retained high score, unchanged inventory, '
              'no duplicate payouts, pinned music and second restart.')


if __name__ == '__main__':
    run()
