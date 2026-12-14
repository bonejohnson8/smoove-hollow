"""Exercise real journal downloads, imports, autosaves and Continue.

Build Cinder Vale and provide Smoove-Hollow.html,
Smoove-Hollow-Copper-Falls.html, Smoove-Hollow-Night-Shift.html,
Smoove-Hollow-Picture-Show.html and Smoove-Hollow-4.1.html
alongside the new game or in qa/fixtures. The v2 player wins Cart Run
and buys a hat. The v3 player inherits that progress and aces Glow Putt.
Version 4.0 completes a premiere and warps to the old riverbank. Version
4.1 inherits that save and aces Glow Putt. All five exports are imported
directly into v5. No save slots or file contents are edited.
"""
from pathlib import Path
import json, os, tempfile
from playwright.sync_api import sync_playwright

folder = Path(__file__).resolve().parents[2]
errors = []
def boot(browser, filename):
    ctx = browser.new_context(accept_downloads=True, viewport={'width':1280,'height':720})
    page = ctx.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    target=folder / filename
    if not target.exists():target=Path(__file__).parent / 'fixtures' / filename
    page.goto(target.resolve().as_uri()+'#qa')
    page.wait_for_function('!!window.game')
    page.bring_to_front()
    page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    assert page.evaluate('game.ctx.intro && !game.ctx.hasSave')
    return ctx,page

def play_legacy(p):
    return p.evaluate("""() => {
      const g=game, state=g.s;
      function step(frames,press,render=false){
        if(press)g.hit(press);
        for(let j=0;j<frames;j++)g.step(1/60,render && j===frames-1)
      }
      function visit(id){
        if(g.mode)step(12,'Escape');
        step(1,'KeyM');
        const stop=g.sites.findIndex(site=>site.id===id);
        for(let j=0;j<stop;j++)step(1,'KeyD');
        step(24,'Space');
        step(22,'Space');
        if(g.mode!==id)throw Error('Failed to enter '+id);
      }
      step(180,'Space');
      visit('fish');
      step(1,'Space');
      for(let j=0;j<1600&&g.stage.phase!=='landed';j++){
        const a=g.stage;
        if(a.phase==='bite')g.hit('Space');
        if(a.phase==='reel'){
          if(a.tension>.72)g.up('Space');
          if(a.tension<.25)g.hold('Space')
        }
        step(1)
      }
      g.up('Space');
      if(!state.fish.total)throw Error('Fishing failed');
      visit('home');
      const before=state.money;
      step(1,'KeyD');step(25,'Space');
      if(!state.home.owned.length||state.money>=before)throw Error('No purchase');
      visit('mine');
      g.hold('KeyW');g.hold('Space');step(250);
      g.up('KeyW');g.up('Space');
      step(22,'Escape');
      if(!state.coal||!state.mine.cut.length||state.mine.cut.length>=7)throw Error('Incomplete mine test');
      step(1,'KeyI',true);
      if(g.ctx.modal?.name!=='journal')throw Error('Could not open the journal');
      return state;
    }""")

def play_copper_falls(p):
    return p.evaluate("""() => {
      const g=game;
      function step(frames,key,render=false){
        if(key)g.hit(key);
        for(let j=0;j<frames;j++)g.step(1/60,render && j===frames-1)
      }
      function visit(id){
        if(g.mode)step(12,'Escape');
        step(1,'KeyM');
        const stop=g.sites.findIndex(site=>site.id===id);
        for(let i=0;i<g.sites.length && g.ctx.modal.i!==stop;i++)step(1,'KeyD');
        step(24,'Space');
        step(22,'Space');
        if(g.mode!==id)throw Error('Failed to enter '+id);
      }
      visit('cart');
      step(1,'Space');
      for(let i=0;i<4200 && g.stage.mode==='run';i++){
        const p=g.stage.run;
        const target=p.events.find(e=>e.kind==='coal'&&!e.passed);
        const gate=p.events.find(e=>e.kind==='gate'&&!e.passed&&e.jump);
        if(target&&target.d-p.d<14&&target.lane!==p.goal)
          g.hit(target.lane>p.goal?'KeyD':'KeyA');
        if(gate&&gate.d-p.d<p.v*.39&&!p.jump)g.hit('Space');
        step(1);
      }
      if(g.s.cart.wins!==1)throw Error('Did not finish Cart Run');
      visit('market');
      const before=g.s.money;
      step(2,'KeyD');step(25,'Space');
      if(g.s.money!==before-30||g.s.hat!==1)throw Error('No Night Market purchase');
      step(22,'Escape');
      step(1,'KeyI',true);
      if(g.ctx.modal?.name!=='journal')throw Error('No v2 journal');
      return g.s;
    }""")

def play_night_shift(p):
    return p.evaluate("""() => {
      const g=game;
      function step(frames,key,render=false){
        if(key)g.hit(key);
        for(let j=0;j<frames;j++)g.step(1/60,render && j===frames-1)
      }
      step(1,'KeyM');
      const stop=g.sites.findIndex(site=>site.id==='golf');
      for(let i=0;i<g.sites.length && g.ctx.modal.i!==stop;i++)step(1,'KeyD');
      step(24,'Space');
      step(22,'Space');
      if(g.mode!=='golf')throw Error('Failed to enter Glow Putt');
      step(1,'Space');
      for(let i=0;i<300 && !g.s.golf.holes;i++)step(1);
      if(g.s.golf.aces!==1)throw Error('No hole in one');
      step(22,'Escape');
      step(1,'KeyI',true);
      if(g.ctx.modal?.name!=='journal')throw Error('No v3 journal');
      return g.s;
    }""")

