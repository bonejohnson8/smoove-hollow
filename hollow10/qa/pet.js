import * as T from 'three'
import {create,petNames,petModel} from '../src/rescue.js'
const cv=document.createElement('canvas'),ui=document.createElement('canvas'),c=ui.getContext('2d')
const host=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true})
host.setSize(1280,720);ui.width=1280;ui.height=720
let key='',saves=0,leave=0
let ctx={state:{day:2,pets:{}},touch:false,tone(){},hit:k=>k===key,save(){saves++},exit(){leave++},pointer:{}}
let view=create(ctx)
function act(k='',px=0,py=0,touch=false,ticks=1){
 ctx.touch=touch;key=k
 ctx.pointer={x:px,y:py,hit:!!px}
 for(let j=0;j<ticks;j++){view.update(1/60);key='';ctx.pointer.hit=false}
}
window.frame=(...args)=>{
 act(...args)
 host.render(view.scene,view.camera);c.drawImage(cv,0,0);view.draw(c)
 return ui.toDataURL()
}
window.check=()=>{
 function check(cond,msg){if(!cond)throw Error(msg+' :: '+JSON.stringify(ctx.state))}
 const p=ctx.state.pets
 check(p.owned.length===1&&p.active===3,'pointer adoption')
 check(p.bond[3]===3,'snack/play')
 act('Space',940,509);act('Space',943,457)
 check(p.bond[3]===3,'daily limit')
 act('Space',912,380)
 check(p.active===null,'stay')
 for(let i=0;i<3;i++){
  act('Space',270+i*111,606)
  check(p.owned.length===i+1,'double click')
  act('Space')
  check(p.active===i&&p.owned.length===i+2,'choose via keyboard')
  act('KeyS');act('Space');act('KeyS');act('Space')
  check(p.bond[i]===3,'progress via keyboard')
 }
 act('Escape')
 check(leave===1,'exit')
 ctx.state.day++;ctx.state=JSON.parse(JSON.stringify(ctx.state));view=create(ctx)
 for(let i=0;i<4;i++){
  act('',270+i*111,606,true);act('',912,366,true);act('',923,426,true);act('',920,510,true)
  check(ctx.state.pets.active===i&&ctx.state.pets.bond[i]===5,'follow / daily reset')
  const pet=petModel(i)
  for(let n=0;n<60;n++){
   pet.tick(n/20,n%2)
   const size=new T.Box3().setFromObject(pet,true)
   check(size.max.y<1.22&&size.max.y>.66&&size.min.y>=-.06,'height')
  }
 }
 for(let n=0;n<10000;n++){
  const i=n%4
  act('Space',270+i*111,606)
  act('Space',917,366+n%3*68)
  check(ctx.state.pets.owned.length===4&&ctx.state.pets.bond[i]===5,'stress')
 }
 act('Space',99,58)
 check(leave===2,'button exit')
 console.log('PASS 10,000 shelter actions; 240 model pose checks;',host.info.render.calls,'calls',host.info.render.triangles,'triangles')
}
