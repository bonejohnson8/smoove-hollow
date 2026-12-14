// Gus and the Slop Cannon. All shapes are built locally, including the reel eyes.
import * as T from 'three'
import {group,box,ball,rod,cyl,ring,gem,bake,lights,shadow} from './geo.js'
import {txt,panel} from './ui.js'
import {rect,oval,line,poly,button,wrap,icon,cream,gold,ink,green,teal} from './painter.js'

const {PI,sin,cos,abs,min,max}=Math,tau=PI*2
const pitch=0x2b203a,iron=0x41334d,frost=0xa9c3cf,brass=0xe89338,lemon=0xffcd53,ivory=0xfff0b3,red=0xca3f37,
 walnut=0x6e3436,caramel=0xa35931,mint=0x45e0bc,peach=0xffb699
const paint=[
 ['Butterpop',0xea4b35,0x9d3043,0xffbb35,0x53fbf5],
 ['Mint matinee',0x168d92,0x125365,0x7aeaca,0xffed8d],
 ['Cosmic berry',0x7945a0,0x46285f,0xfd8db0,0x9cffef]
]
const sides=[-1,1]
function drum(g,x,y,z,r,d,c,n=20){return rod(g,[x,y,z-d/2],[x,y,z+d/2],r,c,r,n)}
function rim(g,x,y,z,r,w,c){ring(g,x,y,z,r,w,c).rotation.x=0}
function bakeLit(g){
 bake(g)
 for(const m of g.children)if(m.isMesh)m.material=new T.MeshBasicMaterial({vertexColors:true})
}
function star(g,x,y,z,r,c){
 const shape=new T.Shape()
 for(let j=0;j<10;j++){
  let a=tau*j/10,l=j%2?r*.433:r
  shape[j?'lineTo':'moveTo'](sin(a)*l,cos(a)*l)
 }
 shape.closePath()
 let s=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.02,bevelEnabled:false}),new T.MeshLambertMaterial({color:c}))
 s.position.set(x,y,z);g.add(s);return s
}
// The projector balances on wind-up shoes, with one rotating film reel around each eye.
export function model(style=0){
 const [,base,shade,trim,glass]=paint[style]||paint[0]
 const root=group(),frame=group(root),reels=[],eyes=[]
 box(frame,0,.853,-.016,1.609,1.154,1.013,shade,.263)
 box(frame,0,.875,.044,1.59,1.052,1.061,base,.24)
 box(frame,0,.36,.04,1.694,.182,.965,brass,.082)
 box(frame,0,.366,.086,1.711,.073,.937,trim,.034)
 box(frame,0,1.356,0,1.397,.152,.856,trim,.074)
 for(const d of sides){
  box(frame,d*.502,.159,.082,.487,.288,.707,pitch,.131)
  box(frame,d*.502,.185,.201,.523,.213,.615,shade,.104)
  rod(frame,[d*.754,.902,-.127],[d*.942,.902,-.127],.147,brass)
  ball(frame,d*.96,.786,-.131,.121,.315,.17,trim).rotation.z=-d*.12
  ball(frame,d*.94,.588,-.131,.15,.142,.171,brass)
  for(let j=-1;j<=1;j++)box(frame,d*.81,.861+j*.125,.158,.018,.066,.299,pitch,.007)
  ball(frame,d*.533,.825,.562,.144,.081,.04,trim)
  for(let y of [.52,1.13])ball(frame,d*.569,y,.505,.043,.049,.055,lemon)
  let reel=group(root,d*.452,1.539,.01)
  drum(reel,0,0,0,.425,.587,pitch,24)
  for(let a of [-1,1]){
   drum(reel,0,0,.301*a,.46,.063,trim,24)
   rim(reel,0,0,.327*a,.432,.022,ivory)
   for(let j=0;j<8;j++){
    let x=sin(PI*j/4)*.321,y=cos(PI*j/4)*.321
    drum(reel,x,y,.334*a,.071,.01,shade,9)
   }
   drum(reel,0,0,.331*a,.239,.028,brass,16)
  }
  drum(reel,0,0,.365,.21,.065,pitch,18)
  bake(reel);reels.push(reel)
  let eye=group(root,d*.452,1.539,.42)
  ball(eye,0,0,0,.175,.175,.091,0xfff5cc,16)
  ball(eye,-d*.027,-.011,.044,.131,.146,.109,pitch,16)
  ball(eye,-d*.028-.039,.036,.142,.045,.046,.025,0xffffff)
  bake(eye);eyes.push(eye)
 }
 // Lens with a little star-shaped reflection
 for(let [z,r,w,col] of [[.565,.409,.144,shade],[.619,.381,.102,brass],[.69,.346,.106,pitch],[.761,.383,.11,trim],[.833,.319,.06,pitch]]){
  drum(frame,0,.829,z,r,w,col,24)
 }
 rim(frame,0,.829,.818,.354,.017,ivory)
 ball(frame,0,.829,.84,.27,.27,.077,0x237297,20)
 ball(frame,-.021,.864,.865,.196,.193,.076,glass,16)
 star(frame,-.061,.888,.945,.134,0xffffff)
 ball(frame,.117,.717,.916,.042,.042,.013,ivory)
 for(let j=-2;j<=2;j++)box(frame,.168*j,.541,-.527,.088,.186,.038,brass,.018)
 star(frame,0,.916,-.566,.257,lemon)
 bake(frame)
 root.tick=(t,energy=0)=>{
  const blink=1-.86*max(0,1-abs((t+.895)%3.684-1.802)*12)
  for(let j=0;j<2;j++){
   reels[j].rotation.z=(j?1:-1)*(.49*t+.11*sin(t*3)+energy*2.24)
   eyes[j].scale.y=blink
  }
 }
 return root
}
function gus(parent){
 const root=group(parent),suit=group(root),head=group(root,0,2.239,.041),muzzle=group(head),eyelids=[]
 const pelt=0xa15d42,hair=0x603337,hide=0x663044,glove=0x7c4033,slate=0x177479
 // Rolled sleeves, riveted apron, hoof boots, checked kerchief.
 for(let d of sides){
  cyl(suit,d*.362,.43,.03,.268,.272,.72,0x3d4157)
  box(suit,d*.367,.199,.127,.611,.364,.803,pitch,.176)
  box(suit,d*.367,.291,.128,.588,.297,.823,glove,.132)
  box(suit,d*.367,.405,.134,.604,.067,.761,brass,.027)
  ball(suit,d*.731,1.338,0,.318,.314,.381,slate)
 }
 ball(suit,0,1.077,.054,.899,.829,.655,slate,16)
 ball(suit,0,1.079,.262,.777,.765,.519,hide,16)
 box(suit,0,1.019,.607,1.439,1.054,.343,hide,.131)
 box(suit,0,1.136,.764,1.438,.135,.105,caramel,.046)
 box(suit,0,1.135,.821,.355,.231,.074,lemon,.039)
 box(suit,0,1.135,.863,.233,.122,.018,glove,.008)
 for(let d of sides){
  box(suit,d*.48,1.427,.706,.176,.653,.213,caramel,.082).rotation.z=-.206*d
  ball(suit,d*.45,1.323,.825,.066,.066,.033,lemon)
  for(let j=0;j<3;j++)box(suit,d*.616,.638+j*.123,.787,.023,.062,.021,brass)
 }
 let pocket=group(suit,-.325,.784,.79)
 for(let i=0;i<3;i++){
  box(pocket,i*.118-.085,.125,.025,.077,.299,.045,[red,lemon,mint][i]).rotation.z=-i*.151+.112
 }
 box(pocket,0,0,.065,.492,.275,.057,caramel,.019)
 ball(suit,0,1.611,.31,.687,.33,.517,red)
 // Wild boar muzzle, champagne tusks, copper goggles and a coal-dust beard.
 for(let d of sides){
  let ear=group(head,d*.854,.514,-.105);ear.rotation.z=-d*.584
  ball(ear,0,.014,0,.303,.5,.179,hair,12)
  ball(ear,0,.024,.088,.231,.362,.116,0xe8796d)
  for(let j=0;j<4;j++)gem(head,d*(.844-.093*j),-.089-.133*j,.191,.31,.246,.303,hair).rotation.z=d*(j*.32-.51)
 }
 ball(head,0,.018,.049,1.052,.913,.885,pelt,20)
 for(let j=-4;j<=4;j++){
  let x=j*.178,y=-.586+(j*j*.013)
  gem(head,x,y,.456,.25,.207+abs(j)*.014,.222,hair)
 }
 for(let j=-2;j<=2;j++){
  let x=j*.165,y=.906-j*j*.024
  gem(head,x,y,-.165,.147,.231,.287,hair).rotation.z=-.377
 }
 for(let d of sides){
  let e=group(head,d*.469,.112,.805);e.rotation.y=d*.321
  ball(e,0,0,0,.1,.142,.073,pitch,16)
  ball(e,-.022,.044,.068,.032,.037,.019,0xffffff)
  bake(e);e.traverse(m=>m.userData.dynamic=true);eyelids.push(e)
  ball(head,d*.462,.312,.79,.222,.071,.087,hair).rotation.z=d*.235
  ball(head,d*.714,-.033,.688,.14,.073,.033,0xe4765c,12).rotation.y=d*.69
  for(let j=-1;j<=1;j++)ball(head,d*(.69+j*.05),-.037+abs(j)*.029,.747-j*.048,.017,.017,.016,hide,6)
  ball(head,d*.292,-.26,.773,.343,.263,.266,0xe8986d,14)
  rod(head,[d*.478,-.344,.945],[d*.635,-.251,1.031],.096,ivory,.081)
  rod(head,[d*.635,-.251,1.031],[d*.69,-.083,1.05],.081,ivory,.01)
  ball(head,d*.634,-.247,1.03,.082,.081,.081,ivory)
 }
 for(let [x,y,r] of [[-.762,.216,.078],[-.845,.147,.041],[-.758,.111,.027],[.549,-.454,.047],[.632,-.428,.026]]){
  ball(head,x,y,.039+.858*Math.sqrt(1-x*x-y*y),r,r*.922,.065,0x65403e)
 }
 box(head,0,.496,.572,1.699,.165,.205,0x48333a,.074)
 for(let d of sides){
  let g=group(head,d*.348,.66,.638);g.rotation.y=d*.286;g.rotation.x=-.499
  drum(g,0,0,0,.326,.135,hide)
  drum(g,0,0,.068,.294,.122,brass)
  rim(g,0,0,.128,.263,.028,lemon)
  drum(g,0,0,.139,.234,.033,0x18405d)
  ball(g,0,0,.146,.214,.214,.038,0x235b6a)
  ball(g,-.068,.091,.184,.105,.035,.016,0x84ffe6).rotation.z=.647
  ball(g,.066,.124,.18,.026,.024,.018,0xd7ffe2)
 }
 bake(head)
 ball(muzzle,0,-.333,.989,.235,.113,.069,0x522237,14)
 ball(muzzle,0,-.366,1.041,.119,.051,.039,0xe9606b)
 ball(muzzle,0,-.133,.919,.446,.321,.345,0xf19b7a,18)
 ball(muzzle,0,-.121,1.144,.427,.268,.155,0xff8f85,18)
 for(let d of sides){
  ball(muzzle,d*.142,-.119,1.284,.067,.109,.037,0x6e3741,12).rotation.z=d*.142
  ball(muzzle,d*.205,-.003,1.258,.043,.02,.017,peach)
 }
 bake(muzzle)
 // Right-hand mallet pivots over the piece.
 let arm=group(root,.765,1.453,.132)
 ball(arm,.222,0,.208,.338,.269,.309,slate)
 rod(arm,[.233,0,.194],[.57,.022,.508],.281,ivory,.269,14)
 rod(arm,[.325,0,.297],[.705,0,.718],.234,pelt,.196,12)
 rod(arm,[.571,0,.521],[.676,0,.63],.266,glove,.271)
 ball(arm,.74,0,.756,.264,.251,.236,glove,12)
 ball(arm,.711,.144,.891,.123,.156,.124,caramel)
 rod(arm,[.43,0,.727],[1.544,0,.773],.084,caramel)
 rod(arm,[.981,0,.758],[1.508,0,.76],.088,brass)
 box(arm,1.51,0,.767,.489,.759,.48,iron,.103)
 for(let d of sides){
  box(arm,1.511,d*.32,.767,.553,.16,.56,frost,.053)
  box(arm,1.511,d*.198,.767,.484,.081,.48,brass,.018)
 }
 star(arm,1.51,0,1.017,.175,lemon)
 bake(arm)
 let left=group(root,-.755,1.351,.124)
 ball(left,-.032,-.123,.115,.286,.353,.261,slate)
 cyl(left,-.054,-.261,.136,.312,.302,.134,ivory)
 ball(left,-.045,-.464,.217,.244,.273,.213,pelt)
 ball(left,-.067,-.604,.276,.274,.255,.247,glove)
 ball(left,.072,-.604,.405,.125,.151,.139,caramel)
 bake(left);bake(suit)
 root.tick=(t,wind,glad,speak,present)=>{
  const bob=.029*sin(3.82*t)+.071*glad
  suit.position.y=bob*.316
  head.position.y=2.355+bob-.054*wind
  head.rotation.set(.028-.141*glad+.11*wind+.039*sin(t*3.16),.111+.11*wind+.043*cos(t*1.93),.043*sin(t*2.51)-.131*glad)
  for(let e of eyelids)e.scale.y=1-.985*max(0,1-abs(t%3.874-2.142)*11)
  muzzle.position.y=.041*abs(sin(t*12.487))*speak+.022*glad
  arm.rotation.z=.924+.055*cos(t*2.17)-.657*wind+.408*present
  left.rotation.z=.136+.082*sin(t*3)-.738*glad
  root.position.y=.034+glad*.087
 }
 return root
}
function workshop(scene){
 const slate=0x177479,shell=group(scene),bright=group(scene),fire=group(scene),a=-1.18
 // Old rail shed. Cast shadows are painted around the hearth and workbench.
 box(shell,0,3.32,-3.02,17,10,.352,0x351f31)
 for(let j=-1;j<12;j++)for(let i=-5;i<=5;i++)
  box(shell,1.66*i+(j%2?.785:0),j*.621,-2.794,1.636,.611,.194,[0x65333e,0x713744,0x733448,0x853f43][(i+j+12)%4],.043)
 for(let j=-8;j<=8;j++){
  box(shell,j*.994,-.157,.45,.97,.296,9.23,j%2?0x934339:0x7e3b39)
  for(let z of [-1.2,1.24,3.7])cyl(shell,j*.994,.002,z,.049,.049,.019,iron)
 }
 for(let x of [-6.02,-3.38,1.37]){
  box(shell,x,3.51,-2.625,.356,7.62,.411,walnut)
  for(let y of [.556,4.919,6.14])box(shell,x,y,-2.62,.409,.199,.563,iron)
 }
 box(shell,0,5.54,-2.462,17,.452,.393,walnut)
 // Moonlit workshop window
 box(shell,-4.712,3.826,-2.559,2.443,3.181,.204,pitch,.092)
 box(bright,-4.712,3.826,-2.427,2.096,2.859,.026,0x216879)
 for(let j=0;j<19;j++)ball(bright,-4.715+.944*cos(j*2.94),3.836+1.32*sin(j*4.28),-2.388,.029,.029,.029,0xffdf96,6)
 for(let i=-1;i<=1;i++){
  box(shell,-4.712+i*.947,3.826,-2.331,.071,2.98,.073,0x582837)
  box(shell,-4.712,3.826+i*1.325,-2.331,2.15,.079,.073,0x582837)
 }
 for(let x of [-6.15,.992]){
  cyl(shell,x,3.55,-1.775,.113,.113,7.166,0xa15037)
  for(let y of [1.33,1.675,3.34,5.19])cyl(shell,x,y,-1.775,.144,.144,.109,brass)
 }
 for(let [x,y] of [[-5.61,4.98],[.754,5.039]]){
  cyl(shell,x,y+1.36,-.725,.032,.032,2.49,pitch)
  cyl(shell,x,y+.209,-.725,.103,.466,.337,slate)
  cyl(shell,x,y+.066,-.725,.507,.504,.084,brass)
  ball(bright,x,y-.128,-.725,.238,.257,.238,0xffdb85,13)
  cyl(shell,x,y-.36,-.725,.14,.088,.093,brass)
 }
 const deep=0x491d2d
 cyl(shell,a,5.32,-1.689,.826,1.106,2.56,iron,18)
 for(let y of [4.31,5.06,5.387])cyl(shell,a,y,-1.689,1.021,1.023,.176,brass,18)
 box(shell,a,1.18,-1.821,3.867,2.74,1.691,iron,.095)
 drum(shell,a,2.546,-1.821,1.925,1.68,iron,38)
 for(let i=0;i<15;i++){
  let b=(i+.5)*PI/15,r=1.851
  let x=a+r*cos(b),y=2.53+r*sin(b)
  box(shell,x,y,-1.293,.519,.354,.957,i%2?0xab5035:0x974535,.046).rotation.z=b
  ball(shell,x,y,-.802,.055,.055,.038,brass,7)
 }
 drum(bright,a,2.543,-.831,1.554,.042,deep,36)
 box(bright,a,1.661,-.841,3.107,1.791,.069,deep)
 for(let j=0;j<19;j++){
  let x=a+j*.163-1.471
  const g=group(fire,x,.941,-.651)
  const h=1.057+.567*sin(j*3.22)+.482*(1-abs(1-j/9))
  gem(g,0,h*.554,0,.39,h*.805,.144,j%2?0xea3e22:0xff642e)
  gem(g,0,h*.506,.234,.314,h*.594,.159,j%2?0xff9037:0xffbd4d)
  gem(g,0,h*.357,.414,.219,h*.431,.118,0xffd775)
 }
 for(let j=0;j<5;j++){
  let x=a+j*.671-1.336
  box(shell,x,1.094,-.092,.08,1.519,.098,pitch)
  ball(shell,x,1.882,-.092,.063,.084,.064,brass)
 }
 box(shell,a,1.148,-.234,3.811,.342,.52,walnut,.121)
 box(shell,a,1.297,-.075,3.71,.091,.449,brass,.041)
 // A chunky blacksmith's anvil and a ringed oak stump
 let anvil=group(shell,-1.334,0,1.251)
 cyl(anvil,0,.435,0,.807,.964,.868,walnut,16)
 for(let i=0;i<16;i++){
  let b=tau*i/16,x=sin(b),z=cos(b)
  box(anvil,.854*x,.404,.854*z,.318,.851,.118,i%3?0x9e5134:0xad5937).rotation.y=b
  ball(anvil,.953*x,.253,.953*z,.042,.042,.042,brass,7)
 }
 for(let y of [.214,.697])cyl(anvil,0,y,0,.953,.975,.124,pitch,16)
 cyl(anvil,.0,.827,0,.96,.968,.082,caramel,16)
 box(anvil,0,.934,0,1.652,.224,1.156,iron,.101)
 box(anvil,0,1.25,0,1.118,.656,.966,pitch,.201)
 for(let d of sides)box(anvil,d*.489,1.261,0,.133,.621,.996,iron,.051).rotation.z=-d*.331
 box(anvil,0,1.532,0,1.931,.351,1.213,iron,.127)
 box(anvil,0,1.721,0,2.021,.136,1.286,0xb49189,.062)
 box(anvil,0,1.621,.591,1.885,.083,.083,brass)
 rod(anvil,[.87,1.541,0],[1.513,1.629,0],.244,iron,.071,14)
 drum(anvil,0,1.248,.538,.253,.086,brass)
 drum(anvil,0,1.248,.594,.184,.039,walnut)
 star(anvil,0,1.245,.624,.132,lemon)
 // Bins of coal and curls of film
 for(let [x,z] of [[-6.183,1.97],[1.461,1.304]]){
  box(shell,x,.447,z,1.733,.891,1.311,caramel,.088)
  for(let y of [.233,.74])box(shell,x,y,z,1.793,.18,1.399,walnut,.045)
  for(let j=0;j<12;j++){
   gem(shell,x+.577*sin(j*2.265),.998+.096*sin(j),z+.416*cos(j*2.06),.28,.27,.26,j%2?iron:pitch)
  }
 }
 shadow(scene,-4.11,.689,1.918,1.105,.69,.015)
 shadow(scene,-1.31,1.296,1.685,1.179,.722,.019)
 bake(shell);bakeLit(bright)
 // The flames are one mesh per tongue, with independent heat animation.
 for(let g of fire.children)bakeLit(g)
 return fire
}
function burst(scene){
 let p=group(scene),parts=[]
 const geo=new T.BoxGeometry(.081,.153,.042),mat=new T.MeshBasicMaterial()
 let chips=new T.InstancedMesh(geo,mat,65)
 chips.frustumCulled=false;p.add(chips)
 let stub=new T.Object3D()
 for(let i=0;i<65;i++){
  let c=new T.Color([0xffe874,0xfe6345,0x9ceaea,0xff92ab,0xf8b64c][i%5])
  chips.setColorAt(i,c)
  parts.push([sin(i*2.372)*(3.6+1.2*cos(i*.11)),4.6+2.5*cos(i*1.731),sin(i*.37)])
 }
 return (age,big)=>{
  p.visible=age<1.636
  if(!p.visible)return
  chips.count=big?65:15
  for(let i=0;i<chips.count;i++){
   let [x,y,z]=parts[i],t=age*(big?1:2.084)
   stub.position.set(-1.33+t*x*(big?1:.511),1.883+t*(y*(big?1.19:.633)-t*5.7),1.513+t*z)
   stub.rotation.set(x+t*11,y-t*8,z+t*4.74)
   stub.scale.setScalar(max(0,min(1,(1.73-t)*2))*(big?1:.669))
   stub.updateMatrix();chips.setMatrixAt(i,stub.matrix)
  }
  chips.instanceMatrix.needsUpdate=true
 }
}
const palette=['#ffca45','#56ecc1','#ff859c']
function reel(c,x,y,r,col){
 oval(c,x,y,r,r,col,0,ink,2)
 for(let j=0;j<5;j++)oval(c,x+r*.59*sin(tau*j/5),y-r*.59*cos(tau*j/5),r*.202,r*.202,ink)
 oval(c,x,y,r*.125,r*.125,ink)
}
function badges(c,j,x,y){
 if(j===0){
  oval(c,x,y,16,16,'#238ca0',0,ink,2)
  oval(c,x,y,11,11,'#74e5e5',0,cream,2)
  oval(c,x-3,y-3,6,3,'#fffefd',-.705)
 }else if(j===1)reel(c,x,y,17,'#e98b45')
 else icon(c,'coal',x,y)
}
function ticket(c){
 panel(c,747,66,478,594,cream,ink,33,5)
 for(let x of [749,1224]){
  oval(c,x,213,11,13,ink)
  for(let i=0;i<15;i++)oval(c,x+(x>900?-13:13),241+26*i,3,4,'#e4bf87')
 }
 c.setLineDash([8,9]);line(c,[765,213,1207,213],'#bd7e50',2);c.setLineDash([])
}
function dial(c,angle,target,w,ready,count){
 let x=985,y=373,r=112
 const col=palette[count]||gold
 oval(c,x,y+4,133,133,ink)
 oval(c,x,y,133,133,'#e0923b',0,ink,4)
 oval(c,x,y,123,123,ink,0,'#ffe291',4)
 for(let i=0;i<48;i++){
  let a=i*tau/48,j=i%4===0?10:5
  line(c,[x+(r-j)*sin(a),y-(r-j)*cos(a),x+r*sin(a),y-r*cos(a)],'#b77a69',2)
 }
 c.save();c.strokeStyle=col;c.lineWidth=20;c.lineCap='round';c.beginPath()
 c.arc(x,y,104,target-PI*.5-w+.063,target-PI*.5+w-.063)
 c.stroke();c.restore()
 const px=x+sin(target)*105,py=y-cos(target)*105
 icon(c,'star',px,py,.596,ink)
 let xx=x+sin(angle)*104,yy=y-cos(angle)*104
 line(c,[x+82*sin(angle),y-82*cos(angle),xx,yy],cream,5)
 oval(c,xx,yy,ready?14:11,ready?14:11,'#fffbee',0,ink,2)
 oval(c,x,y,73,73,ready?'#23644f':'#694056')
 txt(c,ready?'NOW!':'Aim for',x,y-20,ready?34:23,cream)
 txt(c,ready?'Strike!':'the arc',x,y+9,23,ready?gold:cream)
 for(let j=0;j<3;j++)oval(c,x+21*(j-1),y+39,7,7,j<count?palette[j]:'#382840',0,palette[j],2)
}
export function create(ctx){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6.4,6.4,3.6,-3.6,.08,48)
 camera.position.set(0,5.107,14.716);camera.lookAt(0,2.625,0)
 scene.background=new T.Color(0x321727)
 const {sky,sun,rim:back}=lights(scene)
 sky.groundColor.set(0xd5a0b6);sky.intensity=1.774
 sun.color.set(0xffecd1);sun.intensity=2.106
 back.color.set(0xffac69);back.intensity=1.637
 const fire=workshop(scene),person=gus(scene),sparkles=burst(scene)
 person.scale.setScalar(1.31);person.position.x=-4.216;person.rotation.y=.026;person.position.z=.237
 const glow=new T.PointLight(0xff7417,4.962,6.28)
 scene.add(glow);glow.position.set(-1.133,2.102,.329)
 let models=paint.map((_,j)=>{let a=model(j);scene.add(a);return a})
 let token=group(scene,-1.33,1.796,1.17)
 cyl(token,0,.062,0,.49,.522,.127,brass,24)
 cyl(token,0,.136,0,.425,.447,.087,lemon,24)
 ball(token,0,.182,0,.298,.119,.298,0x91ffe7)
 bake(token)
 const s=ctx.state,q=s.show??={}
 if(q.built){q.finishes=(q.finishes||0)|1|(1<<(q.style||0))}
 let mode=q.built?'paints':q.started?'list':'offer',index=q.built?(q.style||0):0
 const done=j=>j===0?q.lens:j===1?q.reel:s.coal>=5
 const missing=()=>[0,1,2].findIndex(j=>!done(j))
 let row=max(0,missing()),t=0,age=0,wait=0,count=0,angle=0,miss=0,clang=8,text='',burn=0
 const project=()=>q.built&&!!(q.finishes&(1<<index))
 const goal=()=>[1.49,4.12,.15][count]??0
 const spread=()=>min(1.046,.508-.037*count-.072*index+.103*miss)
 const error=()=>abs(Math.atan2(sin(angle-goal()),cos(angle-goal())))
 const inArc=()=>error()<=spread()+.013
 const ready=()=>mode==='forge'&&wait<=0&&inArc()
 const go=m=>{mode=m;age=0;wait=.18}
 function select(i){
  if(mode==='paints')index=(i+3)%3
  else row=(i+3)%3
  ctx.tone(476,.065,'sine',.054,617)
 }
 function resolve(){
  if(!q.built){
   if(missing()!==-1||!q.started){go('list');return}
   s.coal-=5;q.built=true;index=0
  }
  q.style=index;q.finishes=(q.finishes||0)|(1<<index)
  go('reveal');ctx.save()
  ;[392,523,659,784,1047,1318].forEach((h,i)=>ctx.tone(h,.284,'triangle',.067,h*1.01,.094*(i+1)))
 }
 function use(){
  if(wait>0)return
  if(mode==='offer'){
   q.started=true;go('list');ctx.save();ctx.tone(662,.167,'triangle',.092,892)
  }else if(mode==='reveal'){
   if(age>.82)ctx.ride('cinema')
  }else if(mode==='list'||mode==='paints'){
   if(mode==='list'&&missing()>=0){
    const j=done(row)?missing():row
    ctx.ride(j===1?'popcorn':'mine');return
   }
   if(mode==='paints'&&project()){
    if(q.style===index)return ctx.ride('cinema')
    q.style=index;ctx.save();ctx.jingle();return
   }
   go('forge');angle=0;count=miss=burn=0;text='';ctx.tone(254,.252,'triangle',.072,417)
  }else if(mode==='forge'){
   if(ready()){
    clang=0;wait=.324
    ctx.tone(920,.149,'triangle',.083,590);ctx.tone([470,628,791][count],.36,'sine',.092)
    burn+=Number(error()<.131)
    text=error()<.131?'Right on the star!':'Beautiful!'
    count++;miss=0
    if(count===3)resolve()
   }else{
    text=['So close! Try again.','Easy does it.','Try the wider arc.'][min(miss,2)]
    wait=.157;miss=min(miss+1,6)
    ctx.tone(137,.127,'triangle',.075,80)
   }
  }
 }
 function update(dt){
  t+=dt;age+=dt;wait=max(0,wait-dt);clang+=dt
  if(ctx.hit('Escape'))return ctx.exit()
  let d=Number(ctx.hit('KeyD')||ctx.hit('KeyS'))-Number(ctx.hit('KeyA')||ctx.hit('KeyW'))
  if(d&&(mode==='paints'||mode==='list'))select((mode==='paints'?index:row)+d)
  if(ctx.hit('Space')&&!ctx.pointer.hit)use()
  if(mode==='forge')angle=(angle+dt*(2.074+.203*count+.421*index)/(1+.113*miss))%tau
  let forge=mode==='forge',reveal=mode==='reveal',hammer=forge||reveal&&age<.134
  const wind=hammer?max(0,1-abs(clang-.045)*3.63):0
  const pop=reveal?max(0,1-age*1.273):0
  const glowUp=reveal?min(1,max(0,(age-.116)*2.56)):1
  const shine=forge?max(0,1-clang*1.737):pop
  person.tick(t,wind,reveal?.731+cos(t*5.66)*.154:0,max(0,1-age*.352),forge?0:glowUp)
  fire.children.forEach((g,i)=>g.scale.y=.769+.163*sin(t*4.3+i*2.65)+.1*cos(t*8.67+i)+.166*shine)
  glow.intensity=3.964+.38*sin(t*6.11)+.355*cos(t*8.13)+shine*8.22
  token.visible=forge||reveal&&age<.18
  sparkles(clang-.048,reveal)
  for(let j=0;j<3;j++){
   let o=models[j];o.visible=j===index&&!forge&&glowUp>.002
   if(!o.visible)continue
   o.position.set(-1.341,1.893+.087*sin(t*2.613)+pop*.724,1.256)
   o.scale.setScalar(glowUp*(1.104+.453*pop))
   o.rotation.y=.497*sin(t*1.371)-.243+tau*pop
   o.tick(t,shine)
  }
 }
 function draw(c){
  button(ctx,c,'Esc',26,23,94,47,ctx.exit,false,23)
  panel(c,138,22,339,49,ink,brassCss,23,3);txt(c,'GUS’S BLACKSMITH SHOP',307,47,23,cream)
  ticket(c)
  let forge=mode==='forge',reveal=mode==='reveal',paints=mode==='paints'
  const title=forge?'Catch the light':reveal?'It’s alive!':paints?'Projector colors':'The Slop Cannon'
  const subtitle=forge?'LIGHT   '+(count+1)+'   /   3':reveal?'FRESH FROM THE FORGE':paints?'GUS’S PAINT BOX':mode==='offer'?'A JOB FOR TWO':'WORK ORDER   •   001'
  rect(c,836,92,299,39,green,22)
  txt(c,subtitle,986,112,20,cream)
  txt(c,title,986,168,42,ink)
  let hint='',action=''
  if(forge){
   dial(c,angle,goal(),spread(),ready(),count)
   action='Strike'
   hint=ctx.touch?'Tap Strike when the light is in the arc':'Space   Strike as the light enters the arc'
   ctx.button(835,231,300,275,use)
  }else if(reveal){
   reel(c,986,288,46,brassCss)
   txt(c,paint[index][0],986,372,39,green)
   txt(c,burn+' / 3   star hits',986,417,25,ink)
   txt(c,'Your projector is ready.',986,475,25,ink,'center','Body')
   hint=ctx.touch?'Tap to ride to the cinema':'Space   Ride to the cinema'
   action='To the cinema'
  }else if(paints){
   for(let j=0;j<3;j++){
    let chosen=j===index,x=855+j*131,col='#'+paint[j][1].toString(16).padStart(6,'0')
    if(chosen)oval(c,x,301,46,46,gold,0,ink,3)
    reel(c,x,301,chosen?36:30,col)
    if(q.finishes&(1<<j)){
     oval(c,x+21,328,15,15,green,0,cream,2);icon(c,'tick',x+21,328,.754,cream)
    }
    ctx.button(x-57,239,113,116,()=>select(j))
   }
   txt(c,paint[index][0],986,398,36,ink)
   txt(c,q.style===index?'Showing at the cinema':project()?'Ready to wear':'Faster lights   •   No coal needed',986,455,23,green,'center','Body')
   hint=ctx.touch?'Tap a reel to preview':'A / D   Browse      Space   Select'
   action=q.style===index?'To the cinema':project()?'Use this color':'Forge this color'
  }else{
   const offer=mode==='offer',full=missing()===-1
   const info=[['Lost lens','Mine No. 1'],['Film reel','Popcorn'],['Coal',min(5,s.coal)+' / 5']]
   for(let j=0;j<3;j++){
    let a=done(j),y=243+84*j,active=!offer&&!full&&row===j
    rect(c,786,y,397,70,active?gold:a?'#c0e5ad':'#f0d8a5',18,active?ink:null,3)
    badges(c,j,819,y+35)
    txt(c,info[j][0],853,y+35,25,ink,'left')
    txt(c,a?'Ready':info[j][1],1161,y+35,21,a?green:'#813f2a','right','Body')
    if(!offer&&!a)ctx.button(786,y,397,70,()=>{select(j);use()})
   }
   hint=offer?(ctx.touch?'Tap to accept':'Space   Accept the job'):full?'Five coal due on completion':ctx.touch?'Tap a missing item to travel':'W / S   Choose      Space   Travel'
   action=offer?'Take the job':full?'Start the forge':(done(row)?missing():row)===1?'To the popcorn stand':'To Mine No. 1'
  }
  button(ctx,c,action,803,525,366,66,use,true,28)
  txt(c,hint,986,620,21,ink,'center','Body')
  const speech=mode==='offer'?'The old projector ate my best movie. Took the rat three days to get out. Help me build a Slop Cannon?':
   mode==='list'?missing()<0?'Got the lot! I’ll swing. You tell me when the light hits the colored arc.':
    (done(row)?missing():row)===1?'The popcorn stand has our reel. Help with a batch and they’ll hand it over.':
    (done(row)?missing():row)===0?'Walk right from any gallery entrance. Flick the rat has the lens. Line up his three rings.':
    'Five coal for the forge. The company store sells my leftovers back to me.':
   forge?text||'Catch the white light in the bright arc. Three good hits and we’ve got a picture.':
   reveal?'Now that’s a Slop Cannon. Get it to the cinema! I promised my ma a front row seat.':
   project()?'Plenty of light in this one. I can see the freckles on a rat in the back row.':
   'Want a fresh coat? Same trick, faster lights. Paint’s on the house.'
  panel(c,41,541,660,137,cream,ink,26,4)
  rect(c,69,517,147,46,redCss,21,ink,3)
  txt(c,'Gus',142,539,27,cream)
  wrap(c,speech,73,588,593,24,ink,29)
 }
 return {scene,camera,update,draw,get mode(){return mode},get ready(){return ready()},get strikes(){return count}}
}
const brassCss='#ffa64b',redCss='#b44139'
