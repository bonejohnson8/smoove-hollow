import * as T from 'three'
import {lights} from '../src/geo.js'
import {insect,bugs} from '../src/insects.js'
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4.4,4.4,4.4,-4.4,.02,100),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(928,928)
scene.background=new T.Color(0x263b57)
camera.position.z=10;lights(scene)
for(let i=0;i<16;i++){
 let v=insect(i);v.position.set((i%4-1.5)*2.2,(1.5-Math.floor(i/4))*2.2,0);scene.add(v);v.tick(.29)
}
renderer.render(scene,camera)
window.sheet=renderer.domElement.toDataURL('image/jpeg',.94)
