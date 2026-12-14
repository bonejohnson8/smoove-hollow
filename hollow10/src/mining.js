// The drift is a persistent cut-away diorama.  Each dig changes one cell.
// The path to the hoist is openable with the original pick on every floor.
import * as T from 'three';
import {relics} from './relics.js';
import {ledger,ready,uncover} from './bellSong.mjs'
import {bellwater} from './bellwater.js'
import {bellBadge} from './bellBadge.js'
import {amberPocket} from './amber.js';
import {mineHud,slabHud} from './minePhone.js';

const TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const tile=2.19, cols=11, rows=7, side=(cols-1)/2;

const palettes=[
 {rock:['#63516c','#715975','#705673','#755a7c','#5a4964'],floor:'#9b6450',base:'#2b243a',glow:'#ff9533',frost:'#69fffa',trim:'#d67f42',name:'Lantern Drift'},
 {rock:['#425784','#516290','#565686','#4a5b89','#486884'],floor:'#78617d',base:'#191936',glow:'#ffad57',frost:'#64ffe6',trim:'#c86e43',name:'Glasswater Seam'},
 {rock:['#813d66','#793357','#7d456a','#813f5f','#874567'],floor:'#965653',base:'#2e162d',glow:'#ff7322',frost:'#ff84cf',trim:'#c16d4c',name:'Ember Fault'},
 {rock:['#46787d','#577b8a','#558189','#407a7f','#608593'],floor:'#597981',base:'#203141',glow:'#a4eaff',frost:'#93ffe1',trim:'#bb9996',name:'The Night Shift'}
];
const ink='#32273b',iron='#4e475a',steel='#85869f',brass='#ffcf54',wood='#9c512c';
const templates=new Map();
function unit(k,fn){if(!templates.has(k))templates.set(k,fn().toNonIndexed());return templates.get(k)}
const boxGeo=unit('box',()=>new T.BoxGeometry());
const orbGeo=new T.DodecahedronGeometry(1,0);
const shardGeo=new T.IcosahedronGeometry(1,0);

// One colored mesh per scenery cluster or rock. No draw calls per plank or gem.
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function batch(){
 const p=[],rgb=[],mat=new T.Matrix4(),rot=new T.Euler(),q=new T.Quaternion(),temp=new T.Vector3(),scale=new T.Vector3(),c=new T.Color();
 function add(geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  mat.compose(temp.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),scale.set(w,h,d));
  c.set(color);
  const u=geo.attributes.position.array;
  for(let k=0;k<u.length;k+=3){
   temp.fromArray(u,k).applyMatrix4(mat);
   p.push(temp.x,temp.y,temp.z);rgb.push(c.r,c.g,c.b)
  }
 }
 function mesh(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const m=new T.Mesh(g,paint);m.receiveShadow=true;return m
 }
 function beam(a,b,r,color,r2=r,n=8){
  const [x,y,z]=a,[u,v,w]=b;
  const diff=new T.Vector3(u-x,v-y,w-z),len=diff.length();
  if(!len)return;
  const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize()));
  const ratio=+(r2/r).toFixed(2);
  const g=unit('c'+n+'/'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n));
  add(g,(x+u)*.5,(y+v)*.5,(z+w)*.5,r,len,r,color,e.x,e.y,e.z);
 }
 return {box:(...a)=>add(boxGeo,...a),orb:(...a)=>add(orbGeo,...a),gem:(...a)=>add(shardGeo,...a),beam,mesh}
}
function crystal(b,x,y,z,s,c,dx=0,dz=0){
 const pt=[x+dx*s,y+s,z+dz*s];
 b.beam([x,y,z],pt,.226*s,c,.205*s,5);
 b.beam(pt,[x+dx*s*1.26,y+s*1.29,z+dz*s*1.26],.207*s,'#fff7d5',.007*s,5);
 b.beam([x-.11*s,y+.1*s,z+.16*s],[pt[0]-.11*s,pt[1],pt[2]+.16*s],.028*s,'#e6fff1',.024*s,4)
}
function bunch(b,x,y,z,s,c){
 crystal(b,x,y,z,s,c,-.09,.08);
 crystal(b,x+.23*s,y,z+.045*s,s*.71,c,.42,.1);
 crystal(b,x-.237*s,y,z+.125*s,s*.504,c,-.49,.157)
}
function toad(b,x,y,z,s){
 b.beam([x,y,z],[x,y+s*.42,z],.122*s,'#ffdba1',.086*s);
 b.orb(x,y+.427*s,z,.327*s,.212*s,.33*s,'#ff5340');
 for(let j=0;j<3;j++)b.gem(x+.178*s*Math.sin(2*j),y+.583*s,z+.173*s*Math.cos(2*j),.068*s,.05*s,.061*s,'#fff3cf')
}
function cartModel(){
 const b=batch();
 for(const x of [-.527,.527]) for(const z of [-.529,.529]){
  b.beam([x,.263,z*.805],[x,.263,z*1.197],.23,ink);
  b.beam([x,.263,z*1.19],[x,.263,z*1.226],.155,steel);
  b.beam([x,.263,z*1.222],[x,.263,z*1.254],.084,brass)
 }
 b.box(0,.412,0,1.6,.162,1.2,iron);
 for(let j=0;j<4;j++){
  let x=.7+j*.034,y=.565+j*.193,z=.513+j*.025;
  for(const i of [-1,1]){
   b.box(0,y,i*z,2*x,.181,.091,j%2?'#be6531':'#d17d43');
   b.box(i*x,y,0,.09,.181,2*z,wood)
  }
 }
 for(const i of [-1,1]){
  b.box(0,1.255,i*.613,1.759,.126,.129,steel);
  b.box(.813*i,1.255,0,.13,.126,1.15,steel);
  for(const j of [-1,1]){
   b.box(i*.739,.87,j*.588,.15,.911,.106,iron,j*.11,0,-i*.17);
   for(let n of [-1,1])b.gem(i*(.742+.043*n),.87+.22*n,j*(.648+.025*n),.05,.052,.033,brass)
  }
 }
 b.beam([0,.857,.642],[0,.857,.721],.296,ink);
 b.beam([0,.857,.724],[0,.857,.77],.24,'#2d8c87');
 for(const i of [-1,1])b.box(0,.857,.776,.048,.378,.034,brass,0,0,i*.784);
 return b.mesh()
}
import {txt,panel} from './ui.js';
import {actor} from './actors.js';
import {shadow,label} from './geo.js';

