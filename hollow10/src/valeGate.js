// The small waystone beside Mine No. 1 can be walked over from either side.
import * as T from 'three'
import {group,bake,cyl,gem,ball,ring,box,label,shadow} from './geo.js'
export const entry=[21,-4.55]
export function valeGate(scene){
 const pad=group(scene,entry[0],0,entry[1]),m=group(pad)
 shadow(pad,0,0,2.2,1.7,.45)
 for(let [r,y,h,col] of [[1.75,.094,.17,0x51485e],[1.58,.19,.09,0x846285],[1.37,.24,.06,0x382e51]])cyl(m,0,y,0,r,r+.04,h,col,16)
 const cyan=new T.MeshBasicMaterial({color:'#72f8ee'})
 ring(m,0,.274,0,1.16,.036,cyan)
 const floating=group(pad,0,.65,0)
 for(let j=0;j<8;j++){
  let a=j*Math.PI/4
  gem(m,1.47*Math.sin(a),.245,1.47*Math.cos(a),.099,.08,.097,0xffbc68)
  const star=gem(floating,Math.sin(a)*.55,0,Math.cos(a)*.55,.07,.19,.07,cyan);star.rotation.z=.16
 }
 gem(floating,0,.18,0,.38,.56,.38,0xff7438)
 gem(floating,0,.12,.115,.26,.43,.28,0xffec6c)
 for(let d of [-1,1]){
  const q=group(m,d*1.38,0,-.72)
  for(let j=0;j<3;j++){
   const height=1.12+.56*Math.sin(j*3.8+1)
   const stone=gem(q,d*(j-1)*.36,height*.5,-.16*j,.35,height*.61,.34,[0x6c4cab,0x327592,0x4ecdbc][j])
   stone.rotation.z=d*(1-j)*.24
  }
  ball(q,0,1.17,0,.21,.22,.21,0xff9a37)
 }
 box(m,0,1.91,-.89,3.46,.72,.18,0x703d37,.079)
 label(m,'CINDER VALE',0,1.94,-.783,3.28,.62,'#ffe69a','#382c4a')
 bake(m);bake(floating)
 return (x,z,t,intro)=>{
  pad.visible=!intro&&Math.hypot(x-entry[0],z-entry[1])<28&&z>entry[1]-3.3
  floating.position.y=.92+.15*Math.sin(2.4*t);floating.rotation.y=.81*t
 }
}
