"""Collect all 16 species through real travel and movement in Firefly Nights.

Uses the release HTML's fixed clock and ordinary keyboard commands. Runs on a
fresh browser profile and checks completion, repeat payouts and reloads.
"""
from boot import page, sync_playwright
import json

route="""resume=>{
 const g=game,w=g.world,s=g.s,f=s.fire,n=w.net
 const stops=['home','mine','fish','light','diner','falls','hall','wheel','clock','foundry','stage','lift','popcorn','cinema','smith','cinema']
 const check=(ok,note)=>{if(!ok)throw Error(note+' '+JSON.stringify({x:s.x,z:s.z,hour:s.hour,mode:g.mode,near:w.near?.id,selected:g.stage?.selected,book:f.book,balance:s.money,target:n.target,busy:n.busy}))}
 const step=(k='',steps=1,render=false)=>{
  if(k)g.hit(k)
  for(let j=0;j<steps;j++)g.step(1/60,render&&j===steps-1)
 }
 const held=(k,d)=>d?g.hold(k):g.up(k)
 const snapshot=()=>JSON.parse(JSON.stringify({book:f.book,last:f.last,follow:f.follow,money:s.money}))
 const report=[]
 const distinct=()=>f.book.filter(Boolean).length
 check(g.ctx.intro&&!!g.ctx.hasSave===!!resume,'Unexpected title state')
 if(resume)check(JSON.stringify(snapshot())===JSON.stringify(resume),'Progress changed after reload')
 else check(s.money===80&&distinct()===0&&!f.follow,'Profile already has progress')
 step('Space',34,true)
 if(!resume)check(n.target?.id===0,'Porch bug did not appear')
 function travel(id){
  const site=g.sites.find(a=>a.id===stops[id]),wasDay=s.hour>=6&&s.hour<18
  step('KeyG',22,id%4===3)
  check(g.mode==='guide','Could not open the guide')
  for(let j=0;j<16&&g.stage.selected!==id;j++)step('KeyD')
  check(g.stage.selected===id,'Could not select '+id)
  step('Space',24,id%4===3)
  check(!g.mode&&s.x===site.x&&s.z===site.y&&s.visits[site.id],'Wrong rail stop for '+id)
  if(id%4===3){
   check(s.hour>=18||s.hour<6,'Night species still asleep')
   if(wasDay)check(s.hour>=18,'Night trip did not advance to dusk')
  }
  if(id===3&&!resume)check(wasDay,'Dusk transition was not exercised')
  let steps=0
  const anchor=n.spots.find(a=>a.id===id)
  check(!!anchor,'Missing habitat')
  for(;steps<150&&n.target?.id!==id;steps++){
   const dx=anchor.x-s.x,dz=anchor.z-s.z
   held('KeyD',dx>.2);held('KeyA',dx<-.2);held('KeyW',dz<-.2);held('KeyS',dz>.2)
   step()
   check(w.can(s.x,s.z),'Walked out of bounds')
  }
  for(const k of ['KeyA','KeyW','KeyD','KeyS'])g.up(k)
  check(n.target?.id===id,'Did not reach '+id)
  return steps
 }
 function catchOne(i){
  const steps=(!resume&&i===0)?0:travel(i),count=f.book[i],balance=s.money
  const expected=count>0?2:(i%4===3?40:20)+(distinct()===15?300:0)
  step('KeyB',1,i===0||i===15)
  check(f.last===i&&f.book[i]===count+1&&n.busy,'Wrong species for catch '+i)
  check(s.money===balance+expected,'Unexpected prize for '+i)
  check(w.catchNote?.id===i&&w.catchNote?.prize===expected,'Missing catch note')
  check(f.follow===(distinct()>=3),'Unexpected lantern state')
  step('KeyB',16,i===2||i===15)
  check(f.book[i]===count+1&&s.money===balance+expected,'Double swing awarded twice')
  step('',24)
  report.push([i,stops[i],steps,expected])
 }
 if(resume){
  check(distinct()===16&&f.follow&&s.money===780,'Missing completion state on reload')
  catchOne(15)
  check(s.money===782&&f.book[15]===2,'Repeated completion payout')
  step('KeyG',24,true)
  step('KeyB')
  check(!f.follow,'Companion would not go home')
  step('KeyB')
  check(f.follow,'Companion would not return')
  step('Escape',24,true)
  check(!g.mode&&s.money===782,'Reopened guide paid again')
 }else{
  for(let i=0;i<16;i++)catchOne(i)
  check(s.money===780&&f.book.every(n=>n===1),'Wrong completion balance')
 }
 return {report,save:snapshot()}
}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        browser,p,errors=page(pw)
        a=p.evaluate(route,None)
        print('First catches [id, rail stop, walking frames, scrip]',json.dumps(a['report']),flush=True)
        print('Complete',a['save'],flush=True)
        p.reload()
        p.wait_for_function('!!window.game')
        b=p.evaluate(route,a['save'])
        print('Repeat',b,flush=True)
        p.reload()
        p.wait_for_function('!!window.game')
        assert p.evaluate('game.s.money===782&&game.s.fire.follow&&game.s.fire.book[15]===2')
        assert not errors, errors
        print('PASS field guide, travel, dusk, movement, captures, companion, one-time bonus and two reloads.',flush=True)
        browser.close()
