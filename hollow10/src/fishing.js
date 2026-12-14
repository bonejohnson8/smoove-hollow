// Blackwater County Angling Club
import * as T from 'three';
import {group,box,ball,gem,rod,ring,cyl,bake,lights,shadow} from './geo.js';
import {actor} from './actors.js';
import {panel,txt} from './ui.js';
import {fishingPhone} from './sportPhone.js';

const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,rand=Math.random,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const spots=['Blackwater Lake','Saltwhistle Pier','Sunken Pit'];
const rarityNames=['Common','Uncommon','Rare','Legendary'];
const breeds=[
 ['Bluegill','Creek Chub','Rainbow Trout','Smallmouth','Mud Cat','Copper Bass','Brook Trout','Spotted Gar','Channel Cat','Sunfish','Mirror Carp','Paddlefish','Lake Sturgeon','Company Koi','Golden Muskie','Old Man Blackwater'],
 ['Anchovy','Butterfish','Mackerel','Sea Bass','Herring','Pompano','Red Snapper','Coral Trout','Cobia','Parrotfish','Puffer','Mahi Mahi','Longfin','Moonfish','Reef King','The Dockfather'],
 ['Soot Minnow','Lantern Fry','Coal Chub','Pale Loach','Blind Cat','Pumpfish','Glow Trout','Vein Carp','Glass Perch','Cave Guppy','Quartzfin','Echo Bass','Ghost Gar','Ruby Snapper','Deep Light','The Night Foreman']
];
const phases=['','Speckled ','Gilded '];
const bio=[
 ['Perfectly round. Terrible at hiding.','Plays dead on payday.','An entire sky on a single fish.','The loudest mouth on the lake.','This one still owes me a worm.','Worth its weight in pennies.','Just passing through.','A fence post with fins.','Those whiskers know my name.','Hottest fish on the dock.','I can see myself in those scales!','No more rowing for me!','Older than the company itself.','The superintendent wants it back.','I think I just struck gold.','The lake has a new landlord.'],
 ['Small enough to hide on a pizza.','Slipped out of my hands twice.','A little striped torpedo!','Better on bass than I am.','Not a red one, at least.','Looks like a fancy silver dollar.','Almost took my thumb off.','Smells like a beach vacation.','Stays close to the sharks.','This one knows all the bad words.','Nearly as round as I am!','Two names for the price of one.','Could fly with those things!','Bright enough to read by.','I owe this fish a bow.','He made the bait an offer.'],
 ['Two eyes full of coal dust.','Has its own headlamp.','This fish is technically ore.','Looks like a tiny ghost.','How did it find the hook?','It came up through the pipes.','No batteries required.','Follows the good iron seams.','I can see what it had for lunch.','Not much daylight down here.','I can hear its scales chime.','I heard it bite twice.','No record of it upstairs.','A ruby that bites back.','A moving star beneath the mine.','That is my shift on its clipboard.']
];
const paints=[
 [0x52c5bd,0x175d72,0xffc943],[0xc9d6a4,0x587d63,0xe98750],[0x84c8b3,0x317788,0xf38282],[0x8cc863,0x266b5a,0xffbc42],
 [0x7689ab,0x2f4268,0xe2a753],[0xf98d48,0xaa4747,0xffdc67],[0xee7471,0xaf3a59,0xfaac50],[0x69dacf,0x226799,0xffc830],
 [0xaca3de,0x4e4787,0xca6cbe],[0xffcc46,0xce5225,0xff8037],[0xa6d07b,0x3e9c75,0xffb732],[0x50d9b6,0x136daf,0xf7ce55],
 [0xb4ccdc,0x52699b,0xff7a67],[0xff796b,0x7f293d,0xffd097],[0xffb62f,0xbe5721,0xffe074],[0x7d9ac5,0x313762,0xf4c168]
];
export const fishList=breeds.flatMap((area,site)=>phases.flatMap((prefix,variant)=>area.map((type,k)=>{
 const tier=Math.min(3,(k<5?0:k<10?1:k<14?2:3)+variant),base=[17,19,22,27,25,29,31,56,39,40,36,53,82,62,91,165][k];
 return {id:site*48+variant*16+k,site,k,variant,tier,rarity:rarityNames[tier],base,name:prefix+type,bio:bio[site][k]};
})));

