"""Measure the world's WebGL submissions at fixed stops, compare optional baseline screenshots.

python qa/worldPerf.py --baseline ../Smoove-Hollow-9.html
Use --images DIR to retain paired raw WebGL captures. Counts are draw calls and
triangles, not a frame rate or timing measurement. No WebGL state is mocked.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse,os,base64
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('html',nargs='?',type=Path,default=root/'Smoove-Hollow-10.html')
parser.add_argument('--baseline',type=Path)
parser.add_argument('--images',type=Path)
parser.add_argument('--phone',action='store_true',help='Compare five portrait arrival shots on phone')
parser.add_argument('--check',action='store_true',help='Reject large differences against a matching v9 build')
args=parser.parse_args()
draw="""([stop,night,zoom,photo])=>{
 const g=game,w=g.world,c=g.ctx,r=g.renderer
 if(c.intro)c.start()
 c.modal=null
 w.warp(stop)
 g.s.hour=night?21:12
 w.setZoom(zoom-lastZoom);lastZoom=zoom
 if(photo!=null)c.modal={name:'photo',pose:1,yaw:photo,zoom:1.2,frame:false}
 for(let i=0;i<6;i++)w.update(1/60,true)
 r.render(w.scene,w.camera)
 return [r.info.render.calls,r.info.render.triangles,r.domElement.toDataURL().split(',')[1]]
}"""
cases=[('home',0,1,None),('mine',0,1,None),('fish',0,1,None),('race',0,1.375,None),('coast',0,1,None),('farm',0,1,None),('market',1,1,None),('union',0,1.375,None),('falls',0,1,None),('station',1,1.375,None),('home',1,.72,None),('shop',1,1,1.2),('hall',0,1,0),('farm',0,1,-1.28),('clock',0,1,None),('radio',0,1,None)]
if args.phone:cases=cases[:5]
def run(browser,source,directory):
 directory.mkdir(parents=True,exist_ok=True)
 p=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True) if args.phone else browser.new_page(viewport=dict(width=1280,height=720))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(source.resolve().as_uri()+'#qa')
 p.wait_for_function('!!window.game',timeout=90000)
 p.evaluate('window.lastZoom=1')
 out=[]
 for i,case in enumerate(cases):
  calls,triangles,data=p.evaluate(draw,case)
  path=directory/f'{i:02}-{case[0]}.png'
  path.write_bytes(base64.b64decode(data))
  out.append((calls,triangles,path))
 assert not errors,errors
 p.close()
 return out
def compare(old,new):
 for i,(calls,tris,path) in enumerate(new):
  label=path.stem
  if old:
   a,b,img=old[i]
   diff=ImageChops.difference(Image.open(path).convert('RGB'),Image.open(img).convert('RGB'))
   changed=diff.convert('L').histogram()
   print(f'{label:12s} {a:4d} → {calls:4d} calls   {b:7d} → {tris:7d} tris   {sum(changed[8:])} pixels changed ≥8/255')
   if args.check:assert sum(changed[8:]) <= diff.width*diff.height*.001, label
  else:print(label,calls,tris)
 if old:
  for j,unit in enumerate(['draw calls','triangles']):
   a=sum(q[j] for q in old)
   b=sum(q[j] for q in new)
   print(f'{unit} across {len(cases)} views {a} → {b}  ({100*(b-a)/a:+.1f}%)')
   if args.check:assert b<=a,unit
if __name__=='__main__':
 with TemporaryDirectory() as tmp,sync_playwright() as pw:
  dest=args.images or Path(tmp)
  b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  old=run(b,args.baseline,dest/'before') if args.baseline else None
  new=run(b,args.html,dest/'after')
  b.close()
  compare(old,new)
