"""Run isolated weather comparisons with real scenery and deterministic hours."""
import base64, os, subprocess, tempfile, sys, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
out=Path(tempfile.mkdtemp(prefix='hollow-weather-'))
print('Rendering to',out,flush=True)
use='--base' not in sys.argv
with tempfile.TemporaryDirectory() as d:
 base=Path(d)
 shutil.copytree('src',base/'src')
 (base/'node_modules').symlink_to(Path('node_modules').resolve(),target_is_directory=True)
 if not use:
  path=base/'src/world.js'
  path.write_text(path.read_text().replace('atmosphere=weather(scene)','atmosphere=()=>{}'))
 body="""
import {outside} from './world.js'
import {fireData} from './guide.js'
import * as T from 'three'
const s={x:1.1,z:1.5,day:1,hour:8,flags:{light:true},pets:{},fire:fireData(),friends:{},favors:{},coal:0,gems:0,hat:0,forge:{},projects:{bridge:true,wheel:true,bath:true,orchard:true},cache:[],crops:[],apples:[],buddy:''}
const ctx={state:s,intro:false,modal:null,held:()=>false,hit:()=>false,elapse(){},actions:{}}
const w=outside(ctx),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(960,540)
document.body.appendChild(r.domElement)
const shots=[
 ['start',1.1,1.5,8],['home-dusk',0,0,18.4],['home-pm',0,0,21],['mine-pm',12,-2.76,20.4],
 ['falls',62,-19.76,10],['falls-pm',62,-19.76,21.6],['copper-pm',88,-1.76,22],['diner-pm',73,19.24,21.4],
 ['lake',-32,1.5,20],['station',-17,20.7,21],['sunshower',0,0,14.7],['rain-bank',-32,1.5,14.75],
 ['after',0,0,15.94],['postcard',1.1,1.5,22,1],['postcard-rain',1.1,1.5,14.7,1],['coast',-7,39.2,8.1],
 ['town-pm',27,21,22.6],['night-market',94,21.24,21.25],['grove',-44,-26.76,12],['woods',-16,-22.76,21],
 ['phone',1.1,1.5,22],['phone-rain',1.1,1.5,14.7],['lower',300,2,14.7],['sunset',500,-2.76,21]
]
window.tests=shots
window.snap=([name,x,z,h,p])=>{
 ctx.portrait=name.startsWith('phone');ctx.phoneH=1496
 if(ctx.portrait)r.setSize(420,873);else r.setSize(960,540)
 s.x=x;s.z=z;s.hour=h
 ctx.modal=p?{name:'photo',zoom:1,yaw:.16,pose:1}:null
 w.warp()
 w.update(.57,true)
 r.render(w.scene,w.camera)
 const group=w.scene.getObjectByName('Surface weather')
 if(group&&group.visible!==(x<200))throw new Error('Weather visible in wrong zone')
 const m=r.info.render
 return [w.can(x,z),m.calls,m.triangles,r.domElement.toDataURL('image/jpeg',.933).split(',')[1]]
}
"""
 if use:
  body += """
import {forecast} from './weather.js'
const all=new Set()
for(let i=1;i<=30;i++)for(let j=0;j<24*10;j++){
 const f=forecast(i,j/10)
 if(!f||f!==forecast(i,j/10))throw new Error('bad forecast')
 all.add(f)
}
if(all.size!==8||forecast(1,8)!=='Blue skies'||forecast(1,21)!=='Fireflies')throw new Error('missing weather')
window.forecast=forecast
"""
 (base/'src/harness.js').write_text(body)
 subprocess.run(['node_modules/.bin/esbuild',str(base/'src/harness.js'),'--bundle','--outfile='+str(base/'play.js')],check=True)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  page=b.new_page(viewport={'width':960,'height':540})
  errs=[]
  page.on('pageerror',lambda e:(print('BROWSER ERROR',e,e.stack[:240]),errs.append(str(e))))
  page.on('console',lambda m:print(m.text[:260]) if m.type in ('error','warning') else None)
  page.set_content('<style>body{margin:0}</style>')
  for font,f in [('Body','fredoka'),('Fat','lilita-one'),('Title','luckiest-guy')]:
   url='data:font/woff2;base64,'+base64.b64encode(Path('assets/'+f+'.woff2').read_bytes()).decode()
   page.evaluate('''async v=>{const f=new FontFace(v[0],"url("+v[1]+")");document.fonts.add(f);await f.load()}''',[font,url])
  page.add_script_tag(path=str(base/'play.js'))
  assert not errs,errs
  for shot in page.evaluate('window.tests'):
   ok,calls,tris,data=page.evaluate('window.snap',shot)
   label=page.evaluate('v=>window.forecast(1,v)',shot[3]) if use else ''
   print(shot[0],ok,calls,tris,label,flush=True)
   (out/(shot[0]+'.jpg')).write_bytes(base64.b64decode(data))
   assert ok,shot
  assert not errs,errs
  b.close()
