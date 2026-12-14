from boot import *
import json,subprocess
# Flood fill the paths at 25 cm intervals from the cabin, with the player's collision radius included.
points=json.loads(subprocess.check_output(['node','--input-type=module'],input=(Path('src/places.js').read_text()+'\nconsole.log(JSON.stringify([...sites.map(p=>[p.x,p.y]),...caches,...farmplots,...orchards]))').encode()))
with sync_playwright() as pw:
 b,p,errors=page(pw)
 d=p.evaluate("""points=>{
   let g=game,w=g.world,s=g.s,queue=[[0,0],[1200,8],[2000,2]],seen=new Set()
   const index=(x,z)=>z*2800+x
   for(let i=0;i<queue.length;i++){
    let [px,pz]=queue[i]
    for(let [a,b] of [[1,0],[0,1],[0,-1],[-1,0]]){
     let x=px+a,z=pz+b,key=index(x,z)
     if(seen.has(key))continue
     seen.add(key)
     if(w.can(x*.25,z*.25))queue.push([x,z])
    }
   }
   let near=points.map(([x,z])=>Math.min(...queue.filter(([a,b])=>Math.abs(x-a/4)<2&&Math.abs(z-b/4)<2).map(([a,b])=>Math.hypot(x-a/4,z-b/4))))
   let bad=[],seed=17381,next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   g.ctx.start()
   s.forge.boots=true; let dirs=['KeyA','KeyD','KeyW','KeyS','ShiftLeft']
   for(let i=0;i<10000;i++){
    if(i%151===0)w.warp(g.sites[Math.floor(next()*g.sites.length)].id)
    if(i%8===0){g.reset();for(let d of dirs)if(next()>.5)g.hold(d)}
    let x=s.x,z=s.z
    g.step(.07,false)
    if(!w.can(s.x,s.z)||Math.hypot(x-s.x,z-s.z)>.674)bad.push({i,x,z})
   }
   g.reset()
   return {reachable:queue.length,near,bad}
 }""",points)
 print('reachable grid cells',d['reachable'],'closest approaches',d['near'],'faults',len(d['bad']))
 assert not d['bad'] and all(x is not None and x<1.5 for x in d['near'])
 for name in ['light','home','mine','fish','shop','clock','rescue']:
  p.evaluate('''name=>{game.world.warp(name);game.s.hour=22;game.s.flags.light=true;game.step(.04)}''',name)
  shot(p,'evening-'+name)
 assert not errors
 b.close()
