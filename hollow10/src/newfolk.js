// Copper Falls neighbors. +Z is the face, with a separate rig for ears, blinks and tails.
import {group,ball,box,rod,cyl,ring,bake} from './geo.js'
const {sin,cos,PI,abs,max,min}=Math
const pair=[-1,1], ink=0x301929,vanilla=0xffedca,snow=0xfff7e4,peach=0xff917b,
      amber=0xef6840,butter=0xffcc42,russet=0x99442b,plum=0x512538,berry=0xdd3452,
      jade=0x007271,coal=0x263149,apricot=0xf59031
const skins={bunny:vanilla,fox:0xe9591c,owl:0x81515b,otter:0xb56439}
const accent={bunny:berry,fox:coal,owl:jade,otter:0x42beb8}
const pip=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,7)
const line=(p,a,b,r,c,r2=r)=>rod(p,a,b,r,c,r2,6)
function stitch(p,coords,r,c){
 for(let j=1;j<coords.length;j++)line(p,coords[j-1],coords[j],r,c)
}
function bow(p,x,y,z,r,c,m){
 const a=group(p,x,y,z)
 for(const i of pair){
  ball(a,i*r*.56,0,0,r*.57,r*.44,r*.29,c).rotation.z=i*.31
  line(a,[i*r*.12,0,0],[i*r*.56,-r*.66,-r*.16],r*.093,c,r*.23)
 }
 pip(a,0,0,r*.14,r*.338,m)
 return a
}
function petal(p,x,y,z,r,c,inner){
 for(let i=0;i<6;i++){
  let a=i*PI/3
  ball(p,x+r*.6*sin(a),y+r*.6*cos(a),z,r*.31,r*.41,r*.24,c,7).rotation.z=-a
 }
 ball(p,x,y,z+r*.25,r*.445,r*.445,r*.316,inner,8)
}
function ringFront(p,x,y,z,r,t,c){
 const a=ring(p,x,y,z,r,t,c)
 a.rotation.x=0
 return a
}
function eyes(p,lashes,large){
 for(const i of pair){
  let a=group(p,i*(large?.235:.238),0,0)
  a.rotation.y=i*.3
  if(large)a.scale.setScalar(1.23)
  ball(a,0,0,0,.069,.109,.043,ink,12)
  ball(a,0,-.055,.031,.041,.037,.013,0x693a32,8)
  ball(a,-.018,.044,.038,.021,.026,.014,snow,8)
  if(lashes){
   line(a,[i*.027,.061,.009],[i*.116,.112,.011],.021,ink,.008)
   line(a,[i*.044,.041,.01],[i*.116,.064,.01],.016,ink,.006)
  }
 }
}
function cheeks(h,width,height,depth){
 for(const i of pair){
  let a=group(h,i*width,height,depth)
  a.rotation.y=i*.62
  ball(a,0,0,0,.092,.048,.028,peach)
  for(let k=0;k<2;k++)line(a,[-.025+k*.039,-.018,.024],[-.008+k*.039,.017,.026],.008,0xdd5d50)
 }
}
function rabbit(h,b){
 ball(h,0,0,0,.599,.491,.498,vanilla,16)
 for(const i of pair){
  ball(h,i*.286,-.129,.143,.315,.262,.303,vanilla,12)
  ball(h,i*.086,-.104,.421,.143,.108,.104,snow,12)
  ball(h,i*.236,.234,.398,.07,.022,.019,0xb46540).rotation.z=-.15*i
  ball(h,i*.073,-.074,.505,.015,.011,.011,russet,7)
  for(let j=0;j<3;j++){
   let x=.326+.042*j
   pip(h,i*x,-.194+.022*(j%2),.432-.015*j,.011,0xcc6b4c)
  }
 }
 cheeks(h,.382,-.108,.419)
 for(let i of pair)box(h,.024*i,-.202,.505,.046,.072,.025,snow,.008)
 stitch(h,[[-.114,-.144,.522],[-.061,-.169,.533],[0,-.139,.531],[.059,-.17,.534],[.117,-.14,.521]],.011,plum)
 ball(h,0,-.068,.536,.064,.044,.044,0xad4656)
 line(h,[0,-.138,.54],[0,-.072,.54],.01,plum)
 ball(h,0,.381,.244,.069,.12,.082,vanilla).rotation.z=.723
 ball(h,-.067,.414,.241,.044,.104,.074,vanilla).rotation.z=1.164
 petal(h,-.351,.348,.301,.132,butter,0xb65b23)
 // Puff sleeves and a red flared skirt, with tiny daisies along the hem.
 const skirt=cyl(b,0,.766,0,.345,.453,.428,berry,20)
 skirt.scale.z*=.886
 const frill=cyl(b,0,.57,0,.453,.46,.077,vanilla,20);frill.scale.z*=.89
 for(let i=0;i<16;i++){
   let u=i*PI/8
   ball(b,.425*sin(u),.558,.37*cos(u),.084,.066,.057,snow,7).rotation.y=u
   let a=group(b,.416*sin(u),.718,.368*cos(u))
   a.rotation.set(-.221,u,0,'YXZ')
   if(!(i%2))petal(a,0,0,.011,.057,vanilla,butter)
   else pip(a,0,0,.017,.024,0xff9191)
 }
 let belt=cyl(b,0,.965,0,.379,.392,.095,0xff8993,16)
 belt.scale.z*=.906
 for(let i of pair)ball(b,i*.101,1.251,.249,.137,.114,.047,snow).rotation.z=i*.42
 bow(b,0,1.206,.305,.133,0x22817a,butter)
 bow(b,0,.936,-.351,.189,0xf17781,berry).rotation.y=PI
}
function ear(p,i){
 let e=group(p,i*.268,.293,-.027)
 ball(e,0,.246,.004,.145,.341,.116,vanilla,14)
 ball(e,0,.277,.058,.084,.256,.079,0xff988c,12)
 return e
}
function fox(h,b){
 ball(h,0,0,0,.598,.49,.521,skins.fox,14)
 for(const i of pair){
  // Outer tufts extend beyond the base of the ear.
  line(h,[i*.34,.06,0],[i*.59,.536,-.014],.238,ink,.031)
  line(h,[i*.34,.041,.064],[i*.572,.468,.047],.221,skins.fox,.022)
  line(h,[i*.377,.132,.173],[i*.538,.402,.125],.136,0xffb292,.011)
  line(h,[i*.231,-.202,.207],[i*.678,-.047,.221],.208,vanilla,.008)
  line(h,[i*.303,-.247,.218],[i*.606,-.227,.231],.134,vanilla,.008)
  ball(h,i*.24,-.211,.299,.248,.152,.148,vanilla,12).rotation.z=.16*i
  ball(h,i*.226,.19,.427,.081,.026,.031,plum).rotation.z=.266*i
 }
 ball(h,0,-.151,.408,.245,.194,.247,vanilla,14)
 ball(h,0,-.075,.565,.173,.106,.106,skins.fox)
 ball(h,0,-.098,.667,.126,.082,.078,ink)
 ball(h,-.033,-.057,.729,.031,.014,.012,0xb29187,7)
 stitch(h,[[-.082,-.222,.625],[0,-.245,.628],[.109,-.204,.617],[.133,-.169,.607]],.012,plum)
 let hat=group(h,-.035,.401,0);hat.rotation.z=.109
 cyl(hat,0,.014,0,.417,.39,.162,coal,18)
 cyl(hat,0,.013,0,.409,.397,.041,butter,18)
 ball(hat,0,.127,-.012,.471,.132,.428,0x244665,16)
 ball(hat,0,-.046,.32,.389,.044,.249,0x1e2136,16)
 for(let i of pair){
  line(hat,[i*.078,.127,.422],[i*.176,.152,.395],.024,butter,.011)
  line(hat,[i*.078,.091,.428],[i*.14,.101,.415],.019,butter,.009)
 }
 ball(hat,0,.104,.417,.077,.071,.032,butter)
 ball(hat,0,.104,.441,.034,.043,.017,russet)
 // Double breasted conductor coat.
 for(let i of pair){
  for(let j of [0,1,2])pip(b,i*.122,.711+.135*j,.295+.03*sin(j*1.54),.034,butter)
  line(b,[i*.245,1.277,.194],[i*.034,1.002,.342],.069,0x425681,.024)
 }
 box(b,0,1.159,.288,.165,.251,.05,snow,.02)
 bow(b,0,1.201,.34,.135,0xd82925,0xff6639)
}
function owl(h,b){
 ball(h,0,0,0,.616,.501,.478,0x674259,14)
 for(let i of pair){
  line(h,[i*.315,.174,.03],[i*.607,.49,-.088],.233,0x66455c,.014)
  line(h,[i*.385,.257,.09],[i*.605,.356,.031],.143,0x66455c,.018)
  ball(h,i*.236,-.025,.262,.328,.366,.23,0xedb976,14).rotation.z=.166*i
  ball(h,i*.227,.012,.321,.279,.29,.184,vanilla,14)
  const brow=group(h,i*.249,.334,.301)
  brow.rotation.set(0,i*.379,i*.315,'YXZ')
  ball(brow,0,0,0,.229,.064,.065,vanilla,12)
  line(brow,[i*.074,.014,.002],[i*.311,.036,-.066],.055,vanilla,.003)
  ball(brow,i*.087,-.043,-.004,.094,.034,.033,vanilla,8).rotation.z=-.255*i
  line(h,[i*.44,.024,.517],[i*.592,.062,.035],.021,0xb06531)
  ringFront(h,i*.239,.009,.54,.184,.031,plum)
  ringFront(h,i*.239,.009,.552,.182,.023,0xf6a93a)
  line(h,[i*.33,.175,.558],[i*.278,.195,.558],.012,snow)
  for(let j=0;j<3;j++)ball(h,i*(.216+j*.074),-.226+j*.025,.451-.009*j,.021,.025,.014,0xa26554).rotation.z=-i*.49
 }
 line(h,[-.063,.045,.542],[.063,.045,.542],.024,butter)
 line(h,[0,-.076,.489],[0,-.239,.639],.092,apricot,.014)
 ball(h,0,-.093,.547,.095,.067,.092,butter)
 for(let i=0;i<3;i++)ball(h,(i-1)*.102,.396,.26-.029*(i%2),.037,.057,.024,0xaa6c60,7).rotation.z=.3*(i-1)
 // Tweed jacket, necktie, waistcoat and watch.
 for(let i of pair)line(b,[i*.205,1.237,.226],[i*.081,.844,.32],.084,0x195256,.026)
 ball(b,0,1.112,.31,.115,.197,.048,vanilla)
 for(let i=0;i<3;i++)pip(b,0,.68+i*.114,.32,.03,butter)
 bow(b,0,1.168,.389,.159,0xb52b49,amber)
 const watch=group(b,.226,.77,.261)
 watch.rotation.y=.456
 box(watch,0,-.059,-.02,.172,.074,.061,0x17505a,.013)
 ball(watch,0,0,0,.087,.087,.025,butter)
 ball(watch,0,0,.016,.063,.063,.023,snow)
 line(watch,[0,0,.04],[-.03,.028,.04],.006,ink)
 line(watch,[0,0,.04],[.029,.009,.04],.006,ink)
 stitch(b,[[.235,.856,.294],[.21,.876,.296],[.108,.816,.351],[.011,.898,.34]],.01,butter)
}
function otter(h,b){
 ball(h,0,0,0,.606,.491,.487,skins.otter,16)
 for(const i of pair){
  ball(h,i*.505,.169,0,.156,.158,.128,0x99472a,12)
  ball(h,i*.511,.171,.056,.104,.099,.091,0xf09767)
  ball(h,i*.244,.222,.388,.059,.022,.02,0x7b3523).rotation.z=-i*.22
 }
 ball(h,0,-.196,.206,.427,.263,.29,0xffbd79,14)
 ball(h,0,-.247,.474,.108,.084,.032,plum)
 ball(h,0,-.272,.497,.076,.039,.015,0xff776e)
 for(const i of pair){
  ball(h,i*.097,-.153,.435,.164,.113,.116,0xffdea0,12)
  for(let j=0;j<3;j++){
    pip(h,i*(.135+j*.034),-.165+.035*(j%2),.551-(j*j*.0055),.011,0xa05036)
  }
  for(let j of [0,1])line(h,[i*.194,-.178+j*.038,.497],[i*.491,-.218+j*.135,.451],.012,plum,.006)
 }
 ball(h,0,-.086,.55,.104,.064,.055,0x542436,12)
 ball(h,-.024,-.061,.592,.026,.012,.009,0xffab89,7)
 cheeks(h,.38,-.078,.361)
 // A tilted ivory toque with a cherry patch, worn high enough to see her face.
 let cap=group(h,.041,.391,0);cap.rotation.z=-.143
 cyl(cap,0,.035,0,.399,.416,.164,snow,16)
 cyl(cap,0,.025,0,.416,.418,.053,berry,16)
 for(let j=0;j<8;j++){
  let a=j*PI/4
  ball(cap,.302*sin(a),.192+.022*sin(3*a),.297*cos(a),.186,.183,.187,snow,10)
 }
 ball(cap,0,.226,-.009,.296,.195,.288,snow,12)
 bow(cap,.249,.009,.336,.134,berry,0xfa9077).rotation.y=.57
 // Gingham breakfast apron with a sunny-side-up pocket.
 const hem=cyl(b,0,.736,0,.381,.397,.385,snow,16)
 hem.scale.z*=.89
 const trim=cyl(b,0,.593,0,.399,.404,.051,berry,16);trim.scale.z*=.899
 for(const i of pair)line(b,[i*.21,1.282,.189],[i*.142,.959,.292],.04,vanilla)
 for(let j=-6;j<=6;j++){
  let arc=j*PI/16
  line(b,[.38*sin(arc),.882,.338*cos(arc)],[.395*sin(arc),.608,.352*cos(arc)],.012,0xe75951)
 }
 box(b,0,1.029,.312,.351,.271,.051,snow,.034)
 ball(b,0,1.037,.34,.101,.089,.024,0xffdfaf)
 ball(b,0,1.033,.364,.064,.057,.031,0xff9631)
 bow(b,0,.925,-.358,.172,berry,vanilla).rotation.y=PI
}
function clothes(kind,b){
 let c=accent[kind]
 ball(b,0,.831,0,.34,.318,.29,c,12)
 ball(b,0,1.016,0,.367,.396,.316,c,12)
 cyl(b,0,1.329,.006,.18,.204,.204,skins[kind],10)
 if(kind==='owl'||kind==='fox'){
  let coat=cyl(b,0,.825,0,.343,.369,.497,c,16)
  coat.scale.z*=.889
  let belt=cyl(b,0,.596,0,.371,.371,.079,kind==='fox'?0x152138:0x1c484f,16)
  belt.scale.z*=.89
 }
}
function arms(kind,a,i){
 let color=accent[kind],skin=skins[kind]
 if(kind==='owl'){
  ball(a,-.015*i,-.039,.015,.116,.154,.153,0x754451)
  ball(a,.084*i,-.216,-.036,.191,.277,.225,skin).rotation.z=.2*i
  for(let n=0;n<3;n++)ball(a,.109*i,-.352+.042*n,-.176+.14*n,.135,.213,.098,n%2?0x975960:0x754451).rotation.x=.323
  for(let n=0;n<3;n++)line(a,[i*.25,-.143,.096-.082*n],[i*.25,-.199,.092-.088*n],.026,0xd69473,.004)
  return
 }
 let hand=kind==='fox'?0x562632:skin
 let puff=kind==='bunny'?snow:color
 ball(a,.029*i,-.025,0,.153,.162,.149,puff)
 line(a,[.059*i,-.05,0],[.169*i,-.258,.003],.144,puff,.129)
 line(a,[.138*i,-.193,0],[.2*i,-.333,.039],.146,kind==='fox'?butter:kind==='bunny'?berry:snow,.134)
 line(a,[.17*i,-.314,.028],[.152*i,-.445,.096],.114,hand,.111)
 ball(a,.144*i,-.458,.095,.128,.141,.136,hand)
 ball(a,.092*i,-.455,.193,.056,.072,.064,hand,8)
}
function legs(kind,l,i){
 let foot=kind==='bunny'?0xb7353e:kind==='owl'?apricot:0x6a392f
 let hose=kind==='fox'?coal:kind==='owl'?0x4d3443:vanilla
 line(l,[0,0,0],[0,-.355,.012],.128,hose,.111)
 if(kind==='owl'){
  ball(l,0,-.432,.029,.156,.11,.187,foot)
  for(let n=-1;n<=1;n++)ball(l,n*.088,-.47,.132,.056,.058,.119,butter,8)
 }else{
  cyl(l,0,-.297,0,.129,.121,.078,kind==='bunny'?0xf5af48:kind==='fox'?0x684035:accent[kind])
  ball(l,0,-.421,.041,.159,.123,.198,foot,12)
  ball(l,0,-.49,.039,.159,.054,.201,0x342335)
  line(l,[-.107,-.373,.167],[.105,-.373,.167],.027,kind==='bunny'?0xe05036:0x613036)
  box(l,i*.048,-.365,.209,.064,.046,.027,butter,.009)
 }
}
function tailShape(k,tail){
 if(k==='bunny')ball(tail,0,.017,-.119,.155,.152,.15,snow)
 if(k==='fox'){
  line(tail,[0,0,0],[.131,.091,-.371],.092,0xb93b19,.204)
  ball(tail,.221,.181,-.503,.217,.231,.344,skins.fox,12).rotation.set(.632,-.412,0)
  line(tail,[.271,.245,-.621],[.322,.43,-.748],.216,vanilla,.142)
  line(tail,[.322,.419,-.745],[.278,.625,-.883],.148,vanilla,.012)
 }
 if(k==='otter'){
  line(tail,[0,0,0],[.082,-.041,-.279],.136,skins.otter,.118)
  ball(tail,.082,-.041,-.279,.115,.12,.124,skins.otter)
  line(tail,[.082,-.041,-.28],[.182,.114,-.554],.118,skins.otter,.023)
 }
 if(k==='owl')for(let i=-1;i<=1;i++)ball(tail,.114*i,-.046,-.056,.083,.133,.239,0x69425b).rotation.x=.488
}
export function newFriend(kind){
 const root=group(null),upper=group(root),body=group(upper),h=group(upper,0,kind==='otter'?1.756:1.787,0)
 const tail=group(upper,0,.748,-.288)
 const parts=root.parts={head:h,body,tail}
 clothes(kind,body)
 const make={bunny:rabbit,fox,otter,owl}[kind]
 make(h,body)
 tailShape(kind,tail)
 for(let o of [body,h,tail])bake(o)
 let eyesAt={bunny:[.047,.45],fox:[.054,.467],owl:[.006,.486],otter:[.067,.435]}[kind]
 let blink=group(h,0,...eyesAt)
 eyes(blink,kind==='bunny'||kind==='otter',kind==='owl');bake(blink)
 for(let i of pair){
  let l=parts['leg'+i]=group(root,.181*i,.536,0)
  let a=parts['arm'+i]=group(upper,.354*i,1.169,0)
  arms(kind,a,i);bake(a)
  legs(kind,l,i);bake(l)
  if(kind==='bunny')parts['ear'+i]=bake(ear(h,i))
 }
 const phase={otter:.7,owl:2.13,fox:1.68,bunny:0}[kind]
 root.tick=(t,walk=0)=>{
  let f=t+phase,beat=f*10.4,v=sin(beat),u=cos(beat)
  let wave=max(0,sin(.89*f)-.89)/.11*(1-walk),lift=kind==='owl'?.65:1
  upper.position.y=.022*sin(f*3.6)+.098*walk*abs(u)
  upper.rotation.z=.041*walk*v+.019*sin(f*1.73)
  h.rotation.set(-.168+.043*sin(f*2.7),.111*cos(2.19*f),-.064*cos(f*2.41)-.095*wave)
  blink.scale.y=max(.082,min(1,abs(sin(f*.81+1.27))*(kind==='owl'?8:17)))
  tail.rotation.y=(kind==='fox'?-.39:0)+.31*sin(f*3.15)
  tail.rotation.x=.099*sin(f*3.799)+.072*walk*u-.24*wave
  for(let i of pair){
   const arm=parts['arm'+i],leg=parts['leg'+i]
   leg.rotation.x=i*v*.62*walk
   leg.position.y=.536+.115*walk*max(0,i*u)
   arm.rotation.x=-.169-i*v*.692*walk
   arm.rotation.z=i*(.041+.062*sin(f*2.2))+(i<0?0:wave*lift*(1.973+.22*sin(f*20)))
   if(kind==='bunny')parts['ear'+i].rotation.set(-.109+.117*walk*v,.065*i,-i*(i<0?.42:.243)+.086*sin(f*4+i))
  }
 }
 root.tick(0)
 return root
}