function wallBlock(b,x,y,z,w,h,d,col){
 // Bevels catch the shaft lights, leaving just enough space to read the grid.
 const m=Math.min(w,d,h)*.15;
 b.box(x,y,z,w,h-m*2,d-m*2,col);
 b.box(x,y,z,w-m*2,h-m*2,d,col);
 b.box(x,y,z,w-2*m,h,d-2*m,col);
 for (const s of [-1,1]){
  b.beam([x+(w/2-m)*s,y+h/2-m,z-d/2+m],[x+(w/2-m)*s,y+h/2-m,z+d/2-m],m,col,m,6);
  b.beam([x-w/2+m,y+h/2-m,z+(d/2-m)*s],[x+w/2-m,y+h/2-m,z+(d/2-m)*s],m,col,m,6);
  for(const q of [-1,1]){
   b.beam([x+s*(w/2-m),y-h/2+m,z+q*(d/2-m)],[x+s*(w/2-m),y+h/2-m,z+q*(d/2-m)],m,col,m,6);
   b.orb(x+s*(w/2-m),y+h/2-m,z+q*(d/2-m),m,m,m,col)
  }
 }
}
function veins(depth){
 const rng=random(9300+depth*571),map=[];
 let stripe=side;
 for(let j=0;j<rows;j++){
  if(j)stripe=clamp(stripe+Math.floor(rng()*3)-1,2,cols-3);
  for(let i=0;i<cols;i++){
   let vein=i===stripe||i===stripe+1||i===stripe-1;
   let k=vein||rng()<.44?'coal':'stone';
   if(j>=2&&rng()<.061)k='gem';
   const hp=1+(k==='gem'?3:k==='coal'?1:0)+Math.min(2,depth>>1);
   map.push({k,hp,id:j*cols+i,x:(i-side)*tile,z:-j*tile,variant:Math.floor(5*rng())})
  }
 }
 // A visible, reliable strike of crystal a short detour from the central shaft.
 for(const j of [side-3,side+3+cols*2,cols*5+side-1]){
  map[j].k='gem';map[j].hp=4+Math.min(2,depth>>1)
 }
 // Keep the original floor seed and cell ids, so an existing half-cut drift
 // stays intact. The glittering side branches reward deliberate detours.
 const layer=depth%4,base=layer*3,dir=(depth+Math.floor(depth/4))%2?-1:1;
 const embed=(row,offset,id)=>{map[row*cols+side+offset].specimen=id};
 if(layer!==3){
  embed(1,0,base);embed(4,0,base+1);embed(2,2*dir,base+2);
  if(depth>=4)embed(5,-3*dir,9+layer)
 }
 return map
}
// Each piece is projected from a small inclined plinth set into the rock.
// The fossilliferous beds have readable creature silhouettes from above.
function specimenModel(id){
 const b=batch(),color=relics[id].color;
 const shade=new T.Color(color).multiplyScalar(.48),pale=new T.Color(color).lerp(new T.Color('#fffde4'),.55)
 if(id===11){
  b.beam([0,-.081,0],[0,.059,0],.548,shade,.531,16);
  b.beam([0,.04,0],[0,.137,0],.508,color,.505,16);
  b.beam([0,.137,0],[0,.149,0],.438,'#fff9d9',.43,16);
  for(let i=0;i<12;i++)b.box(.367*Math.sin(i*TAU/12),.16,.367*Math.cos(i*TAU/12),.034,.014,.059,ink,0,i*TAU/12)
  b.box(-.098,.191,-.088,.275,.043,.048,ink,0,-.716);
  b.box(.058,.19,-.132,.059,.044,.289,ink,0,-.4);
  b.gem(0,.215,0,.06,.07,.06,color);
  b.beam([0,0,-.505],[0,0,-.696],.127,color);
  b.gem(0,0,-.735,.145,.083,.06,pale)
 }else if(id===2){
  // Trilobite
  b.orb(0,.126,-.309,.407,.141,.289,color);
  for(const i of [-1,1])b.gem(i*.215,.243,-.331,.069,.065,.083,ink)
  for(let k=0;k<7;k++){
   let x=.413-.041*k,z=k*.136-.111;
   b.orb(0,.083,z,x,.149,.107,k%2?pale:color);
   b.orb(0,.163,z,x*.33,.122,.083,color)
  }
 }else if(id===5){
  b.beam([-.167,.119,.683],[.174,.137,-.636],.041,pale,.031);
  for(let i=-1;i<=1;i+=2)for(let k=0;k<6;k++){
   let x=-.105+k*.056,z=.432-.185*k,width=.452-.041*k
   b.gem(x+i*width*.49,.112,z-.083,width*.612,.091,.129,k%2?color:pale,0,i*.566)
  }
 }else if(id===8){
  b.orb(0,0,0,.576,.141,.57,shade);
  let last=null;
  for(let k=0;k<37;k++){
   let a=k*TAU/16,r=.541-k*.0146,v=[Math.sin(a)*r,.189,Math.cos(a)*r];
   if(last)b.beam(last,v,.123-.0028*k,k%2?color:pale);
   last=v
  }
 }else if(id===9||id===10){
  b.gem(0,.142,0,.582,.415,.572,color,.172,1.25)
  b.gem(-.069,.43,.115,.343,.091,.287,pale);
  for(let k=0;k<6;k++){
   const a=k*1.047;
   b.gem(Math.sin(a)*.457,.224,Math.cos(a)*.447,.132,.13,.113,id===9?'#ffcf48':'#daffff')
  }
 }else if(id%3===1){
  // A broken geode with a dark hollow and an inward-facing crown.
  for(let k=0;k<10;k++){
   const a=TAU*k/10,x=Math.sin(a),z=Math.cos(a),h=.33+.093*Math.cos(k*2.332);
   b.gem(.521*x,.053,.521*z,.237,.164,.208,shade)
   b.beam([.519*x,.076,.519*z],[.419*x,h,.419*z],.163,color,.046,5)
   b.gem(.426*x,h,.426*z,.075,.09,.082,pale)
  }
  b.gem(.023,.029,0,.282,.158,.259,color)
 }else if(id===0){
  // Pyrite grows in cubes.
  for(let i=0;i<5;i++){
   const a=TAU*i/5,h=i===2?.494:.361
   b.box(Math.sin(a)*.397,.126,Math.cos(a)*.392,h,h,h,i%2?color:shade,.253,i,-.236)
  }
  b.box(.021,.327,.034,.55,.549,.553,color,.277,.718,-.327)
  b.box(-.213,.519,.227,.253,.248,.218,pale,.363,.47,.2)
 }else bunch(b,0,.037,.112,.789,color)
 return b.mesh()
}
function tileModel(theme,k,n,id){
 const b=batch(),rng=random(557+n*333);
 const h=1.04+rng()*.23;
 b.box(0,.53,0,2.13,1.057,2.13,theme.base);
 wallBlock(b,0,h/2+.062,0,2.117,h,2.117,theme.rock[n]);
 const y=h+.051;
 for(let i=0;i<4;i++){
  let x=(rng()-.5)*1.36,z=(rng()-.5)*1.43;
  b.gem(x,y,z,.27,.123,.19,theme.rock[(n+3)%5],0,rng()*5);
  b.gem(x,h*.57,1.049,.176,.127,.059,theme.base,0,0,rng()*.5)
 }
 if(id!=null){
  const tint=relics[id].color;
  b.orb(0,y+.074,0,.928,.178,.873,tint);
  b.orb(0,y+.141,0,.856,.149,.806,ink)
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   b.gem(Math.sin(a)*.839,y+.142,Math.cos(a)*.824,.073,.093,.083,i%2?tint:'#fff4ce')
  }
  const bed=b.mesh(),find=specimenModel(id)
  find.position.set(0,y+.293,0);find.rotation.x=.189;bed.add(find);return bed
 }
 if(k==='coal'){
  for(let j=0;j<4;j++){
   let x=(j-1.5)*.38,z=(rng()-.5)*.54;
   const r=j===1?.526:.32+rng()*.134;
   b.orb(x,y+.058,z,r,r*.84,r,['#2d2940','#1f2335','#383451','#26283b'][j],.02,rng()*.44);
   b.gem(x-.077,y+r*.734,z+.049,r*.491,.055,r*.32,['#606087','#898ab7'][j%2],0,.23)
  }
  b.gem(.373,y,.528,.29,.194,.294,'#26273a');
  b.gem(.33,y+.133,.5,.114,.066,.115,'#8888aa')
 }
 if(k==='gem')bunch(b,-.114,y,-.056,.842,theme.frost);
 return b.mesh()
}
function timber(b,x,z,sign,theme){
 b.box(x,1.889,z,.568,3.89,.554,wood);
 b.box(x-sign*.24,1.877,z,.066,3.834,.55,'#ce8048');
 b.box(x,3.843,z,1.426,.464,.668,theme.trim);
 b.box(x-sign*.52,3.496,z,.33,1.722,.341,'#c56f42',0,0,.765*sign);
 for(let y of [.34,2.52]){
  b.box(x,y,z,.656,.307,.654,iron);
  b.box(x,y+.122,z,.673,.042,.661,steel);
  b.gem(x,y,z+.335,.09,.087,.052,brass);
  b.gem(x-sign*.337,y,z,.052,.087,.09,brass)
 }
}
function halo(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,1,64,64,64);
 gr.addColorStop(0,'#fff');gr.addColorStop(.23,'#ffffff97');gr.addColorStop(.49,'#ffffff3c');gr.addColorStop(1,'#ffffff00');
 g.fillStyle=gr;g.fillRect(0,0,128,128);
 return new T.CanvasTexture(c)
}
function lamp(b,x,y,z){
 b.beam([x,y+.397,z],[x,y+.737,z],.05,ink);
 b.beam([x,y+.277,z],[x,y+.419,z],.274,iron,.108);
 b.beam([x,y-.271,z],[x,y+.294,z],.211,'#ffce52',.217);
 b.beam([x,y-.332,z],[x,y-.251,z],.22,iron,.27);
 for(let i of [-1,1])b.beam([x+.209*i,y-.26,z],[x+.209*i,y+.28,z],.028,ink)
}
function ghostTown(b){
 // A model of the village, carved into rock before the company was founded.
 for(let j of [-2,-1,1,2]){
  let x=j*4.31,z=Math.abs(j)===2?-8.41:-11.14;
  b.box(x,1.628,z,3.52,3.29,3.57,'#9cc0c3');
  for(const s of [-1,1]){
   b.box(x+s*.983,3.805,z,2.63,.295,4.33,'#426f78',0,0,-s*.613);
   b.box(x+s*.981,3.764,z+2.16,2.701,.171,.194,'#bce1d5',0,0,-s*.613);
   b.box(x+s*1.127,1.658,z+1.802,.842,1.182,.12,'#4b6972');
   b.box(x+s*1.127,1.658,z+1.883,.73,1.018,.11,'#e4ffca');
   b.box(x+s*1.127,1.658,z+1.97,.05,1.18,.063,'#675773');
   b.box(x+s*1.127,1.658,z+1.971,.835,.048,.066,'#675773')
  }
  for(let n=0;n<10;n++)b.box(x,3.254+n*.137,z,3.49-n*.362,.157,3.52,'#badace');
  b.box(x,1.11,z+1.814,1.072,2.23,.123,'#466b77');
  b.gem(x+.333,1.08,z+1.908,.085,.085,.087,brass)
 }
 for(let j of [-1,1]){
  for(let n=0;n<4;n++){
   const x=j*(n===0?1.752:n===1?4.711:n===2?7.1:10.45),z=(n===0?-9.4:-4.488+n*.526);
   b.beam([x,0,z],[x,1.165,z],.233,iron,.16);
   for(let k=0;k<3;k++)b.beam([x,.797+.644*k,z],[x,2.283+.719*k,z],1.254-k*.178,['#3a7a7d','#478483','#61a090'][k],.01,7)
  }
 }
 for(let j=0;j<7;j++)b.box(0,.055,-2.32*j,2.268,.073,2.187,'#92aea2')
}
function cavern(scene,theme,mirror){
 const b=batch(),rng=random(47312),glows=[],signature=halo();
 function shine(x,y,z,size=3.41,color=theme.glow,opacity=.68){
  const s=new T.Sprite(new T.SpriteMaterial({map:signature,color,blending:T.AdditiveBlending,depthWrite:false,opacity}));
  s.scale.set(size,size,1);s.position.set(x,y,z);scene.add(s);glows.push(s)
 }
 b.box(0,-.362,-6,52,.719,54,theme.floor);
 for(let j=0;j<231;j++){
  const x=(rng()-.5)*24,z=rng()*24-17;
  b.gem(x,.018,z,.18+rng()*.348,.017,.076+rng()*.123,
  mirror?['#637e8e','#547782','#849b8a'][j%3]:['#925953','#583f4b','#ad7661'][j%3],0,rng()*2)
 }
 for(let side of [-1,1]){
  const x=side*12.47;
  for(let j=0;j<72;j++){
   const z=11-rng()*35;
   b.gem(side*(14.83+rng()*2),(.43+rng()*2.59),z,2.2+rng()*2.471,2.71+rng()*2.49,2.29+rng(),theme.rock[j%5],rng()*.91,0,rng()*.5);
   b.gem(x+rng()-.5,.32,z,.62,.588,.63,theme.base)
  }
  for(let j=0;j<6;j++){
   let z=6.75-4.471*j;
   timber(b,x,z,side,theme);
   b.box(x,4.222,z-.88,.373,.382,5.343,wood);
   lamp(b,x-side*.775,2.868,z+.407);
   shine(x-side*.775,2.868,z+.697);
   if(j%2)bunch(b,x-side*.25,.42,z+1.4,1.311,theme.frost);
   else{toad(b,x-side*.57,.25,z-.867,.93);toad(b,x-side*1.209,.143,z-.82,.707)}
  }
  // Additional portal lamps by the first cut and the bottom of the lift.
  const a=side*2.574;
  timber(b,a,-17.889,side,theme);
  lamp(b,a*.83,2.762,-17.55);shine(a*.83,2.81,-17.21);
  b.box(a*.45,3.9,-17.849,3.157,.374,.43,theme.trim);
  for(let j=0;j<21;j++){
   b.gem((j-10)*1.7,1+rng()*3,-21.76+rng(),2.547,3.245,2.604,theme.rock[j%5],rng(),0,rng()-.5);
   b.gem((j-10)*1.88,.18,9.273+rng()*3,2.423,1.182,2.51,theme.rock[(j+3)%5]);
  }
 }
 b.box(0,1.527,-17.99,4.735,3.668,.598,theme.base);
 b.box(0,1.477,-17.57,3.717,3.389,.635,'#161326');
 // Brass hoist rails, paired chevrons and the illuminated lower sill.
 for(let d of [-1,1]){
  for(let i=0;i<3;i++)b.box(d*(1.655-i*.115),1.584,-17.215,.072,3.118,.075,[steel,iron,brass][i])
  for(let i=0;i<3;i++)b.box(d*.264,1.087+i*.511,-17.208,.728,.135,.059,i===0?'#fff2aa':brass,0,0,d*.681)
 }
 b.box(0,.259,-17.188,2.824,.047,.133,theme.frost)
 b.box(0,3.543,-17.403,3.624,.67,.195,ink);
 b.box(0,3.953,-17.381,3.723,.092,.237,brass);
 for(let n=0;n<5;n++)b.box(0,.052,-17.009+n*.505,3.262,.145,.476,wood);
 for(let i of [-1,1])b.box(i*.751,.119,-16.1,.13,.102,2.676,steel);
 shine(0,1.529,-17.11,3.304,theme.frost,.315);
 for(let i of [-1,1]){
  let a=i*1.54;
  b.box(a,.211,-16.111,.097,.33,2.661,brass);
  for(let j=0;j<3;j++)b.box(a,.329,-15.183-.924*j,.113,.139,.43,ink);
 }
 // Cart rails pass to the left of the open staging area.
 for(let i=0;i<12;i++)b.box(-12+i*.871,.021,2.953,.275,.114,1.552,wood);
 for(let i of [-1,1])b.box(-7.398,.108,2.953+i*.535,10.119,.085,.122,steel);
 b.box(-2.45,.157,2.953,.32,.346,1.662,iron);
 for(let i of [-1,1]){
  const x=i*7.996;
  timber(b,x,4.257,i,theme);
  lamp(b,x-i*.936,2.833,4.48);shine(x-i*.936,2.877,4.77);
  bunch(b,x+i*.16,.17,5.256,1.43,theme.frost);
  for(let j=0;j<24;j++)b.gem(x+i*(rng()*3),.143+rng()*.532,4.45+rng()*2,.24+rng()*.44,.509,.45,theme.base,.211,j*.5);
  toad(b,x-i*.737,.147,5.37,.81);
  toad(b,x-i*1.291,.089,5.489,.57)
 }
 if(mirror)ghostTown(b);
 scene.add(b.mesh());
 label(scene,mirror?'DEEPER':'LIFT',0,3.529,-17.281,2.66,.603,'#fff4cd');
 return glows
}
// Side drifts are stamped onto the seeded ore bed without moving any of its
// cell ids. The clearings avoid every exhibit and the three fixed gem seams.
// Each pair is [column relative to the central shaft, row from the entrance].
const drifts=[
 {name:'Glowcap grotto',cells:[[3,1],[4,1],[5,1],[4,2],[5,2],[4,3]]},
 {name:'Blue run',cells:[[-3,3],[-3,2],[-4,1],[-4,2],[-4,3],[-5,3],[-5,4],[-4,4],[-4,5],[-4,6]]},
 {name:'Cinder works',cells:[[4,4],[4,1],[4,2],[4,3],[3,4],[5,4],[5,5],[5,6],[4,5]]}
]
const canary={name:'Canary nest',cells:[[4,3],[4,2],[5,2],[5,3],[3,3],[4,4]]}
const moon='#b9faff',rose='#e9aaff'
function light(parent,map,x,y,z,color,scale,opacity=.72){
 const m=new T.Sprite(new T.SpriteMaterial({map,color,opacity,blending:T.AdditiveBlending,depthWrite:false}))
 m.scale.set(scale,scale,1);m.position.set(x,y,z);parent.add(m);return m
}
function glowcap(b,x,z,h,tint){
 b.beam([x,.02,z],[x,h*.74,z],h*.163,'#ffe6c2',h*.112)
 b.orb(x,h*.646,z,h*.411,h*.097,h*.413,'#f7fad5')
 b.orb(x,h*.77,z,h*.451,h*.245,h*.451,tint)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  b.orb(x+.308*h*Math.sin(a),h*.906,z+.31*h*Math.cos(a),.066*h,.049*h,.069*h,moon)
 }
}
// A tiny winding cascade, a fluorescent mushroom grove and a belt above
// an ember trench. The stepping stones and sleepers are safe to walk on.
function dressDrift(b,tiles,kind,dir,map,stage){
 const stream=kind===1,belt=kind===2,forest=kind===0
 const rng=random(9181+kind)
 const motion=batch()
 for(const t of tiles){
  const {x,z}=t
  if(forest||kind===3){
   const color=forest?'#366461':'#705363'
   b.box(x,.015,z,tile+.003,.067,tile+.002,color)
   for(let i=0;i<11;i++)b.gem(x+rng()*1.9-.95,.049,z+rng()*1.9-.95,.24,.066,.176,i%2?(forest?'#51827d':'#986658'):'#967897',0,rng()*3)
   if(t===tiles[0])continue
   let h=.9+rng()*.86
   glowcap(b,x+.27*dir,z-.33,h,forest?'#44dbbe':'#ffc463')
   glowcap(b,x-.41*dir,z+.03,h*.63,forest?'#eb7da7':'#ef9982')
   glowcap(b,x+.28*dir,z+.27,h*.44,'#73ceff')
   light(stage,map,x+.244*dir,h*.82,z-.04,forest?'#34edda':'#ffaf60',2.31,.4)
   for(let j=0;j<5;j++)motion.gem(x+rng()*1.94-.97,rng()*1.69+.22,z+rng()*1.79-.89,.039,.078,.044,j%2?'#fff5a1':moon)
  }else if(stream){
   b.box(x,.006,z,tile+.001,.069,tile+.001,'#2187ab')
   b.orb(x,.042,z,1.21,.017,1.144,'#33bfd5')
   for(let i=0;i<6;i++)motion.box(x+rng()*1.48-.74,.098,z+rng()*1.69-.84,.1+rng()*.426,.02,.05,i%2?'#a6e9ff':'#5fdef5')
   for(let j=0;j<3;j++){
    const a=j*2.096+rng()*.4
    b.orb(x+Math.cos(a)*.481,.058,z+Math.sin(a)*.52,.39,.126,.35,j%2?'#798ab9':'#6088b2')
   }
  }else{
   b.box(x,.018,z,tile,.06,tile,'#ba3829')
   for(let i=0;i<8;i++){
    const u=x+(i%2?-1:1)*(.651+rng()*.3)
    b.orb(u,.069,z+rng()*1.8-.9,.181,.042,.35,i%3?'#ffac40':'#ff6f22')
    motion.gem(u,rng()*.95+.235,z+rng()*1.83-.91,.032,.076,.038,'#ffd36a')
   }
   for(const j of [-1,1])b.box(x+j*.589,.102,z,.144,.181,tile,steel)
   for(let j=-2;j<=2;j++)b.box(x,.126,z+j*tile/5,1.18,.09,.38,j%2?iron:ink)
   for(const j of [-1,1])b.box(x+j*.139,.181,z,.36,.035,.09,brass,0,-j*.65)
  }
 }
 if(stream){
  const {x,z}=tiles[tiles.length-1]
  for(let i=-3;i<=3;i++){
   b.box(x+.235*i,1.395,z-.66,.242,2.81,.22,['#9cfaff','#49aae4','#7ddfff'][Math.abs(i)%3])
   b.orb(x+.244*i,.248,z-.492,.332,.36,.287,'#ddffff')
   b.gem(x+.238*i,2.82,z-.7,.366,.38,.511,'#456194')
  }
  light(stage,map,x,1.19,z-.26,'#47daff',4.17,.53)
 }
 let wheel
 if(belt){
  const q=batch(),{x,z}=tiles[7]
  q.beam([0,0,-.19],[0,0,.12],.847,iron,.847,16)
  q.beam([0,0,.12],[0,0,.17],.699,'#cf6344',.699,16)
  for(let i=0;i<12;i++){
   const a=i*TAU/12
   q.box(Math.sin(a)*.852,Math.cos(a)*.852,0,.235,.301,.28,steel,0,0,-a)
   if(i%2)q.box(Math.sin(a)*.381,Math.cos(a)*.381,.2,.17,.592,.11,brass,0,0,-a)
  }
  q.beam([0,0,.183],[0,0,.366],.253,iron)
  wheel=q.mesh();wheel.position.set(x,1.11,z);stage.add(wheel)
  light(stage,map,x,.65,z-.254,'#ff8c27',4,.49)
 }
 const shine=motion.mesh();stage.add(shine)
 return t=>{
  if(wheel)wheel.rotation.z=t*1.23
  if(stream)shine.position.z=.14*Math.sin(2.3*t)
  else{shine.position.y=.17*Math.sin(t*2);shine.position.x=.097*Math.sin(3.32*t)}
 }
}
function canaryModel(){
 const b=batch()
 b.orb(0,0,0,.398,.369,.326,'#ffb72c')
 b.orb(0,-.081,.147,.292,.246,.233,'#fff6cc')
 b.orb(0,.26,.055,.342,.28,.309,brass)
 b.gem(.083,.53,.077,.076,.161,.053,'#f4a127',0,0,.53)
 for(const j of [-1,1]){
  b.gem(j*.37,.007,0,.213,.123,.247,'#ef8430',0,0,j*.38)
  b.orb(j*.145,.288,.327,.044,.066,.049,ink)
 }
 b.gem(0,.206,.401,.116,.087,.13,'#f6811e')
 return b.mesh()
}
function moonModel(stage,x,z,map,bonus){
 const cradle=batch()
 cradle.orb(x,.196,z,.895,.29,.879,'#392f52')
 for(let i=0;i<9;i++){
  const a=i*TAU/9
  cradle.gem(x+.604*Math.sin(a),.33,z+.601*Math.cos(a),.241,.356,.237,i%3?'#8267ac':'#d7abfc',.254,a)
 }
 stage.add(cradle.mesh())
 const b=batch()
 b.gem(0,0,0,.617,.812,.617,'#aa85ff')
 b.gem(-.091,.168,.099,.478,.624,.497,moon)
 b.gem(0,.498,0,.312,.336,.272,'#fffbe4')
 // A gold orbit around the suspended opal.
 for(let i=0;i<20;i++){
  const pt=j=>[.793*Math.sin(j*TAU/20),.285*Math.cos(j*TAU/20),.719*Math.cos(j*TAU/20)]
  b.beam(pt(i),pt(i+1),.031,brass,.031,4)
  if(i%5===0)b.gem(...pt(i),.074,.116,.077,'#fff1a6')
 }
 const opal=b.mesh()
 opal.position.set(x,1.27,z);stage.add(opal)
 const glow=light(opal,map,0,0,.13,'#9dfaff',3.35)
 const bird=bonus?canaryModel():null
 if(bird){stage.add(bird);bird.position.set(x-.93,1.91,z-.28)}
 return (t,strikes)=>{
  opal.visible=strikes<3
  opal.position.y=1.21+.106*Math.sin(t*3)
  opal.rotation.y=t*(1.01+strikes*.53)
  glow.material.opacity=.74+.153*Math.sin(t*4.222)
  if(bird){bird.visible=opal.visible;bird.position.y=1.963+.115*Math.sin(t*6);bird.rotation.y=.64*Math.sin(t*3.1)}
 }
}
const gate={k:'district',x:5.73,z:-1.89}
function lowerGate(stage,map){
 const b=batch(),{x,z}=gate
 b.box(x,1.39,z,4.08,2.85,.569,'#1b1632')
 for(let i=0;i<5;i++)b.box(x,.058,z+.45+.409*i,3.5,.136,.369,i%2?'#795071':'#826180')
 for(const j of [-1,1]){
  b.box(x+j*1.916,1.34,z,.51,2.713,.8,'#516079')
  b.box(x+j*1.655,1.362,z+.398,.08,2.574,.119,moon)
  b.box(x+j*.76,.148,z+1.37,.098,.093,2.349,brass)
  b.box(x+j*.251,.14,z+1.766,.635,.05,.14,moon,0,-j*.66)
  bunch(b,x+j*2.032,.035,z+.753,1.172,moon)
  light(stage,map,x+j*1.641,1.235,z+.572,'#6fcfff',2.87,.68)
 }
 b.box(x,2.821,z+.123,4.932,.994,.617,'#ecb860')
 b.box(x,2.821,z+.429,4.752,.817,.077,'#402841')
 stage.add(b.mesh())
 label(stage,'LOWER SMOOVE',x,2.944,z+.637,4.465,.735,'#acfff6').rotation.x=-.318
 light(stage,map,x,.328,z+.46,'#ad86ff',4,.5)
}

