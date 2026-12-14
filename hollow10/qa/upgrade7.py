"""Export a real Hollow Radio campaign and import it through the portrait Load button.

Run python qa/upgrade7.py after building. Place Smoove-Hollow-7.html next to the
new HTML, or unpack it in qa/fixtures/. No save fields are edited by this test.
"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from boot import page, sync_playwright, url


def compare(actual, expected):
    assert actual == expected, [
        key for key in actual.keys() | expected.keys()
        if key not in actual or key not in expected or actual[key] != expected[key]
    ]


def run():
    old = Path.cwd().parent / 'Smoove-Hollow-7.html'
    if not old.exists():
        old = Path.cwd() / 'qa' / 'fixtures' / old.name
    assert old.is_file(), old
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        browser, source, errors = page(pw)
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
        with source.expect_download() as download:
            source.evaluate('game.ctx.download()')
        save = Path(tmp) / 'Hollow-Radio.json'
        download.value.save_as(save)
        state = json.loads(save.read_text(encoding='utf8'))
        compare(source.evaluate('game.s'), state)
        source.close()
        radio = state['broadcast']
        mine = state['mine']
        assert radio['live'] and radio['mask'] == 7 and radio['letters'] == 1
        assert radio['vinyl']['mask'] == 255 and radio['glide']['medal'] == 3
        assert radio['mode'] == 'pin' and radio['disc'] == 7
        assert mine['cut'] and state['coal'] > 0 and 'bell' not in mine
        print('Exported Hollow Radio with all eight masters, premiere, request, '
              f'{len(mine["cut"])} cuts, {state["coal"]} coal and {state["money"]} scrip.', flush=True)

        # A separate browser context prevents a local preference from masking a
        # failed import of the selected record or an accidental autosave fallback.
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
        dest.evaluate("""() => {
            const g = game
            if (g.ctx.intro) throw Error('Continue failed')
            g.ctx.open('map', g.sites.findIndex(p => p.id === 'mine'))
            g.ctx.choose()
            for (let i = 0; i < 35; i++) g.step(1/60, i === 34)
            if (g.world.near?.id !== 'mine') throw Error('Mine entrance missing')
            g.hit('Space')
            for (let i = 0; i < 25; i++) g.step(1/60, i === 24)
            if (g.mode !== 'mine') throw Error('Mine entrance failed')
        }""")
        migrated = dest.evaluate('game.s')
        expected = min(9, max(3 if mine['depth'] >= 1 else 0, len(mine['cut'])))
        bell = migrated['mine']['bell']
        assert bell['cuts'] == expected and bell['songs'] == 0, bell
        compare(migrated['broadcast'], radio)
        for key in ('coal', 'gems', 'money', 'moonstone', 'relics', 'fire', 'vale'):
            assert migrated[key] == state[key], key
        for key in ('depth', 'cut', 'damage', 'bag'):
            assert migrated['mine'][key] == mine[key], key
        assert dest.evaluate('game.ctx.music.position().id') == 'disc7'
        dest.reload()
        dest.wait_for_function('!!window.game')
        compare(dest.evaluate('game.s.mine.bell'), bell)
        compare(dest.evaluate('game.s.broadcast'), radio)
        assert not errors, errors
        browser.close()
        print('PASS portrait Load, exact journal on reload, Continue, pinned music, '
              f'{expected} Bellwater cuts, zero songs, unchanged inventory and second reload.')


if __name__ == '__main__':
    run()
