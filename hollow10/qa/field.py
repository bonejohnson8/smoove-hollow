from boot import *
import subprocess, tempfile, base64
output=Path(tempfile.mkdtemp(prefix='hollow-bugs-'))
print(output,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:(print(e),errors.append(str(e))))
 p.goto(url+'#qa')
 p.wait_for_function('!!window.game')
 p.add_script_tag(content=subprocess.check_output(['node_modules/.bin/esbuild','qa/field.js','--bundle']).decode())
 def ev(x):return p.evaluate('()=>{const {f,tr,snap,route,bugs,warp}=probe;return '+x+'}')
 def snap(name):
  data=ev('snap()')
  (output/(name+'.jpg')).write_bytes(base64.b64decode(data.split(',')[1]))
 slots=ev('f.spots')
 assert len(slots)==49
 print('Colonies',len(slots),flush=True)
 print('Candidate checks',ev("""(()=>{
   const {s,world}=game
   const save=[s.x,s.z,s.hour]
   let count=0
   for(const {x,z,id} of f.spots){
    if(!world.can(x,z))throw Error('Blocked colony '+id)
    s.x=x;s.z=z
    for(let k=0;k<64;k++){
     const h=[0,5.99,6,12,17.99,18,20,23.99][k%8];s.hour=h
     const night=h<6||h>=18
     f.update(k*1.19,0,true,false)
     const v=f.target
     if((v?.id===id)!==(!bugs[id].night||night))throw Error('Wrong species at '+[id,h,x,z,v?.id])
     if(v&&!world.can(v.x,v.z))throw Error('Obstructed flight path')
     count++
    }
   }
   ;[s.x,s.z,s.hour]=save
   return count
 })()"""),flush=True)
 assert ev('tr()[1].id')==0
 snap('start')
 assert ev('tr(13,true)[0]')==0
 snap('swing')
 assert ev('tr(9,true)[0]')==None
 snap('stars')
 assert ev('tr(28,false,false)[1]')==None
 assert ev('tr(1,true)[0]')==None
 ev('game.world.warp("cinema")')
 ev('tr(1083)')
 failures=[]
 for i in range(16):
  night=i%4==3
  if night:
   ev(f'warp({i},12)')
   assert ev(f'route({i})[1]')!=i
  print(i,ev(f'warp({i},{20 if night else 12})'),end=' ')
  snap('site%02d'%i)
  q=ev(f'route({i})')
  print(q,flush=True)
  if q[1]!=i:
   failures.append([i,q]);continue
  assert ev('tr(1,true)[0]')==i
  if i in [1,4,10,11,13,15]:
   ev('tr(13)');snap('catch%02d'%i)
  assert ev('tr(10,true)[0]')==None
 print('Failures',failures)
 assert not errors and not failures,(errors,failures)
 b.close()
