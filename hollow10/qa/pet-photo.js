import * as T from 'three'
import {create} from '../src/rescue.js'
import {photoUI} from '../src/photo.js'
const cv=document.createElement('canvas'),ui=document.createElement('canvas'),c=ui.getContext('2d')
const host=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:false})
host.setSize(1280,720);ui.width=1280;ui.height=720
let buttons=[]
let ctx={state:{day:16,pets:{}},modal:{frame:true,yaw:0,zoom:1,pose:0},world:{zone:'Saltwhistle Coast'},touch:false,tone(){},hit:()=>false,button(x,y,w,h,on){buttons.push(on)},close(){},pointer:{}}
let view=create(ctx)
window.snap=(name,frame=true)=>{
 ctx.world.zone=name;ctx.modal.frame=!frame;ctx.modal.snap=true;ctx.hit=k=>k==='KeyF'
 view.update(.04);host.render(view.scene,view.camera);c.drawImage(cv,0,0)
 buttons=[];photoUI(ctx,c,cv)
 if(ctx.modal.snap||ctx.modal.frame!==frame||buttons.length!==8)throw Error('control failure')
 for(let i=0;i<20;i++){buttons[4]();buttons[6]()}
 if(ctx.modal.yaw!==-1.35||ctx.modal.zoom!==.67)throw Error('zoom / pan failed')
 for(let i=0;i<20;i++){buttons[5]();buttons[7]()}
 if(ctx.modal.yaw!==1.35||ctx.modal.zoom!==1.75)throw Error('zoom / pan failed')
 buttons[2]();buttons[1]();buttons[3]()
 if(!ctx.modal.snap||ctx.modal.frame===frame)throw Error('button failure')
 return ui.toDataURL()
}
