"""Measure the miner's visible pixels in the actual Lower Smoove WebGL scene.

python qa/occlusion.py --sweep --baseline ../Smoove-Hollow-Picture-Show.html
python qa/occlusion.py --sweep ../Smoove-Hollow-10.html

The #qa camera, geometry and depth buffer are the game's own. A flat ID
material marks only the miner's opaque meshes. A second identical render
with the scenery hidden provides the unobstructed reference mask.
"""
import argparse, base64, json, os, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('html',type=Path,nargs='?',default=Path(__file__).resolve().parents[2]/'Smoove-Hollow-10.html')
parser.add_argument('--baseline',action='store_true',help='Observe failures in the old release without failing the test.')
parser.add_argument('--sweep',action='store_true',help='Include an extra deterministic sample of 160 street and side-view camera positions.')
args=parser.parse_args()
out=Path(tempfile.mkdtemp(prefix='lower-view-'))
print(args.html.name, out,flush=True)

# World x is 300 plus the district coordinate.
spots=[
 ('south-west',-32,23.12),('south',-10,23.12),('south-east',32,23.12),
 ('north',-10,-20.42),('north-east',32,-20.42),('north-west',-32,-20.42),
 ('clock',-10,-10.76),('clock-west',-14.08,-16.2),('clock-back',-10,-18.23),
 ('canal',3.73,-12.58),('bank',-3.73,19.58),('center',0,2),('bridge',0,16.69),
 ('avenue',22,-4),('street',-32,3),('market',10,4.2),('theater',10,13.24),
 ('west-wall',-40.68,16),('east-wall',40.68,-1),('lamp',-5,-12.5),
 ('crystal',18,19.06),('mushroom',-18,-6.02),('south-bank',4,23.06),
]
views=[('normal',1,None),('near',.681,None),('far',1.375,None),('photo',1,0)]
cases=[(name+'-'+view,x,z,zoom,yaw) for view,zoom,yaw in views for name,x,z in spots]
for name,x,z in spots:
    if name in ('clock-west','avenue','west-wall','east-wall','bank','south','clock-back','crystal'):
        cases.extend((name+'-photo-'+tag,x,z,1,yaw) for tag,yaw in [('left',-1.22),('right',1.22)])

setup="""()=>{
 const {renderer:r,world:w,ctx,s}=game,{scene,camera,player}=w;
 ctx.start();
 const W=480,H=270,gl=r.getContext(),pixels=new Uint8Array(W*H*4);
 r.setSize(W,H,false);
 const id=new (player.children.find(o=>o.material?.isMeshBasicMaterial).material.constructor)({color:0xff00ff,fog:false,toneMapped:false});
 function mask(){
  r.render(scene,camera);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  const hits=[];
  for(let i=0;i<pixels.length;i+=4)
    if(pixels[i]>242&&pixels[i+1]<15&&pixels[i+2]>242)hits.push(i);
  return hits;
 }
 window.sample=([name,x,z,zoom,yaw])=>{
  s.x=x+300;s.z=z;
  if(!w.can(s.x,s.z))throw Error('Unreachable sample: '+name);
  ctx.modal=null;w.warp();w.setZoom(-2);w.setZoom(zoom-.681);
  if(yaw!==null){ctx.photo();ctx.modal.yaw=yaw}
  w.update(0,true);
  const normal=[];
  player.traverse(o=>{if(o.isMesh&&!o.material.transparent){normal.push([o,o.material]);o.material=id}});
  const off=scene.children.filter(o=>o!==player&&o.visible&&!o.isLight);
  off.forEach(o=>o.visible=false);
  const reference=mask();
  off.forEach(o=>o.visible=true);
  mask();
  const seen=reference.filter(i=>pixels[i]>242&&pixels[i+1]<15&&pixels[i+2]>242).length;
  for(const [o,m] of normal)o.material=m;
  const fraction=seen/reference.length;
  let image=null;
  if(fraction<.93||['south-normal','south-far','clock-normal','clock-back-normal','canal-normal','center-normal','north-normal','market-normal','west-wall-photo-left','south-photo','crystal-normal','east-wall-photo-right','bank-photo-right','crystal-photo','mushroom-photo','bridge-normal','sweep-113','sweep-116'].includes(name)){
   r.render(scene,camera);image=r.domElement.toDataURL('image/jpeg',.91)
  }
  return {name,x:s.x,z,zoom,yaw,seen,reference:reference.length,fraction,image};
 };
}"""
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(args.html.resolve().as_uri()+'#qa')
    p.wait_for_function('!!window.game')
    p.evaluate(setup)
    if args.sweep:
        extra=p.evaluate('''()=>{
            let points=[],seed=4114;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
            let tries=0;
            while(points.length<160){
                if(++tries>2000)throw Error('Not enough walkable Lower Smoove points');
                const i=points.length,x=Math.round((rand()*81.4-40.7)*10)/10,
                      z=Math.round((rand()*43.5-20.45)*10)/10;
                if(!game.world.can(300+x,z))continue;
                const yaw=i%3===0?null:(rand()>.5?1:-1)*(1.03+.32*rand());
                points.push(['sweep-'+i,x,z,[.681,1,1.375][Math.floor(i/3)%3],yaw]);
            }
            return points;
        }''')
        cases.extend(extra)
    for case in cases:
        row=p.evaluate('sample',case)
        data=row.pop('image')
        if data:
            (out/(row['name']+'.jpg')).write_bytes(base64.b64decode(data.split(',')[1]))
        assert row['reference']>=100,row
        results.append(row)
        if row['fraction']<.93:
            print('%s (%s,%s) %d/%d = %.1f%%'%(row['name'],row['x'],row['z'],row['seen'],row['reference'],row['fraction']*100),flush=True)
    assert not errors,errors
    browser.close()
(out/'results.json').write_text(json.dumps(results,indent=2))
summary=sorted(results,key=lambda r:r['fraction'])
print('Sampled',len(results),'frames, worst %.1f%% (%s), below 90%%: %d, below 50%%: %d, fully hidden: %d'%(
    summary[0]['fraction']*100,summary[0]['name'],sum(r['fraction']<.9 for r in results),sum(r['fraction']<.5 for r in results),sum(r['seen']==0 for r in results)))
frames=[r for r in results if (out/(r['name']+'.jpg')).exists()]
sheet=Image.new('RGB',(960,((len(frames)+2)//3)*201),'#161229')
draw=ImageDraw.Draw(sheet)
for i,r in enumerate(frames):
    x,y=(i%3)*320,(i//3)*201
    sheet.paste(Image.open(out/(r['name']+'.jpg')).resize((320,180)),(x,y))
    draw.text((x+6,y+182),r['name']+'  %.1f%%'%(100*r['fraction']),fill='white')
sheet.save(out/'views.jpg',quality=91)
if not args.baseline:
    assert summary[0]['fraction']>=.93,summary[0]
