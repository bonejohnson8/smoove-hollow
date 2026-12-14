// Capture from actual controls and the two visible canvases. No state, scores,
// random values, scene elements or time step are overridden.
name=>{
 const g=game,c=g.ctx,s=g.s,id=name==='pin'?'pinball':name
 const dst=document.createElement('canvas'),view=dst.getContext('2d')
 dst.width=1280;dst.height=720
 const step=(key='',paint=false)=>{if(key)g.hit(key);g.step(1/60,paint)}
 const skip=n=>{while(n-->0)step()}
 function until(p,n=1800,fn=step){while(!p()&&n-->0)fn();if(!p())throw Error('Timeout in '+name)}
 if(c.intro){step('Space');skip(40)}
 if(g.mode){step('Escape');skip(38)}
 step('KeyM')
 until(()=>g.sites[c.modal.i].id===id,45,()=>step('KeyD'));step('Space');skip(30)
 if(g.world.near?.id!==id)throw Error('wrong arrival '+g.world.near?.id)
 step('Space');skip(30)
 if(g.mode!==id)throw Error('wrong mode '+g.mode)
 const a=g.stage
 let down=true
 function reel(show=false){
  if(a.tension>.83)down=false
  if(a.tension<.31)down=true
  step(a.phase==='reel'&&down?'Space':'',show)
 }
 function flip(show=false){
  const flip=a.mode==='ready'||a.run.balls.some(b=>b.vz>0&&b.z>5.4-b.vz*.039&&b.z<6.3)
  step(flip?'Space':'',show)
 }
 function drive(f,show=false){
  const me=a.run.field[0]
  const line=me.d<29?-2.72:me.d<41?-1.86:me.d<76?3.05:0
  const delta=line-me.r-.1*me.vy
  if(Math.abs(delta)>.19)g.hit(delta>0?'KeyD':'KeyA')
  step(f===10?'Space':'',show)
 }
 if(name==='fish'){
  step('Space');until(()=>a.phase==='bite')
 }else if(name==='race'){
  step('Space');until(()=>a.mode==='running')
  for(let i=0;i<33;i++)drive(-1)
 }else{
  until(()=>a.run.balls.length===2,3000,()=>flip())
 }
 const log=[]
 window.arcadeFrame=([f,render])=>{
  if(name==='fish'&&f===29)until(()=>a.progress>=.885,1100,()=>reel())
  for(let k=0;k<3;k++){
   const paint=render&&k===2
   if(name==='fish'){
    if(f===13&&!k)step('Space')
    else reel(paint)
   }else if(name==='pin')flip(paint)
   else drive(3*f+k,paint)
  }
  if(name==='fish'){
   log.push([a.phase,a.progress.toFixed(3),s.fish.last])
   if(f===79&&a.phase!=='landed')throw Error('no fish')
  }else if(name==='pin'){
   log.push([a.mode,a.run.balls.length,a.run.score])
   if(f===79&&!a.run.multi)throw Error('no multiball')
  }else{
   const v=a.run.field[0]
   log.push([a.mode,v.d.toFixed(2),v.r.toFixed(2),v.burst.toFixed(2),v.pads,v.bonk])
  }
  if(render){
   view.drawImage(g.renderer.domElement,0,0)
   view.drawImage(document.getElementById('hud'),0,0)
   return dst.toDataURL('image/jpeg',.964).split(',')[1]
  }
 }
 window.arcadeLog=()=>log
}
