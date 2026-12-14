"""From hollow/, run python qa/music-karaoke.py. Set SHOTS=1 for image captures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,os
src="""
import * as T from 'three'
import {create} from './src/karaoke.js'
import {createMusic,liveScore} from './src/music.js'
const cv=document.createElement('canvas'),ui=document.createElement('canvas'),c=ui.getContext('2d')
const host=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true})
host.setSize(1280,720);ui.width=1280;ui.height=720
let key='',saved=0,exit=0
const ctx={state:{money:80,day:1},time:0,held:k=>false,hit:k=>key===k,tone:()=>{},save:()=>{saved++},exit:()=>{exit++}}
const g=create(ctx)
const {chart,beat,duration}=liveScore()
window.advance=(n,k='')=>{key=k;for(let i=0;i<n;i++){ctx.time+=1/60;g.update(1/60);key=''}}
window.shot=()=>{host.render(g.scene,g.camera);c.drawImage(cv,0,0);g.draw(c);return ui.toDataURL()}
window.perfect=(frames,first=0)=>{let last=0;for(let i=first+1;i<=frames;i++){
 let t=i/60-.065
 const match=chart.find(o=>Math.abs(o.at-t)<1/120)
 if(match)last++
 advance(1,match?'Space':'')
}return last}
window.report=()=>({saved,exit,stats:ctx.state.karaoke,money:ctx.state.money,chart:chart.length,spacing:Math.min(...chart.slice(1).map((n,i)=>n.at-chart[i].at))})
window.mash=(n)=>{for(let i=0;i<2220;i++)advance(1,i%n===0?'Space':'')}
window.startAudio=()=>{
 ctx.music=createMusic();ctx.music.tune("silent");ctx.music.unlock()
 let h=create(ctx);h.update(1/60);key="Space";h.update(1/60);key=""
 let i=0
 window.timer=setInterval(()=>{
  let time=ctx.music.liveTime()
  if(chart[i]?.at<=time){key="Space";i++}
  h.update(.016);key=""
 },16)
}
window.stopAudio=()=>{clearInterval(timer);let t=ctx.music.liveTime();ctx.music.tune("silent");return t}
"""
bundle=subprocess.run(['node_modules/.bin/esbuild','--bundle'],input=src,text=True,stdout=subprocess.PIPE,check=True).stdout
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required'])
 p=b.new_page()
 errors=[]
 p.on('console',lambda m:print(m.text[:185]))
 p.on('pageerror',lambda m:errors.append(str(m)))
 for family,file in [('Title','luckiest-guy'),('Body','fredoka'),('Fat','lilita-one')]:
  data=base64.b64encode(Path('assets/'+file+'.woff2').read_bytes()).decode()
  p.evaluate("async ([f,d])=>{const ff=new FontFace(f,'url(data:font/woff2;base64,'+d+')');document.fonts.add(await ff.load())}",[family,data])
 p.add_script_tag(content=bundle)
 for i,step in enumerate(["advance(16)","advance(1,'Space');perfect(145)","advance(2560)","advance(1,'Space');perfect(1117)","perfect(2360,1117)","advance(1,'Space');advance(2560)","advance(1,'Space');mash(6)","advance(60);advance(1,'Space');advance(28);advance(80,'Escape')"]):
  p.evaluate(step)
  if os.getenv('SHOTS') or i==0:
   data=p.evaluate("shot()")
   if os.getenv('SHOTS'):Path('qa/music-live'+str(i)+'.png').write_bytes(base64.b64decode(data.split(',')[1]))
  q=p.evaluate('report()')
  print(q,flush=True)
  if i==4:assert q['stats']=={'best':100,'plays':2} and q['saved']==2
  if i>=5:assert q['money']==prev, q
  if i==7:assert q['stats']=={'best':100,'plays':4} and q['saved']==4 and q['exit']==1
  prev=q['money']
 p.evaluate('startAudio()')
 p.wait_for_timeout(3600)
 t=p.evaluate('stopAudio()')
 print('live audio elapsed',t)
 assert t>3 and not errors,errors
 b.close()
