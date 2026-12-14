"""A clean save, regular controls, all three gears, one-time unlock, photos, and reload."""
from gate import journey
from boot import *
from tempfile import TemporaryDirectory
import json
with sync_playwright() as pw, TemporaryDirectory() as tmp:
 b,p,errors=page(pw)
 print('Route',p.evaluate(journey,None))
 print(p.evaluate("""()=>{
  const g=game,s=g.s
  const tick=(n,k='',draw=false)=>{if(k)g.hit(k);for(let j=0;j<n;j++)g.step(1/60,draw&&j===n-1)}
  function check(a,why){if(!a)throw Error(why+'  '+JSON.stringify({mode:g.mode,near:g.world.near?.id,flags:s.flags,gears:[s.golf,s.pinball,s.freight]}))}
  function play(id){
   if(g.mode)tick(15,'Escape')
   tick(1,'KeyM')
   for(let j=0;j<g.sites.length&&g.sites[g.ctx.modal.i].id!==id;j++)tick(1,'KeyD')
   tick(32,'Space')
   check(g.world.near?.id===id,'Map stop')
   tick(32,'Space',true)
   check(g.mode===id,'Entry')
  }
  play('clock');tick(24,'Space')
  check(!g.mode&&g.world.near.id==='golf','First clue')
  tick(30,'Space');tick(215,'Space');check(s.golf.aces===1,'Ace missing')
  play('pinball')
  for(let f=0;f<11000&&!s.pinball.plays;f++){
   let a=g.stage
   let action=a.mode==='ready'||(a.mode==='play'&&a.run.balls.some(b=>b.vz>0&&b.z>5.4-b.vz*.039&&b.z<6.3))
   tick(1,action?'Space':'')
  }
  check(s.pinball.plays===1&&s.pinball.hits>=20,'Ratball not cleared')
  play('freight')
  tick(23,'Space');tick(19,'KeyS');tick(283,'Space')
  check(s.freight.solved===1,'Freight not cleared')
  play('rescue')
  for(let k=0;k<4;k++){tick(31,'Space');if(k!==3)tick(14,'KeyD')}
  check(s.pets.active===3&&s.pets.owned.length===4,'Adoption failed')
  tick(21,'KeyS');tick(36,'Space');tick(18,'Space')
  tick(21,'KeyS');tick(36,'Space');tick(18,'Space')
  check(s.pets.bond[3]===3,'Daily pet action cap')
  play('home')
  play('stage');tick(95)
  for(let j=0;j<8;j++)tick(36,'Space')
  check(!s.hats.includes(7)&&!s.flags.encore,'Free stage hat')
  play('clock')
  let coal=s.coal,credits=s.money
  tick(36,'Space',true)
  check(s.flags.midnight&&s.coal===coal-6,'Clock')
  tick(330,'',true);tick(35,'Space')
  check(!g.mode&&g.world.near.id==='stage','Revue travel')
  tick(99,'Space',true)
  for(let k=0;k<2;k++){
   for(let j=0;j<8;j++){tick(6,j===4?'KeyA':'');tick(24,'Space')}
   check(g.stage.count===8&&s.flags.encore&&s.hat===7&&s.hats.filter(x=>x===7).length===1,'show reward')
   tick(30,'Space')
  }
  play('clock');tick(24,'Space')
  check(s.coal===coal-6&&s.money===credits,'Multiple clock payout or debit')
  tick(29,'KeyP',true);tick(6,'KeyQ',true)
  return {golf:s.golf,pinball:s.pinball,freight:s.freight,pets:s.pets,hat:s.hat,flags:s.flags}
 }"""))
 with p.expect_download(timeout=15000) as dl:
  p.keyboard.press('Space')
  p.evaluate('game.step(.025)')
 path=Path(tmp)/'photo.png';dl.value.save_as(path)
 pic=Image.open(path)
 assert pic.size==(1280,720) and len(pic.getcolors(1000000))>500
 print('Postcard',pic.size,path.stat().st_size)
 pic.save('qa/midnight-photo.png')
 p.keyboard.press('f');assert not p.evaluate('game.step(.02);game.ctx.modal.frame')
 p.evaluate('game.hit("Escape");game.step(.02);game.save()')
 state=p.evaluate('game.s')
 p.reload();p.wait_for_function('!!window.game')
 assert p.evaluate('game.s')==state
 assert not errors,errors
 print('All milestones persisted and duplicate checks passed.')
 b.close()