def check_migrated(old,state,version):
    assert state['version']==version
    for k,v in old.items():
        if k!='version':
            assert state[k]==v, (k,v,state[k])
    if old['version']==1:
        for k in ['relics','hall','projects','cart','diner','besties','favors']:
            assert state[k]=={}, (k,state[k])
        assert state['hats']==[0] and state['hat']==0 and state['bathDay']==0
    if old['version']<3<=version:
        assert state['moonstone']==state['moonTotal']==0
        for k in ['forge','pets','pinball','golf','freight']:
            assert state[k]=={}, (k,state[k])
    if old['version']<4<=version:
        assert state['show']=={}
    if old['version']<5<=version:
        assert state['fire']=={
            'book':[0]*16,'last':0,'follow':False,
            'flight':{'best':0,'plays':0,'wins':0},
            'amber':{'mask':0,'plays':0,'wins':0,'lastDepth':-1}
        }, state['fire']

def export_file(page,state):
    with page.expect_download(timeout=22000) as dl:
        page.mouse.click(882,590)
    file=Path(tmp)/f'{len(list(Path(tmp).iterdir()))}-{dl.value.suggested_filename}'
    dl.value.save_as(file)
    assert state==json.loads(file.read_text())
    print('Exported',dl.value.suggested_filename,'version',state['version'],'balance',state['money'],flush=True)
    return file

def import_journal(browser,filename,old,file,version):
    target,q=boot(browser,filename)
    assert q.evaluate('!Object.keys(localStorage).some(k=>k.startsWith("smoove.hollow.county."))')
    # Wait until Chromium is accepting real pointer input on the new tab.
    point={'x':350,'y':657 if version>=4 else 642}
    q.wait_for_function('p=>document.hasFocus() && document.elementFromPoint(p.x,p.y)?.id==="hud"',arg=point)
    q.locator('#hud').hover(position=point)
    with q.expect_file_chooser(timeout=12000) as chooser:
        q.locator('#hud').click(position=point)
    chooser.value.set_files(file)
    q.wait_for_function('!game.ctx.intro && game.ctx.hasSave',timeout=22000)
    current=q.evaluate('game.s')
    check_migrated(old,current,version)
    slot='smoove.hollow.county.'+str(version)
    assert current==q.evaluate('k=>JSON.parse(localStorage.getItem(k))',slot)
    q.reload()
    q.wait_for_function('!!window.game')
    assert q.evaluate('game.ctx.hasSave && game.ctx.intro')
    assert q.evaluate('game.s')==current
    q.keyboard.press('Enter')
    q.evaluate('game.step(1/60)')
    assert q.evaluate('!game.ctx.intro')
    check_migrated(old,q.evaluate('game.s'),version)
    print('v%d → v%d: %d fields preserved through import, reload and Continue.'%(old['version'],version,len(old)-1),flush=True)
    return target,q

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    source,p=boot(browser,'Smoove-Hollow.html')
    old=play_legacy(p)
    assert old['version']==1
    legacy=export_file(p,old)
    source.close()
    copper,q=import_journal(browser,'Smoove-Hollow-Copper-Falls.html',old,legacy,2)
    v2=play_copper_falls(q)
    assert v2['version']==2 and v2['cart']['wins']==1 and v2['hats']==[0,1]
    journal=export_file(q,v2)
    copper.close()
    night,r=import_journal(browser,'Smoove-Hollow-Night-Shift.html',v2,journal,3)
    v3=play_night_shift(r)
    assert v3['version']==3 and v3['golf']['holes']==v3['golf']['aces']==1
    for k in ['cart','hat','hats','money','fish','home','mine','coal']:
        assert v3[k]==v2[k], k
    night_file=export_file(r,v3)
    night.close()
    direct,_=import_journal(browser,'Smoove-Hollow-Night-Shift.html',old,legacy,3)
    direct.close()
    # Play the 4.0 Picture Show quest and travel to the previously blocked bank.
    from quest import quest
    context,p=boot(browser,'Smoove-Hollow-Picture-Show.html')
    p.evaluate(quest,None)
    p.wait_for_function('game.stage.video?.currentTime>.25')
    p.evaluate('game.step(1/60)')
    v4=p.evaluate("""()=>{
      const g=game
      const hit=k=>{g.hit(k);for(let i=0;i<28;i++)g.step(1/60,i===27)}
      hit('Escape');hit('Escape')
      g.s.x=290;g.s.z=23.12;g.world.warp()
      hit('KeyI')
      return g.s
    }""")
    assert v4['show']['premiere'] and v4['z']==23.12
    picture=export_file(p,v4)
    context.close()
    # Both 4.0 and 4.1 write schema version 4. Produce distinct real files.
    context,p=import_journal(browser,'Smoove-Hollow-4.1.html',v4,picture,4)
    v41=play_night_shift(p)
    assert v41['version']==4 and v41['show']==v4['show'] and v41['golf']['aces']==1
    picture41=export_file(p,v41)
    context.close()
    for label,state,file in [('4.1',v41,picture41),('4.0',v4,picture),('3',v3,night_file),('2',v2,journal),('1',old,legacy)]:
        print(f'Testing release {label} journal in Cinder Vale',flush=True)
        target,r=import_journal(browser,'Smoove-Hollow-10.html',state,file,5)
        target.close()
    assert not errors,errors
    browser.close()
