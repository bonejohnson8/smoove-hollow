// Cinder Vale, three island clearings over the hot springs.
import * as T from 'three'
import {group,box,ball,gem,cyl,rod,ring,bake} from './geo.js'
const {sin,cos,PI,abs}=Math, tau=2*PI
const gold=0xf8ae47, stone=0x393050, slate=0x514970, night=0x201d37
const colors=[
 {light:0x96fff0,gem:0x21d3cc,dark:0x16679d,ink:'#9ee8e7',floor:['#596f92','#3b587b','#263559']},
 {light:0xffefbb,gem:0xff9c8b,dark:0xc8418c,ink:'#e1c9f8',floor:['#776ba0','#5d5482','#393057']},
 {light:0xffed92,gem:0xff802b,dark:0xc22c54,ink:'#ffbe79',floor:['#85647e','#674359','#3b233d']}
]
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function paint(n,draw){
 const cv=document.createElement('canvas');cv.height=cv.width=n;draw(cv.getContext('2d'),n)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function deck(k){
 const t=colors[k],rand=rng(210+k)
 // The crest is carved into the surface so the player's circles always read above it.
 return paint(1024,(c,n)=>{
  c.translate(n/2,n/2);c.scale(n/14,n/14)
  function rim(d){c.beginPath();c.roundRect(d-6.8,d-6.05,13.6-2*d,12.1-2*d,Math.max(.2,1.6-d))}
  function line(col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  function fill(col){c.fillStyle=col;c.fill()}
  function circle(x,y,r){c.beginPath();c.arc(x,y,r,0,tau)}
  function grad(x,y,r,...cc){let g=c.createRadialGradient(x,y,0,x,y,r);cc.forEach((col,i)=>g.addColorStop(i/(cc.length-1),col));return g}
  rim(0);fill('#23192e');c.clip()
  rim(.115);fill(grad(-.4,.36,8.9,...t.floor))
  // Segments of the original retaining wall.
  for(let d of [-1,1]){
   for(let i=-4;i<=4;i++){
    c.beginPath();c.moveTo(i*1.14,6.05*d);c.lineTo(i*1.14,5.57*d);line('#190e2f99',.055)
   }
   for(let i=-3;i<=3;i++){
    c.beginPath();c.moveTo(6.8*d,i*1.21);c.lineTo(6.28*d,i*1.21);line('#190e2f99',.055)
   }
  }
  rim(.28);line('#0f102639',.47)
  rim(.12);line(t.ink+'80',.039)
  rim(.5);line('#190e2f99',.086)
  rim(.57);line(t.ink+'5e',.034)
  c.save();rim(.58);c.clip()
  for(let i=0;i<200;i++){
   const x=rand()*14-7,y=rand()*12-6,r=.24+rand()*1.31
   circle(x,y,r);fill(grad(x,y,r,i%3?'#d2daec0d':'#04082221','#09133500'))
  }
  for(let i=0;i<1700;i++){
   const x=rand()*14-7,y=rand()*12-6,r=.008+Math.pow(rand(),5)*.071
   c.beginPath();c.ellipse(x,y,r,r*.6,rand()*PI,0,tau);fill(i%3?'#01173525':'#ffe4c838')
  }
  for(let i=0;i<38;i++){
   let x=(rand()-.5)*12.5,y=(rand()-.5)*10.92
   if(abs(x)<4&&abs(y)<3)continue
   c.save();c.translate(x,y);c.rotate(rand()*PI)
   const r=.08+rand()*.23
   c.beginPath();c.roundRect(-r,-r*.61,2*r,r*1.22,r*.35)
   line('#13173521',.047);fill('#f1e5e312');c.restore()
  }
  c.restore()
  c.lineCap='round'
  for(const sign of [-1,1]){
   for(const s of [-1,1]){
    let x=sign*6.42,y=s*5.74
    circle(x,y,3.2);fill(grad(x,y,3.2,t.ink+'63',t.ink+'13',t.ink+'00'))
    x=sign*6.1;y=s*5.32
    c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle=t.ink;c.fillRect(-.105,-.105,.21,.21);c.restore()
   }
   for(let i=-4;i<=4;i++)if(abs(i)>1){
    circle(i*1.14+.57*Math.sign(-i),sign*5.74,.05);fill(t.ink+'aa')
   }
  }
  // A faceted star for the quarry, a flower for the shrine, a sun for the kiln.
  c.save()
  c.globalAlpha=.25
  for(let r of [1.46,1.58,3.45,3.71]){
   circle(0,0,r);line(t.ink,r===3.71?.025:.055)
  }
  const count=[4,6,8][k]
  for(let i=0;i<count;i++){
   c.rotate(tau/count)
   c.beginPath();c.moveTo(-.57,-1.35)
   if(k===1){c.quadraticCurveTo(-.7,-2.39,0,-3.03);c.quadraticCurveTo(.7,-2.39,.57,-1.35)}
   else {c.lineTo(0,-3.03);c.lineTo(.57,-1.35)}
   line(t.ink,.052)
   c.beginPath();c.moveTo(0,-1.46);c.lineTo(0,-2.32);line(t.ink,.05)
   circle(0,-3.58,.142);fill(t.ink)
   c.rotate(PI/count)
   circle(0,-2.62,.09);fill(t.ink)
   c.rotate(-PI/count)
  }
  c.beginPath()
  for(let i=0;i<8;i++){let r=i%2?.45:1.12;c.lineTo(r*sin(PI*i/4),-r*cos(PI*i/4))}
  c.closePath();line(t.ink,.08)
  circle(0,0,.2);fill(t.ink);c.restore()
  for(let d of [-1,1]){
   for(let x of [-6.48,6.48]){
    let y=4.05*d;circle(x,y,2.36);fill(grad(x,y,2.36,'#ff97357a','#ff592000'))
   }
  }
 })
}
function pool(root){
 // Smooth ribbons in the springs shift from glacial teal to magma downstream.
 const uniforms={clock:{value:0}}
 const mat=new T.ShaderMaterial({
  uniforms,vertexShader:`
   varying vec2 p;
   void main(){
    p=(modelMatrix*vec4(position,1.)).xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 p;
   uniform float clock;
   void main(){
    float t=clock*.64;
    float v=p.y+sin(p.x*.71+sin(p.y*1.6+t)*.41+t*.2)*.52;
    float u=p.x+cos(p.y*.61+sin(p.x*1.34-t)*.39+t*.37)*.44;
    float h=.51+sin(u*2.14+v*.91-t)*.23+sin(v*2.33-u*.51+t*1.25)*.21+cos(v*.92+u*1.82+t)*.08;
    float hot=smoothstep(21.,38.,-p.y);
    float cool=1.-smoothstep(4.,16.,-p.y);
    vec3 base=mix(mix(vec3(.13,.056,.28),vec3(.02,.16,.29),cool),vec3(.39,.015,.06),hot);
    vec3 light=mix(mix(vec3(.55,.144,.326),vec3(.012,.51,.61),cool),vec3(1.,.286,.018),hot);
    float foam=.23*smoothstep(.55,.605,h)+.47*smoothstep(.78,.805,h);
    vec3 ink=mix(base,light,clamp(h*.73+foam,0.,1.));
    ink+=smoothstep(.92,.951,h)*vec3(.28,.281,.18);
    float bank=smoothstep(1.92,2.75,abs(p.x));
    float lip=length(max(vec2(abs(p.x),abs(mod(p.y+10.,20.)-10.))-vec2(5.2,4.45),0.))-1.6;
    float band=mix(abs(p.x)-2.1,lip,max(bank,1.-smoothstep(-47.3,-45.9,p.y)));
    float shimmer=sin(band*24.+sin(v*11.)*.62-t*2.);
    ink*=mix(.41,.9,smoothstep(.0,.98,band));
    ink+=light*(.24*smoothstep(.71,1.,shimmer)*(1.-smoothstep(.01,.62,band)));
    ink*=1.-.71*smoothstep(6.,18.,abs(p.x));
    gl_FragColor=vec4(ink,1.);
    #include <colorspace_fragment>
   }`
 })
 const o=new T.Mesh(new T.PlaneGeometry(66,128),mat);o.rotation.x=-PI*.5;o.position.set(0,-.88,-20);root.add(o)
 return time=>{uniforms.clock.value=time}
}
function flat(g){
 bake(g)
 g.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})})
 return g
}
// Batched glow particles use a single draw even on phone.
function sparks(scene,lights,dots=false){
 const g=new T.BufferGeometry(),pos=[],cols=[],radius=[]
 for(let [x,y,z,r,col] of lights){
  pos.push(x,y,z);cols.push(...new T.Color(col).toArray());radius.push(r)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(cols,3))
 g.setAttribute('radius',new T.Float32BufferAttribute(radius,1))
 const m=new T.ShaderMaterial({
  uniforms:{clock:{value:0},dots:{value:dots?1:0},pixels:{value:1}},
  transparent:true,depthWrite:false,depthTest:dots,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float clock,dots,pixels;
   attribute float radius;
   attribute vec3 tint;
   varying vec3 col;
   varying float power;
   void main(){
    vec3 a=position;
    float t=clock*(.55+fract(position.x*.5)*.65)+position.x*78.2;
    float b=.5+.5*sin(t*2.5);
    a+=dots*vec3(.28*sin(t),.46*sin(t*.55),.16*cos(t*.85));
    vec4 p=modelViewMatrix*vec4(a,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=max(2.,radius*pixels*(.93+.17*b));
    col=tint;
    power=mix(.55+b*.17,.22+.78*b,dots);
   }`,
  fragmentShader:`
   varying vec3 col;
   varying float power;
   uniform float dots;
   void main(){
    float r=min(1.,length(gl_PointCoord-.5)*2.);
    float f=mix(pow(1.-r,3.),smoothstep(.12,.8,1.-r),dots);
    gl_FragColor=vec4(col,f*power);
    #include <colorspace_fragment>
   }`
 })
 const o=new T.Points(g,m),v=new T.Vector2()
 o.frustumCulled=false;o.renderOrder=1;scene.add(o)
 o.onBeforeRender=(renderer,scene,camera)=>{m.uniforms.pixels.value=renderer.getDrawingBufferSize(v).y*camera.projectionMatrix.elements[5]*.5}
 return time=>{m.uniforms.clock.value=time}
}
export function valeArt(scene){
 const rand=rng(32201),pick=a=>a[Math.floor(rand()*a.length)]
 const sky=new T.HemisphereLight(0xfff5ff,0xe1bbee,1.61)
 const sun=new T.DirectionalLight(0xffe5c8,2.18);sun.position.set(-5,8,6)
 const rim=new T.DirectionalLight(0xa0dcff,1.43);rim.position.set(6,6,-7)
 scene.add(sky,sun,rim);scene.background=new T.Color(0x172548)
 const glows=[],motes=[],bridges=[],pulses=[],batches=[]
 const water=pool(scene)
 function room(k){
  const z0=-20*k,theme=colors[k],root=group(scene,0,0,z0),a=group(root),b=group(root)
  const glow=(x,y,z,r,c)=>glows.push([x,y,z0+z,r,c])
  const floor=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map:deck(k),alphaTest:.48}))
  floor.rotation.x=-PI/2;root.add(floor)
  // A course of basalt under a low, flat rim.
  for(let j=0;j<2;j++){
   const path=new T.Shape(),w=6.79-j*.07,d=6.04-j*.07,r=1.6
   path.moveTo(w-r,d);path.lineTo(-w+r,d);path.absarc(-w+r,d-r,r,PI/2,PI)
   path.lineTo(-w,-d+r);path.absarc(-w+r,-d+r,r,PI,PI*1.5)
   path.lineTo(w-r,-d);path.absarc(w-r,-d+r,r,PI*1.5,tau)
   path.lineTo(w,d-r);path.absarc(w-r,d-r,r,0,PI/2)
   const m=new T.Mesh(new T.ExtrudeGeometry(path,{depth:j?.85:.21,bevelEnabled:false,curveSegments:5}),new T.MeshLambertMaterial({color:j?night:slate}))
   m.rotation.x=-PI/2;m.position.y=j?-1.07:-.221;root.add(m)
  }
  function crystal(x,y,z,s,lean=0){
   const p=group(a,x,y,z),q=group(b,x,y,z)
   p.rotation.z=q.rotation.z=lean
   cyl(p,0,s*.31,0,.19*s,.17*s,.62*s,theme.dark,5)
   cyl(q,0,s*.62,0,.18*s,.19*s,.27*s,theme.gem,5)
   cyl(q,0,s*.86,0,0,.18*s,.23*s,theme.light,5)
   box(q,0,s*.52,.173*s,.036*s,.28*s,.05*s,theme.light)
   glow(x-sin(lean)*s*.75,y+cos(lean)*s*.75,z+.1*s,s*1.6,theme.gem)
  }
  function mushrooms(x,y,z,s){
   for(let i=0;i<3;i++){
    let h=s*[1,.61,.37][i],u=x+.49*i*s,w=z+i*.27*s
    cyl(a,u,y+.29*h,w,.094*h,.14*h,h*.62,0xdab6e8,6)
    ball(b,u,y+.53*h,w,.53*h,.132*h,.53*h,theme.light,8)
    ball(a,u,y+.63*h,w,.56*h,.355*h,.56*h,theme.dark,9)
    for(let j=0;j<4;j++)ball(b,u+cos(j*1.57)*.29*h,y+.91*h,w+sin(j*1.57)*.29*h,.084*h,.062*h,.084*h,theme.light,6)
   }
   glow(x,y+.58*s,z+.36*s,1.8*s,theme.gem)
  }
  function basalt(x,z,r,y,cap=false){
   const n=6,t=pick([0x393858,0x2f2848,0x241e38,0x30233e])
   cyl(a,x,(y-.878)/2,z,.92*r,r,y+.878,t,n)
   if(cap)cyl(a,x,y-.04,z,.9*r,.93*r,.155,pick(k===0?[0x246469,0x2b6059]:k===1?[0x754069,0x683259]:[0x6e3d4b,0x542842]),n)
   else cyl(a,x,y-.06,z,.84*r,.92*r,.134,pick([0x4c405f,0x413b61,0x473758]),n)
  }
  function bush(x,y,z,s){
   for(let j=0;j<5;j++){
    const angle=j*1.26,len=s*(.31+.52*rand())
    let l=gem(a,x+sin(angle)*.205*s,y+.21*s,z+cos(angle)*.205*s,.14*s,len*.71,.16*s,pick(k===0?[0x1d7773,0x3fb898,0x1a525c]:k===1?[0xa43e7f,0xb54e8f,0x5c3170]:[0xb73a48,0xe57345,0x8c2640]))
    l.rotation.z=-sin(angle)*.76;l.rotation.x=cos(angle)*.76
   }
   gem(b,x,y+s*.55,z,.075*s,.142*s,.084*s,theme.light)
  }
  function lamp(x,z,h=1){
   const p=group(a,x,0,z),q=group(b,x,0,z)
   p.scale.setScalar(h);q.scale.setScalar(h)
   cyl(p,0,.1,0,.29,.333,.25,stone,8)
   cyl(p,0,.4,0,.162,.214,.54,slate,6)
   cyl(p,0,.63,0,.368,.286,.17,night,8)
   cyl(p,0,.73,0,.33,.363,.081,gold,8)
   cyl(q,0,1,0,.192,.242,.495,0xffe79a,8)
   cyl(p,0,1.28,0,.136,.412,.25,0x832f41,8)
   cyl(p,0,1.411,0,.097,.152,.11,gold,8)
   gem(q,0,1.568,0,.08,.13,.08,0xffbc5e)
   for(let i=0;i<4;i++)cyl(p,sin(.78+i*1.57)*.22,.965,cos(.78+i*1.57)*.22,.031,.04,.5,night,5)
   glow(x,h,z+h*.2,h*2.12,0xff9b24)
  }
  function tree(x,y,z,s){
   const bark=k===2?0x4e2538:0x362741
   const p=group(a,x,y,z),q=group(b,x,y,z)
   p.scale.setScalar(s);q.scale.setScalar(s)
   const twig=(v,w,r,end)=>rod(p,v,w,r,bark,end,7)
   twig([0,-.26,0],[-.23,1.04,0],.548,.36)
   twig([-.23,1.04,0],[.31,2.25,-.22],.38,.23)
   twig([.31,2.25,-.22],[0,3.21,0],.22,.127)
   for(let i=0;i<6;i++){
    const theta=i*1.047
    twig([-.11,.57,0],[sin(theta)*1.16,-.12,cos(theta)*1.16],.222,.066)
   }
   for(let i=-2;i<=2;i++){
    const u=i*.94,v=3.82-abs(i)*.62,w=i%2?-.55:.1
    if(i){
     twig([-.14,1.16,0],[u*.7,v-.84,w],.22,.165)
     twig([u*.7,v-.84,w],[u,v,w],.19,.095)
    }
    const leafs=k===2?[0xc03744,0xf4562f,0xff9f33,0xffba49]:k===1?[0xba3979,0xdf5192,0xff8f9f,0xffb6cd]:[0x165275,0x148484,0x3dc8aa,0x7ae4bf]
    ball(p,u,v,w,1.26,.79,1.04,leafs[0],9)
    for(let j=0;j<4;j++){
     let tx=u+sin(1.49*j)*.69,tz=w+cos(1.49*j)*.64
     ball(p,tx,v+.28,tz,.71,.56,.62,leafs[j%2+1],8)
     if(j%2===0){
      ball(p,tx-.11,v+.69,tz,.48,.22,.38,leafs[3],8)
      const drop=.71+rand()*.85
      rod(p,[tx,v,tz],[tx,v-drop,tz],.023,gold)
      gem(q,tx,v-drop,tz,.119,.241,.119,theme.light)
      glow(x+tx*s,y+(v-drop)*s,z+tz*s,s*1.14,theme.gem)
     }
    }
   }
  }
  // A mine cart parked on a remnant of the crystal tramway.
  function rail(x,z,heading){
   const p=group(a,x,0,z),q=group(b,x,0,z)
   p.rotation.y=q.rotation.y=heading
   for(let i=-5;i<=5;i++)box(p,i*.57,.05,0,.28,.12,1.52,0x80504c)
   for(let d of [-1,1]){
    box(p,0,.17,d*.48,6.93,.16,.136,0x978ca0)
    for(let i=-1;i<=1;i++)box(p,i*2.76,-.81,d*.48,.34,1.91,.33,0x603744)
    for(let e of [-1,1]){
     cyl(p,e*.54,.492,d*.49,.28,.28,.22,night,12).rotation.x=PI/2
     cyl(p,e*.54,.492,d*.61,.123,.123,.08,gold,8).rotation.x=PI/2
    }
   }
   box(p,0,.917,0,1.75,.76,1.21,0xb54a36,.11)
   box(p,0,1.28,0,1.907,.156,1.284,0xeb8536,.045)
   for(let d of [-1,1])box(p,d*.727,.927,0,.18,.76,1.234,stone)
   for(let i=0;i<17;i++)gem(p,(rand()-.5)*1.31,1.41+rand()*.24,(rand()-.5)*.75,.31,.31,.29,pick([0x152139,night,0x3c3e5c]))
   for(let i=0;i<5;i++)gem(q,(rand()-.5)*1.18,1.6+rand()*.25,(rand()-.5)*.68,.14,.243,.126,theme.gem)
   glow(x,1.943,z,2.05,theme.gem)
   for(let d of [-1,1]){
    box(p,d*3.31,.49,0,.165,.78,1.46,0x713c36)
    for(let i of [-1,1])box(p,d*3.31,.72,i*.38,.18,.17,.32,0xe1a752)
    gem(q,0,.93,d*.623,.169,.167,.051,theme.light)
   }
  }
  function obelisk(x,z,s){
   let p=group(a,x,0,z),q=group(b,x,0,z)
   p.scale.setScalar(s);q.scale.setScalar(s)
   box(p,0,.22,0,1.51,.41,1.52,stone,.078)
   box(p,0,1.245,0,.89,1.96,.885,slate,.13)
   box(p,0,1.37,.439,.55,1.39,.05,night,.021)
   for(let y of [.58,1.98,2.217])box(p,0,y,0,1.06,.098,1.059,y===1.98?gold:stone)
   cyl(p,0,2.45,0,.287,.905,.48,stone,4).rotation.y=PI/4
   for(let j=0;j<3;j++){
    let r=j===1?.27:.13
    gem(q,0,.91+j*.38,.487,r*.63,r,.043,theme.light)
   }
   glow(x,1.5*s,z+.58*s,s*1.67,theme.gem)
   gem(q,0,3.1,0,.219,.412,.219,theme.light)
   glow(x,3.21*s,z,2.3*s,theme.gem)
  }
  function bowl(x,z,s){
   const p=group(a,x,0,z),q=group(b,x,0,z)
   p.scale.setScalar(s);q.scale.setScalar(s)
   cyl(p,0,.35,0,.414,.67,.74,stone,8)
   cyl(p,0,.635,0,.53,.54,.139,gold,8)
   cyl(p,0,.934,0,.82,.38,.51,night,8)
   cyl(p,0,1.116,0,.82,.73,.1,gold,8)
   cyl(q,0,1.214,0,.697,.75,.096,0xff4e28,8)
   const fire=group(root,x,1.23*s,z)
   for(let j=0;j<4;j++){
    const t=j*2.094,v=j===3?0:.41,h=j===3?.96:.49+rand()*.33
    gem(fire,sin(t)*v,h*.49,cos(t)*v,.34,h,.34,j===3?0xffdd6b:0xff6927).rotation.z=sin(t)*.33
   }
   flat(fire)
   pulses.push(time=>{fire.rotation.y=time*.82;fire.scale.set(s,s*(.87+.17*sin(time*6+z)),s)})
   glow(x,1.87*s,z+.44*s,s*3.245,theme.gem)
  }
  // A partial apron leads away to the town. The bridge to the next island
  // stays dark until the room is cleared.
  if(k===0){
   for(let i=0;i<25;i++){
    let z=6.37+i*.742
    box(a,0,-.237,z,4.44,.44,.701,slate)
    for(let s of [-1,1]){
     box(a,s*1.52,.017,z,.161,.079,.744,0xa59aa8)
     box(a,s*2.037,-.084,z,.291,.356,.747,stone)
     if(i%4===0)lamp(s*2.074,z,.736)
    }
   }
  }
  if(k<2){
   const gate=group(root)
   for(let i=0;i<12;i++){
    let z=-6.318-i*.67
    box(a,0,-.186,z,4.365,.338,.642,[0x626080,0x514862,0x544c70][i%3],.066)
    for(let m of [-1,1])for(let j=0;j<2;j++){
     let n=sin(i*79+j*3)*.126
     box(a,m*(1.1+n*2),-.013,z-.174+.292*j,.42+abs(n)*2,.012,.031,0x463956)
     if(!j)cyl(a,m*1.524,-.007,z,.057,.057,.026,0xb18b66,8)
    }
    for(let d of [-1,1]){
     box(a,d*2.012,-.085,z,.247,.349,.664,stone)
     box(gate,d*1.731,.004,z,.065,.015,.592,0xffef83)
     if(i%3===0)box(gate,d*.225,.006,z-.045,.115,.016,.573,0xfffaca).rotation.y=d*1.018
     if(i%3===2)lamp(d*2.014,z,.655)
    }
   }
   for(let d of [-1,1]){
    box(a,d*1.61,-.39,-10,.48,.499,8.4,night)
    for(let i=0;i<3;i++){
     const start=-7.658-i*2.01
     for(let j=0;j<4;j++)rod(a,[d*2.01,.415-.23*sin(PI*j/4),start-.5025*j],[d*2.01,.415-.23*sin(PI*(j+1)/4),start-.5025*(j+1)],.036,0xba7743)
    }
   }
   flat(gate)
   bridges.push((time,room,cleared)=>{
    let lit=room>k||(room===k&&cleared)
    gate.visible=lit
    if(lit)gate.traverse(o=>{if(o.isMesh)o.material.color.setScalar(.72+.28*sin(time*4))})
   })
  }
  // Canyon walls. A belt of water remains visible all the way around the arena.
  for(let d of [-1,1]){
   for(let i=-5;i<=5;i++){
    const x=d*(11.522+.76*rand()),z=i*1.81,y=.75+rand()*1.89
    basalt(x,z,1.79,y)
    // Narrow seams of ore pick up light from the springs.
    if(i%2)for(let t=0;t<3;t++){
     const xx=x-d*(1.411-.21*t),zz=z-.21*t
     gem(a,xx,y,zz,.16,.068,.16,slate)
     gem(b,xx+.036*d,y+.063,zz+.033,.074,.027,.062,theme.gem)
    }
    basalt(d*(14.43+rand()),z+.4,2.55,2.32+rand()*2.52)
    if(abs(i%3)===1&&k!==2)crystal(x,y,z,.83+rand()*1.48,.42*d)
    else if(!(i%2))bush(x,y+.04,z,1.53)
   }
   for(let j=-3;j<=3;j++){
    const x=(8.64+rand()*.64)*d,z=j*2.257+.49*rand(),y=k===0&&d===1&&j>=0?-.08:-.225+rand()*.58
    basalt(x,z,.94+rand()*.417,y,true)
    if(k===0&&d===1&&j>=0)continue
    if(j%2===0)bush(x,y,z,.68+rand()*.49)
    else if(k===1)mushrooms(x,y,z,1.3)
    else crystal(x,y,z,1+rand()*1.19,.29*d)
   }
   // Light the corners. Keep everything in front of the camera low and wide.
   for(let e of [-1,1]){
    const x=d*6.462,z=e*4.04
    lamp(x,z,.91)
    bush(d*6.501,.03,z-e*.67,.65)
    for(let j=0;j<6;j++){
     gem(a,d*(6.273+rand()*.352),.07,z+rand()*.86-.43,.196,.16,.16,pick([stone,slate,night]))
    }
    for(let j=0;j<4;j++){
     const u=d*(6.89+rand()*.41),v=e*(1.87+rand()*3.27),r=.2+rand()*.39
     basalt(u,v,r,rand()*.22-.28)
    }
   }
   for(let j=0;j<7;j++){
    const x=d*(3.44+1.131*(j%4)+rand()*.48),z=-(7.89+.495*rand()+Math.floor(j/4)*1.36)
    const y=k===0&&d<0?-.07:-.1+.324*rand()
    basalt(x,z,.71+rand()*.49,y,true)
    if(j===4||j===6)bush(x,y,z,.851)
    if(j===2&&k===1)mushrooms(x,y,z,1.45)
   }
   if(k>0){
    for(let j=0;j<4;j++){
     let x=d*(3.19+j*1.239),z=7.455+rand()*.494
     basalt(x,z,.73,-.055,true)
     if(j===1||j===3)bush(x,0,z,.825)
    }
   }
   if(k===0){
    if(d===-1)rail(-6.128,-7.819,-.145)
    else tree(6.13,.19,-8.35,.941)
    for(let j=0;j<3;j++){
     const x=(4.799+.68*j)*d,z=7.18+j*.197
     basalt(x,z,.69,.04,true)
     crystal(x,.04,z,1.12+.765*(j%2),d*(1-j)*.456)
     bush(x,.07,z+.31,.65)
    }
    basalt(d*8.914,-2.133,1.348,.157,true)
    for(let j=0;j<3;j++)crystal(d*(8.376+.653*j),.154,-2.182+.04*j,2.104+1.11*(j%2),d*(1-j)*.376)
    if(d===1)rail(8.687,3.01,1.42)
    else{basalt(-9.462,3.618,1.142,.26,true);tree(-9.462,.26,3.618,.879)}
    crystal(d*3.16,0,-7.163,1.65,-.21*d)
    crystal(d*4.228,0,-7.572,2.348,.27*d)
   }
   if(k===1){
    obelisk(d*3.183,-7.78,.91)
    basalt(d*9.215,.033,1.116,-.023,true)
    obelisk(d*9.215,.033,1.142)
    basalt(d*10.14,-4.65,1.43,.215,true)
    tree(d*10.14,.215,-4.65,1.088)
    basalt(d*8.333,4.62,.91,-.036,true)
    mushrooms(d*7.721-(d===1?0:1.21),.011,4.459,1.24)
    mushrooms(d*4.51-(d===1?0:1.62),.028,-7.727,1.616)
    mushrooms(d*4.9-(d===1?0:1.17),.028,7.665,1.095)
   }
   if(k===2){
    bowl(d*5.306,-7.326,.982)
    bowl(d*8.674,.161,1.12)
    for(let i=0;i<3;i++){
     let x=(8.57+i*1.19)*d
     basalt(x,5.81,.82,i*.89)
     crystal(x,i*.89,5.81,i*.56+1.45,.381*d)
     basalt(x,-4.64,.776,i*.89)
     crystal(x,i*.89,-4.64,i*.56+2.5,-.324*d)
    }
    for(let j=0;j<6;j++)basalt(d*(1.93*j+.84),-10.93,1.46,.49+2.72*rand())
   }
  }
  if(k===2){
   for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
    let high=2.495+j*1.627+rand()*1.48
    basalt(i*2.236,-13.12-2.45*j,1.697,high)
    if(abs(i)%2===0&&j===0)crystal(i*2.236,high,-13.12,2.12,-.21*i)
   }
   for(let i=-2;i<=2;i++)basalt(i*1.18,-8.84,1.27,.14,true)
   tree(0,.15,-8.694,1.582)
   for(let d of [-1,1])bush(d*1.45,.161,-8.22,1.54)
   // The coal heart is the last living ember of the old mine.
   const heart=group(root,0,1.982,-7.23)
   ring(heart,0,0,0,.793,.062,gold).rotation.x=0
   for(let j=0;j<8;j++){
    const ray=gem(heart,.988*sin(PI*j/4),.988*cos(PI*j/4),0,.074,.158,.107,0xffcc55)
    ray.rotation.z=-PI*j/4
   }
   gem(heart,0,0,.03,.38,.664,.38,0xff5f25)
   gem(heart,0,0,.216,.204,.492,.226,0xfff4a4)
   flat(heart)
   glow(0,1.97,-6.775,5.065,0xff651c)
   pulses.push(time=>{heart.position.y=1.942+sin(time*1.65)*.137;heart.rotation.x=-.559})
  }
  for(let j=0;j<89;j++){
   const x=rand()*19-9.5,z=rand()*20-10
   if(abs(x)<5.91&&abs(z)<5.71&&j%5)continue
   motes.push([x,.32+rand()*2.94,z+z0,.041+rand()*.109,pick([theme.light,theme.gem,0xffe694])])
  }
  // Large merged meshes defeat frustum culling. Split each island into
  // horizontal strips. Fade the outer cliffs and subtly tint the lower rock.
  for(let pieces of [a,b]){
   const strips=[group(root),group(root),group(root)]
   for(let obj of [...pieces.children]){
    const z=obj.position.z
    strips[z<-5?0:z>5?2:1].add(obj)
   }
   for(let strip of strips){
    if(pieces===a)bake(strip)
    else flat(strip)
    strip.traverse(obj=>{
     if(!obj.isMesh)return
     const {position,color}=obj.geometry.attributes
     for(let i=0;i<position.count;i++){
      const x=abs(position.getX(i)),y=position.getY(i)
      const dim=Math.max(0,Math.min(.71,(x-7)*.095)),p=(1-dim)*Math.max(.4,Math.min(1,1+y*.74))
      color.setXYZ(i,color.getX(i)*p,color.getY(i)*p,color.getZ(i)*(p+.14*dim))
     }
     obj.geometry.computeBoundingBox()
     const box=obj.geometry.boundingBox.clone()
     box.translate(root.position)
     batches.push({obj,box})
    })
   }
  }
 }
 for(let k=0;k<3;k++)room(k)
 const halos=sparks(scene,glows),drift=sparks(scene,motes,true)
 const frustum=new T.Frustum(),clip=new T.Matrix4()
 scene.onBeforeRender=(renderer,world,camera)=>{
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const {obj,box} of batches)obj.visible=frustum.intersectsBox(box)
 }
 return (time,roomIndex,cleared)=>{
  water(time);halos(time);drift(time)
  for(const fn of bridges)fn(time,roomIndex,cleared)
  for(const fn of pulses)fn(time)
 }
}
