// Deterministic input adapter regression. Run "node qa/gamepadStress.cjs"
// or pass one positive integer argument to replay the corresponding seed.
const {buildSync}=require('esbuild')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const bundle=buildSync({entryPoints:[join(__dirname,'../src/gamepad.js')],format:'cjs',platform:'node',write:false,bundle:true})
let pads=[],focus=true,denied=false
const host={module:{exports:{}},navigator:{getGamepads(){if(denied)throw Error('Feature blocked');return pads}},
 document:{hidden:false,hasFocus:()=>focus},matchMedia:()=>({matches:true})}
runInNewContext(bundle.outputFiles[0].text,host)
const {gamepads}=host.module.exports
const noop=()=>{},keys=['Space','KeyB','ShiftLeft','KeyA','KeyW','KeyD','KeyS','KeyQ','Escape']
let frame=0
function test(seed){
 let n=seed
 const random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)*2**-32)
 const events=new Set()
 const ctx={music:{unlock:noop,suspend:noop},tone:noop,world:{setZoom:noop},pointer:{},press:k=>events.add(k)}
 const ctrl=gamepads(ctx)
 const check=(ok,label)=>{if(!ok)throw Error(label+' at frame '+frame+'. Reproduce with node qa/gamepadStress.cjs '+seed)}
 const reset=()=>check(!keys.some(ctrl.held)&&!ctrl.axis,'Held input leaked')
 const tick=()=>{
  events.clear();ctrl.poll(.001+random()*.069);frame++
  if(ctrl.axis)check(Math.hypot(ctrl.axis.x,ctrl.axis.z)<=1.00000001,'Invalid stick radius')
 }
 const pad={index:0,id:seed%3?'Standard':'DualSense',connected:true,mapping:'standard',buttons:[],axes:[]}
 const hold=(mask=0,x=0,y=0)=>{
  pad.buttons=Array.from({length:17},(_,i)=>({pressed:!!(mask&(1<<i)),value:+!!(mask&(1<<i))}))
  pad.axes=[x,y,random()*.1,random()*.1];tick()
 }
 pads=[pad];focus=true;denied=false
 hold(Math.floor(random()*65536),random()*2-1,random()*2-1)
 check(!events.size,'Hotplug action');reset()
 hold();hold(0,random()*.12,random()*.1);reset()
 hold(1,1,1);check(events.has('Space')&&ctrl.held('Space'),'Missing primary edge')
 for(let i=0;i<8;i++){
  hold(1,random()*4-2,random()*4-2)
  check(!events.has('Space')&&ctrl.held('Space'),'Primary repeated')
 }
 ctx.modal={name:'shop'}
 tick();check(!events.size,'Unrequested purchase');reset()
 hold();hold(1);check(events.has('Space'),'Unusable shop')
 ctrl.manual();tick();reset()
 check(!events.size&&!ctx.padActive,'Manual handoff failed')
 ctx.modal=null;hold();hold(0,.9,.5);check(ctrl.axis,'No analog control')
 ctrl.blur();focus=false;tick();reset()
 hold(1,.6,.6);focus=true;tick();reset()
 check(!events.size,'Held action after focus')
 hold();hold(0);pad.buttons[7].value=.65;tick()
 check(events.has('Space'),'No trigger action')
 pad.buttons[7].value=.35+random()*.16;tick()
 check(ctrl.held('Space')&&!events.has('Space'),'Trigger bounce')
 pad.buttons[7].value=.29;tick();reset()
 hold(0,random()<.5?NaN:Infinity,0);reset()
 hold(1|32,.8,-.7);denied=!!(seed%2)
 if(!denied)pads=[null]
 tick();reset()
 check(!events.size&&!ctx.padActive,'Disconnected or blocked pad leaked a button')
}
const selected=Number(process.argv[2])
if(selected)test(selected)
else for(let seed=1;seed<=10000;seed++)test(seed)
console.log('PASS '+(selected?'seed '+selected:'10,000 seeded controller sequences')+', '+frame+' polls')