function rig(forged){
 const b=batch();
 b.beam([0,-.26,0],[0,1.27,0],.061,'#c47432',.079);
 b.beam([0,-.265,0],[0,-.127,0],.077,wood);
 b.box(0,1.161,0,.222,.249,.327,forged?brass:iron);
 for(const s of [-1,1]){
  b.beam([0,1.19,.103*s],[0,1.092,.476*s],.123,forged?'#328fdd':steel,.084,6);
  b.beam([0,1.093,.476*s],[0,.897,.754*s],forged?.143:.086,forged?moon:'#d8dbe6',.005,6);
  if(forged)b.gem(0,1.121,.474*s,.113,.171,.13,'#57e4ff');
  b.gem(.117*s,1.159,0,.025,.05,.05,brass);
 }
 return b.mesh()
}
function cursor(){
 const b=batch();
 for(const x of [-1,1])for(const z of [-1,1]){
  b.box(x*.798,0,z*.988,.45,.086,.091,'#ffdf48');
  b.box(x*.988,0,z*.798,.091,.086,.45,'#ffdf48');
  b.orb(x*.987,0,z*.988,.077,.077,.077,'#fffacf');
 }
 return b.mesh()
}
// A traveling projectionist and his brass focus puzzle. This stand lives south
// of the ingress path on every gallery, leaving mineral cells and save IDs alone.
const booth={k:'lens',x:4.33,z:4.52}
// Flick comes from the 1886 picture house. His pillbox hat and buttoned
// vest match the velvet drape, and he has a jeweler's glass in one eye.
function projectionist(){
 const rat=actor('rat')
 const head=rat.parts.head,base=batch(),face=batch(),eyes=batch()
 head.clear()
 const fur='#ae7459',blush='#ff9388',warm='#ffdab0',coat='#811336'
 face.orb(0,0,0,.318,.291,.278,fur)
 for(const d of [-1,1]){
  face.orb(.299*d,.145,-.019,.167,.164,.103,fur)
  face.orb(.317*d,.147,.043,.135,.131,.075,'#fcc6a3')
  face.orb(.317*d,.147,.058,.089,.095,.072,blush)
  face.orb(.189*d,-.061,.225,.073,.035,.032,'#ff7669')
  face.orb(.068*d,-.124,.278,.098,.065,.068,warm)
  face.box(.021*d,-.172,.304,.039,.065,.038,'#fff8df')
  face.orb(.144*d,.078,.247,.049,.014,.022,'#753e32',0,0,-d*.11)
  eyes.orb(.138*d,.003,.255,.046,.062,.034,'#2c1322')
  eyes.orb(.138*d-.014,.029,.283,.015,.018,.011,'#fffefa')
  for(let j=-1;j<=1;j++){
   face.beam([.184*d,-.12+j*.009,.242],[d*(.387-.044*Math.abs(j)),-.116+j*.064,.291],.0054,'#472937',.002,5)
  }
  base.orb(.131*d,.314,.119,.061,.189,.076,coat,0,0,-d*.211)
  base.gem(.068*d,.396,.217,.092,.072,.045,'#f0413f',0,0,d*.154)
  base.beam([d*.14,.328,.136],[d*.027,.239,.186],.016,brass)
 }
 base.orb(0,.394,.231,.044,.043,.032,brass)
 base.orb(0,.225,.188,.021,.021,.021,brass)
 face.orb(0,-.079,.333,.054,.041,.039,'#f76a78')
 face.orb(-.019,-.062,.363,.012,.008,.009,'#ffeacb')
 for(let j=0;j<19;j++){
  const pt=i=>[.141+.093*Math.cos(i*TAU/19),.005+.095*Math.sin(i*TAU/19),.301]
  face.beam(pt(j),pt(j+1),.012,brass)
 }
 for(let j=0;j<6;j++)face.orb(.224-.005*j,-.022-j*.016,.295,.008,.012,.008,brass)
 face.beam([0,.164,.003],[0,.203,.003],.319,'#4f182e',.301,20)
 face.beam([0,.189,.003],[0,.346,.003],.274,coat,.255,20)
 face.beam([0,.202,.003],[0,.236,.003],.283,brass,.282,20)
 face.beam([0,.335,.003],[0,.359,.003],.268,brass,.268,20)
 face.beam([0,.354,.003],[0,.367,.003],.251,'#d32a43',.243,20)
 face.beam([0,.269,.259],[0,.269,.308],.068,'#5e1528',.061,12)
 face.gem(0,.27,.316,.038,.068,.016,brass)
 face.beam([0,.37,0],[-.266,.388,.049],.009,brass)
 face.beam([-.266,.388,.049],[-.319,.237,.042],.02,'#ffbd38',.044)
 face.orb(0,.365,0,.043,.025,.044,brass)
 const lids=eyes.mesh();head.add(face.mesh(),lids);rat.parts.body.add(base.mesh())
 rat.blink=t=>{lids.scale.y=.084+.916*clamp(Math.abs((t+.57)%4-.2)*14,0,1)}
 return rat
}
function flicksBooth(parent,map){
 const root=new T.Group()
 parent.add(root)
 const rat=projectionist()
 root.add(rat)
 const base=batch(),blue='#28526a',ruby='#b6324a'
 base.box(4.33,.041,4.58,3.28,.06,1.61,'#462243')
 base.box(4.33,.08,4.58,3.17,.046,1.53,ruby)
 for(const d of [-1,1]){
  base.box(4.33,.11,4.58+d*.716,3.06,.03,.047,brass)
  for(let j=0;j<12;j++)base.box(4.33+d*1.672,.061,3.946+j*.116,.159,.057,.06,brass)
 }
 // Wooden projector case with metal corners.
 base.box(5.013,.378,4.548,1.255,.55,.857,wood)
 base.box(5.013,.632,4.548,1.317,.166,.959,'#d37843')
 for(const d of [-1,1]){
  base.box(5.013+d*.397,.42,4.526,.098,.624,1.014,iron)
  base.gem(5.013+d*.397,.378,5.055,.067,.064,.054,brass)
 }
 base.box(5.013,.495,5.059,.226,.182,.071,brass)
 root.add(base.mesh())
 shadow(root,3.46,4.58,1,.78,.57,.127)
 const holder=new T.Group()
 root.add(holder)
 holder.rotation.x=-.762
 const bezel=batch()
 const disc=(b,r,z,color,h=.04)=>b.beam([0,0,z],[0,0,z+h],r,color,r,48)
 disc(bezel,1.04,-.252,ink,.282)
 disc(bezel,1.005,.026,'#d67e36',.055)
 disc(bezel,.964,.081,'#ffcc56',.025)
 disc(bezel,.886,.108,ink)
 for(let j=0;j<32;j++){
  let a=j*TAU/32
  bezel.box(.935*Math.sin(a),.935*Math.cos(a),.112,.022,j%4?.044:.097,.021,wood,0,0,-a)
  if(j%2===0)bezel.box(1.065*Math.sin(a),1.065*Math.cos(a),-.089,.138,.125,.146,brass,0,0,-a)
 }
 // Fixed target is always at twelve o'clock.
 bezel.gem(0,1.13,.129,.064,.112,.08,'#fffbdd')
 bezel.gem(0,1.13,.128,.11,.052,.068,'#fffbdd')
 holder.add(bezel.mesh())
 const glass=batch()
 glass.orb(0,0,0,.36,.36,.133,'#2284ba')
 glass.orb(0,0,.11,.257,.257,.051,'#3ac9da')
 glass.orb(-.095,.111,.158,.079,.051,.022,'#fafffd',0,0,.53)
 glass.orb(-.177,.017,.15,.029,.029,.017,'#fffdd1')
 const center=glass.mesh()
 center.position.z=.55
 holder.add(center)
 const halo=light(holder,map,0,0,.785,'#9cffff',1.94,.161)
 const r=[.839,.624,.421],dyes=['#ffb738','#4fe9d4','#ff8bba']
 const rings=r.map((radius,i)=>{
  const b=batch()
  disc(b,radius,.001,blue)
  disc(b,radius-.031,.042,'#312947')
  for(let j=1;j<8;j++){
   const a=j*TAU/8,q=radius-.081
   b.box(q*Math.sin(a),q*Math.cos(a),.079,.016,.077,.041,steel,0,0,-a)
  }
  b.gem(0,radius-.085,.108,.106,.123,.077,dyes[i])
  b.gem(0,radius-.069,.17,.04,.049,.02,'#fffddf')
  const sign=b.mesh()
  sign.position.z=.148+.123*i
  holder.add(sign)
  return sign
 })
 const spells=rings.map((g,j)=>light(g,map,0,r[j]-.069,.157,dyes[j],.572))
 const flare=light(holder,map,0,1.127,.208,'#ffd95e',.609,.78)
 const star=batch()
 for(let j=0;j<4;j++){
  const a=j*TAU/4
  star.gem(.144*Math.sin(a),.144*Math.cos(a),.707,.073,.172,.042,'#fff4ad',0,0,-a)
 }
 const spark=star.mesh();holder.add(spark)
 const angles=[-2,1,3]
 let turn=0,step=-1,miss=0,age=0
 function move(direction){
  turn+=direction
  miss=0
 }
 function lock(){
  if(step===-1){step=0;return true}
  if(step===3)return false
  if((angles[step]+turn)%8){miss=.89;return false}
  angles[step]=0;turn=0
  step++;miss=0;age=0
  return true
 }
 function update(dt,t){
  age+=dt;miss=Math.max(0,miss-dt)
  const active=step>=0,win=step===3
  let s=active?clamp(age*3.6,0,1):0
  if(step>0)s=1
  root.visible=true
  rat.scale.setScalar(1.15+s*.573)
  rat.position.set(3.487-.384*s,.145+(win?.443*Math.max(0,Math.sin(age*7.47)):0),4.585)
  rat.rotation.y=.173+.076*Math.cos(t*3.055)
  rat.rotation.x=-.271*s
  rat.tick(t*1.56,active?.289:.041)
  rat.blink(t)
  holder.scale.setScalar(.541+.393*s)
  holder.position.set(5.014+.319*s,
   1.496+.112*s+.057*Math.sin(t*3.7)+(win?.094*Math.sin(age*5):0),4.583)
  holder.rotation.z=miss?.045*Math.sin(miss*37):0
  halo.material.opacity=(win?.62:.081)+.047*Math.sin(t*4)
  flare.material.opacity=.633+.225*Math.cos(t*6)
  spark.visible=win
  for(let j=0;j<3;j++){
   let q=rings[j],a=-(angles[j]+(step===j?turn:0))*TAU/8
   let d=a-q.rotation.z
   q.rotation.z+=Math.atan2(Math.sin(d),Math.cos(d))*(dt?1-Math.exp(-dt*22):1)
   spells[j].material.opacity=j===step?.71+.179*Math.cos(t*7):j<step?.424:.081
   q.position.z=.148+.123*j+(step===j?.043*Math.max(0,Math.sin(t*7)):0)
  }
 }
 return {root,move,lock,update,dyes,get angles(){return rings.map(g=>-g.rotation.z)},get step(){return step},get miss(){return miss},get ok(){return step<3&&step>=0&&(angles[step]+turn)%8===0}}
}
function lensHud(c,ctx,b,click){
 const cream='#fff3cc',yellow='#ffd764',sea='#7ce5c6',bg='#39243b',win=b.step===3
 panel(c,275,25,730,77,bg,yellow,22,3)
 txt(c,win?'The lost cinema lens':'Flick    •    Projectionist, 1886',640,64,34,yellow)
 panel(c,252,552,776,144,bg,win?sea:'#e8a563',25,4)
 ctx.button?.(650,120,376,379,()=>click('Space'))
 ctx.button?.(252,552,776,144,()=>click('Space'))
 if(win){
  txt(c,'“Gus said he needed it by Friday.  What year is it?”',640,585,26,cream)
  txt(c,'Lens saved   •   Take it to Gus in Sunset Square',640,625,25,sea)
  txt(c,ctx.touch?'Tap A to continue':'Space   Continue      •      Esc   Back to town',640,666,21,yellow,'center','Body')
 }else{
  for(const side of [-1,1]){
   const x=838+side*232,y=309,key=side<0?'KeyA':'KeyD'
   const hover=ctx.button?.(x-33,y-33,66,66,()=>click(key))
   panel(c,x-27,y-27,54,54,hover?yellow:bg,yellow,27,3)
   c.beginPath();c.moveTo(x-side*4,y-12);c.lineTo(x+side*7,y);c.lineTo(x-side*4,y+12)
   c.strokeStyle=hover?bg:cream;c.lineWidth=6;c.stroke()
  }
  const hint=b.miss?'A little further. Match the light to the top.':b.ok?'Perfect focus! Lock this ring.':'Line up the jewel with the gold star at the top.'
  txt(c,hint,640,584,26,b.miss?'#ffaf9d':b.ok?sea:cream)
  for(let j=0;j<3;j++){
   const x=454+j*186,on=j===b.step,done=j<b.step
   panel(c,x-83,607,166,40,on?b.dyes[j]:'#281e36',done?sea:b.dyes[j],16,on?3:1.8)
   txt(c,done?'Locked':(['Amber','Aqua','Rose'][j])+(on?'   '+(j+1)+'/3':''),x,627,22,on?bg:done?sea:cream)
  }
  txt(c,ctx.touch?'Left / Right   Turn      •      A   Lock      •      Back   Town':'A / D   Turn glass      •      Space   Lock      •      Esc   Town',640,672,21,yellow,'center','Body')
 }
}

