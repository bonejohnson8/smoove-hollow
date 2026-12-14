// Bellwater • The original waterworks, its trestle and the last lit station.
// The submerged image is built from the same window, lantern and waterfall
// positions as the scenery. No second camera pass on phones.
import * as T from 'three'
import {box,cyl,rod,gem,group,bake} from './geo.js'
const {sin,cos,abs,min,max,PI}=Math
const tau=2*PI
function water(scene,clock,pulse,shadow){
 const cv=document.createElement('canvas'),w=cv.width=1024,h=cv.height=256,c=cv.getContext('2d')
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 const map=new T.CanvasTexture(cv)
 function reflect(x,y,z,color,r,vertical=1){
  // Project all light sources onto a common vertical plane at z=-10.
  let k=26/(16-z),u=w*(.5+x*k/42),v=h*(1-(5.8+(y-5.8)*k)/14)
  let size=max(r*27*k,1)
  c.save();c.globalCompositeOperation='lighter';c.translate(u,v);c.scale(size,size*vertical)
  let g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(.23,color+'b0');g.addColorStop(.58,color+'38');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const material=new T.ShaderMaterial({
  uniforms:{tm:clock,glow:pulse,shadowX:shadow,picture:{value:map}},
  vertexShader:`varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
  fragmentShader:`varying vec3 world;
  uniform float tm,glow,shadowX;uniform sampler2D picture;
  void main(){
   vec2 p=world.xz;float x=p.x,z=p.y,t=tm;
   vec2 q=p*vec2(1.,3.);
   float wave=sin(q.y*3.2-t*1.78+sin(q.x*2.+q.y*.72+t*1.1))
         +.68*sin(q.y*4.3+q.x*.8+t*.9+sin(x*4.5+t))+.38*cos(q.y*8.6-q.x*2.-t*1.6);
   float d=length(p+vec2(.0,1.));
   float rim=sin(4.4*d-2.14*t+wave*.42);
   float light=clamp(1.-.085*d+.061*wave,0.,1.);
   vec3 base=mix(vec3(.054,.108,.271),vec3(.014,.633,.718),light);
   base+=vec3(.046,.271,.187)*light*light*(.5+glow);
   vec2 slope=(world.xy-cameraPosition.xy)*(cameraPosition.z+10.)/(cameraPosition.z-z)+cameraPosition.xy;
   float y=-slope.y;
   vec2 f=vec2(slope.x/42.+.5,y/14.);
   f+=vec2(.008,.079)*wave+vec2(.004,.019)*sin(q.y*17.+x*3.+t);
   vec3 image=texture2D(picture,clamp(f,0.,1.)).rgb;
   base+=image*(.35+.5*smoothstep(-1.,.7,wave))*(1.-smoothstep(7.,15.,y));
   float glitter=smoothstep(1.66,1.8,wave);
   float halo=smoothstep(.94,1.,rim)*(.5+.5*glow)*(.25+.75*smoothstep(-1.,.87,wave));
   base+=vec3(.37,.73,.69)*(glitter+halo*light)*(.41+.45*light);
   vec2 shade=vec2((x-shadowX+.47)*.24,(z+.17*(x-shadowX))*.56);
   float under=1.-smoothstep(.04,1.15,dot(shade,shade)+wave*.06);
   base=mix(base,vec3(.025,.14,.29),under*.71*glow);
   gl_FragColor=vec4(base,1.);
  }`
 })
 material.map=map
 const plane=new T.Mesh(new T.PlaneGeometry(110,90),material)
 plane.rotation.x=-PI/2;plane.position.z=-12;scene.add(plane)
 return reflect
}
function haze(scene,rand){
 const cv=document.createElement('canvas'),w=cv.width=1536,h=cv.height=768,c=cv.getContext('2d')
 const grad=c.createRadialGradient(w*.46,h*.76,0,w*.46,h*.76,h*.68)
 for(const [s,k] of [[0,'#60ddd7'],[.2,'#2780af'],[.49,'#45469a'],[.77,'#21295d'],[1,'#100f29']])grad.addColorStop(s,k)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let layer=0;layer<2;layer++){
  c.fillStyle=['#2130775e','#1c215780'][layer]
  for(let j=0;j<80;j++){
   let x=rand()*w,b=rand()*49+8,length=rand()*197+74+abs(.5-x/w)*560
   c.beginPath();c.moveTo(x-b,0);c.lineTo(x+b,0);c.lineTo(x+b*.39,length*.72)
   c.lineTo(x+b*.23,length);c.lineTo(x-.41*b,length*.65);c.fill()
  }
 }
 for(let i=0;i<500;i++){
  const x=rand()*w,y=rand()*h
  c.fillStyle=i%5?'#81eeff8a':'#efe29aaf';c.beginPath();c.arc(x,y,rand()*2,0,tau);c.fill()
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const plane=new T.Mesh(new T.PlaneGeometry(102,51),new T.MeshBasicMaterial({map:tex,fog:false}))
 plane.position.set(0,13,-46);scene.add(plane)
}
function embers(scene,lights,clock,pulse,rand){
 const g=new T.BufferGeometry(),positions=[],values=[],tint=[]
 for(const [x,y,z,size,r,b,v] of lights){
  positions.push(x,y,z);values.push(size,0);tint.push(r,b,v)
 }
 for(let i=0;i<300;i++){
  positions.push((rand()-.5)*27,rand()*17,-17+rand()*21)
  values.push(.11+rand()*.32,rand()*6+.3)
  tint.push(...(i%5?[.33,.93,1]:[1,.74,.34]))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('settings',new T.Float32BufferAttribute(values,2))
 g.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
 const mat=new T.ShaderMaterial({
  uniforms:{tm:clock,glow:pulse},
  vertexShader:`uniform float tm,glow;attribute vec2 settings;attribute vec3 tint;
   varying vec4 col;
   void main(){
    vec3 p=position;float n=settings.y,b=tm*.65+n*4.6;
    col=vec4(tint,.43);
    if(n>0.){
     p+=vec3(.25*sin(b),.33*cos(n*2.+tm*.68),.14*sin(b));
     col.a=(.44+.36*cos(b*1.85))*(1.+.65*glow);
    }
    vec4 a=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*a;gl_PointSize=clamp(settings.x*950./(-a.z),1.5,210.);
   }`,
  fragmentShader:`varying vec4 col;
   void main(){vec2 p=gl_PointCoord-.5;float l=max(0.,1.-4.*dot(p,p));
    gl_FragColor=vec4(col.rgb,col.a*(l*l*l*.58+pow(l,16.)*.68));}`,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending
 })
 const mesh=new T.Points(g,mat);mesh.frustumCulled=false;scene.add(mesh)
}
export function bellLake(scene){
 let seed=1873
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const clock={value:0},pulse={value:0},shadow={value:100}
 scene.background=new T.Color(0x100f29)
 scene.fog=new T.FogExp2(0x385992,.023)
 const ambient=new T.HemisphereLight(0xc9cbff,0x7294ef,1.55)
 const key=new T.DirectionalLight(0xffecd1,1.86);key.position.set(-4,10,6)
 const rim=new T.DirectionalLight(0x59fbff,1.92);rim.position.set(3,2,-7)
 const pool=new T.PointLight(0x4cffff,11,11,1.7);pool.position.set(0,.32,1)
 scene.add(ambient,key,rim,pool)
 haze(scene,rand)
 const reflect=water(scene,clock,pulse,shadow)
 const earth=group(scene),lit=group(scene),lights=[]
 const stone=[0x28234a,0x312e58,0x192140,0x443565,0x393258],bark=0x6c3753,iron=0x292138
 const rock=(x,y,z,w,h,d,color=stone[~~(rand()*5)])=>{
  const m=gem(earth,x,y,z,w,h,d,color)
  m.rotation.set(rand()*.32-.16,rand()*tau,rand()*.23-.115)
 }
 function light(x,y,z,r=1){
  lights.push([x,y,z+.18,r,1,.42,.07])
  reflect(x,y,z,'#ff9b3c',r*.37,1.9)
 }
 function mineral(x,y,z,size,pink=false){
  const pair=pink?[0xc563db,0xffbbef]:[0x38ccdd,0x8dffec]
  for(let i=-1;i<=1;i++){
   const a=i*.43+.18*rand()-.09,h=size*(i?.42+.39*rand():1)
   const u=x+i*.154*size,w=z+.16*rand()
   const p=[u,y,w],q=[u+sin(a)*h*.73,y+cos(a)*h*.73,w+.12],v=[u+sin(a)*h,y+cos(a)*h,w+.17]
   rod(earth,p,q,size*.15,pair[0],size*.11,5);rod(lit,q,v,size*.11,pair[1],0,5)
  }
  lights.push([x,y+size*.58,z+.35,size*1.62,...pink?[.86,.2,1]:[.15,.94,1]])
  reflect(x,y+size*.56,z,pink?'#de6efe':'#21d8fc',size*.48,1.81)
 }
 // Each successive arch has a different silhouette and centerline.
 for(const [z,k,shift] of [[-29,1.9,-2],[-17,1.32,1],[-9,1,-.5]]){
  for(let i=0;i<=22;i++){
   const a=PI*(i/22),x=shift+15*k*cos(a),y=13.2*k*sin(a)-1
   rock(x,y,z,3.6*k,(4+rand()*2.2)*k,3.1*k)
   if(y<6)continue
   for(let j=0;j<4;j++){
    const r=(.12+rand()*.69)*k,h=(1.8+rand()*4)*k
    const u=x+rand()*3*k,w=z+rand()*3*k
    rod(earth,[u,y,w],[u-.24,y-h,w],r,stone[(i+j)%5],.027,6)
    if(rand()>.55)mineral(u,y-h-.036,w,.29*k)
   }
  }
 }
 for(let side of [-1,1]){
  for(let z=-19;z<=5;z+=1.62){
   const d=side*(10.3-.35*z+rand()*2)
   rock(d,1,z,3.37,4+rand()*4,3.25)
   if(z<1)rock(d+side*.97,7.5,z,2.86,6.8,2.71)
  }
  for(let j=0;j<14;j++){
   const x=side*(6+j*.75)
   rock(x,-.25,-8.6-rand()*2,1.72,1.37+rand()*.76,2.32)
  }
  for(let j=0;j<4;j++){
   const x=side*(8.54-j*.76),z=-1.42+j*2.6
   rock(x,-.3,z,1.84,1.34+rand()*.87,1.42)
   mineral(x-side*.44,.53,z,.79+rand()*1.42,j%2===1)
  }
 }
 // The old trestle. Its hanging bulbs pick out the gradient across the gap.
 const beam=(p,q,r=.054,col=bark)=>rod(earth,p,q,r,col,r,5)
 for(let i=-5;i<5;i++){
  const x=1.32*i,y=2.74+x*.086,z=-12
  box(earth,x+.66,y,z,1.35,.24,1.04,bark).rotation.z=.086
  beam([x,.06,z],[x,y+.6,z],.105)
  beam([x,.21,z],[x+1.32,y-.12,z],.077)
  beam([x,y-.16,z],[x+1.32,.28,z],.061)
  beam([x,y+.49,z],[x+1.32,y+.602,z],.045,iron)
  cyl(lit,x,y+.62,z,.066,.058,.16,0xffde78,6);light(x,y+.62,z,.62)
 }
 function house(x,y,z,s,r,roof){
  const timber=0x985060,wall=0xe19a62
  rock(x,y*.45-1,z-.5,2.12*s,y*.6+1.45,2.06*s)
  const base=group(earth,x,y,z)
  base.scale.setScalar(s);base.rotation.y=r
  box(base,0,-.1,0,2.91,.21,2.42,bark)
  box(base,0,.78,0,2.21,1.56,1.68,wall)
  for(let d of [-1,1]){
   box(base,d*.626,1.79,0,1.659,.24,2.17,roof).rotation.z=-d*.559
   box(base,d*1.079,.781,.831,.115,1.607,.126,timber)
   box(base,d*.626,1.775,1.081,1.658,.14,.106,timber).rotation.z=-d*.559
  }
  box(base,0,1.565,0,1.245,1.245,1.668,timber).rotation.z=.785
  box(base,-.81,1.98,-.282,.359,1.221,.394,bark)
  box(base,-.81,2.58,-.282,.473,.159,.493,iron)
  box(base,0,.51,.85,.494,1.038,.12,bark)
  box(base,0,1.048,1.019,.699,.073,.347,timber)
  box(base,0,.036,1.034,.624,.095,.479,timber)
  box(base,.15,.493,.923,.059,.059,.051,0xffcd54)
  for(let j=-1;j<=1;j++)box(base,0,1.54+j*.12,.856,.28,.058,.055,iron)
  for(let i of [-1,1]){
   const a=i*.667
   box(base,a,.832,.852,.694,.852,.133,bark)
   const win=box(lit,x+s*(a*cos(r)+.95*sin(r)),y+s*.81,z+s*(.95*cos(r)-a*sin(r)),.52*s,.69*s,.04*s,0xffc65d)
   win.rotation.y=r
   box(base,a,.89,.994,.605,.068,.058,timber)
   box(base,a,.832,.997,.043,.73,.068,timber)
   box(base,a,.408,1.01,.774,.098,.24,timber)
   light(...win.position.toArray(),s*1.53)
  }
  for(let j=-1;j<=1;j+=2){
   beam([x+s*j*1.2,y,z+s],[x+s*j,y-1.78*s,z+s*.7],.092)
  }
 }
 house(-11.35,4.45,-10.33,1.13,.37,0x6b4381)
 house(-9.72,1.86,-7,1.24,.24,0x227b80)
 house(-6.47,1.28,-8.27,.96,.18,0xbe473d)
 house(-8.11,4.14,-11.57,.829,.17,0xa03659)
 house(11.51,3.95,-12,1.29,-.25,0xa34955)
 house(8.71,1.88,-7.62,1.24,-.19,0x346b90)
 house(5.85,1.28,-7.82,.924,-.26,0xab3958)
 // The silhouettes of the skip hoist and the station clock still face one another.
 const bx=-4.32,bz=-10.51
 for(let j of [-1,1]){
  beam([bx+j*.97,-.2,bz],[bx+j*.54,5.45,bz],.144,bark)
  beam([bx+j*1.14,2.4,bz],[bx-j*.52,5.25,bz],.113)
  beam([bx+j*.67,4.66,bz],[bx+j*.67,6.01,bz],.135,iron)
 }
 box(earth,bx,4.65,bz,2.12,.22,1.47,bark)
 box(earth,bx,6.07,bz,1.93,.22,1.63,0x3a477b)
 const wheel=group(earth,bx,5.377,bz+.23)
 for(let j=0;j<12;j++){
  const a=tau*j/12,b=tau*(j+1)/12
  rod(wheel,[0,0,0],[.582*cos(a),.582*sin(a),0],.034,0xe49e59)
  rod(wheel,[.582*cos(a),.582*sin(a),0],[.582*cos(b),.582*sin(b),0],.061,0xee9859)
 }
 cyl(lit,bx,5.377,bz+.28,.14,.14,.25,0xffdf8a,12).rotation.x=PI/2
 light(bx,5.377,bz,.96)
 // The last haul froze halfway across the cable.
 beam([bx+.1,5.94,bz+.23],[-14,3.87,-8],.033,iron)
 beam([-6.12,5.54,-9.85],[-6.12,4.94,-9.85],.035,iron)
 box(earth,-6.12,4.71,-9.85,.706,.469,.579,0xaa5153)
 for(let y of [4.91,4.51])box(earth,-6.12,y,-9.85,.792,.089,.634,iron)
 const sx=4.32,sz=-11
 rock(sx,-.47,sz,1.17,2.62,1.79)
 box(earth,sx,3.35,sz,1.53,4,1.5,0xb57561)
 for(let d of [-1,1])box(earth,sx+d*.72,3.35,sz+.74,.144,4,.138,bark)
 box(earth,sx,5.34,sz,2.11,.211,1.72,0x6d3d59)
 cyl(earth,sx,6.31,sz,.001,1.56,1.95,0x237082,4).rotation.y=PI/4
 cyl(lit,sx,7.34,sz,.032,.095,.426,0xffce72,6)
 cyl(earth,sx,4.49,sz+.78,.657,.657,.145,iron,24).rotation.x=PI/2
 cyl(lit,sx,4.49,sz+.861,.524,.524,.039,0xffdf99,24).rotation.x=PI/2
 for(let a of [-2.36,.32])beam([sx,4.49,sz+.913],[sx+.411*sin(a),4.49+.411*cos(a),sz+.913],.043,iron)
 light(sx,4.49,sz+.89,2.15)
 for(let j=-1;j<=1;j++){
  box(lit,sx+.36*j,3.083,sz+.762,.213,.789,.07,0xffb44a);light(sx+.36*j,3.08,sz+.76,.72)
 }
 const spray=[]
 const veil=new T.ShaderMaterial({
  uniforms:{tm:clock},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float tm;
   void main(){
    float x=v.x+.003*cos(v.y*7.+tm),y=v.y;
    float r=.6+.38*cos(x*34.);
    float f=sin(x*60.+.4*sin(y*5.+tm*3.))*.066+sin(x*27.)*.071;
    float mist=.52*smoothstep(.9,1.,1.-y);
    float foam=smoothstep(.90,1.,sin(28.*y+tm*13.+r*31.));
    float a=.45+f+mist+.12*foam;
    gl_FragColor=vec4(.32+f+mist,.75+.22*foam+f,1.,a*smoothstep(.0,.07,min(x,1.-x)));
   }`,
  transparent:true,depthWrite:false
 })
 function cascade(x,z,h,w){
  if(z<-10){
   gem(earth,x,h+.36,z-.08,w*1.23,.752,1.03,stone[1])
   gem(earth,x+w*.6,h+.51,z-.32,w*.96,1.245,1.304,stone[0])
  }else{
   // Timber flumes feed the two smaller cascades from behind the cottages.
   box(earth,x,h-.073,z-3,w+.22,.146,5.97,bark)
   for(let d of [-1,1]){
    box(earth,x+d*(w*.5+.059),h+.098,z-2.96,.128,.29,5.967,bark)
    beam([x+d*w*.54,-.2,z-.72],[x+d*w*.54,h,z-.72],.084)
   }
   box(earth,x,h+.016,z-2.99,w,.049,6.02,0x3ea4e5)
  }
  const falls=new T.Mesh(new T.PlaneGeometry(w,h),veil)
  falls.position.set(x,h*.5,z);scene.add(falls)
  reflect(x,h*.48,z,'#5abcef',w*.935,6)
  lights.push([x,.1,z+.65,2.84,.05,.83,1])
  for(let j=0;j<20;j++){
   gem(lit,x+(rand()-.5)*w,.097+rand()*.17,z+rand()*.7,.13+.29*rand(),.14+.27*rand(),.25,0x8fe5fa)
  }
  for(let i=0;i<8;i++)spray.push([x+(rand()-.5)*w,z+.16+rand()*.525,rand()*tau])
 }
 cascade(1.04,-16.24,8.21,2.088)
 cascade(-.65,-16.24,8.97,.85)
 cascade(-7.47,-7.58,4.06,.91)
 cascade(6.75,-7.39,4.68,1.07)
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const x=side*(4.4+j*.934),z=-7.76+rand()*2.17
   rock(x,-.47,z,1.32,1.029,.96)
   if(j%2===0)mineral(x,.096,z+.13,.46+.581*rand(),j%3===2)
  }
 }
 // Catenaries of tiny lanterns, suspended clear of the playing area.
 for(let side of [-1,1]){
  let prev
  for(let j=0;j<15;j++){
   let u=j/14,x=(4.42+11*u)*side,y=5.75-.94*sin(u*PI)+.76*u,z=-9.68+u*6.76
   if(prev)beam(prev,[x,y,z],.035,iron)
   prev=[x,y,z]
   cyl(earth,x,y-.059,z,.066,.083,.164,iron,6)
   cyl(lit,x,y-.196,z,.079,.061,.137,0xffdb7e,6);light(x,y-.198,z,.93)
  }
 }
 for(let [x,z,phase] of spray)lights.push([x,.23+sin(phase)*.22,z,.56,.3,.91,1.])
 bake(earth);bake(lit)
 for(const obj of lit.children)if(obj.isMesh)obj.material=new T.MeshBasicMaterial({vertexColors:true,fog:false})
 embers(scene,lights,clock,pulse,rand)
 return function update(t,glow=0,whaleX=null){
  shadow.value=whaleX??100
  clock.value=t;pulse.value=glow
  pool.intensity=12+glow*14+sin(t*2.1)*1.23
  rim.intensity=1.88+.48*glow
 }
}
