"""Earn Bellwater and Hollow Radio together, transfer by file, then replay on mobile.

Run python qa/upgrade8.py after building. Supply Smoove-Hollow-8.html next to
the new HTML, or run python qa/history.py first. No progress fields are assigned.
"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from boot import page, sync_playwright, url
from upgrade7 import compare


def export8(source, save):
    old = Path.cwd().parent / 'Smoove-Hollow-8.html'
    if not old.exists():
        old = Path.cwd() / 'qa' / 'fixtures' / old.name
    assert old.is_file(), old
    source.set_default_timeout(90000)
    source.goto(old.as_uri() + '#qa')
    source.wait_for_function('!!window.game')
    assert source.evaluate('game.ctx.intro && !game.ctx.hasSave')
    source.evaluate(Path('qa/airRoute.js').read_text(encoding='utf8'))
    source.evaluate("""() => {
        for (const [index, [, count]] of window.list.entries()) {
            for (let frame = 0; frame < count; frame++) window.next([index, frame, false])
        }
        window.after()
    }""")
    source.evaluate(Path('qa/bellRun.js').read_text(encoding='utf8'))
    source.evaluate("""() => {
        f(1,'KeyM')
        for(let i=0;i<g.sites.length&&g.sites[c.modal.i].id!=='mine';i++)f(1,'KeyD')
        f(30,'Space');f(32,'Space')
        check(g.mode==='mine','radio route mine')
        if(m().bell.cuts<9)dig(9)
        f(300,'KeyL')
        for(let i=1;i<=3;i++){
            play()
            check(m().bell.songs===i,'song '+i)
            if(i<3)f(300,'Space')
        }
        f(30,'Escape');check(g.stage.phone.capacity===22,'slots')
        f(30,'Escape');f(45,'KeyI',true)
        check(c.modal?.name==='journal','journal')
    }""")
    with source.expect_download() as download:
        source.mouse.click(893, 572)
    download.value.save_as(save)
    state = json.loads(save.read_text(encoding='utf8'))
    compare(source.evaluate('game.s'), state)
    radio = state['broadcast']
    assert radio['live'] and radio['mask'] == 7 and radio['letters'] == 1
    assert radio['vinyl']['mask'] == 255 and radio['glide']['medal'] == 3
    assert radio['mode'] == 'pin' and radio['disc'] == 7
    assert state['mine']['bell'] == dict(cuts=9, songs=3)
    assert state['coal'] > 0 and 'porch' not in state
    print('Exported v8 journal with all three echoes, all eight masters, premiere, request, '
          f'{state["coal"]} coal and {state["money"]} scrip.', flush=True)
    return state


def run():
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        browser, source, errors = page(pw)
        save = Path(tmp) / 'Bellwater.json'
        state = export8(source, save)
        source.close()
        # Fresh context ensures the saved game and record selection come from the file.
        dest = browser.new_page(viewport={'width': 390, 'height': 844},
                                is_mobile=True, has_touch=True)
        dest.on('pageerror', lambda error: errors.append(str(error)))
        dest.set_default_timeout(90000)
        dest.goto(url + '#qa')
        dest.wait_for_function('!!window.game')
        assert dest.evaluate('game.ctx.portrait && game.ctx.intro && !game.ctx.hasSave')
        with dest.expect_file_chooser() as chooser:
            dest.touchscreen.tap(43, 35)
        chooser.value.set_files(save)
        dest.wait_for_function('game.ctx.hasSave && !game.ctx.intro')
        compare(dest.evaluate('game.s'), state)
        dest.reload()
        dest.wait_for_function('!!window.game')
        assert dest.evaluate('game.ctx.intro && game.ctx.hasSave')
        compare(dest.evaluate('game.s'), state)
        dest.touchscreen.tap(195, 710)
        dest.evaluate(Path('qa/bellRun.js').read_text(encoding='utf8'))
        dest.evaluate("""() => {
            check(!c.intro,'Continue')
            f(1,'KeyM')
            for(let i=0;i<g.sites.length&&g.sites[c.modal.i].id!=='mine';i++)f(1,'KeyD')
            f(30,'Space');f(32,'Space',true)
            check(g.mode==='mine'&&g.stage.phone.capacity===22,'mine capacity')
            check(c.music.position().id==='disc7','pin')
        }""")
        dest.touchscreen.tap(195, 133)
        dest.evaluate("""() => {
            f(120,'',true)
            check(w()?.mode==='festival','keeper visit')
            f(300,'KeyR');play()
            f(25,'Escape')
            check(g.stage.phone.capacity===22,'replay paid twice')
            check(c.music.position().id==='disc7','pin after replay')
            f(35,'Escape')
        }""")
        migrated = dest.evaluate('game.s')
        for key in ('coal', 'gems', 'money', 'moonstone', 'relics', 'fire', 'vale',
                    'mine', 'broadcast', 'friends', 'favors'):
            assert migrated[key] == state[key], key
        dest.reload()
        dest.wait_for_function('!!window.game')
        compare(dest.evaluate('game.s.mine'), state['mine'])
        compare(dest.evaluate('game.s.broadcast'), state['broadcast'])
        assert not errors, errors
        browser.close()
        print('PASS portrait Load and Continue, exact journal, keeper replay, 22 slots, '
              'unchanged inventory, restored pinned music and second reload.')


if __name__ == '__main__':
    run()