function dispose(node){
 const done=new Set();
 node.traverse(o=>{
  for(const item of [o.material?.map,o.material,o.geometry])if(item&&!item.userData?.shared&&item!==paint&&!done.has(item)){
   done.add(item);item.dispose()
  }
 })
}

const types={coal:'Coal seam',gem:'Crystal',stone:'Shale'};
function overlap(x,z,cx,cz,w,d,r=.483){
 let a=Math.max(Math.abs(x-cx)-w,0),b=Math.max(Math.abs(z-cz)-d,0);
 return a*a+b*b<r*r
}
export function create(ctx){
 const scene=new T.Scene(),halfWidth=10.41;
 const camera=new T.OrthographicCamera(-halfWidth,halfWidth,halfWidth*9/16,-halfWidth*9/16,.1,100);
 const s=ctx.state,m=s.mine,forged=!!s.forge?.pick,lined=!!s.forge?.bag
 const power=1+s.pick+Number(forged)
 const player=actor('theo'),pick=rig(forged),mark=cursor()
 s.moonstone??=0;s.moonTotal??=s.moonstone
 const found=s.relics??={}
 const unique=()=>relics.reduce((n,r,i)=>n+(found[i]?1:0),0)
 if(!m.bag)Object.assign(m,{depth:0,cut:[],damage:{},bag:{coal:0,gems:0}});
 m.charge=Number.isInteger(m.charge)?clamp(m.charge,0,2):0
 const soaked=!!s.bathDay&&s.bathDay===s.day
 const bell=ledger(m),baseSize=16+4*s.pick+(soaked?6:0)+(lined?8:0)
 let capacity=baseSize+2*bell.songs,water=null,previousTune
 function closeWater(){
  if(!water)return
  water.dispose();water=null
  capacity=baseSize+2*bell.songs;cooldown=.35;buffer=heldTime=0
  if(previousTune)ctx.program(previousTune)
  msgTime=0
 }
 const load=()=>m.bag.coal+m.bag.gems;
 scene.add(player,mark);player.add(pick);pick.position.set(.751,1.054,.59);
 const blob=shadow(scene,0,0,1.239,.946,.66,.065);
 const sky=new T.HemisphereLight(0xcfc5fe,0xb796eb,1.179);
 const sun=new T.DirectionalLight(0xffd493,1.93);sun.position.set(-5,9,6);
 const rim=new T.DirectionalLight(0xb5beff,1.239);rim.position.set(4,4,-7);
 const headlight=new T.PointLight(0xffba6b,23,6,1.64);
 scene.add(sky,sun,rim,headlight);
 // Suspended dust catches the lamplight above the empty seams. An
 // independent seed keeps the survey/fossil rewards and chip motion intact.
 const moteSeed=random(1953),veils=Array.from({length:132},()=>[
  moteSeed()*26-13,moteSeed()*25-18.5,moteSeed(),moteSeed()*.111+.047
 ])
 const grit=new T.InstancedMesh(shardGeo.clone(),new T.MeshBasicMaterial({
  color:0xffe4a4,transparent:true,opacity:.576,depthWrite:false,blending:T.AdditiveBlending
 }),veils.length)
 grit.frustumCulled=false
 scene.add(grit)
 const particles=[],floaters=[];
 const rng=random(128);
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),48);
 chips.count=0;chips.frustumCulled=false;scene.add(chips);
 const dummy=new T.Object3D();
 let stage,theme,mirror,glows,loot=null,treasure=null,focus=null,tiles=[],cart,plinth;
 let tick=0,buffer=0,cooldown=0,turn=-Math.PI,yaw=-Math.PI,swing=0,shake=0,cartBounce=0;
 let pockets=[],flick=null,zoom=1,lensTap=''
 const show=s.show??={}
 const record=(s.fire??={}).amber??={mask:0,plays:0,wins:0,lastDepth:-1}
 let amber=null,requestAmber=false,outcrop
 function closeAmber(){
  if(!amber)return
  amber.dispose();dispose(amber.scene);amber.scene.background?.dispose();amber=null
  cooldown=.32;heldTime=buffer=0;mark.visible=false
 }
 let stageAge=0,heldTime=0,camX=0,camZ=0,walk=0;
 let msg='',msgTime=0,discovery=null;

 const wave=new T.Mesh(new T.RingGeometry(.941,1,64),new T.MeshBasicMaterial({color:0xffdf59,transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}))
 wave.rotation.x=-Math.PI/2;wave.visible=false;scene.add(wave)
 let waveAge=1;
 const ring=(f,d=.11,type='sine',v=.058,f2=f,delay=0)=>ctx.tone(f,d,type,v,f2,delay);
 const notes=(a)=>a.forEach((n,j)=>ring(n,.274,'triangle',.058,n*1.002,j*.073));
 const say=(txt,sec=1.92)=>{msg=txt;msgTime=sec};
 const carry=()=>{let n=load();s.coal+=m.bag.coal;s.gems+=m.bag.gems;m.bag.coal=m.bag.gems=0;return n};
 function sideDrifts(){
  const layer=m.depth%4,cycle=Math.floor(m.depth/4)
  const plans=cycle?[drifts[layer],canary]:[drifts[layer]]
  // The ledger survives leaving, reloading, and spending the stones in town.
  // A shaft reset only happens when taking the lift.
  m.moons??=[0,0]
  for(const [index,plan] of plans.entries()){
   const dir=(cycle%2?-1:1)*(index?(layer===1?1:-1):1)
   const cells=plan.cells.map(([col,row])=>tiles[row*cols+side+dir*col])
   const origin=cells[0],{x,z}=origin
   for(const t of cells){
    // Leave any half-mined cell intact on migration.
    if(!m.damage[t.id]&&!m.cut.includes(t.id))m.cut.push(t.id)
   }
   const decor=batch(),map=glows[0].material.map
   const drift=dressDrift(decor,cells,index?3:layer,dir,map,stage)
   stage.add(decor.mesh())
   const gem=moonModel(stage,x,z,map,!!index)
   const update=time=>{drift(time);gem(time,origin.open?m.moons[index]||0:3)}
   pockets.push({k:'moon',x,z,index,name:plan.name,origin,update})
  }
 }
 function changeFloor(){
  if(stage){
   scene.remove(stage);dispose(stage);
  }
  stage=new T.Group();scene.add(stage);
  mirror=m.depth%4===3;theme=palettes[m.depth%4];
  scene.background=new T.Color(theme.base);scene.fog=new T.Fog(theme.base,34.02,48.8);
  glows=cavern(stage,theme,mirror);
  flick=show.lens?null:flicksBooth(stage,glows[0].material.map)
  // Embedded in the western timber piles just beyond the cart. An optional
  // inspection occupies its own input, never the cart / rock interaction.
  const amberWall=batch(),ax=-8.244,az=4.318
  for(let j=-2;j<=2;j++){
   let size=.693+.137*Math.cos(j*17)
   amberWall.gem(ax+j*.437,.28,az+.132*Math.cos(j*5),size,size*.682,size,j%2?iron:'#725065')
  }
  bunch(amberWall,ax,.48,az,1.237,'#f99628')
  amberWall.gem(ax+.51,.719,az+.36,.392,.461,.344,'#ffa610')
  amberWall.gem(ax+.505,.826,az+.394,.31,.344,.31,'#ffe778')
  stage.add(amberWall.mesh())
  outcrop=light(stage,glows[0].material.map,ax,1.09,az+.64,'#ff9025',3.68,.5)
  cart=cartModel();cart.position.set(-4.416,.185,2.953);stage.add(cart);

  shadow(stage,-4.416,2.953,1.436,.951,.61,.049);
  const pieces=batch();
  for(let j=0;j<26;j++){
   const r=.121+rng()*.124;
   pieces.gem((rng()-.5)*1.251,rng()*.164,(rng()-.5)*.852,r,.244,r,'#24263b',rng()*3,rng())
  }
  loot=pieces.mesh();loot.position.y=1.144;cart.add(loot);
  loot.visible=(s.coal+s.gems)>0;
  player.position.set(0,0,2.528);camX=0;camZ=1.05;turn=yaw=Math.PI;
  tiles=[];treasure=null;pockets=[];
  if(mirror){
   if(ctx.descend)lowerGate(stage,glows[0].material.map)
   const b=batch();b.box(0,.407,-2.45,1.291,.823,1.231,steel);b.box(0,.843,-2.45,1.482,.154,1.382,brass);
   b.box(0,.078,-2.45,1.378,.17,1.347,iron);
   b.box(0,.472,-1.818,1.166,.401,.064,ink);
   plinth=new T.Group();stage.add(plinth);plinth.visible=!s.flags.timecard;
   label(plinth,'1886',0,.464,-1.754,1.019,.366,'#fffad4');
   plinth.add(b.mesh());
   const q=batch();q.box(0,0,0,.816,1.046,.099,'#fff1b4');
   q.box(0,.381,.053,.628,.09,.019,'#b34f30');
   for(let j=0;j<5;j++)q.box(0,.212-j*.116,.057,j===4?.42:.66,.038,.019,iron);
   treasure=q.mesh();stage.add(treasure);treasure.visible=!s.flags.timecard;treasure.position.set(0,1.714,-2.45);
   for(let j of [-1,1]){
    const a=actor(j===-1?'bear':'cat');a.position.set(j*3.58,0,-4.922);a.rotation.y=-.36*j;
    stage.add(a);shadow(stage,j*3.58,-4.922,1,.734,.56,.08)
   }
  }else{
   const cache=new Map();
   tiles=veins(m.depth);sideDrifts()
   for(const t of tiles){
    const key=t.k+t.variant+"/"+t.specimen;
    if(!cache.has(key))cache.set(key,tileModel(theme,t.k,t.variant,t.specimen));
    const obj=cache.get(key).clone();
    t.view=obj;
    t.open=m.cut.includes(t.id);
    obj.visible=!t.open;
    const damage=m.damage[t.id]||0;
    obj.scale.y=1-.42*damage/t.hp;
    obj.position.set(t.x,0,t.z);stage.add(obj);
   }
  }
  waveAge=1;wave.visible=false;discovery=null;particles.length=0;floaters.length=0;stageAge=0;cooldown=.16;swing=0;mark.visible=false;
  focus=null;heldTime=0;msgTime=0;
 }
 changeFloor();
 function usable(x,z){
  if(Math.abs(x)>11.52||z< -16.717||z>5.956)return false;
  if(flick&&overlap(x,z,booth.x,booth.z,1.347,.573))return false
  if(overlap(x,z,-4.416,2.953,.811,.61))return false;
  if(Math.abs(x)>7.14&&z>3.475)return false;
  if(mirror){
   if(ctx.descend&&overlap(x,z,gate.x,gate.z,2.066,.39))return false;
   if(!s.flags.timecard&&overlap(x,z,0,-2.45,.621,.601))return false;
   // The original platform is the only safe place to stand in this reflection.
   if(z< -3.331&&Math.abs(x)>2.153||z< -6.381&&Math.abs(x)>1.194)return false
  }
  for(const t of pockets){
   if(t.origin.open&&m.moons[t.index]<3&&Math.hypot(x-t.x,z-t.z)<1.48)return false
  }
  for(const b of tiles)if(!b.open&&overlap(x,z,b.x,b.z,1.061,1.06))return false;
  return true
 }
 function aim(){
  const {x,z}=player.position;
  if(flick&&z>2.23&&Math.hypot(x-booth.x,z-booth.z)<2.623)return booth
  if(z< -14.308&&Math.abs(x)<1.832)return {k:'lift',x:0,z:-16};
  if(mirror&&treasure.visible&&Math.hypot(x,z+2.45)<2.713)return {k:'treasure',x:0,z:-2.45};
  if(Math.hypot(x+4.416,z-2.953)<2.044)return {k:'cart',x:-4.416,z:2.953};
  if(mirror&&ctx.descend&&Math.hypot(x-gate.x,z-gate.z)<2.74)return gate
  for(const t of pockets){
   if(t.origin.open&&!(m.moons[t.index]>=3)&&Math.hypot(x-t.x,z-t.z)<1.94)return t
  }
  let best=null,min=Infinity;
  for(const b of tiles){
   if(b.open)continue;
   const dx=b.x-x,dz=b.z-z,D=Math.hypot(dx,dz);
   if(D>3.173)continue;
   const align=(dx*Math.sin(turn)+dz*Math.cos(turn))/D;
   // Allow nearby ore when standing still, avoid harvesting through the side of another block.
   const score=D+(1-align)*1.773;
   if(score>=min||align<-.39&&walk>.12)continue;
   if(tiles.some(o=>!o.open&&o!==b&&overlap(x+dx*.52,z+dz*.52,o.x,o.z,.897,.897,.033)))continue;
   min=score;best=b
  }
  return best
 }
 function pop(x,y,z,text,col='#fff6b3'){
  floaters.push({x,y,z,text,col,a:0})
 }
 function spray(x,y,z,num,col){
  for(let j=0;j<num;j++){
   const a=rng()*TAU,d=1+rng()*2.1;
   particles.push({x,y,z,dx:Math.cos(a)*d,dz:Math.sin(a)*d,dy:1+rng()*4,size:.07+rng()*.146,col:col[j%col.length],life:.41+rng()*.253})
  }
  if(particles.length>48)particles.splice(0,particles.length-48)
 }
 // The survey pulse delivers the previous bag and fractures the ring
 // around the strike. It never silently opens or consumes a neighboring cell.
 function survey(target){
  const {x,z}=target,carried=carry()
  if(carried){loot.visible=true;cartBounce=.391}
  let cracked=0
  for(const t of tiles){
   if(t===target||t.open||Math.hypot(t.x-x,t.z-z)>tile*1.43)continue
   if(t.hp-(m.damage[t.id]||0)<=1)continue
   m.damage[t.id]=t.hp-1;t.view.scale.y=1-.42*(t.hp-1)/t.hp
   t.kick=.207;cracked++
  }
  wave.position.set(x,1.125,z)
  waveAge=0
  spray(x,1.64,z,19,[brass,'#ffffcc','#fd9540'])
  notes([392,587,784,987])
  const line=[]
  if(carried)line.push(carried+' sent to cart')
  if(cracked)line.push(cracked+' seams cracked')
  say('Survey pulse!   '+line.join('   •   '),2.44)
 }
 function discover(target){
  const {x,z,specimen:id}=target,entry=relics[id],first=!found[id]
  found[id]=(found[id]||0)+1
  if(first)(s.hall??={}).last=id
  // The count is the museum inventory. An untouched cell is the sole
  // source of a discovery. A repeated specimen sells itself here.
  const bonus=first?0:id>=9?35:8+id%3*4
  s.money+=bonus
  discovery={entry,first,bonus,age:0}
  let part=target.view.children[0]
  part.position.set(x,1.247,z);stage.add(part)
  floaters.push({x,z,a:0,part})
  spray(x,1.646,z,23,[entry.color,'#fff4ca',brass])
  notes(first?[440,554,659,880,1108]:[554,659])
 }
 function apply(target){
  const {x,z,k}=target;
  if(k==='lens'&&flick){
   flick.lock();notes([392,587,784]);heldTime=0
   return
  }
  if(k==='district'){
   carry();ctx.save();ctx.descend?.();return
  }
  if(k==='lift'){
   carry();m.depth++;m.cut=[];m.damage={};m.moons=[0,0];
   if(m.depth===1)s.flags.deep=true;
   if(m.depth===3)s.flags.mirror=true;
   ctx.save();changeFloor();notes([329,494,659,831]);
   if(m.depth===1)say('A second gallery! Deep fishing unlocked.',3.36);
   else if(mirror)say('This is our village. Who built it down here?',3.56);
   else say('Haul delivered. Gallery '+(m.depth+1)+' open.',2.54);
   return
  }
  if(k==='treasure'){
   s.flags.timecard=true;s.money+=100;treasure.visible=plinth.visible=false;ctx.save();
   spray(x,1.55,z,29,[brass,'#ffffcf','#60efdf']);
   say('Your time card. Dated 1886. Back pay +100.',4.352);
   notes([523,466,392,262]);cooldown=.661;
   return
  }
  if(k==='cart'){
   if(!load()){say('The cart is empty. Find some coal!');cooldown=.8;return}
   const n=carry();ctx.save();loot.visible=true;cartBounce=.391;cooldown=.66;
   notes([392,523,784]);spray(x,1.34,z,14,[brass,'#ebffd6']);pop(x,1.785,z,n+' delivered');return
  }
  if(k==='moon'){
   // Only distinct presses can chip a moon geode. A held mining key
   // cannot claim one in passing. A mistimed tap still cracks a seal.
   const i=target.index
   if(m.moons[i]>=3)return
   const good=perfect()
   m.moons[i]=Math.min(3,(m.moons[i]||0)+(good?2:1))
   cooldown=.361;swing=.419;shake=.117
   spray(x,1.32,z,good?19:9,[moon,rose,'#ffe9a7'])
   if(m.moons[i]===3){
    s.moonstone++;s.moonTotal++
    notes([494,587,740,987,1175])
    spray(x,1.4,z,25,[moon,'#fffdeb',rose,brass])
    say((i?'The canary left a gift!':'Geode cracked!')+'   +1 moonstone',2.73)
    heldTime=0;cooldown=.57
   }else{
    notes(good?[740,987]:[587])
    pop(x,1.8,z,good?'Double strike!':'Crack!',moon)
   }
   ctx.save();return
  }
  if(load()>=capacity){
   say('Pockets full. Return to the cart or head home.',1.344);cooldown=.491;return
  }
  const good=perfect()
  if(good&&++m.charge===3){
   m.charge=0;survey(target)
  }

  cooldown=.618-.037*s.pick;shake=good?.207:.138;
  const id=target.id;let damage=(m.damage[id]||0)+power+(good?1:0);
  const breaking=damage>=target.hp;
  target.kick=.247;
  swing=.419;
  const dust=k==='coal'?['#382b42','#5d5269','#a0a1ba']:k==='gem'?[theme.frost,'#afffff','#feffd2']:[theme.rock[3],'#eead7b'];
  spray(x,1.27,z,breaking?16:6,dust);
  ring(good?230:123,.137,'triangle',.162,52);
  ring(k==='gem'?1134:660,.134,'sine',.075,230,.013);
  if(breaking){
   target.view.visible=false;target.open=true;
   m.cut.push(id);delete m.damage[id];
   const shell=uncover(bell)
   let n=k==='coal'?1+(target.variant===4?1:0)+(good?1:0):k==='gem'?1:0;
   n=Math.min(capacity-load(),n);
   if(k==='gem'){m.bag.gems+=n;notes([494,739,988])}
   else if(k==='coal'){m.bag.coal+=n;ring(495,.185,'triangle',.107,725,.052)}
   const msg=k==='stone'?'Crack!':'+'+n+' '+(k==='gem'?'crystal':'coal');
   if(target.specimen!=null)discover(target)
   else pop(x,1.659,z,(good?'Smoove!  ':'')+msg,k==='gem'?theme.frost:good?'#ffc840':'#ffefbb');
   if(shell){
    notes([294,370,440,587])
    say('A bell rings below!   •   Open Bellwater',3.2)
    spray(x,1.8,z,19,['#a2ffea','#ffe4a1','#8ed2ff'])
   }else if(load()===capacity)say('Pockets full. Return to the cart or head home.',2.98)
  }else{
   m.damage[id]=damage;target.view.scale.y=1-.42*damage/target.hp;
   if(good)pop(x,1.77,z,'Smoove!','#ffe652')
  }
  ctx.save()
 }
 const timing=()=>((tick+.304)% .894)/.894;
 const perfect=()=>Math.abs(timing()-.5)<=.154;
 function update(dt){
  if(water){water.update(dt);return}
  if(amber){
   if(!amber.update(dt))closeAmber()
   return
  }
  if(ctx.hit('Escape')){carry();ctx.save();ctx.exit();return}
  if(ctx.hit('KeyL')&&!(flick&&flick.step>=0)){
   if(ready(bell)||bell.songs===3){
    previousTune=ctx.music.position().id
    ctx.program('silent')
    water=bellwater(ctx,closeWater)
   }else{
    const n=3*(bell.songs+1)-bell.cuts
    say('Break '+n+' more seam'+(n===1?'':'s')+' to hear the bells.',2.85)
    notes([294,370])
   }
   return
  }
  if((requestAmber||ctx.hit('KeyR'))&&!(flick&&flick.step>=0)){
   requestAmber=false
   amber=amberPocket(ctx)
   notes([392,523,784])
   amber.update(0)
   return
  }
  outcrop.material.opacity=m.depth>record.lastDepth?.582+.214*Math.sin(tick*3.81):.117
  stageAge+=dt;tick+=dt;cooldown=Math.max(0,cooldown-dt);
  swing=Math.max(0,swing-dt);shake=Math.max(0,shake-dt);cartBounce=Math.max(0,cartBounce-dt);
  msgTime-=dt
  waveAge+=dt;wave.visible=waveAge<.638
  if(wave.visible){
   const p=waveAge/.638
   wave.scale.setScalar(.41+3.67*Math.sin(p*1.57))
   wave.material.opacity=.826*(1-p)
  }
  if(discovery){discovery.age+=dt;if(discovery.age>2.84)discovery=null}

  let solving=flick&&flick.step>=0
  if(solving){
   const click=lensTap
   lensTap=''
   if(ctx.hit('Space')||click==='Space'){
    if(flick.step===3){
     flick.root.visible=false;flick=null;buffer=0;heldTime=0;cooldown=.379
     say('Next stop    •    Gus in Sunset Square',2.56)
    }else if(flick.lock()){
     notes([523,659,784].map(f=>f*Math.pow(2,(flick.step-1)/6)))
     if(flick.step===3){
      show.lens=true
      spray(5.286,2.05,4.771,42,[brass,moon,rose,'#ffffc1'])
      wave.position.set(5.281,.141,4.557);waveAge=0
      notes([392,494,587,784,988,1175,1568])
      ctx.save()
     }
    }else ring(265,.157,'triangle',.066,152)
   }else if(ctx.hit('KeyA')||ctx.hit('KeyD')||click){
    if(flick.step<3){
     flick.move(ctx.hit('KeyA')||click==='KeyA'?-1:1)
     if(flick.ok)ring(932,.129,'triangle',.07,1001)
     else ring(394,.098,'triangle',.057,537)
    }
   }
  }
  let p=player.position
  const x=Number(!!ctx.held('KeyD'))-Number(!!ctx.held('KeyA')),z=Number(!!ctx.held('KeyS'))-Number(!!ctx.held('KeyW'));
  const held=ctx.held('Space'),tap=ctx.hit('Space');
  if(!solving){
   if(held)heldTime+=dt;else heldTime=0;
   buffer=tap?.177:Math.max(0,buffer-dt);
   walk=Math.min(1,Math.hypot(x,z));
   if(walk){
    turn=Math.atan2(x,z);
    const d=(5.17-.87*load()/capacity)*dt/Math.hypot(x,z);
    let xx=p.x+d*x,zz=p.z+d*z;
    if(usable(xx,p.z))p.x=xx;
    if(usable(p.x,zz))p.z=zz
   }
   focus=aim();
   if(focus&&cooldown<=0&&(buffer>0||heldTime>.19&&focus.id!=null)){
    buffer=0;apply(focus)
   }
   focus=aim();
  }
  flick?.update(dt,tick)
  solving=!!(flick&&flick.step>=0)
  if(solving){walk=0;focus=null}
  player.visible=blob.visible=!solving
  for(const t of pockets)t.update(tick)
  const angle=focus&&(!walk||swing>.04)?Math.atan2(focus.x-p.x,focus.z-p.z):turn;
  yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*(1-Math.exp(-dt*16));
  player.rotation.y=yaw;
  const sp=swing>0?1-swing/.419:0;
  player.tick(tick,walk,load()/capacity,sp);
  pick.rotation.x=.916+(sp?1.63*Math.sin(sp*Math.PI)-.371*Math.sin(2*sp*Math.PI):.099*Math.sin(3.8*tick));
  pick.rotation.z=-.367;
  blob.position.x=p.x;blob.position.z=p.z;headlight.position.set(p.x,3.21,p.z+1.476);
  cart.position.y=.188+.224*Math.sin(cartBounce/.391*Math.PI);
  if(loot.visible)loot.scale.y=1+.095*Math.sin(3*tick);
  if(treasure){treasure.position.y=1.889+.076*Math.sin(tick*4);treasure.rotation.y=.36*Math.sin(tick*2.1)}
  mark.visible=!!focus&&focus.k!=='lens';
  if(focus)mark.position.set(focus.x,(focus.id!=null?1.32:focus.k==='lift'||focus.k==='district'?.225:1.39)+.058*Math.sin(tick*5),focus.z);
  for(let t of tiles)if(t.kick&&t.kick>0){
   t.kick=Math.max(0,t.kick-dt);t.view.rotation.y=.296*t.kick*Math.sin(t.kick*52)
  }
  for(let i=0;i<glows.length;i++)glows[i].material.opacity=.58+.073*Math.sin(7*tick+i*1.87);
  const dist=29,y=19.83,tx=clamp(p.x*.874,-8.88,8.88),tz=clamp(p.z-1.61,-16.58,3.412);
  const sm=stageAge<.105?1:1-Math.exp(-dt*8.36);
  const rate=1-Math.exp(-dt*12.3)
  const leave=!solving&&zoom>1.002
  camX+=((solving?4.233:tx)-camX)*(solving||leave?rate:sm)
  camZ+=((solving?3.718:tz)-camZ)*(solving||leave?rate:sm)
  if(solving||zoom!==1){
   zoom+=((solving?2.91:1)-zoom)*rate
   if(!solving&&zoom<1.002)zoom=1
   camera.zoom=zoom;camera.updateProjectionMatrix()
  }
  const az=Math.sqrt(dist*dist-y*y);
  camera.position.set(camX+.21*shake*Math.sin(tick*74),y+.094*shake,camZ+az);
  camera.lookAt(camX,.51,camZ);camera.updateMatrixWorld();
  for(let i=particles.length-1;i>=0;i--){
   const q=particles[i];
   q.x+=q.dx*dt;q.z+=q.dz*dt;q.y+=q.dy*dt;q.dy-=12*dt;q.life-=dt;
   if(q.life<=0)particles.splice(i,1);
  }
  grit.visible=!solving
  if(grit.visible){
   for(let i=0;i<veils.length;i++){
    const [a,b,phase,v]=veils[i]
    const t=(phase+tick*v)%1,r=.031*Math.sin(Math.PI*t)
    dummy.position.set(a+.36*Math.sin(i+tick*v*7),.27+t*3.6,b+.26*Math.cos(i+tick*v*11))
    dummy.scale.set(r,.4*r+1.1*r*Math.abs(Math.sin(i+tick*1.31)),r)
    dummy.rotation.set(0,t*TAU,0)
    dummy.updateMatrix();grit.setMatrixAt(i,dummy.matrix)
   }
   grit.instanceMatrix.needsUpdate=true
  }
  chips.count=particles.length;
  for(let i=0;i<particles.length;i++){
   let q=particles[i];dummy.position.set(q.x,q.y,q.z);dummy.rotation.set(tick*5+i,tick*8-i,tick*6);
   dummy.scale.setScalar(q.size*clamp(q.life*4,0,1));dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);chips.setColorAt(i,new T.Color(q.col))
  }
  chips.instanceMatrix.needsUpdate=true;if(chips.instanceColor)chips.instanceColor.needsUpdate=true;
  for(let f of floaters){
   f.a+=dt
   if(!f.part)continue
   f.part.position.y=1.61+f.a*2.43
   f.part.rotation.x=.39;f.part.rotation.y=TAU*Math.min(1,f.a*1.44)
   f.part.scale.setScalar((1+.66*Math.sin(f.a*3.7))*clamp((.85-f.a)*7,0,1))
   if(f.a>.85)f.part.visible=false
  }
  while(floaters.length&&floaters[0].a>.85)floaters.shift()

 }
 // Phone controls read the live target and beat, never a second clock.
 function phoneStatus(){
  const f=focus,k=f?.k,dig=f?.id!=null,geode=k==='moon'
  const full=load()>=capacity
  const name=dig?types[k]:geode?'Moon geode':({cart:'Haul cart',treasure:'Lost time card',lens:'Flick’s workshop',district:'Lower Smoove',lift:'Mine lift'})[k]
  const special=dig?(pockets.some(q=>q.origin===f)?'Moon geode':f.specimen!=null?relics[f.specimen].name:''):geode?f.name:''
  const hp=dig?f.hp-(m.damage[f.id]||0):geode?3-(m.moons[f.index]||0):0
  let route=mirror?(s.flags.timecard?'East to Lower Smoove, north to the lift.':'Find the time card on the stone pedestal.'):'Dig north to reach the lift.'
  let heading=name||theme.name
  if(full&&(!f||dig)){heading='Pockets full';route='Walk south to the cart or tap Back to bank your haul.'}
  else if(k==='cart')route=load()?'Tap Unload to send your haul to town.':'Find a seam, then return here to unload.'
  else if(k==='lift')route='Bank your haul and descend to gallery '+(m.depth+2)+'.'
  else if(k==='treasure')route='Read the time card to claim your back pay.'
  else if(k==='district')route='Take your haul to town. The lift stays open.'
  else if(k==='lens')route='Help Flick repair the old cinema lens.'
  return {heading,route,k,special,hp,capacity,power,geode,tutorial:stageAge<6&&m.depth===0&&!load(),active:geode||dig&&!full,
   progress:geode?m.moons[f.index]||0:m.charge,beat:timing(),gold:perfect(),swing,
   note:discovery?discovery.entry.name+(discovery.first?'   •   New exhibit!':'   +'+discovery.bonus+' scrip'):msgTime>0?msg:'',
   lens:flick&&flick.step>=0?flick:null}
 }
 function actionLabel(){
  if(amber)return amber.mode==='play'?'Chip':amber.mode==='lost'?'Retry':'Mine'
  if(flick&&flick.step>=0)return flick.step===3?'Next':'Lock'
  return ({cart:'Unload',moon:'Crack',treasure:'Read',district:'Enter',lift:'Down',lens:'Focus'})[focus?.k]||'Dig'
 }
 function draw(c){
  if(water){water.draw(c);return}
  if(amber){amber.draw(c);return}
  const shade=c.createRadialGradient(640,350,120,640,350,780);
  shade.addColorStop(0,'#20133d00');shade.addColorStop(1,'#22143c99');c.fillStyle=shade;c.fillRect(0,0,1280,720);
  const bg='#43273b',edge='#eda960',cream='#fff3ce',yellow='#ffd65a',teal='#72ebcf';
  const first=ctx.touch?95:26;
  c.save();c.lineCap='round';c.lineJoin='round';
  if(flick&&flick.step>=0){lensHud(c,ctx,flick,key=>{lensTap=key});c.restore();return}
  panel(c,first,21,297,75,bg,edge,21,3);
  txt(c,'Gallery '+(m.depth+1),first+22,45,21,yellow,'left','Body');
  txt(c,mirror?'Lower Smoove Hollow':theme.name,first+22,73,26,cream,'left');
  panel(c,408,23,442,66,bg,edge,20,3);
  txt(c,lined?(soaked?'Bag +14':'Bag +8'):soaked?'Soak +6':'Pockets',429,56,22,lined||soaked?teal:cream,'left','Body');
  txt(c,load()+' / '+capacity,598,56,26,load()>=capacity?'#ff856b':yellow,'right');
  panel(c,616,41,208,28,'#251729','#a8765a',13,2);
  const fill=load()/capacity;
  if(fill>0){c.fillStyle=fill>=1?'#ff8453':teal;c.beginPath();c.roundRect(620,45,200*fill,20,10);c.fill()}
  panel(c,877,23,289,66,bg,edge,20,3);
  txt(c,m.bag.coal+' coal',951,56,25,cream);
  txt(c,m.bag.gems+' gems',1089,56,25,teal);
  c.fillStyle='#986464';c.fillRect(1015,37,2,38);
  const sparkle=(x,y,r,color)=>{
   c.beginPath()
   for(let j=0;j<8;j++){
    let a=j*Math.PI*.25,k=j%2?r*.305:r;c.lineTo(x+.794*k*Math.sin(a),y+k*Math.cos(a))
   }
   c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=1.667;c.stroke()
  }
  if(flick){
   const p=new T.Vector3(5.18,2.735,4.52).project(camera)
   let x=(1+p.x)*640,y=(1-p.y)*360+Math.sin(tick*3.8)*3
   if(y>201&&y<509&&x>105&&x<1175){
    const on=focus===booth
    if(on)x+=102
    panel(c,x-80,y-17,160,35,on?yellow:bg,yellow,16,2)
    sparkle(x-62,y,10,on?cream:yellow)
    txt(c,on?'Flick':'Lost lens',x+4,y,21,on?bg:cream)
    sparkle(x+63,y,10,on?cream:yellow)
   }
  }
  if(!mirror){
   for(const b of tiles){
    if(b.open||b.specimen==null)continue
    let p=new T.Vector3(b.x+.61,2.21*b.view.scale.y,b.z-.48).project(camera)
    let x=(p.x+1)*640,y=(1-p.y)*360
    if(y<100||y>549)continue
    sparkle(x,y,10+3*Math.cos(tick*4+b.id),b.specimen>=9?yellow:'#fffdeb')
    sparkle(x+10,y-7,5.2,relics[b.specimen].color)
   }
   const crescent=(x,y,r)=>{
    c.save();c.translate(x,y);c.rotate(-.39)
    c.beginPath();c.arc(0,0,r,.39*Math.PI,1.61*Math.PI)
    c.bezierCurveTo(-.59*r,-.64*r,-.59*r,.64*r,.339*r,.941*r)
    c.closePath();c.fillStyle=yellow;c.fill()
    sparkle(.58*r,-.142*r,.545*r,moon);c.restore()
   }
   for(const q of pockets){
    if(m.moons[q.index]>=3)continue
    const p=new T.Vector3(q.x,2.63,q.z).project(camera)
    const x=(p.x+1)*640,y=(1-p.y)*360+3.1*Math.sin(tick*3.17)
    if(y<101||y>532||y<165&&x<first+311||x<22||x>1258||discovery&&x>837&&y<212)continue
    c.beginPath();c.arc(x,y,20,0,TAU);c.fillStyle=bg;c.fill();c.strokeStyle=moon;c.lineWidth=2;c.stroke()
    crescent(x,y,13)
   }
   panel(c,first,106,273,41,bg,edge,19,2)
   c.fillStyle='#986464';c.fillRect(first+174,115,2,24)
   crescent(first+199,127,13)
   txt(c,s.moonstone+'',first+236,127,22,moon)
   sparkle(first+23,126,12,teal);txt(c,'Relics   '+unique()+' / 12',first+43,127,22,cream,'left')
  }
  {
   const y=mirror?107:156,used=m.depth<=record.lastDepth
   const on=ctx.button?.(first,y,211,47,()=>{requestAmber=true})
   panel(c,first,y,211,47,on?cream:used?bg:'#8b4332',yellow,22,2.5)
   sparkle(first+23,y+23,13,on?'#e98822':used?teal:yellow)
   txt(c,(ctx.touch?'':'R   ')+(used?'View fossil':'Amber pocket'),first+118,y+24,21,on?bg:cream)
   const v=new T.Vector3(-8.244,2.267,4.318).project(camera)
   const x=(v.x+1)*640,vy=(1-v.y)*360
   if(x>56&&x<1210&&vy>250&&vy<495){
    sparkle(x,vy,10+Math.sin(tick*4)*3,used?teal:yellow)
    ctx.button?.(x-59,vy-15,118,118,()=>{requestAmber=true})
   }
  }
  for(const f of floaters){
   if(f.part)continue
   const p=new T.Vector3(f.x,f.y+f.a*2.1,f.z).project(camera);
   c.globalAlpha=Math.min(1,Math.max(0,(.85-f.a)*4));
   txt(c,f.text,(p.x+1)*640,(1-p.y)*360,32,f.col,'center','Fat',6,ink)
  }
  c.globalAlpha=1;
  bellBadge(ctx,c,ctx.button,tick,mirror)
  if(discovery){
   const d=discovery,entry=d.entry
   c.globalAlpha=clamp(Math.min(d.age*8,(2.84-d.age)*4),0,1)
   // Show the find away from the next rock in the center shaft.
   const y=106,center=1021+27*(1-c.globalAlpha)
   panel(c,center-167,y,334,80,bg,entry.color,22,3)
   sparkle(center-143,y+25,14,entry.color);sparkle(center+143,y+25,14,entry.color)
   txt(c,entry.name,center,y+26,entry.name.length>15?25:28,cream)
   txt(c,d.first?entry.rarity+'   •   New exhibit!':'Extra specimen   +'+d.bonus+' scrip',center,y+57,21,teal,'center','Body')
   c.globalAlpha=1
  }
  if(msgTime>0&&!(mirror&&stageAge<3.6)){
   const str=msg;
   c.font='26px Fat'
   let wide=c.measureText(str).width>(ctx.touch?494:556)
   txt(c,str,discovery&&!wide?564:640,discovery&&wide?211:139,26,cream,'center','Fat',7,ink)
  }
  const f=focus,action=ctx.touch?'Tap':'Space',dig=!!(f&&f.id!=null),geode=f?.k==='moon';
  const next=pockets.find(t=>!(m.moons[t.index]>=3))
  const dx=next&&next.x-player.position.x,dz=next&&next.z-player.position.z
  const bearing=Math.abs(dx)>Math.abs(dz)?(dx<0?'West':'East'):(dz<0?'North':'South')
  const lead=next?(next.index?'Canary nest':'Moonstone')+'   •   '+bearing+' at '+(next.index?'the gold caps':next.name):''
  panel(c,265,557,750,128,bg,edge,24,3);
  let headline=mirror?'Follow the pale road to the lift':'Cut a path north to the lift';
  if(f&&f.k==='lift')headline=action+' to deliver your haul and descend';
  if(f&&f.k==='cart')headline=load()?action+' to unload into the cart':'Cart empty • dig into a nearby seam';
  if(f?.k==='district')headline=action+' to enter Lower Smoove'
  if(f===booth)headline=action+' to help Flick focus the glass'
  if(geode)headline=f.name+'    •    Moonstone'
  if(f&&f.k==='treasure')headline=action+' to read the time card';
  if(dig){
   const hp=f.hp-(m.damage[f.id]||0),pickStrength=power;
   const target=pockets.some(q=>q.origin===f)?'Moon geode   +   '+types[f.k]:f.specimen==null?types[f.k]:relics[f.specimen].name+'   +   '+types[f.k]
   headline=target+'     •     '+hp+' HP     •     '+(forged?'Moon pick ':'Pick ')+pickStrength;
  }
  if(load()>=capacity&&(!f||dig))headline='Full pockets! Cart at the entrance or return home';
  txt(c,headline,640,582,26,yellow);
  if(geode||dig&&load()<capacity){
   txt(c,geode?(ctx.touch?'Tap to crack':'Tap Space to crack'):ctx.touch?'Hold to dig':'Hold Space to dig',289,621,geode?21:23,cream,'left','Body');
   for(let i=0;i<3;i++)sparkle(819+22*i,621,13,i<(geode?m.moons[f.index]||0:m.charge)?yellow:'#8c6980')
   txt(c,geode?'Seals':'Pulse',965,621,23,cream,'right','Body')
   panel(c,505,609,267,21,'#1c172d','#7d5460',11,2);
   c.fillStyle='#f8b43a';c.beginPath();c.roundRect(598,609,82,21,10);c.fill();
   const x=509+258*timing();c.fillStyle=perfect()?'#fffdbf':cream;
   c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.roundRect(x-6,601,12,37,5);c.fill();c.stroke()
  }else{
   const hint=f===booth?'“I’ve been looking for this lens since 1886!”':
    f?.k==='district'?'Your haul goes to town. The lift stays open.':
    mirror?(s.flags.timecard?(ctx.descend?'East door to Lower Smoove   •   North to the lift':'That was your handwriting.'):'A time card lies on the stone pedestal.'):
    f?.k==='lift'?'Start a fresh dig on the next level.':
    f?.k==='cart'?'The cart delivers your haul to town.':
    load()>=capacity?'Walk south to the cart and unload.':lead||'Walk toward a rock to target it.';
   txt(c,hint,640,620,23,cream,'center','Body')
  }
  let help=ctx.touch?'Move with the pad    •    Back saves your haul':'WASD to move     •     Esc to return with your haul'
  if(dig&&load()<capacity&&stageAge%12>4.16){
   help=stageAge%12<8.43?'Hit gold 3 times to crack nearby seams and send your haul up':
    m.depth>=4?'Look to the sides for rare fossils and legendary relics':'Follow the sparkles to uncover exhibits for the museum'
  }
  if(mirror&&stageAge<3.6)help=msgTime>0?msg:'Lower Smoove Hollow. Nobody clocks out.'
  if(geode)help='Break 3 seals. Tap in gold to break two at once.'
  else if(dig&&next&&stageAge%12<4.16&&load()<capacity)help=lead
  txt(c,help,640,660,21,teal,'center','Body')
  c.restore()
 }
 const markPosition=new T.Vector3()
 function point(x,y,z){
  const p=markPosition.set(x,y,z).project(camera)
  return [(1+p.x)*360,(1-p.y)*ctx.phoneH*.5]
 }
 function field(c,point,H){
  if(flick&&focus!==booth){
   const [x,y]=point(4.518,2.612,4.54)
   if(x>55&&x<665&&y>218&&y<H-434){
    txt(c,'Flick',x,y,26,'#fff5dc','center','Fat',6,'#211c36')
   }
  }
  for(const b of tiles){
   if(b.open||b.specimen==null)continue
   const [x,y]=point(b.x+.61,2.21*b.view.scale.y,b.z-.48)
   if(y<210||y>H-430||x<-16||x>736)continue
   sparkle(c,x,y,11+3*Math.cos(tick*4+b.id),b.specimen>=9?'#ffcf64':'#fffdeb')
   sparkle(c,x+10,y-7,6,relics[b.specimen].color)
  }
  for(const q of pockets){
   if(m.moons[q.index]>=3)continue
   const [x,y]=point(q.x,2.42,q.z)
   if(y<217||y>H-430||x<10||x>710)continue
   c.save();c.translate(x,y);c.rotate(-.41)
   c.beginPath();c.arc(0,0,15,.39*Math.PI,1.61*Math.PI)
   c.bezierCurveTo(-8.8,-9.6,-8.8,9.6,5.1,14.12)
   c.fillStyle='#ffcf64';c.fill()
   sparkle(c,10,-5,9,'#76e3c2');c.restore()
  }
  for(const f of floaters){
   if(f.part)continue
   const [x,y]=point(f.x,f.y+f.a*2.1,f.z)
   c.globalAlpha=clamp((.85-f.a)*4,0,1)
   txt(c,f.text,clamp(x,126,594),clamp(y,216,H-449),35,f.col,'center','Fat',6,ink)
  }
  c.globalAlpha=1
 }
 function sparkle(c,x,y,r,col){
  c.beginPath()
  for(let j=0;j<8;j++){
   const a=j*Math.PI*.25,k=j%2?r*.28:r
   c.lineTo(x+.794*k*Math.sin(a),y+k*Math.cos(a))
  }
  c.closePath();c.fillStyle=col;c.fill()
 }
 const portrait={
  layout(W,H){
   if(water){water.layout(W,H);return}
   if(amber){amber.layout(W,H);return}
   // Keep a walkable band either side of the miner. As the original
   // camera dollies in on the workbench, widen to fit Flick and the lens.
   const enter=clamp((zoom-1)/1.91,0,1)
   const span=ctx.portrait?13.41+2.95*enter:halfWidth*2
   // A little extra space below the target keeps the lantern, pick and
   // seam clear of the timing bar on compact displays.
   const offset=clamp(156/H-.058,.024,.128)
   const shift=ctx.portrait?(-offset+(offset-.049)*enter)*span*(H/W)/zoom:0
   camera.left=-span*.5;camera.right=span*.5
   camera.top=span*.5*(H/W)+shift;camera.bottom=-span*.5*(H/W)+shift
   camera.updateProjectionMatrix()
  },
  draw(c,tap){
   if(water)water.draw(c,tap)
   else if(amber)slabHud(ctx,c,tap,amber)
   else {
    mineHud(ctx,c,tap,phoneStatus(),point,field)
    if(!(flick&&flick.step>=0))bellBadge(ctx,c,tap,tick,mirror)
   }
  }
 }
 update(0);
 return {portrait,get water(){return water},get scene(){return water?.scene??amber?.scene??scene},get camera(){return water?.camera??amber?.camera??camera},update,draw,leave(){closeWater();closeAmber()},get phone(){return phoneStatus()},get actionLabel(){return actionLabel()},get amber(){return amber},get lensStep(){return flick?.step??-1}}
}