export function fishModel(id=0){
 const f=fishList[id]||fishList[0],{k,variant,site}=f;
 const main=group(null),g=group(main),end=group(main,.66,0,0);
 let [color,fin,accent]=paints[(k+site*3)%16];
 if(site===2){accent=[0x54f8ff,0xef7ed3,0x98f8b6,0xb592fa][k%4];color=new T.Color(color).lerp(new T.Color(0x483973),.41).getHex()}
 if(variant===2){fin=0xb95111;color=0xffb51b;accent=0xffed6e}
 const belly=0xfff2c3,ink=0x2c2033;
 const cat=(site!==1&&[4,8,15].includes(k)),high=[0,9,10,13].includes(k);
 const h=high?.715:([7,11,12].includes(k)?.381:.535),w=high?.531:.425;
 // One continuous skin so the pale belly stays smooth in a museum close-up.
 const body=ball(g,-.2,0,0,1.079,h,w,color,28);
 const skin=body.geometry=body.geometry.clone();
 const pos=skin.attributes.position,tints=new Float32Array(3*pos.count);
 const dark=new T.Color(color),pale=new T.Color(belly),shade=new T.Color();
 for(let i=0;i<pos.count;i++){
  const cut=-.255-.163*pos.getX(i);
  shade.copy(dark).lerp(pale,clamp((cut-pos.getY(i))/.116+.5)).toArray(tints,i*3)
 }
 skin.setAttribute('color',new T.BufferAttribute(tints,3));
 const paint=body.material=new T.MeshLambertMaterial({vertexColors:true});
 ball(g,.51,0,0,.52,h*.53,w*.64,color,12);
 for(let i=-1;i<=1;i++) {
  const dorsal=ball(g,.22+i*.181,h*(.95-.063*i),0,.167,h*(.335-.045*i),.067,i===-1?accent:fin);
  dorsal.rotation.z=-.42
 }
 for(const j of [-1,1]){
  const tail=ball(end,.442,j*h*.392,0,.473,h*.369,.108,fin,12);
  tail.rotation.z=j*.672;
  const tip=ball(end,.677,j*(h*.413+.164),0,.163,h*.333,.116,accent,10);
  tip.rotation.z=j*.49
 }
 for(const j of [-1,1]){
  const arm=ball(g,.08,-.148,w*j,.281,h*.212,.078,accent,13);
  arm.rotation.z=-.37;arm.rotation.y=-.32*j;
  ball(g,-.781,h*.153,w*.766*j,.175,.178,.107,0xfffce8,16);
  ball(g,-.824,h*.168,(w*.766+.066)*j,.12,.13,.071,ink,16);
  ball(g,-.869,h*.168+.05,(w*.766+.13)*j,.037,.039,.012,0xffffff,10);
  ball(g,-.663,-.096,w*.899*j,.106,.045,.029,0xff8c7d);
  for(let i=0;i<5;i++){
   let x=-.411+i*.237,y=h*(.36+.123*sin(i*4.6));
   const z=Math.sqrt(1-((x+.2)/1.079)**2-(y/h)**2)*w*j;
   if(variant===1||k%3===1){
    ball(g,x,y,z,.061,.06,.034,i%2?accent:fin);
    ball(g,x-.081,y+.102,z*.885,.036,.034,.033,belly)
   }else if(variant===2||k%3===2){
    const mark=ball(g,x,y,z*.948,.043,.176,.043,fin);mark.rotation.z=-.19;mark.rotation.x=-j*.392;
   }else ball(g,x,y,z,.081,.022,.038,accent)
  }
  if(cat){
   rod(g,[-1.214,-.093,.103*j],[-1.351,-.223,.489*j],.027,fin,.023)
   rod(g,[-1.351,-.223,.489*j],[-1.126,-.402,.782*j],.023,fin,.011)
  }
 }
 ball(g,-1.23,-.067,0,.081,.046,.131,ink);
 ball(g,-1.244,-.111,0,.068,.047,.13,accent);
 if(site===2){
  rod(g,[-.392,h*.79,0],[-.75,h+.278,0],.034,fin);
  rod(g,[-.75,h+.278,0],[-1.09,h+.204,0],.034,fin);
  ball(g,-1.088,h+.141,0,.108,.121,.108,accent)
 }
 if(k===15||variant===2)for(let i=-1;i<=1;i++)rod(g,[-.477+i*.097,h*.876,0],[-.477+i*.138,h*1.28-.065*Math.abs(i),0],.091,0xffc428,.006);
 bake(g);bake(end);skin.dispose();paint.dispose()
 main.tick=t=>{end.rotation.y=.39*sin(t*6)};
 return main
}
function makeWater(scene,site){
 // Animated bands of sunlight on the surface.
 const geo=new T.PlaneGeometry(32,32),mat=new T.ShaderMaterial({
 uniforms:{u:{value:0},deep:{value:new T.Color([0x257989,0x1686b4,0x34417c][site])},shallow:{value:new T.Color([0x6dd9b3,0x6ce6dc,0x648dc3][site])}},
 vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p; uniform float u;uniform vec3 deep,shallow;
 void main(){
 vec2 q=p; q.x+=sin(p.y*1.9+u*.68)*.25;
 float a=sin(q.y*2.62+sin(q.x*1.27+u*.8)+u);
 float b=sin(q.x*2.53+cos(q.y*1.5-u*.8));
 float d=clamp(.17+.024*q.y+.0072*dot(q,q)+.08*a+.035*b,0.,1.);
 vec3 col=mix(deep,shallow,d);
 float glint=smoothstep(.93,.995,sin(q.y*11.5+b*.61+u*2.)) * smoothstep(.765,.96,sin(q.x*2.64+q.y*1.68+u));
 col+=glint*(.108+.064*a);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const water=new T.Mesh(geo,mat);water.rotation.x=-Math.PI/2;scene.add(water);return water
}
function shore(scene,site){
 const g=group(scene),deep=site===2,coast=site===1;

 let seed=17311;
 function n(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const rock=deep?[0x453b65,0x5e507b,0x8276a6]:coast?[0x989493,0xc29075,0xb7a48d]:[0x81858f,0x6d7682,0xb9aa98];
 const sticks=(x,z)=>{
  if(coast){
   const orange=n()>.5?0xfe7251:0xffb73f;
   for(let j=0;j<5;j++){
    const a=j*TAU/5+.7*x;
    rod(g,[x,.09,z],[x+.338*cos(a),.036,z+.338*sin(a)],.096,orange,.029,6)
   }
   ball(g,x,.116,z,.126,.066,.126,orange);
   for(let i=0;i<3;i++)ball(g,x+.446+n()*.279,.04,z+.068*i,.132,.071,.049,0xf7e8d4);
   return
  }
  if(deep){
   for(let j=0;j<3;j++){
    const px=x+.231*j,py=.117+n()*.383,pz=z+n()*.332;
    cyl(g,px,py*.498,pz,.047,.082,py,0x7e6caa);
    ball(g,px,py,pz,.171,.114,.171,j===0?0xb87ef4:0x9cddea);
    ball(g,px-.051,py+.083,pz+.06,.039,.034,.039,0xffe5ff)
   }
   return
  }
  for(let i=0;i<5;i++){
   const px=x+n()*.62,pz=z+n()*.36;
   const h=.45+n()*.544,q=px+n()*.34-.17;
   rod(g,[px,-.025,pz],[q,h,pz],.063,i%2?0x92b746:0xc9d95a,.021,6);
   if(i%3===0)ball(g,q,h,pz,.052,.167,.052,0xa14628)
  }
 }
 // Mossy banks, ferns, and receding pines.
 for(let i=0;i<27;i++){
  const x=i*.84-11,z=-7.33+.011*x*x+sin(x*1.26)*.33;
  const ground=coast?0xffda96:deep?0x433568:0x9cc34b;
  ball(g,x,-.18,z-2.92,1.615,1.33,3.71,ground,10);
  ball(g,x,-.25,z-2.96,1.657,1.194,4.065,coast?0xeab479:0xaf734e,10);
  let h=2+n()*3;
  if(!coast){
   if(deep){
    gem(g,x,.85,z-.53,.96,h,.821,rock[i%3]);
    if(i%2===0)gem(g,x,.64,z+.56,.411,.92,.413,0x47e6ed)
   }else{
    cyl(g,x,1.54,z-.65,.21,.27,1.81,0x784438);
    for(let k=0;k<3;k++)cyl(g,x,2.1+.65*k+h*.13,z-.69,.026,1.43-.227*k,1.87,[0x227967,0x41a15e,0x6abe5c][k],9);
    ball(g,x,1.05,z-.14,.843,.61,.916,i%2?0x87c457:0x4aab55)
   }
  }
  let rr=.29+n()*.42;
  gem(g,x,.1,z+1.01,rr,.72*rr,rr,rock[i%3]);if(i%3===1)sticks(x,z+1.17)
 }
 for(let j of [-1,1]){
  for(let i=0;i<12;i++){
   let x=j*(8.73+sin(i*1.15)*.71),z=i*1.076-5.31;
   let rr=.439+n()*.78;
   gem(g,x,.034,z,rr,rr*(deep?1.34:.84),rr,rock[i%3]);
   if(i%2)sticks(x-j*.621,z+.51)
  }
 }
 for(let i=0;i<9;i++){
  const x=i*2.44-9.2,z=8.28+.34*cos(i*2.63);
  gem(g,x,.06,z,1.67,1.52,1.05,rock[i%3]);sticks(x,z-.793);
  if(!deep)ball(g,x+.872,.091,z,1.45,.91,1.14,i%2?0x6bb553:0x33805c)
 }
 // Pier
 for(let j=0;j<12;j++){
  const x=-9.37+j*.551;
  box(g,x,.448,1.76,.536,.213,3.038+n()*.14,[0xb86d40,0xcf8151,0xdb8e50,0xc77c45][j%4],.025);
  for(let z of [.453,3.057])cyl(g,x,.568,z,.036,.036,.03,0x735043);
  box(g,x+.092,.558,1.56+.37*n(),.019,.009,.4+n()*.74,0xa05c31)
 }
 for(let z of [.37,3.198]){
  box(g,-6,.266,z,6.298,.268,.202,0x754133);
  for(let x of [-8.53,-6.52,-3.391]){
   cyl(g,x,.196,z,.178,.198,1.441,0x824833);
   cyl(g,x,.912,z,.181,.175,.064,0xd7925d);
   for(let y of [.656,.743])ring(g,x,y,z,.174,.039,0xf9de92)
  }
 }
 const bucket=group(g,-5.972,.55,2.52);
 cyl(bucket,0,.336,0,.386,.316,.658,0x48879a);
 ring(bucket,0,.673,0,.382,.041,0xd8efee);
 cyl(bucket,0,.669,0,.331,.334,.007,0x265775);
 ring(bucket,0,.633,0,.369,.02,0xd0cbb7).rotation.x=1.351;
 for(let j=0;j<2;j++)box(g,-7,.77+.216*j,.932,.945,.331,.686,j?0xd44838:0x8a3e32,.045);
 box(g,-7,.84,.932,.961,.063,.7,0xfad789);
 box(g,-7.02,.83,1.296,.145,.236,.035,0xffc737);
 const light=group(g,-3.38,.969,.373);
 cyl(light,0,.233,0,.138,.17,.406,0xffe07d);
 for(let y of [0,.459])cyl(light,0,y,0,.21,.24,.098,0x38404a);
 ring(light,0,.605,0,.136,.027,0x683e38).rotation.x=1.57;
 for(let j=0;j<2;j++)rod(light,[-.183+.366*j,.014,0],[-.183+.366*j,.478,0],.025,0x623b36);
 shadow(scene,-6.37,1.389,3.73,1.85,.36,.017);
 // Lily pads, tiny flowers.
 for(let i=0;i<24;i++){
  const x=n()*13.9-6.77,z=i%2?-4.4+n()*.88:4.74+n()*1.42;
  const rr=.168+n()*.237;
  if(coast){
   // A low line of breakers behind the fishing area.
   for(let j=0;j<4;j++){
    const u=i*.836-9.51+j*.207,v=-4.91+.184*sin(u*1.41)+.32*cos(u*1.979);
    ball(g,u,.011,v,.19,.029,.091,0xc6fcf9,7);
    if(j===1)ball(g,u-.034,.011,v+.179,.12,.021,.046,0xc6fcf9,7)
   }
   if(i%6===0)sticks(x,5.9)
   continue
  }
  cyl(g,x,.027,z,rr,rr,.04,deep?0x5a81bc:i%2?0x6ca937:0x468853,9);
  if(i%3===2){
   for(let j=0;j<5;j++)ball(g,x+.114*cos(j*1.257),.117,z+.114*sin(j*1.257),.1,.117,.109,deep?0x9bf7ff:i%2?0xff95b1:0xffefdd,7);
   ball(g,x,.186,z,.085,.096,.089,0xffca40)
  }
 }
 bake(g)
}
const ink='#442935',milk='#fff4d8',sun='#ffd156',mint='#37ae90';
function shoal(scene){
 const g=group(scene);
 ball(g,0,0,0,.638,.007,.239,0x165265);
 for(let j of [-1,1]){
  ball(g,.619,0,.089*j,.269,.007,.089,0x165265).rotation.y=-j*.548;
  ball(g,.044,0,.201*j,.154,.007,.075,0x165265).rotation.y=-j*.588
 }
 bake(g);return g
}
function fishRoll(site,index,lvl,streak) {
 const luck=rand()+.021*lvl+.021*index;
 const rank=Math.min(3,luck>.993||streak>=13?3:luck>.853||streak>=7?2:luck>.536?1:0);
 const pool=fishList.filter(f=>f.site===site&&f.tier===rank);
 // Some large schools harbour gilded fish.
 const f=pool[Math.floor(rand()*pool.length)],cm=Math.round(f.base*(.73+.794*rand()+.057*index));
 return {f,cm,price:[7,12,22,41][rank]+Math.floor(cm*.078)};
}
export function create(ctx,options={}){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8.89,8.89,5,-5,.1,100);
 const site=Math.max(0,['lake','coast','deep'].indexOf(options.spot));
 scene.background=new T.Color(0x5fd4c4);
 camera.position.set(0,14.2,17.23);camera.lookAt(0,.2,0);camera.updateMatrixWorld();
 const light=lights(scene);
 if(site===2){light.sky.color.set(0xbeccfa);light.sun.color.set(0xffdfdb);light.rim.color.set(0x71eaff)}
 const water=makeWater(scene,site);
 shore(scene,site);
 const player=actor();scene.add(player);
 player.position.set(-4.538,.559,1.769);player.rotation.y=1.816;
 shadow(scene,-4.52,1.757,1.034,.565,.56,.58);
 const pole=group(scene,-4.133,1.762,2.14);
 rod(pole,[0,0,0],[.823,0,0],.059,0x79372b);
 rod(pole,[.81,0,0],[2.785,0,0],.043,0xd68138,.028);
 rod(pole,[2.742,0,0],[2.82,0,0],.048,0xeb473c);
 ball(pole,.625,-.105,0,.128,.132,.121,0x43476c);
 bake(pole);
 const float=group(scene);
 ball(float,0,.115,0,.149,.151,.149,0xfff9dd);
 cyl(float,0,.157,0,.114,.157,.087,0xfb533d,14);
 ball(float,0,.199,0,.117,.074,.117,0xff4635);
 cyl(float,0,.291,0,.028,.031,.139,0xffab3d);
 bake(float);
 const reelLine=new T.BufferGeometry(),pa=new T.BufferAttribute(new Float32Array(13*3),3);
 reelLine.setAttribute('position',pa);
 const thread=new T.Line(reelLine,new T.LineBasicMaterial({color:0xfffad5}));
 thread.frustumCulled=false;scene.add(thread);
 const fish=[0,1,2].map(()=>shoal(scene));
 const sizes=[0,1,2];
 function school(){
  for(let i=2;i>0;i--){
   let j=Math.floor(rand()*(i+1));
   [sizes[i],sizes[j]]=[sizes[j],sizes[i]]
  }
  fish.forEach((q,i)=>q.scale.setScalar(.686+.266*sizes[i]))
 }
 school();
 const ripples=[0,1,2].map(j=>ring(scene,0,.042,0,.561,.015,j?0x68e6df:0xffedac));
 const splashes=Array.from({length:12},(_,j)=>ball(scene,0,0,0,.052,.109,.064,j%2?0xd4f8ee:0x6bebfe,7));
 const lure=group(scene);
 ring(lure,0,0,0,.986,.042,0xf7ab40);
 ring(lure,0,0,0,1.05,.023,0xffffeb);bake(lure);
 const data=ctx.state.fish;data.book??={};data.total??=0;data.dry??=0;
 const lvl=clamp(ctx.state.rod||0,0,3);
 let t=0,age=0,phase='aim',sel=1,wait=1.8,bob=new T.Vector3(),castFrom=new T.Vector3(),hook=new T.Vector3(),round;
 let pull=0,tension=0,prize,star=false,newRecord=false,splash=-10,lastTick=0,miss='';
 const sound=(f,n=.094,type='sine',v=.064,end=f,delay=0)=>ctx.tone(f,n,type,v,end,delay);
 function go(p){phase=p;age=0;if(p==='aim')school()}
 function select(i){if(sel!==i){sel=i;sound(596,.064,'triangle',.064,847)}}
 function start(){
  hook.copy(fish[sel].position);hook.y=.02;
  castFrom.copy(bob);
  wait=1.24+2.41*rand()-.108*lvl;
  round=fishRoll(site,sizes[sel],lvl,data.dry);
  go('cast');sound(920,.258,'sine',.07,252)
 }
 function fail(why){
  miss=why;go('lost');splash=t;sound(366,.296,'triangle',.094,142)
 }
 function land(){
  go('landed');splash=t;
  const {f,cm,price}=round;const old=data.book[f.id];
  star=!old;newRecord=old&&cm>old.cm;
  data.book[f.id]={cm:Math.max(old?.cm||0,cm),count:(old?.count||0)+1};
  data.total++;data.last=f.id;data.dry=f.tier>=3?0:data.dry+1;
  ctx.state.money+=price;ctx.save();
  prize=fishModel(f.id);scene.add(prize);
  [392,493.9,587.3,783.99].forEach((f,i)=>sound(f,.245,'triangle',.118,f,.083*i))
 }
 function removePrize(){
  if(!prize)return;
  prize.removeFromParent();prize.traverse(q=>{if(q.geometry&&!q.geometry.userData.shared)q.geometry.dispose()});prize=null
 }
 const key=code=>ctx.hit(code);
 const pt=new T.Vector3();
 function project(v){pt.copy(v).project(camera);return [640*(1+pt.x),360*(1-pt.y)]}
 function update(dt){
  t+=dt;age+=dt;water.material.uniforms.u.value=t;
  const p=ctx.pointer||{},space=key('Space'),held=ctx.held('Space')||(!ctx.touch&&p.down);
  if(key('Escape')||(p.hit&&p.x<146&&p.y<87&&!ctx.touch)){ctx.exit();return}
  if(phase==='aim'){
   if(key('KeyD')||key('KeyS'))select((sel+1)%3);
   if(key('KeyA')||key('KeyW'))select((sel+2)%3);
   let tapped=false;
   if(p.hit&&p.y>90&&(ctx.portrait||p.y<540)){
    let best=ctx.portrait?97:87,index=-1
    fish.forEach((q,i)=>{
     const [x,y]=ctx.portrait?portrait.point(q.position):project(q.position)
     const distance=Math.hypot(p.x-x,p.y-y)
     if(distance<best){index=i;best=distance}
    })
    if(index>=0){select(index);tapped=true}
   }
   if((space||tapped)&&age>.1)start()
  }else if(phase==='cast'){
   if(age>=.418){go('wait');splash=t;sound(452,.137,'sine',.093,121)}
  }else if(phase==='wait'){
   if(age>=wait){go('bite');sound(790,.168,'sine',.12,1257);sound(1195,.126,'triangle',.095,1424,.13);splash=t}
   else if(space&&age>.169)fail('Too soon! Wait for the bite.')
  }else if(phase==='bite'){
   if(space){go('reel');pull=.067;tension=.322;lastTick=t;sound(274,.15,'triangle',.087,636)}
   else if(age>1.313+lvl*.132-round.f.tier*.10)fail('It got away! Press when it bites.')
  }else if(phase==='reel'){
   const tier=round.f.tier;
   const fight=clamp(sin(age*(3.32+.12*tier)-1)+.12);
   tension=clamp(tension+dt*((held?.445+.037*sizes[sel]+tier*.038-.052*lvl:-.681)+fight*.286));
   pull=clamp(pull+dt*(held?.32-.027*tier+.041*lvl:-.048-.011*tier));
   if(held&&t-lastTick>.145){sound(357+pull*354,.033,'triangle',.06);lastTick=t}
   if(tension>.998)fail('Line snapped! Ease off in the red.')
   else if(age>25||(!held&&pull<=0&&age>2.15))fail('It slipped away! Hold to reel.')
   else if(pull>=1)land()
  }else if(phase==='lost'){
   if((space&&age>.35)||age>1.94)go('aim')
  }else if(phase==='landed'){
   if(space&&age>.56){removePrize();go('aim')}
  }
  for(let i=0;i<3;i++){
   let q=fish[i];
   q.visible=phase!=='landed'&&phase!=='lost';
   let x=-.772+i*2.945+.566*cos(t*.983+i*4);
   let z=(i===1?-1.624:1.24)+.636*sin(t*.746+i);
   q.position.set(x,.036,z);q.rotation.y=sin(i*2+.69*t)*.71+.14*sin(7*t)+piFacing(i,t);
   if(i===sel&&['wait','bite','reel'].includes(phase)){
    const f=phase==='reel'?pull:0;
    q.position.lerp(hook,phase==='wait'?clamp(age/wait):1);
    q.position.x+=(-2.63-hook.x)*f+.282*sin(5*t)*(f>0?1:.2);
    q.position.z+=(1.44-hook.z)*f+.484*sin(7*t)*(f>0?1:.2);
    q.position.y=.033;
    q.rotation.y=.166*sin(t*8)+.164
   }
  }
  lure.visible=phase==='aim';
  lure.position.copy(fish[sel].position);lure.position.y=.062;lure.scale.setScalar(.969+.071*sin(t*5));
  const act=phase==='cast'?sin(Math.PI*clamp(age/.418)):0;
  player.tick(t,0,0,.41+.095*sin(3*t));player.rotation.y=phase==='landed'?.773:1.721+clamp(-fish[sel].position.z*.183,-.266,.31);
  pole.rotation.y=phase==='landed'?-.694:player.rotation.y-Math.PI*.5;
  pole.rotation.z=.556-.466*act+.037*sin(t*3)+(phase==='reel'?.224+.095*sin(10*t):0);
  const tip=pole.localToWorld(new T.Vector3(2.81,0,0));
  if(phase==='aim'||phase==='lost'||phase==='landed')bob.copy(tip).add(new T.Vector3(.12*sin(2*t),-.809,.08*cos(2*t)));
  if(phase==='cast'){bob.lerpVectors(castFrom,hook,clamp(age/.418));bob.y+=sin(Math.PI*clamp(age/.418))*1.17}
  if(phase==='wait'){bob.copy(hook);bob.y+=.029*sin(5*t)+.014*sin(t*12)}
  if(phase==='bite'||phase==='reel'){bob.copy(fish[sel].position);bob.y=.009+.124*sin(t*20)}
  float.position.copy(bob);
  for(let i=0;i<13;i++){const f=i/12;
   pa.setXYZ(i,tip.x+(bob.x-tip.x)*f,tip.y+(bob.y+.221-tip.y)*f-(phase==='reel'?.027:.229)*sin(f*Math.PI),tip.z+(bob.z-tip.z)*f)
  }
  pa.needsUpdate=true;
  for(let i=0;i<3;i++){
   let q=ripples[i],f=(t*1.17+i/3)%1;
   q.visible=['wait','bite','reel'].includes(phase)&&f<.91;
   q.position.set(bob.x,.049,bob.z);q.scale.setScalar(.23+f*(phase==='wait'?1.8:2.35))
  }
  for(let i=0;i<12;i++){
   let q=splashes[i],f=(t-splash)/.54;
   q.visible=f<1;
   if(q.visible){const d=f*(1.2+.64*cos(i*3.03)),a=i*TAU/12;
    let origin=phase==='landed'||phase==='lost'?hook:bob;
    q.position.set(origin.x+d*cos(a),.06+4*f*(1-f)*(.367+.398*Math.abs(sin(i*7))),origin.z+d*sin(a))
   }
  }
  if(prize){
   const enter=1-(1-clamp(age/.416))**3;
   prize.position.set(1.095,3.13+.084*sin(3*t)+1.1*sin(Math.PI*enter),2.44);
   prize.rotation.order='XYZ';prize.rotation.set(-.618,.284*sin(t*1.4)+TAU*(1-enter),.094*sin(2*t));
   prize.scale.setScalar(.031+enter*1.358);prize.tick(t)
  }
 }
 function piFacing(i,t){return Math.PI*(1+Math.tanh(cos(.983*t+i*4)*6))*.5}
 function draw(c){
  const touch=ctx.touch,button=touch?'Action':'Space';
  const badge=(x,y,w,text,col=ink,fg=milk,h=48,size=23)=>{
   panel(c,x-w/2,y-h/2,w,h,col,col===ink?'#efba61':ink,h*.466,3);
   txt(c,text,x,y+1,size,fg)
  };
  if(!touch)badge(82,47,117,'Esc  Exit',milk,ink,47,22);
  badge(touch?261:316,47,308,spots[site],ink,milk,53,29);
  badge(1046,47,241,'Caught  '+data.total+'    •    Rod '+(lvl+1),ink,milk,49,22);
  let main='',sub='';
  if(phase==='aim'){
   const [x,y]=project(fish[sel].position);
   c.fillStyle=sun;c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=3.5;
   c.beginPath();c.moveTo(x-12,y-80);c.lineTo(x+12,y-80);c.lineTo(x,y-64);c.closePath();c.fill();c.stroke();
   main=touch?'Tap a fish to cast':'A / D   Pick a fish       Space   Cast';
   sub='A bigger shadow means better odds of rare fish.'
  }
  if(phase==='cast'||phase==='wait'){main='Watch the bobber…';sub='Press '+button+' when it dips!'}
  if(phase==='bite'){
   const [x,y]=project(bob);
   txt(c,'!',x,y-73+8*sin(t*15),88,sun,'center','Title',9,ink);
   main=touch?'Bite!   Tap Action':'Bite!   Press Space';sub='Hook it now!'
  }
  if(phase==='lost'){main=miss;sub='Get ready to cast again.'}
  if(main){
   const w=phase==='lost'?678:616;
   panel(c,640-w/2,563,w,124,milk,ink,28,4);
   txt(c,main,640,606,32,phase==='bite'||phase==='lost'?'#ae4936':ink);
   txt(c,sub,640,652,23,'#74453b','center','Body')
  }
  if(phase==='reel'){
   panel(c,310,519,660,167,milk,ink,26,4);
   const warn=tension>.708;
   const title=warn?'Release! Too much tension':(touch?'Hold Action':'Hold Space')+' to reel   •   Release to rest';
   txt(c,title,640,554,28,warn?'#c53d37':ink);
   for(let j=0;j<2;j++){
    let y=599+45*j,q=j?tension:pull;
    txt(c,j?'Tension':'Reeled in',339,y,23,ink,'left');
    panel(c,465,y-13,463,24,ink,ink,12,0);
    if(j)panel(c,799,y-11,127,20,'#a44749',null,10,0);
    if(q>.012)panel(c,467,y-11,459*q,20,j?(warn?'#ff674d':sun):mint,null,10,0);
    if(j){c.fillStyle=ink;c.fillRect(796,y-18,4,34)}
   }
  }
  if(phase==='landed'){
   const {cm,price,f}=round;
   const [x,y]=project(prize.position);
   for(let i=0;i<10;i++){
    const a=i*TAU/10+t*.15,r=1+.27*cos(i*3+t*4);
    c.save();c.translate(x+166*cos(a),y+96*sin(a));c.scale(r,r);c.fillStyle=i%2?milk:sun;
    c.beginPath();c.moveTo(0,-12);c.lineTo(3,-3);c.lineTo(9,0);c.lineTo(3,3);c.lineTo(0,12);c.lineTo(-3,3);c.lineTo(-9,0);c.lineTo(-3,-3);c.fill();c.restore()
   }
   badge(640,144,318,star?'New discovery!':newRecord?'New personal best!':'Reeled it in!',sun,ink,57,29);
   panel(c,281,452,718,208,milk,ink,27,4);
   txt(c,f.name,640,499,f.name.length>22?35:41,ink);
   txt(c,f.rarity+'    •    '+cm+' cm    •    Sold for '+price+' scrip',640,548,26,'#097568');
   txt(c,f.bio,640,599,23,'#754537','center','Body');
   badge(640,656,315,button+'   Fish again',ink,sun,54,24)
  }
 }
 const portrait=fishingPhone(ctx,scene,camera,water,site,()=>({
  t,age,phase,bob,sel,fish,prize,round,star,newRecord,pull,tension,miss,data
 }))
 update(0);
 return {scene,camera,update,draw,portrait,leave:removePrize,get phase(){return phase},get tension(){return tension},get progress(){return pull}}
}
