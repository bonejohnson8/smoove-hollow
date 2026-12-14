import * as T from 'three'
import {create,model} from '../src/smith.js'
import {create as home} from '../src/home.js'
const W=1280,H=720
let host=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),cv=document.createElement('canvas'),c=cv.getContext('2d')
host.setSize(W,H);cv.width=W;cv.height=H
let stage,ctx,keys=[],buttons=[],saved,ride
window.reset=(data={},touch=false,location='smith')=>{
 ctx={state:{money:55,day:1,hour:8,coal:0,show:{},...data},pointer:{x:-1,y:-1,hit:false},time:0,touch,save:()=>saved++,ride:id=>ride=id,homeCinema(){ride='homeCinema'},jingle(){},tone(){},button(x,y,w,h,on){buttons.push({x,y,w,h,on});return false},exit(){ride='exit'},hit:k=>keys.includes(k)}
 saved=0;ride='';stage=(location==='home'?home:create)(ctx);return render()
}
window.cabin=(style=1,touch=false,premiere=true)=>{
 reset({hour:touch?22:12,show:{built:true,lens:true,reel:true,style,premiere},pets:{owned:[0,1,2,3]},home:{active:touch?[3,3,2,2]:[0,0,0,0],owned:[]}},touch,'home')
 return run(39)
}
window.info=()=>[stage.mode,stage.strikes,stage.ready,ctx.state,saved,ride]
window.render=(draw=false)=>{
 buttons=[];c.clearRect(0,0,1280,720)
 if(draw){host.render(stage.scene,stage.camera);c.drawImage(host.domElement,0,0)}
 c.save();c.lineJoin=c.lineCap='round';stage.draw(c);c.restore()
 if(!draw)return info()
 return [cv.toDataURL(),host.info.render.calls,host.info.render.triangles,info()]
}
window.tap=(px,py)=>{
 let it=buttons.findLast(({x,y,w,h})=>px>=x&&px<=x+w&&py>=y&&py<=y+h)
 if(!it)throw Error('No control '+px+','+py)
 it.on();return run(1)
}
window.run=(frames=1,k='')=>{
 for(let i=0;i<frames;i++){keys=[i===0?k:''];ctx.time+=1/60;stage.update(1/60);keys=[]}
 return render()
}
window.light=()=>{
 if(stage.mode!=='forge')throw Error('Wrong stage')
 for(let i=0;i<900&&!stage.ready;i++)stage.update(1/60)
 if(!stage.ready)throw Error('Not ready')
 return render()
}
window.judge=()=>{
 const sizes=[0,1,2].map(i=>new T.Box3().setFromObject(model(i)).getSize(new T.Vector3()))
 for(let i=0;i<6;i++)for(let j=0;j<8;j++){
  let started=j&1, lens=j&2,reel=j&4
  reset({coal:i,show:{started:!!started,lens:!!lens,reel:!!reel}})
  run(18)
  if(!started)run(22,'Space')
  run(30,'Space')
  if(!!ride!==!(i===5&&lens&&reel))throw Error('Gating '+JSON.stringify(info()))
  if(ctx.state.coal!==i)throw Error('Early debit')
 }
 let prev
 for(let shots of [0,1,2,3]){
  reset({coal:20,show:{started:true,lens:true,reel:true}})
  run(15,'Space')
  for(let i=0;i<shots;i++){light();run(1,'Space')}
  run(3,'Escape')
  if(ctx.state.coal!==(shots===3?15:20)||!!ctx.state.show.built!==(shots===3))throw Error('Wrong debit')
  prev=JSON.parse(JSON.stringify(ctx.state))
 }
 for(let j=1;j<3;j++){
  reset(prev,true)
  run(18);tap(855+j*131,302);tap(981,553)
  for(let i=0;i<3;i++){light();tap(981,552)}
  run(61);tap(983,553)
  if(ride!=='cinema'||ctx.state.show.style!==j||ctx.state.coal!==15)throw Error('Wrong finish')
 }
 if(ctx.state.show.finishes!==7)throw Error('Missing finish')
 reset(prev);run(18);run(19,'KeyD');run(17,'Space')
 if(ctx.state.show.style!==0||ctx.state.coal!==15)throw Error('Wrong repaint')
 reset({coal:40,show:{started:true,lens:true,reel:true}});run(24,'Space')
 for(let j=0;j<4000;j++){keys=j%2?[]:['Space'];stage.update(.035)}
 if(ctx.state.coal!==35||ctx.state.show.style!==0)throw Error('Duplicate')
 return [sizes,info()]
}
window.cabinJudge=()=>{
 cabin(0,true,false);run(1,'KeyC')
 if(ride||buttons.length)throw Error('Premature home theater')
 run(1,'KeyW');run(1,'Space');if(ride!=='exit')throw Error('Exit blocked')
 for(let style=0;style<3;style++){
  cabin(style,true)
  const hit=buttons.find(b=>b.w===84)
  if(!hit)throw Error('Projector hotspot missing')
  tap(hit.x+hit.w/2,hit.y+hit.h/2)
  if(ride!=='homeCinema'||ctx.state.pets.owned.length!==4||ctx.state.show.style!==style)throw Error('Projector tap')
 }
 cabin();tap(906,660);if(ride!=='homeCinema')throw Error('Button')
 cabin();run(1,'KeyC');if(ride!=='homeCinema')throw Error('Shortcut')
 cabin();run(1,'KeyW');run(1,'Space');if(ride!=='homeCinema')throw Error('Arrow access')
 cabin();run(1,'KeyD');run(1,'Space')
 if(ctx.state.money!==40||ctx.state.home.active[0]!==1)throw Error('Decorating')
 for(let i=0;i<4;i++)run(1,'KeyS')
 run(1,'Space');run(80,'KeyC')
 if(ride!=='exit'||ctx.state.day!==2||ctx.state.hour!==8)throw Error('Sleep')
 return 'OK'
}
