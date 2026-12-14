"""Play The Picture Show from a clean account through the premiere and reload.

Run python qa/quest.py after build.py. This uses only keyboard inputs with the
#qa clock, including normal map travel, mining, popcorn steering and forging.
"""
from boot import page, sync_playwright

quest = """resume => {
  const g=game, s=g.s, q=s.show
  const report=()=>({show:{...q},coal:s.coal,money:s.money,day:s.day,depth:s.mine.depth})
  function check(ok,note) {
    if (!ok) throw Error(note+' '+JSON.stringify({...report(),mode:g.mode,stage:g.stage?.mode,
      near:g.world.near?.id,goal:g.ctx.goal(),map:g.ctx.modal?.i,pos:[s.x,s.z],lens:g.stage?.lensStep}))
  }
  function tick(n=1,key='',render=false) {
    if (key) g.hit(key)
    for (let i=0;i<n;i++) g.step(1/60,render && i===n-1)
  }
  function enter(id) {
    check(!g.mode && g.world.near?.id===id,'Not at '+id)
    tick(25,'Space',true)
    check(g.mode===id,'Did not enter '+id)
  }
  function visit(index,id) {
    tick(1,'KeyM')
    check(g.ctx.modal?.name==='map' && g.sites[index]?.id===id,'Map stop missing for '+id)
    for (let j=0;j<g.sites.length && g.ctx.modal.i!==index;j++) tick(1,'KeyD')
    check(g.ctx.modal.i===index,'Could not select '+id)
    tick(25,'Space',true)
    enter(id)
  }
  const goal=id=>check(g.ctx.goal()[1]===id,'Expected destination '+id)
  check(g.ctx.intro && g.ctx.hasSave===!!resume,'Initial save state')
  if (resume) {
    check(JSON.stringify(report())===JSON.stringify(resume),'Progress changed on reload')
    tick(30,'Space')
    visit(33,'smith')
    check(g.stage.mode==='paints' && q.premiere,'Forge still locked')
    tick(30,'Space')
    enter('cinema')
    check(g.stage.mode==='lobby','Opening played twice')
    tick(420,'',true)
    tick(24,'Escape',true)
    check(!g.mode && q.premiere && s.coal===resume.coal && s.money===resume.money,
          'Repeat show charged more coal or duplicated the reward')
    visit(0,'home')
    tick(30,'KeyC',true)
    check(g.mode==='cinema' && g.stage.mode==='lobby','The home projector did not open the cinema')
    tick(24,'Escape',true)
    check(!g.mode && g.world.near?.id==='home' && s.coal===resume.coal && s.money===resume.money,
          'Home projector changed the wallet or transported the player')
    return report()
  }
  check(!q.started&&!q.lens&&!q.reel&&!q.built&&!q.premiere&&!s.coal&&s.x===1.1&&s.z===1.5,
        'Expected a fresh save in Smoove Hollow')
  tick(30,'Space',true)
  visit(33,'smith')
  check(g.stage.mode==='offer','Missing job offer')
  tick(25,'Space',true)
  check(q.started && g.stage.mode==='list','Job not accepted')
  goal('mine')
  tick(25,'Space')
  enter('mine')

  // Walk east from the entrance and focus Flick's three rings.
  g.hold('KeyD'); tick(48); g.up('KeyD')
  tick(25,'Space',true)
  check(g.stage.lensStep===0,'Flick did not start')
  for (const key of ['KeyD','KeyD','Space','KeyA','Space','KeyA','KeyA','KeyA','Space']) tick(16,key)
  check(q.lens && g.stage.lensStep===3 && !q.reel,'Missing lens')
  tick(22,'Space')
  g.hold('KeyA'); tick(48); g.up('KeyA')
  // Dig north along the center shaft. Bank the bag when leaving.
  g.hold('KeyW');g.hold('Space')
  for (let j=0;j<1200 && s.mine.bag.coal<5;j++) tick()
  g.up('KeyW');g.up('Space')
  const haul=s.mine.bag.coal
  check(haul>=5 && !s.coal,'Missing coal in bag')
  tick(25,'Escape',true)
  check(s.coal===haul && !s.mine.bag.coal,'Coal not banked')
  goal('popcorn')

  visit(34,'popcorn')
  const before=s.money
  tick(1,'Space')
  // Follow the visible landing marks for the oldest unbounced kernel.
  const run=g.stage.run
  for (let j=0;j<1500 && g.stage.mode==='play';j++) {
    const item=run.pieces.find(p=>p.kind && !p.bounced && p.age>.122 && p.y>1.802)
    const dx=item?item.aim-run.x:0
    tick(1,Math.abs(dx)>.6?dx>0?'KeyD':'KeyA':'',j===600)
  }
  check(g.stage.mode==='results' && run.score>=g.stage.goal && q.reel && q.popcornWins===1 &&
        q.popcornPlays===1 && q.popcornPrize>0 && s.money===before+q.popcornPrize,'Lost reel or incorrect tips')
  goal('smith')
  tick(40,'',true)
  tick(25,'Space')
  enter('smith')
  const payment=s.money
  tick(22,'Space',true)
  for (let i=0;i<3;i++) {
    for (let j=0;j<300 && !g.stage.ready;j++) tick()
    check(g.stage.ready && !q.built && s.coal===haul,'Forge not ready or charged early')
    tick(1,'Space',true)
    check(g.stage.strikes===i+1,'Missed light '+(i+1))
  }
  check(q.built && q.style===0 && q.finishes===1 && !q.premiere && s.coal===haul-5 &&
        s.money===payment,'Expected a projector for exactly five coal')
  goal('cinema')
  tick(65,'',true)
  tick(25,'Space')
  check(g.sites[32].id==='cinema' && !q.premiere,'Premiere triggered before entering')
  enter('cinema')
  check(g.stage.mode==='opening' && !q.premiere && s.money===payment,'Opening did not start')
  tick(420,'',true)
  check(g.stage.mode==='award' && q.premiere && q.premiereDay===s.day && s.coal===haul-5 &&
        s.money===payment+125,'Premiere did not pay exactly 125 scrip')
  tick(1,'Space')
  check(g.stage.mode==='movie' && g.stage.source==='short','Roll the film action failed')
  return report()
}"""

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser,p,errors=page(pw)
        premiere=p.evaluate(quest,None)
        print('First show',premiere,flush=True)
        p.wait_for_function('game.stage.video?.currentTime>0.1 && game.stage.video.readyState>=2')
        film=p.evaluate('''() => {
          game.step(1/60)
          const v=game.stage.video
          return [v.videoWidth,v.videoHeight,v.currentTime]
        }''')
        print('Film playing',film,flush=True)
        p.reload()
        p.wait_for_function('!!window.game')
        replay=p.evaluate(quest,premiere)
        print('Encore after reload',replay)
        assert not errors, errors
        browser.close()
