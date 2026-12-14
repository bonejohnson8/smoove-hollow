import * as T from 'three'
import {group,box,ball,gem,rod,cyl,ring,bake} from './geo.js'
import {rng} from './ridgeArtLand.js'
const {PI,sin,cos,abs,min,max,hypot}=Math,tau=PI*2
const noCast=0xffffff
function cloudDeck(parent,rand){
 const field=[]
 for(let k=0;k<5;k++){
  let model=group(null)
  for(let i=0;i<6;i++){
   const r=1.08+rand()*1.46,u=(rand()-.5)*9,v=(rand()-.5)*5
   ball(model,u,-.518,v,r*1.62,r*.803,r*1.43,0xddeaff,7)
   ball(model,u+.1,0,v+.22,r*1.53,r*.8,r*1.42,0xfff6e8,7)
  }
  ball(model,0,0,0,3.552,2.642,2.55,0xfffaf6,9)
  ball(model,-1.98,1.044,.517,2.836,1.937,2.587,0xfff3ea,7)
  ball(model,2.75,.77,-.316,2.142,1.504,2.447,0xfff6e8,8)
  const geometry=bake(model).children.find(o=>o.isMesh).geometry
  const material=new T.MeshLambertMaterial({vertexColors:true,color:noCast})
  const count=23,mesh=new T.InstancedMesh(geometry,material,count)
  const bodies=Array.from({length:count},(_,i)=>{
   const x=(rand()-.5)*130,z=(rand()-.5)*153,scale=.81+rand()*1.09
   return {x,z,y:-10.5-8.1*rand(),size:scale*1.244,angle:rand()*6,rate:.42+.29*rand()}
  })
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh)
  field.push({mesh,bodies})
 }
 const sample=new T.Object3D()
 return (t,x,z,dark)=>{
  for(let {mesh,bodies} of field){
   mesh.count=0
   for(let b of bodies){
    const X=(b.x+b.rate*t+65)%130-65
    if(abs(X-x)>39||abs(b.z-z)>40||b.z-z>9)continue
    sample.position.set(X,b.y+.7*sin(.3*t+b.angle),b.z)
    sample.scale.set(b.size,b.size*.84,b.size);sample.rotation.y=b.angle
    sample.updateMatrix();mesh.setMatrixAt(mesh.count++,sample.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
   mesh.material.color.setHex(noCast).lerp(night,dark*.75)
  }
 }
}
const night=new T.Color(0x659ee9)
function sky(parent){
 const material=new T.ShaderMaterial({
  uniforms:{dusk:{value:0},clock:{value:0},ratio:{value:1}},
  vertexShader:`varying vec2 tc;
   void main(){tc=uv;gl_Position=vec4(position.xy,.99996,1.);}`,
  fragmentShader:`
   uniform float dusk,clock,ratio;
   varying vec2 tc;
   float rand(vec2 p){return fract(sin(dot(p,vec2(35.2,319.8)))*4821.17);}
   void main(){
    vec2 xy=vec2((tc.x-.5)*ratio,tc.y);
    float h=smoothstep(.0,1.18,tc.y);
    vec3 day=mix(vec3(1.,.83,.62),vec3(.285,.754,.97),h);
    vec3 twilight=mix(vec3(.45,.22,.54),vec3(.095,.09,.283),h);
    twilight+=vec3(.11,.14,.24)*max(0.,1.-6.*abs(tc.y-.678-.08*sin(xy.x*6.+clock*.13)));
    vec3 color=mix(day,twilight,dusk);
    vec2 s=xy*26.; vec2 id=floor(s),q=fract(s)-.5;
    float phase=rand(id);
    q+=.64*(vec2(rand(id+43.),rand(id-128.))-.5);
    float shine=max(0.,1.-length(q)*(12.+phase*19.));
    shine+=phase>.83 ? max(0.,1.-abs(q.x*q.y)*861.)*max(0.,1.-length(q)*6.)*.76 : 0.;
    color+=dusk*vec3(.96,.96,.71)*shine*(.67+.31*sin(clock*1.13+8.*phase));
    gl_FragColor=vec4(color,1.);
   }`,depthWrite:false,depthTest:false})
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),material)
 bg.frustumCulled=false;bg.renderOrder=-30
 parent.add(bg)
 return (t,dusk,ratio)=>{
  material.uniforms.dusk.value=dusk;material.uniforms.clock.value=t
  material.uniforms.ratio.value=ratio
 }
}
function aerostat(parent,k){
 const g=group(parent)
 const pal=[[0xd94341,0xffbe42,0xffe1a3],[0x187593,0x46d1be,0xffdc6a],[0xdc5c8e,0x9f477c,0xffd587]][k%3]
 for(let i=0;i<14;i++){
  let a=tau*i/14
  const q=group(g);q.rotation.y=a
  ball(q,0,.076,1.676,.671,2.359,.785,pal[i%2],8).rotation.x=-.084
  gem(q,0,.329,2.373,.349,.62,.159,pal[2])
 }
 ball(g,0,.571,0,2.164,2.159,2.164,pal[1],14)
 cyl(g,0,-1.886,0,2.186,.692,1.557,pal[0],16)
 cyl(g,0,-2.701,0,.731,.639,.266,pal[2],16)
 cyl(g,0,2.633,0,.439,.692,.197,pal[2],16)
 for(let d of [-1,1])for(let v of [-1,1])rod(g,[d*.47,-2.746,v*.47],[d*.489,-3.86,v*.489],.043,0x5b3447)
 box(g,0,-4.143,0,1.17,1.009,1.09,0xba663a,.111)
 box(g,0,-3.75,0,1.295,.149,1.237,0xffbb58,.052)
 box(g,0,-4.437,0,1.201,.179,1.164,0x8e4434,.048)
 ball(g,0,-3.098,0,.179,.375,.179,0xffbb4c,7)
 bake(g)
 return g
}
function skerries(parent,rand){
 const g=group(parent)
 for(const [x,y,z,k] of [[-18,-2.36,-16,1],[-47,-1.66,-16,1.5],[14,-4.7,-20,.8],[41,-2,-19,1.14],[23.4,-3.77,21,1.27],[-18,-4.35,42,1.25],[-22,-1.17,-38,1.82],[24,-4.29,-47,1.71],[-11,-1.12,-50,1],[7,-4.45,-57,1.2],[-16,-3.77,14,1.28],[-31,-4.2,-31,1.51]]){
  let q=group(g,x,y,z)
  q.scale.setScalar(k)
  cyl(q,0,-3.43,0,3.552,.876,6.857,0x775369,9)
  cyl(q,0,-.369,0,3.781,3.777,.807,0x56795d,9)
  for(let j=0;j<9;j++){
   const a=j*2.4,r=2.7*rand(),s=.6+rand()*.61
   const pine=group(q,r*sin(a),0,r*cos(a))
   pine.scale.setScalar(s)
   cyl(pine,0,.857,0,.085,.21,1.781,0x74454d,7)
   cyl(pine,0,2.016,0,.072,1.273,2.148,0x1e565b,7)
   cyl(pine,0,3.243,0,.047,1.014,2.197,0x276862,7)
   cyl(pine,0,4.245,0,.026,.782,1.845,0x488366,7)
  }
  for(let j=0;j<14;j++){
   let a=j/14*tau
   gem(q,3.62*sin(a),-.713,3.62*cos(a),.594,rand()*1.46+.61,.54,j%2?0x826171:0x5c7851)
  }
 }
 bake(g)
}
export function atmosphere(p){
 const rand=rng(7533),cloud=cloudDeck(p,rand),back=sky(p)
 skerries(p,rand)
 const balloons=[[-11,.55,-15,.59],[10.781,1.871,-15.272,.656],[37.75,1.8,-13,.787],[20.145,-.57,-14.16,.569],[15.19,1.735,-3.58,.597],[-35.921,-.165,-12.187,.547],[-20.565,1.969,-15.328,.618],[12.825,1.236,12.56,.637],[-8.677,-.155,13.64,.724],[-6.349,.211,-40.777,.585],[7.618,2.269,-42.953,.721]]
 .map(([x,y,z,s],j)=>{
   const object=aerostat(p,j);object.scale.setScalar(s)
   return {object,x,y,z}
 })
 const flash=group(p)
 const chime=group(p)
 const palette=[0xff8b41,0xffbd34,0x53ffe5,0xff4988,0xfff2ac]
 for(let j=0;j<2;j++)for(let i=0;i<15;i++){
  const a=i/15*tau
  const s=group(j?flash:chime,cos(a)*2.554,2.66*sin(a),sin(i*.456))
  gem(s,0,0,0,.097,.265,.123,palette[(i+j)%5]).rotation.z=a+PI*.5
 }
 bake(chime);bake(flash)
 // Floating motes and the loose star clusters under the observatory.
 const stars=[]
 for(let i=0;i<176;i++)stars.push([rand()*36,rand()*6.87,rand()*30,rand()*5.8])
 const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(stars.length*3),3)
 geom.setAttribute('position',pos)
 const dust=new T.Points(geom,new T.PointsMaterial({color:0xfff1ad,size:.085,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 dust.frustumCulled=false;p.add(dust)
 return (t,x,z,shade,live,ratio)=>{
  back(t,shade,ratio);cloud(t,x,z,shade)
  for(let i=0;i<balloons.length;i++){
   const b=balloons[i],m=b.object
   m.visible=abs(b.x-x)<29&&b.z-z<2&&b.z-z>-32
   if(m.visible){
    m.position.set(b.x+sin(i*7+t*.15)*1.23,b.y+.824*sin(.6*t+i*.618),b.z+cos(t*.159+i*.38))
    m.rotation.set(.052*sin(i+t*.51),t*.24+i,.11*cos(i+t*.676))
   }
  }
  for(let i=0;i<stars.length;i++){
   let [u,v,w,a]=stars[i]
   u=((u-x+91+sin(.163*t+a)*1.88)%36)-18+x
   w=((w-z+75)%30)-18+z
   pos.setXYZ(i,u,v+.57*sin(a+t*1.018),w)
  }
  pos.needsUpdate=true;dust.material.opacity=.58+.2*sin(t*.88)
  for(let i=0;i<2;i++){
   const m=i?chime:flash,f=(t*.465+i*.493)%1
   m.visible=live&&f<.74&&abs(x)<14&&abs(z)<14
   if(m.visible){
    m.position.set(6.586*(i?-1:1),3.943+1.706*f-4*f*f,-8.49)
    m.scale.setScalar(.846*sin(f*PI/.74)**.67)
    m.rotation.z=f*(i?1:-1)
   }
  }
 }
}
