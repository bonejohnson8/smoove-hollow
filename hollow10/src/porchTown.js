// Tuned in to Signal Ridge. Perch each radio on a shelf, case or bench
// within the old building footprint, inheriting its camera occlusion.
import * as T from 'three'
import {group,box,ball,cyl,rod,bake} from './geo.js'
import {site} from './places.js'
const cocoa=0x502f3e,gold=0xffb642,cream=0xffedb0,wire=0x283042
const colors=[0xffb732,0x59ffdb,0xff5a86,0xffee98,0x8eccff]
const stops=[
 // site, request, local radio position, trim, festoon height
 ['home',0,2.06,.84,2.985,0xe85439,3.37],
 ['shop',1,2.05,1.04,2.925,0x167c77,3.08],
 ['fish',2,3.485,1.042,2.55,0xd75028,3.18],
 ['station',4,-1.96,.63,2.74,0xd24743,3.105]
]
function receiver(p,lit,id,x,y,z,color){
 const q=group(p,x,y,z),face=group(lit,x,y,z)
 q.rotation.y=face.rotation.y=-Math.sign(x)*(id==='fish'?.348:.17)
 if(id==='shop'){
  box(q,0,-.048,-.09,1.54,.095,.782,0xc37c3b,.032)
  for(let i of [-1,1])box(q,i*.65,-.23,-.17,.068,.462,.153,cocoa)
 }else if(id!=='station'){
  box(q,0,-y/2,0,1.29,y,.64,0x985337,.04)
  for(let i of [-1,1]){
   box(q,i*.55,-y/2,.33,.125,y,.064,0xea9345)
   box(q,0,-y/2+(y/2-.071)*i,.34,1.29,.12,.066,0xd7863b)
  }
  box(q,0,-y/2,.33,1.12,.093,.057,0xeea957).rotation.z=.52
 }
 for(let i of [-1,1]){
  box(q,i*.409,.055,0,.192,.11,.34,cocoa)
  box(q,i*.344,.854,0,.074,.265,.098,cocoa)
 }
 box(q,0,.974,0,.758,.108,.101,cocoa,.037)
 box(q,0,.462,0,1.324,.783,.53,color,.102)
 box(q,0,.46,.249,1.176,.665,.075,cream,.033)
 box(q,0,.46,.286,1.112,.596,.047,0x432c38,.021)
 for(let i=-3;i<=3;i++){
  box(q,-.242,.46+i*.067,.315,.498,.028,.04,gold)
 }
 box(face,.291,.608,.321,.407,.129,.025,0xffd762)
 box(q,.361,.61,.341,.019,.153,.022,cocoa)
 for(let i of [.186,.402]){
  cyl(q,i,.356,.345,.109,.109,.078,gold,12).rotation.x=1.571
  cyl(q,i,.356,.393,.081,.081,.052,cream,12).rotation.x=1.571
  box(q,i,.391,.423,.018,.068,.019,cocoa)
 }
 rod(q,[.495,.8,-.159],[.757,1.467,-.137],.024,cocoa)
 ball(face,.757,1.467,-.137,.064,.064,.064,0xffc450,8)
}
function bloomMaterial(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#fff')
 g.addColorStop(.27,'rgba(255,255,255,.38)')
 g.addColorStop(.68,'rgba(255,255,255,.076)')
 g.addColorStop(1,'rgba(255,255,255,0)')
 c.fillStyle=g;c.fillRect(0,0,64,64)
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
}
function string(p,lit,h,bloom){
 const lamp=new T.Object3D()
 lamp.rotation.x=-.54
 let end
 for(let i=-8;i<=8;i++){
  const x=i*.406,y=h-.277*Math.sin(Math.abs(i)*Math.PI/8),a=[x,y,3.129]
  if(end)rod(p,end,a,.023,wire,.023,5)
  end=a
  cyl(p,x,y-.059,3.129,.048,.053,.107,cocoa,6)
  const color=colors[(i+8)%5]
  ball(lit,x,y-.185,3.129,.094,.123,.094,color,7)
  lamp.position.set(x,y-.099,3.221)
  lamp.updateMatrix()
  bloom.setMatrixAt(i+8,lamp.matrix)
  bloom.setColorAt(i+8,new T.Color(color))
 }
 for(let x of [-3.25,0,3.25])rod(p,[x,h,2.32],[x,h,3.151],.034,cocoa)
}
function rosette(p,light){
 const round=group(p,0,4.203,2.796)
 for(let i=0;i<14;i++){
  const q=group(round)
  q.rotation.z=i*.449
  box(q,0,.528,0,.244,.274,.093,i%2?0xff6c50:gold,.039)
 }
 for(const [r,z,color] of [[.548,.078,cream],[.494,.12,0x206973]]){
  cyl(round,0,0,z,r,r,.068,color,24).rotation.x=1.571
 }
 // A gold quaver medallion marks the first show.
 const m=group(light,0,4.203,3)
 m.rotation.z=-.14
 ball(m,-.121,-.168,0,.163,.119,.058,0xffe467).rotation.z=.4
 box(m,.002,.043,0,.081,.436,.053,0xffe467)
 box(m,.098,.186,0,.244,.112,.059,0xffe467).rotation.z=-.35
 for(let d of [-1,1])for(let i=0;i<3;i++){
  let q=group(round,d*(.814+i*.338),-.056-i*.154,0)
  q.rotation.z=-d*.41
  box(q,0,0,0,.247,.091,.083,i%2?0xfd6c54:gold,.032)
 }
}
function bright(g,mat){
 bake(g)
 for(let o of g.children)if(o.isMesh)o.material=mat
}
function build(parent,stop,mat,halo){
 const [id,bit,x,y,z,trim,h]=stop
 const root=group(parent),base=group(root),lit=group(root)
 root.name='Porchlight '+id
 const bloom=new T.InstancedMesh(new T.PlaneGeometry(.856,.856),halo,17)
 root.add(bloom)
 receiver(base,lit,id,x,y,z,trim);string(base,lit,h,bloom)
 bake(base);bright(lit,mat)
 let prize
 if(!bit){
  prize=group(root)
  const a=group(prize),b=group(prize)
  rosette(a,b);bake(a);bright(b,mat)
 }
 const notes=[0,1].map(i=>{
  const q=group(root),c=i?0x5cffe6:0xffec69
  ball(q,-.104,-.099,-.041,.161,.123,.062,wire,7).rotation.z=.45
  box(q,0,.076,-.053,.117,.419,.052,wire)
  box(q,.08,.193,-.053,.261,.151,.052,wire).rotation.z=-.38
  ball(q,-.104,-.099,0,.132,.094,.056,c,7).rotation.z=.45
  box(q,0,.076,0,.061,.371,.052,c)
  box(q,.08,.193,0,.219,.092,.052,c).rotation.z=-.38
  bright(q,mat)
  return q
 })
 return (t,state)=>{
  if(prize)prize.visible=state?.shows>0
  bloom.visible=halo.opacity>.044
  for(let i=0;i<2;i++){
   const a=(t*.47+i*.5+bit*.12)%1,n=notes[i]
   n.position.set(x-.4+Math.sin(a*6.28+i*2)*.35,y+1.02+a*.889,z+.567)
   n.rotation.set(-.36,0,-.15+.35*Math.sin(a*6.28))
   n.scale.setScalar(Math.min(1.056,Math.sin(Math.PI*a)*1.52))
  }
 }
}
export function porchTown(map,state){
 const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 let halo
 const corners=stops.map(stop=>{
  const {x,z}=site(stop[0])
  const block=map.blocks.find(b=>b.x===x&&b.z===z)
  const mount=group(block.g)
  let tick
  return (t,s,live)=>{
   mount.visible=!!(live&&(!stop[1]||s?.mask&stop[1]))
   if(!mount.visible||!block.g.visible)return
   halo??=bloomMaterial()
   tick??=build(mount,stop,lamp,halo)
   tick(t,s)
  }
 })
 return (t,intro)=>{
  if(halo)halo.opacity=Math.min(1,Math.max(0,(Math.abs(state.hour-12.5)-5.5)/2.4))*.827
  for(const corner of corners)corner(t,state.porch,!intro&&state.broadcast?.live)
 }
}
