from boot import *
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate("""()=>{
 let g=game,s=g.s
 window.run=(n=1,k='')=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/60,i===n-1);return [g.mode,g.stage?.mode,g.stage?.source,g.stage?.video?.readyState]}
 window.go=(id,enter=true)=>{if(g.stage)run(2,'Escape');if(g.ctx.modal)g.ctx.close();g.world.warp(id);run(20);if(enter)return run(26,'Space')}
 }""")
 def snap(name,cmd):
  print(name,p.evaluate(cmd),flush=True);shot(p,'show-'+name)
 snap('title','run(40)')
 snap('lobby',"run(33,'KeyC')")
 snap('connect',"run(16,'Space')")
 snap('lobby2',"run(1,'Escape');run(2,'KeyD')")
 print(p.evaluate("run(1,'Space')"))
 p.wait_for_function('game.stage.video?.readyState>=2',timeout=25000)
 p.evaluate("game.stage.video.pause();game.stage.video.currentTime=16.5")
 p.wait_for_function('!game.stage.video.seeking')
 snap('movie','run(35)')
 snap('front',"run(11,'KeyD')")
 snap('flat',"run(16,'KeyB')")
 snap('town',"run(1,'Escape');run(30,'Escape')")
 snap('map',"run(8,'KeyM')")
 snap('smith',"go('smith')")
 snap('popcorn',"go('popcorn')")
 snap('lens',"go('mine')")
 snap('premiere',"Object.assign(game.s.show,{lens:true,reel:true,built:true,started:true});go('cinema');run(127)")
 snap('award',"run(171)")
 snap('finale',"run(1,'Escape');run(120)")
 assert not e,e
 b.close()
