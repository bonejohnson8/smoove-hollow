from boot import *
import boot,base64,io
if len(sys.argv)>1:boot.url=Path(sys.argv[1]).resolve().as_uri()
points=[(10,-10.76),(10,-19.75),(5.83,-17),(-31,2),(32,-3.6),(-17,16.55),(-25,21.31),(6,23),(31,22.72),(-40,21),(39.6,-5),(3.8,4.87),(3.8,7.05),(1,2),(22,9),(10,4.4),(10,-20.4,1.375),(30,16,.681),(-25,18,1.375),(14.25,-15,1.,-1.44),(10,13,1,3.14159),(5.4,11,1.0,1.33),(-22,-17,1,-1.41),(35,23,1,.1)]
with sync_playwright() as pw:
 b,p,e=page(pw)
 p.evaluate("""()=>{
  const g=game,s=g.s,C=g.ctx,w=g.world;C.start()
  g.renderer.setSize(800,450,false)
  for(let i=0;i<200;i++)g.step(1/60,false)
  window.snap=([x,z,k=1,r=null])=>{
   C.modal=null;s.x=x+300;s.z=z;w.warp();w.setZoom(-5);w.setZoom(k-.681)
   if(Math.abs(s.x-x-300)>.05)return null
   if(r!==null){C.photo();C.modal.yaw=r}
   for(let i=0;i<3;i++)g.step(1/60,i===2)
   return g.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }
 }""")
 out=Path('qa/survey-'+('before' if len(sys.argv)>1 else 'after'));out.mkdir(exist_ok=True)
 for i,v in enumerate(points):
  r=p.evaluate('v=>snap(v)',v)
  if not r:print('unwalkable',i,v);continue
  (out/f'{i:02}.jpg').write_bytes(base64.b64decode(r))
 print('Done',len(points));b.close()
