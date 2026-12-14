"""Test the real bundled controls in Chromium, using simulated Standard Gamepads.
The only input stub is navigator.getGamepads. Run after python build.py.
Pass --shots for screenshots or --radio to require the radio panel.
"""
from boot import *
setup="""()=>{
 window.slot=(id='Xbox Wireless Controller',index=0)=>({index,id,connected:true,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]})
 window.controllers=[slot()]
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>controllers})
 window.g=game;window.s=g.s;window.c=g.ctx
 window.tick=(n=1,draw=false)=>{for(let i=0;i<n;i++)g.step(1/60,draw&&i===n-1)}
 window.press=(buttons=[],n=1,axes=[],index=0,render=false)=>{
  let pad=controllers[index]
  if(pad){
   for(let j=0;j<pad.buttons.length;j++){const v=+buttons.includes(j);pad.buttons[j].pressed=!!v;pad.buttons[j].value=v}
   pad.axes=axes
  }
  tick(n,render)
 }
 window.tap=(j,wait=2)=>{press([j]);press([],wait)}
 window.travel=id=>{tap(3)
  const i=g.sites.findIndex(a=>a.id===id)
  let n=0
  while(c.modal?.name==='map'&&c.modal.i!==i&&n++<g.sites.length)tap(15)
  if(!c.modal||c.modal.i!==i)throw Error('Map stop '+id+' not selectable')
  tap(0,25)
 }
 window.openActivity=(id)=>{travel(id);tap(0,32);if(g.mode!==id)throw Error('Expected '+id+', found '+g.mode+' near '+g.world.near?.id)}
 window.noPad=()=>{controllers[0]=null;tick(3)}
 window.connect=(id)=>{controllers[0]=slot(id);tick(3)}
 window.eq=(a,b,msg)=>{if(a!==b)throw Error(msg+' expected '+b+' but got '+a)}
}"""
with sync_playwright() as pw:
 b,p,errors=page(pw)
 p.set_default_timeout(60000)
 ev=p.evaluate
 ev(setup)
 def screenshot(name):
  if '--shots' in sys.argv:
   ev('tick(2,true)')
   p.screenshot(path='qa/gamepad-'+name+'.png')
 def check(code):
  v=ev('()=>{'+code+'}')
  if v is not None:print(v,flush=True)
 check("""
 press([0],16);eq(c.intro,true,'hot plugging A')
 press();tap(13);eq(c.padFocus,1,'down on title');tap(15);eq(c.padFocus,2,'right');tap(14);eq(c.padFocus,1,'left')
 """)
 screenshot('title')
 if ev("typeof c.qualityNext==='function'"):
  check("""
  const start=c.quality;tap(6)
  if(c.quality===start)throw Error('LT did not change graphics quality')
  tap(6);tap(6);eq(c.quality,start,'quality cycle')
  return ['PASS title graphics switch']
  """)
 radio='--radio' in sys.argv or ev("typeof c.radio==='function'")
 if radio:
  check("""
  tap(9);eq(!!c.radioOpen,true,'title radio')
  """)
  screenshot('radio')
  check("""
  tap(2);eq(s.broadcast.mode,'classic','classic')
  tap(2);eq(s.broadcast.mode,'zone','zone');tap(9);eq(c.intro,true,'radio should stay on title')
  """)
 check("""
 tap(12);eq(c.padFocus,0,'up');tap(0,37)
 eq(c.intro,false,'start');eq(c.padActive,true,'glyphs')
 tap(2,26);eq(s.fire.book[0],1,'butterfly')
 tap(4,24);eq(g.mode,'guide','field guide');const start=g.stage.selected
 tap(15);eq(g.stage.selected,(start+1)%16,'next bug');tap(1,23)
 eq(g.mode,'','close guide')
 const x=s.x
 press([],22,[.08,-.11]);eq(s.x,x,'resting stick drift')
 press([],16,[.42,0]);let slow=s.x-x
 const x2=s.x;press([],16,[1,0]);let fast=s.x-x2
 const x3=s.x;press([5],16,[1,0]);let run=s.x-x3
 press()
 if(!(slow>0&&slow<fast&&fast<run))throw Error('analog ramp '+[slow,fast,run])
 return ['PASS title, catch, guide and analog ramp',slow,fast,run]
 """)
 screenshot('town')
 check("""
 tap(11);eq(c.modal?.name,'controls','R3 controls')
 """)
 screenshot('controls')
 check("""
 tap(1);tap(6);eq(c.modal?.name,'photo','LT photo');tap(2);eq(c.modal.pose,1,'pose')
 press([3],1,[],0,true);press();eq(c.modal.frame,false,'frame');tap(1)
 tap(8);eq(c.modal?.name,'journal','journal')
 tap(2);eq(c.modal?.name,'neighbors','neighbors');tap(1)
 tap(3,12);eq(c.modal?.name,'map','map')
 press([15],48);if(c.modal.i<3)throw Error('repeat');press();tap(13);eq(c.modal.i,16,'district')
 return ['PASS photo, journal, neighbors, map and held repeat']
 """)
 screenshot('map')
 check("""
 tap(1);travel('mine')
 press([0],45);eq(g.mode,'mine','mine entry');eq(c.held('Space'),false,'action carried into mine')
 press([],8);tap(2,25);eq(g.stage.amber?.mode,'play','amber')
 tap(2);tap(0);tap(1);if(g.stage.amber)throw Error('did not close amber')
 press([0,12],120);press()
 tap(1,30);if(!s.coal)throw Error('no mined haul')
 travel('shop');tap(0);eq(c.modal?.name,'shop','shop')
 const money=s.money;press([0],70);press()
 eq(s.coal,0,'sale');if(s.money<=money)throw Error('no sale')
 tap(1)
 return ['PASS mine, amber, held-action suppression and sale',s.money]
 """)
 check("""
 openActivity('golf');tap(0,210);eq(s.golf.aces,1,'ace');tap(1)
 openActivity('pinball');tap(0,21)
 let q=g.stage.run
 press([4],9);if(q.flips[0]===q.flips[1])throw Error('left flipper')
 press([],16);press([7],8);if(q.flips[0]===q.flips[1])throw Error('right flipper')
 press([],18);tap(9);let before=c.time;tick(90);eq(c.time,before,'pause')
 return ['PASS golf and independent flippers, pause']
 """)
 screenshot('pin')
 check("""
 tap(0);press([4]);window.dispatchEvent(new Event('blur'))
 let before=c.time;tick(20);eq(c.time,before,'window blur should pause')
 window.dispatchEvent(new Event('focus'));press([4],30)
 eq(c.time,before,'window focus should not auto-resume')
 press();tap(0);eq(c.held('KeyA'),false,'held flipper after blur')
 tap(9)
 """)
 p.mouse.move(375,307)
 check("""
 const t=c.time;tick(20);eq(c.time,t,'mouse jitter must not unpause')
 """)
 p.keyboard.press('Escape')
 check("""
 tick(4);eq(g.mode,'pinball','first key resumes without leaving')
 tap(1);tap(3);tap(5,20);eq(g.mode,'vale','map to Vale')
 press([0],6,[0,-.7]);press([1],3,[1,0])
 if(!g.stage.run.p.dodge||!g.stage.run.p.swing)throw Error('no simultaneous dodge and pulse')
 noPad();eq(g.stage.mode,'paused','Vale disconnect');eq(c.held('Space'),false,'released face button')
 eq(c.axis,null,'released stick')
 connect('DualSense Wireless Controller (Vendor: 054c Product: 0ce6)');tap(0);eq(c.padLabel('X'),'□','DualSense labels')
 eq(g.stage.mode,'play','resume')
 return ['PASS Vale, disconnect, no drift and DualSense glyphs']
 """)
 screenshot('vale')
 check("""
 tap(9);eq(g.stage.mode,'paused','pause Vale');tap(1);eq(g.mode,'','leave Vale')
 openActivity('fish')
 noPad();let before=c.time;tick(90);eq(c.time,before,'disconnected pause')
 connect('Standard pad')
 tap(0);eq(g.stage.phase,'aim','resume should not cast')
 tap(0);eq(g.stage.phase,'cast','casting')
 tap(1);eq(g.mode,'','leave fishing')
 const x=s.x;press([],6,[1,0])
 if(s.x===x)throw Error('no analog movement')
 return ['PASS hotplug, pause without stray cast']
 """)
 p.keyboard.press('m')
 check("""
 tick(3);eq(c.padActive,false,'keyboard takes over');eq(c.axis,null,'analog release')
 eq(c.modal?.name,'map','keyboard map');press([],25,[1,0])
 eq(c.modal.i,0,'held stick cannot take over');press();tap(1);eq(c.padActive,true,'pad takes over')
 eq(c.modal,null,'pad closes map')
 return ['PASS keyboard and pad handoff']
 """)
 check("""
 controllers[1]=slot('DualShock',1);tick(2)
 press([],6,[1,0]);press([3],1,[],1);press([],7,[],1)
 eq(c.modal?.name,'map','pad two maps');eq(c.padLabel('A'),'×','pad two owns controls')
 eq(c.modal.i,0,'pad one cannot move selection')
 controllers[1]=null;tick(3);eq(c.padActive,false,'inactive pad must remain inactive')
 press();tap(1);eq(c.modal,null,'pad one re-activated')
 return ['PASS dual controllers, blur, pause, pointer jitter and manual resume']
 """)
 if radio:
  check("""
  tap(9);eq(!!c.radioOpen,true,'radio opening');tap(12);tap(0)
  eq(s.broadcast.mode,'pin','record changed');eq(s.broadcast.disc,7,'record selection')
  tap(5);tap(4);tap(2);eq(s.broadcast.mode,'zone','switch back to zone')
  tap(1);eq(!!c.radioOpen,false,'radio closing')
  return ['PASS intro and town radio, pin record and restore zone']
  """)
  check("""
  openActivity('glide');tap(0,30);eq(g.stage.mode,'play','launch')
  press([],18,[.65,0]);if(g.stage.run.x<.05)throw Error('Glider did not turn')
  press();tap(9);eq(g.stage.mode,'pause','glide pause')
  tap(0);eq(g.stage.mode,'play','glide resume')
  const run=g.stage.run
  for(let i=0;i<4200&&!run.done;i++){
   const x=Math.max(-1,Math.min(1,((run.next?.x||0)-run.x)*.45))
   press([],1,[x,0])
  }
  eq(g.stage.mode,'results','glide finish')
  if(!run.medal)throw Error('Cloudline missed '+run.hits)
  press();tap(1);eq(g.mode,'','glide exit')
  openActivity('stars');tap(2);eq(g.stage.chart,1,'next chart')
  let n=0
  while(g.stage.focus&&n++<1200){
   const {dx,dy}=g.stage.focus,d=Math.hypot(dx,dy)||1
   press([0],1,[dx/d,dy/d])
  }
  eq(g.stage.mode,'chart','analog constellation');press();tap(3)
  eq(g.stage.mode,'find','retrace');tap(1)
  eq(s.broadcast.mask,6,'Cloudline and Starfall beacons')
  return ['PASS Cloudline bank, pause, resume',run.caught,'notes and analog Starfall chart',n,'frames']
  """)
  check("""
  openActivity('vinyl')
  const track=g.stage.track
  tap(5);if(track===g.stage.track)throw Error('Needle Drop record did not change')
  tap(4);eq(g.stage.track,track,'back one record')
  let hits=0
  for(let i=0;g.stage.mode==='play'&&i<2400;i++){
   const {angle,target,width}=g.stage.dial,delta=angle-target
   if(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<width*.79){
    tap(0,3);hits++
   }else press()
  }
  eq(g.stage.mode,'results','finished Needle Drop')
  eq(s.broadcast.mask,7,'all three beacons')
  tap(1);eq(g.mode,'','exit Needle Drop')
  return ['PASS Needle Drop',hits,'timed presses']
  """)
  check("""
  tap(9);tap(5);tap(0,185)
  eq(g.mode,'onAir','radio finale');eq(g.stage.mode,'live','on air')
  const track=g.stage.track
  tap(5);if(track===g.stage.track)throw Error('Concert record did not change')
  tap(4);eq(g.stage.track,track,'previous concert record')
  tap(0);tap(1);eq(g.mode,'','leave concert')
  eq(s.broadcast.live,true,'completed first broadcast')
  return ['PASS Signal Tower finale, record switching and exit']
  """)
 check("travel('arcade');tap(0,25);eq(g.mode,'arcade','cabinet')")
 p.wait_for_function("!!document.querySelector('#cab iframe')?.contentWindow.document.querySelector('canvas')")
 check("""
 const events=[],w=document.querySelector('#cab iframe').contentWindow
 w.addEventListener('keydown',e=>events.push('+'+e.code));w.addEventListener('keyup',e=>events.push('-'+e.code))
 tap(0);tap(4);tap(5);tap(9)
 if(!events.includes('+Space')||!events.includes('-Space')||!events.includes('+ArrowLeft')||!events.includes('+ArrowRight')||!events.includes('+KeyP'))throw Error('missing cabinet edges '+events)
 tap(1);eq(g.mode,'','leave standalone cabinet')
 return ['PASS arcade cabinet input relay',events]
 """)
 # Start a touch-capable mobile session. Merely resizing the desktop canvas
 # leaves the browser pointer, media queries and touch capabilities unchanged.
 p.close()
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#qa')
 p.wait_for_function("!!window.game&&document.getElementById('loading').style.display==='none'",timeout=60000)
 ev=p.evaluate
 ev(setup)
 check("""
 press([],3);tap(0,40);tick(10,true);eq(c.portrait,true,'portrait layout')
 eq(c.intro,false,'portrait title')
 tap(3);eq(c.modal?.name,'map','portrait pad map');tap(1)
 tick(5,true);eq(c.modal,null,'portrait close map')
 """)
 screenshot('portrait')
 p.touchscreen.tap(300,37)
 check("""
 tick(3);eq(c.padActive,false,'touch takeover');eq(c.modal?.name,'map','touch map')
 tap(1);eq(c.modal,null,'close touch map')
 openActivity('pinball');tap(9);let t=c.time;tick(3,true);eq(c.time,t,'portrait paused')
 tap(0);tap(1);eq(g.mode,'','portrait return')
 return ['PASS portrait title, touch and pad map, pause and return']
 """)
 assert not errors,errors
 b.close()
