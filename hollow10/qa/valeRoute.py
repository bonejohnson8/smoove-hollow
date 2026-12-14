from mobile_view import *
import json,base64
mobile_first='--phone' in sys.argv
record='--record' in sys.argv
dest=Path('qa/valeHand' if mobile_first else 'qa/valeWide');dest.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b,p,err=mobile(pw,390,844) if mobile_first else page(pw)
 p.evaluate("""()=>{const g=game,S=g.s,c=g.ctx,gl=g.renderer.domElement,ui=document.getElementById('hud')
 window.tick=(n=1,k='')=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/60,i===n-1)}
 window.cues=[]
 let music=c.music,old=music.vale
 music.vale=(id,x)=>{cues.push([window.second,id,x]);old(id,x)}
 let temp=document.createElement('canvas'),C=temp.getContext('2d')
 temp.width=ui.width;temp.height=ui.height
 window.image=()=>{C.drawImage(gl,0,0,temp.width,temp.height);C.drawImage(ui,0,0);return temp.toDataURL('image/jpeg',.966).split(',')[1]}
 window.grab=(args)=>{
  const [frame,all]=args
  for(let j=0;j<3;j++){
   second=(frame*3+j)/60
   if(frame===36&&j===0)g.hit('KeyV')
   if(second>3.76&&g.mode==='vale'){
    let a=g.stage.run,p=a.p
    if(a.phase==='play'||a.phase==='ready'){
     let d=1e4,x=0,z=0,dodge=false
     if(a.cleared){x=Math.abs(p.x)>.22?-Math.sign(p.x):0;z=-1;dodge=Math.abs(p.x)<1&&a.open>.45}
     else {
      for(let m of a.mobs){
       if(!m.hp)continue
       let dx=m.x-p.x,dz=m.z-p.z,l=Math.hypot(dx,dz)
       if(l<d){x=dx;z=dz;d=l}
       if(m.wind&&m.wind<.15&&m.aims.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<b.r+.4))dodge=true
      }
      if(d<1.92&&!dodge)x=z=0
      if(d<3.12)g.hit('Space')
     }
     if(Math.abs(x)>.23)g.hit(x>0?'KeyD':'KeyA')
     if(Math.abs(z)>.23)g.hit(z>0?'KeyS':'KeyW')
     if(dodge)g.hit('ShiftLeft')
    }
   }
   g.step(1/60,all&&j===2)
  }
  let a=g.stage?.run
  return [[g.mode,a?.phase,a?.room,a?.p.hp,a?.kills,a?.perfect,a?.cleared,a?.p.z,g.s.money],all?image():null]
 }
 }""")
 last=None;end=800
 for f in range(end):
  info,img=p.evaluate('grab',[f,record or f in (20,57,79,103,132,158,183,221,260,301,340,370,416,470,505,540,600) or f==end-1])
  if info[:7]!=last:
   print(f,info,flush=True);last=info[:7]
   if info[1] in ('won','lost'):end=f+60
  if img:(dest/('%04d.jpg'%f)).write_bytes(base64.b64decode(img))
  if f>=end-1:break
 print('render',p.evaluate('game.renderer.info.render'))
 assert not err
 assert info[1]=='won' and info[-1]==205
 (dest/'cues.json').write_text(json.dumps(p.evaluate('window.cues')))
 p.evaluate("tick(21,'Escape');tick(20)")
 assert p.evaluate("!game.mode&&game.s.vale.wins===1&&game.s.vale.crown")
 print('Passed route, crown awarded, returned to town. Frames',f+1)
 b.close()
