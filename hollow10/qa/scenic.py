"""Capture several real world routes at day and night in a copy of the bundled game.
Run from hollow5 with CHROME_BIN set if required, or point this script at another HTML build."""
import base64,os,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parent.parent)
f=Path(sys.argv[1] if len(sys.argv)>1 else '../Smoove-Hollow-10.html')
out=Path(tempfile.mkdtemp(prefix='scenic-'))
print(out,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(f.resolve().as_uri()+'#qa')
 p.wait_for_function("!!window.game||document.getElementById('loading').innerText.includes('Could not')")
 assert not errors,errors
 p.evaluate("""()=>{
 const {s,ctx,renderer,world:w,step}=game
 ctx.start()
 renderer.setSize(960,540,false)
 for(let i=0;i<180;i++)step(1/60,false)
 window.visit=(x,z,h=9,t=.46,zoom=1)=>{
  s.projects={bridge:true,wheel:true,bath:true,orchard:true}
  s.flags.light=true
  s.x=x;s.z=z;s.hour=h
  w.warp();w.setZoom(-2);w.setZoom(zoom-.681)
  step(t)
  let info=renderer.info.render
  return [w.can(x,z),info.calls,info.triangles,renderer.domElement.toDataURL('image/jpeg',.96)]
 }
 }""")
 hits=[]
 for n,args in {
   'start':[1.1,1.5],'spawn':[0,0],'home':[0,-2.76],'mine':[12,-2.76],'fish':[-25,-2.76],'lake':[-32,1.5],'bank':[-30.25,-1.61],
   'falls':[62,-19.76],'falls_pm':[62,-19.76,23],'hollow_pm':[0,0,22],'plaza':[6,-2],'train':[22,12],'wheel':[107,39.8],
   'light':[38,39.6],'coast':[-7,39.2],'pier':[-4,45.5],'town':[27,21],'mine_pm':[12,-2.76,22],'homeclose':[0,-2.76,8,.35,.72],
   'museum':[-35,20.24],'east':[73,19.24],'copper':[88,-1.76],'deep':[15,-21.76]}.items():
  can,calls,tris,data=p.evaluate('a=>window.visit(...a)',args)
  print(n,can,calls,tris,flush=True)
  hits.append(can)
  (out/(n+'.jpg')).write_bytes(base64.b64decode(data.split(',')[1]))
 print('collision',p.evaluate('JSON.stringify(game.world.map.collide).length'))
 (out/'collide.json').write_text(p.evaluate('JSON.stringify(game.world.map.collide)'))
 assert not errors,errors
 assert all(hits), 'Invalid camera location'
 b.close()
