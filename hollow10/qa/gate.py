"""Play the mine, gate, forge and save loop in the bundled Night Shift build.

Run python qa/gate.py after building the game. Uses the deterministic #qa
clock with regular keyboard controls. No save, map cursor or position edits.
"""
from boot import *

journey = """resume => {
  const g=game, s=g.s
  function check(ok, message) {
    if (!ok) throw Error(message+' '+JSON.stringify({
      mode:g.mode, near:g.world.near?.id, mine:s.mine, coal:s.coal, forge:s.forge,
      moonstone:s.moonstone, flags:s.flags, position:g.stage?.scene.children[0].position
    }))
  }
  function tick(n=1, key='', render=false) {
    if (key) g.hit(key)
    for (let j=0; j<n; j++) g.step(1/60,render && j===n-1)
  }
  function visit(id) {
    tick(1,'KeyM')
    check(g.ctx.modal?.name==='map','Map did not open')
    for (let j=0; j<g.sites.length && g.sites[g.ctx.modal.i].id!==id; j++) tick(1,'KeyD')
    check(g.sites[g.ctx.modal.i].id===id,'Missing map stop '+id)
    tick(25,'Space')
    check(g.world.near?.id===id,'Failed to arrive at '+id)
    tick(25,'Space',true)
    check(g.mode===id,'Failed to enter '+id)
  }
  function walk(axis, end, dig=false) {
    const pos=g.stage.scene.children[0].position
    const dir=Math.sign(end-pos[axis])
    const key=axis==='x'?(dir>0?'KeyD':'KeyA'):(dir>0?'KeyS':'KeyW')
    g.hold(key)
    if (dig) g.hold('Space')
    for (let j=0; j<1800 && dir*(end-pos[axis])>.045; j++) tick()
    g.up(key)
    if (dig) g.up('Space')
    check(Math.abs(end-pos[axis])<.1,'Blocked while moving to '+axis+'='+end)
  }
  function lift(depth) {
    walk('z',-15.4,true)
    tick(50)
    tick(30,'Space',true)
    check(s.mine.depth===depth,'Missed lift to Gallery '+(depth+1))
    check(!s.mine.bag.coal && !s.mine.bag.gems,'Lift failed to bank the haul')
  }
  check(g.ctx.intro && g.ctx.hasSave===!!resume,'Wrong initial save status')
  if (resume) {
    check(s.forge.pick && s.flags.timecard && s.mine.depth===3 && s.moonstone===0 &&
          s.moonTotal===1 && s.coal===resume.coal && s.money===resume.money,
          'Progress changed across reload')
    tick(30,'Space')
    visit('mine')
    lift(4)
    // The first coal tile on this floor has 4 HP. An ordinary hit now does
    // two damage. A perfect hit adds another one and advances the pulse.
    const charge=s.mine.charge
    tick(1,'Space',true)
    const expected=2+Number(s.mine.charge!==charge)
    check(s.pick===0 && s.mine.damage[5]===expected,'Lunar pick did not add its bonus')
    tick(1,'Escape')
    return {gallery:s.mine.depth+1,strike:expected,moonTotal:s.moonTotal,coal:s.coal}
  }
  tick(30,'Space')
  visit('mine')
  check(s.mine.depth===0 && !s.coal && !s.moonTotal && !s.forge.pick,'Expected a fresh game')

  // The first crescent is three blocks east of the entrance.
  walk('x',6.57)
  walk('z',-.58,true)
  g.hold('Space')
  tick(180)
  g.up('Space')
  check(!s.moonTotal && !s.mine.moons[0],'A held strike collected a moonstone')
  for (let i=0; i<3 && !s.moonTotal; i++) tick(27,'Space',true)
  check(s.moonTotal===1 && s.moonstone===1,'Missed first geode')
  walk('z',2.53)
  walk('x',0)
  const deliveries=[]
  for (let i=1;i<=3;i++) {
    const before=s.coal
    lift(i)
    deliveries.push(s.coal-before)
  }
  check(s.coal>=6 && deliveries.every(n=>n>0),'Insufficient coal after three galleries')
  const pay=s.money
  walk('z',-.93)
  tick(45,'Space',true)
  check(s.flags.timecard && s.money===pay+100,'Missing 1886 time card or back pay')
  walk('z',1.21)
  walk('x',5.73)
  walk('z',-.54)
  tick(23,'Space',true)
  check(!g.mode && s.visits.lift && g.world.near?.id==='lift' && s.x>200,
        'East gate did not deliver player to Lower Smoove')
  visit('foundry')
  const coal=s.coal
  tick(20,'Space')
  for (let i=0; i<3; i++) {
    check(!s.forge.pick && s.coal===coal && s.moonstone===1,'Early forge debit')
    tick(25,'Space',true)
  }
  check(s.forge.pick && !s.moonstone && s.moonTotal===1 && coal-s.coal>=1 &&
        coal-s.coal<=4,'Wrong forge charge or no pick')
  return {deliveries,coal:s.coal,money:s.money,forgeCost:coal-s.coal}
}"""

if __name__=='__main__':
 with sync_playwright() as pw:
  b,p,errors=page(pw)
  before=p.evaluate(journey,None)
  print('Three lifts, 1886 time card, east gate and lunar pick',before,flush=True)
  p.reload()
  p.wait_for_function('!!window.game')
  after=p.evaluate(journey,before)
  print('Saved progress and upgraded strike after reload',after)
  assert not errors, errors
  b.close()
