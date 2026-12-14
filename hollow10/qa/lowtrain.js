import * as T from 'three'
import {lights} from '../src/geo.js'
import {arrive} from '../src/lasttrain.js'
const canvas=document.createElement('canvas')
document.body.append(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1280,720)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-8.889,8.889,5,-5,.05,80)
const {sky,sun,rim}=lights(scene)
sky.intensity=1.67;sky.groundColor.setHex(0xce8ca5);rim.intensity=1.4
camera.position.set(100,5.55,17);camera.lookAt(100,3.61,0)
scene.background=new T.Color(0x2b1938)
const update=arrive(scene)
window.paint=t=>{
 update(t)
 renderer.render(scene,camera)
 if((t<0||t>3.6)&&renderer.info.render.calls)throw Error('leak after cut')
 console.log(t,renderer.info.render.calls,renderer.info.render.triangles)
 return canvas.toDataURL()
}
