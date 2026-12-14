// Complete a fresh journal through the same key edges as a real player.
// Rendered shots use the current WebGL and HUD canvases, including scores.
// No progress or scores are assigned by the driver.
()=>{
 const g=game,c=g.ctx,S=g.s,ui=document.getElementById('hud')
 const dst=document.createElement('canvas'),C=dst.getContext('2d')
 let stepTime=0,trackAt=0,track=null
 const hit=k=>g.hit(k)
 const time=()=>stepTime/60
 // Only the offline movie supplies a simulation-time playback clock. The
 // unrecorded regression run exercises the regular Web Audio clock.
 window.scoreClock=()=>{
  const position=c.music.position
  c.music.position=()=>{
   let p=position()
   if(p.id!==track){track=p.id;trackAt=time()}
   if(!p.beats)return p
   const beat=(time()-trackAt)*p.bpm/60%p.beats
   return {...p,beat,playing:true}
  }
 }
 const emit=(render=false)=>{
  g.step(1/60,render);stepTime++
 }
 function skip(n=1,key){if(key)hit(key);while(n-->0)emit()}
 function map(i){
  skip(1,'KeyM')
  if(c.modal?.name!=='map')throw Error('Map closed')
  while(c.modal.i!==i)skip(1,'KeyD')
  skip(24,'Space')
 }
 function test(ok,msg='failed'){if(!ok)throw Error(msg+' '+JSON.stringify([g.mode,c.radioOpen,g.world.near?.id,S.broadcast,S.money]))}
 const pilot=()=>{
  const r=g.stage.run,a=r.next,low=a?.kind==='split'
  const d=(a?.x||0)*(low?-1:1)-r.x-.102*r.vx
  if(Math.abs(d)>.74)hit(d>0?'KeyD':'KeyA')
  if(low)hit('Space')
 }
 const play=()=>{
  let q=g.stage.dial,d=q.angle-q.target
  if(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.04&&q.hits<3)hit('Space')
 }
 const trace=()=>{
  const {dx,dy}=g.stage.focus
  if(Math.abs(dx)>.45*Math.abs(dy))hit(dx>0?'KeyD':'KeyA')
  if(Math.abs(dy)>.45*Math.abs(dx))hit(dy>0?'KeyS':'KeyW')
 }
 function mission(near){
  skip(2,'KeyR');skip(1,'KeyD');test(c.radioOpen)
  if(near==='start')return
  skip(31,'Space');test(g.world.near?.id===near,'Travel '+near)
 }
 const record=()=>{
  const gl=g.renderer.domElement
  if(dst.width!==ui.width||dst.height!==ui.height){dst.width=ui.width;dst.height=ui.height}
  C.drawImage(gl,0,0,dst.width,dst.height);C.drawImage(ui,0,0,dst.width,dst.height)
  return dst.toDataURL('image/jpeg',.965).split(',')[1]
 }
 const clips=[
  ['intro',52,()=>{},()=>{}],
  ['village',57,()=>skip(27,'Space'),i=>{if(i===12)hit('KeyB');if(i>92)hit('KeyD')}],
  ['mine',66,()=>{map(2);skip(24,'Space');test(g.mode==='mine');test(c.music.position().id==='disc7')},i=>{if(i<172){hit('KeyW');hit('Space')}}],
  ['radio',86,()=>{skip(30,'Escape');skip(2,'KeyR');test(c.radioOpen)},i=>{
   if([32,107,182].includes(i))hit('KeyW')
   if([37,112,187].includes(i))hit('Space')
  }],
  ['air',32,()=>{skip(2,'KeyQ');skip(2,'KeyD')},()=>{}],
  ['shop',31,()=>{skip(19,'Space');test(g.world.near?.id==='vinyl');test(c.music.position().id==='disc0')},()=>{}],
  ['vinyl',128,()=>{skip(17,'Space');test(g.mode==='vinyl')},play],
  ['ridge',64,()=>{
    for(let i=0;g.stage.mode==='play'&&i<700;i++){play();emit()}
    test(g.stage.mode==='results'&&S.broadcast.mask===1)
    skip(25,'Escape');skip(23,'KeyS')
   },()=>{hit('KeyD');hit('ShiftLeft')}],
  ['bluff',25,()=>mission('glide'),()=>{}],
  ['launch',72,()=>{skip(42,'Space');test(g.mode==='glide');test(c.music.position().id==='disc5')},i=>{if(i===60)hit('Space');if(i>60)pilot()}],
  ['valley',105,()=>{while(g.stage.run.s<200){pilot();emit()}},pilot],
  ['landing',100,()=>{while(g.stage.run.s<1117){pilot();emit()}},()=>{if(g.stage.mode==='play')pilot()}],
  ['gold',22,()=>{
    while(g.stage.mode==='play'){pilot();emit()}
    test(g.stage.run.medal===3&&S.broadcast.mask===3)
   },()=>{}],
  ['night',37,()=>{skip(27,'Escape');mission('stars');skip(79);test(c.music.position().id==='disc4')},()=>{}],
  ['stars',96,()=>{
    skip(28,'Space');test(g.mode==='stars')
   },i=>{
    if(i<40)return
    if(g.stage.mode!=='chart'){g.hold('Space');trace()}else g.up('Space')
   }],
  ['tower',33,()=>{
    let n=0
    while(g.stage.mode!=='chart'&&n++<720){g.hold('Space');trace();emit()}
    g.up('Space');test(S.broadcast.mask===7)
    skip(40,'Escape');map(35);test(g.world.near?.id==='radio')
   },()=>{}],
  ['ready',30,()=>{skip(3,'Space');test(c.radioOpen)},()=>{}],
  ['premiere',169,()=>{
    window.beforeShow=S.money
    skip(17,'Space');test(g.mode==='onAir')
   },i=>{if(i>147&&i%34===0)hit('Space')}],
 ]
 window.list=clips.map(([id,len])=>[id,len])
 window.next=([j,f,render])=>{
  const [id,len,start,control]=clips[j]
  if(!f)start()
  for(let n=0;n<3;n++){control(3*f+n);emit(render&&n===2)}
  return render?record():null
 }
 window.status7=()=>[g.mode,g.stage?.mode,g.world.near?.id,S.broadcast.mask,S.broadcast.live,S.money,S.coal,g.stage?.run?.s,g.stage?.dial?.hits,c.music.position().id]
 window.after=()=>{
  test(S.broadcast.live&&S.money===beforeShow+250,'Premiere')
  skip(39,'Escape');test(!g.mode)
  const n=S.money
  mission('start');skip(1,'KeyS');skip(217,'Space');test(g.mode==='onAir'&&S.money===n,'Repeat payout')
  skip(33,'Escape')
  const B=S.broadcast;test(B.day===0&&B.letters===0&&S.day===1)
  mission('mine');test(B.disc===7&&B.mode==='pin')
  skip(24,'Space');test(g.mode==='mine')
  let limit=0
  while(S.mine.bag.coal<3&&limit++<1350){hit('KeyW');hit('Space');if(limit>500)hit('KeyD');emit()}
  skip(36,'Escape');test(S.money===n+60&&B.day===1&&B.letters===1,'Dedication')
  mission('start');skip(1,'KeyW');skip(10,'Space');test(c.radioOpen&&S.money===n+60,'Request repeat')
  skip(7,'Escape');map(36);skip(15,'Space')
  let money=S.money
  for(let i=0;i<9;i++){
   if(i)skip(1,'KeyD')
   for(let j=0;g.stage.mode==='play'&&j<900;j++){play();emit()}
   test(g.stage.mode==='results')
  }
  test(B.vinyl.mask===255&&S.money===money+7*20+125,'Master bonus')
  skip(30,'Escape')
  map(30);skip(20,'Space');test(g.mode==='stage'&&c.music.position().id==='reunion','Rhythm track')
  skip(30,'Escape')
  test(c.music.position().id==='disc7','Pinned record')
  g.save()
  return [S.money,S.coal,S.day,B]
 }
 return list
}
