// Portrait menus. Only the drawing and hit targets live here. The desktop and
// pocket versions share their transactions, save data, travel and social logic.
import {rect,oval,line,poly,icon} from './painter.js'
import {txt} from './ui.js'
import {sites,site,villagers} from './places.js'
import {badges,journalRows,xp,tools} from './menus.js'
import {projects,favors} from './county.js'
const {min,max,floor,sin,cos,PI,abs}=Math
const paper='#fff6de',ink='#28213d',stone='#70615e',peach='#eb8561',honey='#ffcf64',mint='#c4ead1',moss='#116b5a',white='#fffdf1',rule='#e5d9bd'
export const fullMenu=k=>['map','neighbors','journal','shop','projects'].includes(k)
const heading={map:'County rail',journal:'Miner’s journal',neighbors:'Neighbors',shop:'Company Store',projects:'Union Hall'}
function text(c,str,x,y,size,limit,col=ink,align='center',font='Fat'){
 c.font=size+'px '+font+',sans-serif'
 txt(c,str,x,y,min(size,size*limit/max(1,c.measureText(str).width)),col,align,font)
}
function para(c,str,x,y,width,space,size=29,col=stone,align='left'){
 if(space<21)return
 let lines=[],step
 do{
  lines=[''];step=size*1.16;c.font=size+'px Body,sans-serif'
  for(let word of str.split(' ')){
   let n=lines.length-1,a=(lines[n]?lines[n]+' ':'')+word
   if(c.measureText(a).width<=width||!lines[n])lines[n]=a
   else lines.push(word)
  }
  if(lines.length*step<=space||size<=20)break
  size--
 }while(size>0)
 if(lines.length*step>space)return
 lines.forEach((t,i)=>txt(c,t,x,y+space*.5+(i-(lines.length-1)*.5)*step,size,col,align,'Body'))
}
function path(c,d,col,edge,w=3){
 const p=new Path2D(d)
 if(col){c.fillStyle=col;c.fill(p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
}
function place(c,x,y,scale,fn){
 c.save();c.translate(x,y);c.scale(scale,scale);fn();c.restore()
}
function arrow(c,x,y,d,col=moss,k=1){line(c,[x-d*7*k,y-14*k,x+d*7*k,y,x-d*7*k,y+14*k],col,6*k)}
function heart(c,x,y,k,col){
 place(c,x,y,k,()=>path(c,'M0 14C-8 7 -18 2 -17 -7Q-15 -22 0 -11Q15 -22 17 -7C18 2 8 7 0 14Z',col))
}
function action(c,tap,x,y,w,h,label,fn,primary=true){
 rect(c,x,y+5,w,h,primary?'#0c5045':'#c2d9ba',h/2)
 rect(c,x,y,w,h,primary?moss:'#d8eed0',h/2)
 text(c,label,x+w*.5,y+h*.5,34,w-53,primary?white:moss)
 tap(x,y-2,w,h+7,fn)
}
function tabs(c,tap,y,labels,active,pick){
 const w=704/labels.length,baseline=y+42
 line(c,[0,baseline,720,baseline],rule,2)
 labels.forEach((s,i)=>{
  const x=8+w*(.5+i),on=active===i
  text(c,s,x,y,labels.length>=4?28:30,w-15,on?moss:stone)
  if(on)rect(c,x-w*.4,baseline-6,w*.8,7,moss,4)
  tap(x-w*.5,y-41,w,83,()=>pick(i))
 })
}
function supplies(c,s,y){
 const assets=[['scrip',s.money],['coal',s.coal],['gem',s.gems]]
 assets.forEach(([k,v],i)=>{
  const x=140+220*i
  icon(c,k,x-41,y,1.31)
  text(c,String(v),x-4,y,34,98,ink,'left')
  if(i)line(c,[x-111,y-19,x-111,y+19],rule,3)
 })
}
// Small hand-drawn station signs. Each has the same baseline and a clear
// silhouette even when zoomed out on a nearly square screen.
const trim='#533646',tile='#e15f48',board='#a96343',cream='#fff4ce',teal='#279c95',brass='#fbaa3c',shadow='#713741'
function pine(c,x,y,k,tone='#378c66',hi='#5db66e'){
 place(c,x,y,k,()=>{
  oval(c,0,0,23,8,'#344f5329')
  rect(c,-4,-19,8,18,'#80533d',3)
  path(c,'M-19 -11Q-25 -12 -11 -31Q-18 -30 -14 -38L-3 -60Q0 -66 3 -60L15 -37Q19 -31 12 -31Q25 -12 19 -11Q0 -5 -19 -11Z',tone)
  path(c,'M0 -61L-12 -32L-6 -34L-17 -14L-4 -19L1 -38L-4 -35Z',hi)
 })
}
function mountain(c,x,y,k,night){
 place(c,x,y,k,()=>{
  path(c,'M-68 30Q-79 28 -70 16L-13 -64Q2 -81 15 -62L76 22Q82 36 53 36Q0 42 -68 30',night?'#453056':'#76928a')
  path(c,'M-71 26L-12 -62Q2 -81 12 -61L18 -31L-8 -5L-21 25Z',night?'#61416c':'#9ab69a')
  path(c,'M-42 -22L-13 -64Q0 -81 14 -63L43 -23L20 -28L6 -17L-7 -31L-18 -22L-26 -31Z',night?'#875780':'#fff3c6')
 })
}
function cabin(c,roof=tile,body=cream){
 rect(c,-33,-8,66,45,body,4,trim,4)
 rect(c,-29,27,58,6,'#c87b50',2)
 rect(c,14,-33,11,25,board,2,trim,3)
 path(c,'M-42 0L-7 -31Q0 -37 7 -31L42 0L40 7L-40 7Z',roof,trim,4)
 line(c,[-30,-1,-4,-25,2,-25,27,-4],'#ffffff58',4)
 rect(c,-8,11,16,25,board,4,trim,3)
 for(let d of [-1,1])rect(c,d*20-5,13,10,11,honey,2,trim,2)
}
function wheel(c){
 line(c,[-21,38,0,-3,21,38],tile,9)
 oval(c,0,-4,35,35,'#ffe3a35c',0,trim,5)
 for(let j=0;j<8;j++){
  let x=35*cos(j*PI/4),y=-4+35*sin(j*PI/4)
  line(c,[0,-4,x,y],cream,3)
  rect(c,x-8,y-4,16,14,[tile,honey,teal,peach][j%4],6,trim,2.7)
 }
 oval(c,0,-4,8,8,honey,0,trim,3)
}
function gem(c,x,y,k,co){
 place(c,x,y,k,()=>{
  poly(c,[-12,12,-17,-12,-3,-35,11,-13,8,12],co,trim,3)
  poly(c,[-14,-12,-3,-30,2,-13,-4,-7],'#ffffffa3')
  line(c,[-2,-7,-3,8],'#ffffff80',3)
 })
}
function pick(c){
 line(c,[-28,33,15,-18],trim,17);line(c,[-28,33,15,-18],board,9)
 path(c,'M-27 -32Q19 -48 39 17L5 -15Z','#9baaba',trim,5)
 rect(c,0,-24,17,15,honey,3,trim,3)
}
function fish(c){
 poly(c,[-11,-1,-40,-22,-36,17],teal,trim,5)
 oval(c,3,0,29,20,'#54cdcd',0,trim,4)
 oval(c,-7,4,10,7,teal,-.5)
 oval(c,16,-4,4,5,trim)
}
function star(c,x,y,r,co=honey){
 let points=[]
 for(let j=0;j<10;j++){
  const a=j*PI/5,sz=j%2?r*.52:r
  points.push(x+sin(a)*sz,y-cos(a)*sz)
 }
 poly(c,points,co,trim,r*.12)
}
function cart(c){
 for(let d of [-1,1]){
  icon(c,'coal',d*14,-12,1.25)
  oval(c,d*19,27,9,9,'#667493',0,trim,4)
 }
 icon(c,'coal',0,-22,1.1)
 poly(c,[-32,19,32,19,42,-11,-42,-11],peach,trim,4)
 rect(c,-45,-14,90,8,brass,3,trim,4)
 line(c,[-20,8,21,8],shadow,4)
}
// A common language for the atlas, station ticket and journal. All signs
// use a roughly 84×84 viewBox centred on the station's tappable point.
function signalTower(c){
 for(const d of [-1,1]){
  const arcs=['M23 -35 Q42 -22 23 -9','M14 -30 Q26 -22 14 -14']
  c.save();c.scale(d,1)
  for(const p of arcs){path(c,p,null,trim,8);path(c,p,null,honey,3.4)}
  c.restore()
 }
 line(c,[0,-15,0,-8],trim,5)
 oval(c,0,-24,10,10,tile,0,trim,4)
 oval(c,-2,-26,4,4,'#fff6bb')
 for(const d of [-1,1]){
  line(c,[3*d,-12,22*d,32],trim,11)
  line(c,[3*d,-12,22*d,32],tile,5)
 }
 line(c,[-11,7,14,21,-14,21,11,7],trim,4)
 line(c,[-11,7,14,21,-14,21,11,7],brass,1.7)
 rect(c,-15,-9,30,14,cream,3,trim,3)
 rect(c,-9,-5,18,6,teal,2)
 rect(c,-30,31,60,7,brass,3,trim,3)
}
function turntable(c){
 rect(c,-40,-31,80,67,'#bc4e43',10,trim,4)
 rect(c,-40,-35,80,62,'#ff8867',10,trim,4)
 oval(c,-10,-4,25,25,'#29223a',0,trim,3)
 for(let i=0;i<3;i++)oval(c,-10,-4,13+i*4,13+i*4,'#0000',0,'#65516f',1.3)
 for(let i=0;i<2;i++){
  c.save();c.translate(-10,-4);c.rotate(PI*i)
  poly(c,[-22,-8,-15,-19,-6,-8,-10,-3],'#b2bae175');c.restore()
 }
 oval(c,-10,-4,10,10,honey,0,trim,1)
 oval(c,-10,-4,3.4,3.4,ink)
 oval(c,27,-22,5,5,mint,0,trim,3)
 line(c,[27,-16,23,1,11,12],trim,7)
 line(c,[27,-16,23,1,11,12],cream,3)
 line(c,[13,9,8,15],honey,5)
 oval(c,29,16,4,4,ink)
}
function cablecar(c){
 line(c,[-41,-26,40,-41],trim,5)
 line(c,[-11,-33,-1,-20,11,-34],trim,5)
 for(let d of [-1,1])oval(c,d*11,-33-d*2,5,5,honey,0,trim,3)
 rect(c,-33,-21,66,56,tile,16,trim,4)
 rect(c,-27,-14,54,26,'#9bddd9',8,trim,3)
 line(c,[-9,-13,-9,10],trim,4)
 line(c,[9,-13,9,10],trim,4)
 for(let x of [-19,-1,17])line(c,[x,-3,x+4,-8],cream,3)
 line(c,[-25,20,25,20],cream,4)
 rect(c,-8,16,16,10,honey,3,trim,2)
}
function wing(c){
 path(c,'M-5 5 Q-11 24 -31 31',null,trim,5)
 line(c,[-34,24,-28,35],tile,6)
 line(c,[-20,17,-14,28],brass,5)
 path(c,'M0 -27Q-28 -15 -42 18L-6 9L0 27L5 9L42 18Q25 -15 0 -27Z',cream,trim,4)
 path(c,'M0 -25 L-4 6 L-21 10Z',teal)
 path(c,'M0 -25 L3 6 L22 11Z',tile)
 line(c,[0,-23,0,24],trim,3)
 line(c,[-38,14,-4,6,0,20,4,6,38,14],brass,3)
}
function observatory(c){
 oval(c,-4,-1,29,29,'#7c8cb0',0,trim,4)
 path(c,'M-30 -3Q-29 -21 -10 -26L-15 -1Z','#9dc3d4')
 path(c,'M-6 -29Q-3 -18 -3 1L14 1Q14 -16 6 -28Z',ink)
 rect(c,-34,1,61,34,'#ffe4bb',5,trim,4)
 for(const i of [-1,1])rect(c,i*19-8,11,9,12,'#7b879a',4,trim,2)
 rect(c,-11,12,14,23,brass,4,trim,2)
 rect(c,-39,-4,71,9,tile,4,trim,3)
 place(c,3,-14,1,()=>{
  c.rotate(-.55)
  rect(c,-4,-7,27,14,honey,2,trim,3)
  rect(c,14,-10,26,20,brass,4,trim,3)
  rect(c,30,-14,9,28,'#7fd6d7',3,trim,3)
 })
 star(c,-32,-29,8,honey)
}
function sign(c,id){
 switch(id){
  case 'radio':signalTower(c);break
  case 'vinyl':turntable(c);break
  case 'tram':cablecar(c);break
  case 'glide':wing(c);break
  case 'stars':observatory(c);break
  case 'tin':
   rect(c,-14,-32,28,17,brass,6,trim,4)
   rect(c,-36,-21,72,54,tile,11,trim,4)
   line(c,[-34,-1,34,-1],trim,4);rect(c,-6,-8,12,15,honey,3,trim,3)
   break
  case 'home':cabin(c,teal);break
  case 'forest':cabin(c,'#bd5b37','#d29859');break
  case 'shop':case 'market':
   rect(c,-34,-5,68,39,cream,4,trim,4)
   rect(c,-24,8,28,16,'#6ccacc',3,trim,3)
   rect(c,12,8,14,26,board,2,trim,2)
   path(c,'M-40 -5L-28 -30L28 -30L40 -5Z',id==='shop'?tile:'#9c579a',trim,4)
   for(let x=-1;x<=1;x++)poly(c,[x*17-4,-28,x*17+4,-28,x*24+6,-5,x*24-6,-5],cream)
   for(let i=-3;i<=3;i++)rect(c,i*11-6,-8,12,12,i%2?tile:cream,4,trim,2)
   break
  case 'mine':case 'deep':
   path(c,'M-46 29L-40 -9L-18 -32L16 -37L39 -16L46 29Z','#696184',trim,4)
   path(c,'M-44 24L-37 -6L-17 -28L6 -32L-12 -13L-28 -9Z','#aba3b2')
   path(c,'M-24 28V7Q-24 -8 -2 -10Q24 -10 24 7V28Z',ink,trim,4)
   for(let d of [-1,1])rect(c,d*26-5,-8,10,39,board,3,trim,3)
   rect(c,-36,-17,72,11,'#e39c55',3,trim,3)
   if(id==='mine')place(c,1,-9,.64,()=>pick(c))
   else {gem(c,-16,22,.75,'#59c8e5');gem(c,3,21,1,'#83eeeb')}
   break
  case 'fish':fish(c);for(let i=0;i<2;i++)oval(c,29+i*7,-24-12*i,6-i,6-i,cream,0,teal,3);break
  case 'race':case 'motor':
   line(c,[-25,33,-25,-32],trim,7)
   rect(c,-23,-31,60,42,white,4,trim,4)
   for(let j=0;j<12;j++)if((j+floor(j/4))%2)rect(c,-23+j%4*15,-31+floor(j/4)*14,15,14,trim,1)
   oval(c,-25,-34,5,5,brass,0,trim,3);break
  case 'arcade':case 'pinball':
   poly(c,[-22,35,-25,18,-34,14,-34,-1,-28,-6,-32,-35,29,-35,28,35],id==='pinball'?'#b467aa':tile,trim,4)
   rect(c,-24,-27,45,28,ink,6)
   star(c,-1,-13,11)
   line(c,[-18,2,-18,-6],trim,5);oval(c,-18,-6,5,5,peach)
   rect(c,-32,1,57,11,'#83d2c1',4,trim,2);break
  case 'bowl':
   path(c,'M-17 -19Q-22 -36 -9 -36Q5 -36 0 -18Q-4 -7 3 5Q14 19 4 35H-22Q-32 20 -21 4Q-14 -6 -17 -19Z',white,trim,4)
   line(c,[-15,-9,-3,-9],tile,5)
   oval(c,18,16,21,21,'#70649d',0,trim,4)
   for(const [x,y] of [[12,6],[22,8],[15,16]])oval(c,x,y,3.5,3.5,ink)
   break
  case 'museum':
   rect(c,-39,-23,78,56,'#76cacf',14,trim,4);rect(c,-43,-30,86,13,teal,6,trim,4)
   place(c,1,6,.77,()=>fish(c));break
  case 'station':case 'freight':
   rect(c,-31,-34,62,65,id==='station'?teal:peach,19,trim,4)
   rect(c,-24,-23,48,25,'#a9def0',7,trim,3);line(c,[0,-22,0,0],trim,3)
   for(let d of [-1,1]){
    oval(c,d*16,15,6,6,honey,0,trim,3)
    line(c,[d*15,31,d*25,40],trim,5)
   }
   rect(c,-10,-40,20,9,honey,4,trim,3);break
  case 'coast':case 'bridge':
   for(let x of [-34,-11,12,35])rect(c,x-5,-18,10,51,board,3,trim,3)
   rect(c,-43,-9,86,16,'#d88856',4,trim,4)
   if(id==='coast'){
    line(c,[25,-10,25,-39],trim,4)
    poly(c,[25,-39,0,-31,25,-22],tile,trim,3)
   }
   break
  case 'farm':
   rect(c,-33,-6,66,42,tile,4,trim,4)
   poly(c,[-41,-4,-21,-29,0,-39,20,-29,41,-4],'#af4c42',trim,4)
   rect(c,-15,4,30,32,shadow,1,cream,4)
   for(let d of [-1,1])line(c,[d*12,8,-d*12,33],cream,3)
   break
  case 'grove':pine(c,-15,38,1.35);pine(c,19,37,1);break
  case 'fair':
   path(c,'M-7 -18L25 -27V16M-7 -18V22',null,trim,9)
   line(c,[-5,-8,24,-16],trim,5)
   oval(c,-18,22,15,10,tile,-.32,trim,4);oval(c,16,16,14,10,honey,-.32,trim,4);break
  case 'light':
   poly(c,[-26,38,-13,-13,12,-13,26,38],cream,trim,4)
   poly(c,[-15,-5,12,-11,16,2,-20,14],tile)
   poly(c,[-21,23,19,10,22,22,-24,35],tile)
   rect(c,-15,-32,30,21,honey,3,trim,4)
   poly(c,[-24,-30,0,-46,24,-30],tile,trim,4);rect(c,-22,-13,44,6,board,3,trim,3);break
  case 'union':case 'hall':
   rect(c,-31,-13,62,49,id==='hall'?'#a894ae':cream,4,trim,3)
   for(let j=-2;j<=2;j++)line(c,[j*13,-9,j*13,32],board,5)
   poly(c,[-42,-10,0,-36,42,-10],id==='hall'?brass:tile,trim,4)
   rect(c,-40,27,80,10,board,3,trim,3);break
  case 'diner':
   rect(c,-36,14,72,14,'#dd8754',8,trim,4)
   rect(c,-40,0,80,15,shadow,7,trim,3)
   rect(c,-40,-7,80,10,'#7fbc58',6,trim,2)
   path(c,'M-37 -6Q-35 -31 -5 -31Q33 -31 37 -6Z',brass,trim,4)
   for(let j=-2;j<=2;j++)oval(c,j*9,-17-(j%2?3:0),3,2,white)
   break
  case 'cart':case 'load':cart(c);break
  case 'lodge':case 'bath':
   oval(c,0,15,41,18,board,0,trim,4);oval(c,0,9,36,12,'#78d7e6',0,trim,3)
   for(let j=-1;j<=1;j++)place(c,j*15,j%2?4:-5,1,()=>path(c,'M0 -38Q-10 -30 0 -19Q7 -13 0 -7',null,white,5));break
  case 'falls':
   rect(c,-41,-28,82,54,'#869585',9,trim,3)
   rect(c,-26,-26,52,55,'#69cec9',5)
   for(let i=0;i<3;i++){line(c,[i*16-16,-20,i*16-16,i*7+4],cream,4);oval(c,i*19-18,26-(i%2)*5,18,9,white)}
   break
  case 'wheel':wheel(c);break
  case 'clock':
   oval(c,0,0,36,36,brass,0,trim,4)
   oval(c,0,0,28,28,cream,0,trim,3)
   line(c,[0,-19,0,1,15,9],ink,5);break
  case 'rescue':
   for(let j=0;j<4;j++)oval(c,(j-1.5)*17,-9-15*(j===1||j===2),8,12,honey,j*.3-.5,trim,3)
   oval(c,0,17,23,18,honey,0,trim,3);break
  case 'golf':
   oval(c,0,20,40,18,'#78c575',0,trim,4);oval(c,4,18,14,6,ink)
   line(c,[6,15,6,-38],white,5);poly(c,[7,-37,-22,-27,7,-15],tile,trim,3);break
  case 'foundry':case 'smith':
   path(c,'M-42 -15H38Q36 1 17 4Q4 15 29 23L32 32H-28Q-28 18 -13 15V5Q-37 0 -42 -15Z','#7488a2',trim,4)
   rect(c,-26,-21,62,10,'#bbcbca',2,trim,3);star(c,-9,-31,11);break
  case 'stage':case 'cinema':
   rect(c,-40,-24,80,58,tile,5,trim,4)
   rect(c,-26,-15,52,42,ink,8,trim,2);star(c,0,6,17)
   rect(c,-43,-32,86,15,'#f0ad41',5,trim,3)
   for(let j=-2;j<=2;j++)oval(c,j*15,-25,3,3,white)
   break
  case 'lift':
   rect(c,-29,-34,58,68,teal,8,trim,4)
   line(c,[-15,7,0,-10,15,7],cream,7);break
  case 'popcorn':
   poly(c,[-25,35,-35,-13,34,-13,25,35],tile,trim,4)
   for(let j=-1;j<=1;j++){
    line(c,[j*22,-7,j*15,32],cream,8)
    oval(c,j*23,-16,14,11,cream,0,trim,3)
   }
   for(let j of [-1,1])oval(c,j*9,-24,15,11,honey,0,trim,2);break
  case 'orchard':
   rect(c,-6,6,12,30,board,4,trim,3)
   oval(c,0,-9,37,30,'#88bc61',0,trim,3)
   for(let j=-1;j<=1;j++)oval(c,j*19,-4-(j===0?16:0),8,8,tile,0,trim,2);break
  case 'pick':pick(c);break
  case 'rod':
   path(c,'M-21 33Q-5 -56 31 -22',null,trim,9)
   line(c,[31,-22,31,7],teal,4)
   path(c,'M31 4V18Q30 40 14 27L12 21',null,trim,5)
   oval(c,-6,10,11,11,brass,0,trim,4);break
  default:icon(c,'scrip',0,0,2)
 }
}
// Positions are diagrammatic, with the coast to the south and the ridge to
// the north. Each district has a unique illustration and its own rail line.
const stations=[
 [424,.416,'Home','Rest for the night or redecorate your cabin.'],
 [257,.379,'Store','Sell your haul or upgrade your gear.'],
 [606,.356,'Mine No. 1','Dig through seams and take the lift underground.'],
 [87,.417,'Lake','Cast a line in Blackwater Lake.'],
 [602,.132,'Mower GP','Race the neighbors on riding mowers.'],
 [465,.613,'Arcade','Play the original rhythm runner in the arcade.'],
 [627,.684,'Bowling','Bowl three frames against Mr. Peck.'],
 [93,.631,'Aquarium','Show the keeper five kinds of fish for a prize.'],
 [269,.583,'Depot','Bring Dewey eight stamps for your cabin deed.'],
 [271,.856,'Pier','Look for saltwater fish off the pier.'],
 [436,.172,'Sunken Pit','Ride the first mine lift to unlock deep fishing.'],
 [264,.143,'Old Lou','Catch three fish, then visit Old Lou.'],
 [92,.859,'Farm','Plant turnips and harvest them the next day.'],
 [95,.194,'Woods','Chop logs and spare the chicks with Old Lou.'],
 [446,.835,'Picnic','Sing with the rat choir at the fairgrounds.'],
 [614,.893,'Lantern Pt.','The lighthouse lamp went out in 1886.'],
 [342,.407,'Union Hall','Help fund the four town projects.'],
 [173,.656,'Diner','Stack burgers for Mabel and earn tips.'],
 [281,.147,'Cart Run','Switch tracks and jump the barriers.'],
 [520,.198,'Rock Hall','Explore your collection of fossils and relics.'],
 [437,.696,'Market','Try on a new hat at the market.'],
 [610,.45,'Springs','Take a soak to earn six extra mining slots.'],
 [95,.323,'The falls','Look beneath the railing by the waterfall.'],
 [606,.865,'Jubilee Pier','Ride the Ferris wheel under the stars.'],
 [261,.318,'Clock','Find three brass gears and your time card.'],
 [454,.228,'Rescue','Bring a little friend along for a walk.'],
 [617,.365,'Glow Putt','Sink a putt to earn a brass gear.'],
 [618,.69,'Ratball','Hit 20 bumpers to earn a brass gear.'],
 [98,.189,'Freight','Route the trains to their matching depots.'],
 [102,.62,'Forge','Turn moonstones and coal into gear.'],
 [438,.654,'Theater','Join the midnight orchestra on stage.'],
 [255,.832,'Lift','Ride the lift back to Mine No. 1.'],
 [363,.332,'Cinema','Watch Slop TV, the matinee or your own videos.'],
 [140,.645,'Gus’s Forge','Bring Gus a lens, a reel and five coal.'],
 [566,.666,'Popcorn','Catch 18 pops to earn a film reel for Gus.'],
 [360,.461,'Signal Tower','Light three beacons to put the Hollow on the air.'],
 [118,.46,'Needle Drop','Time three needle drops to light a beacon.'],
 [360,.818,'Cloudline','Ride the tram back down to town.'],
 [602,.46,'Kite Bluff','Glide through six signals above the clouds.'],
 [360,.136,'Starfall','Trace a constellation to light a beacon.']
]
const lines=[
 [[13,11,10,4,2,5,6,15,14,9,12,7,3,13],[3,1,0,2],[1,8,9],[7,8,5]],
 [[22,18,19,21,23,20,17,22],[18,16,20],[21,16,17]],
 [[28,24,25,26,27,30,31,29,28],[24,31],[25,30]],
 [[33,32,34,33]]
]
const edges=[0,16,24,32,35,40],districts=['Hollow','Copper','Lower','Sunset','Ridge']
export function districtOf(index){
 return index>=35?4:index>=32?3:index>=24?2:index>=16?1:0
}
function ridgeStops(h){
 return stations.slice(edges[4]).map(([x,v])=>[x,h*v])
}
// The ridge schematic is shared by the portrait and wide atlas. Paint it
// only on a district or size change. Only the tram and beacons need frames.
export function ridgeChart(c,w,h,nodes){
 const tall=h>650
 const sky=c.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,'#7f74ab');sky.addColorStop(.22,'#ed90a0');sky.addColorStop(.42,'#ffd091')
 sky.addColorStop(.72,'#ffb988');sky.addColorStop(1,'#bc82a6')
 rect(c,0,0,w,h,sky)
 let seed=17066
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const sunX=w*.801,sunY=h*.23,r=min(61,h*.094)
 for(const [k,co] of [[2.4,'#ffd7a424'],[1.71,'#ffc88038'],[1.26,'#ffe6a45c'],[1,'#fff4bf']])oval(c,sunX,sunY,r*k,r*k,co)
 for(let j=0;j<36;j++){
  const x=w*rnd(),y=h*.156*rnd(),q=.6+rnd()*2
  oval(c,x,y,q,q,'#ffefc9aa')
 }
 for(let layer=0;layer<4;layer++){
  let pts=[-50,h],s=layer*.122+.18
  for(let j=-1;j<31;j++){
   const x=j*w/29
   pts.push(x,h*(s+.1*sin(.196*j+layer*.38)+.097*rnd()))
  }
  poly(c,[...pts,w+60,h],['#df8b896a','#ac6a8f91','#83608ac2','#605776'][layer])
 }
 function cloud(x,y,k,col,shadow){
  place(c,x,y,k,()=>{
   path(c,'M-111 8Q-108 -17 -64 -16Q-39 -57 -5 -32Q27 -75 65 -19Q99 -21 111 5L101 14H-96Z',shadow)
   path(c,'M-114 6Q-106 -34 -65 -23Q-43 -60 -10 -42Q20 -84 59 -33Q94 -34 109 5Q58 -22 44 -9Q15 -37 -27 -22Q-72 -27 -114 6Z',col)
  })
 }
 for(let row=0;row<3;row++){
  const base=h*(.37+row*.285)
  rect(c,0,base,w,h,'#ffd6ab')
  for(let i=-1;i<7;i++)cloud(i*156,base,.68+rnd()*.76,'#fff1c2','#ffd6ab')
  const fill=c.createLinearGradient(0,base,0,base+h*.25)
  fill.addColorStop(0,'#ffd6ab');fill.addColorStop(1,row<2?'#ed9b9d':'#ac76a0')
  rect(c,0,base,w,h,fill)
  for(let j=0;j<26;j++){
   const x=rnd()*w,y=base+rnd()*h*.21
   line(c,[x,y,x+8+rnd()*42,y],'#ffefd158',2+rnd()*4)
  }
 }
 for(let j=0;j<8;j++){
  const k=rnd()*.7+.55
  cloud(j*113,h+5,k,'#ffefd3a8','#fee8c278')
 }
 // The far cable descends to town. The little cabin moves along it.
 for(let d of [-2,2])line(c,[-20,h*.79+d-2,w*.274,h+d+8],'#684966',2.2)
 for(let i=0;i<5;i++){
  const x=w*(.638+i*.034),y=h*(.134+.046*sin(i+3.7))
  place(c,x,y,1-.1*(i%3),()=>path(c,'M-7 -4Q-1 -4 0 1Q4 -4 9 -3',null,'#774c6f',2))
 }
 // The shadow of each bridge hangs over the cloud bank.
 function bridge([ax,ay],[bx,by]){
  const dist=Math.hypot(bx-ax,by-ay)
  place(c,ax,ay,1,()=>{
   c.rotate(Math.atan2(by-ay,bx-ax))
   for(const [z,co,width] of [[7,'#60446948',24],[0,'#653b4a',23],[0,'#dc8557',18]])line(c,[0,z,dist,z],co,width)
   for(let i=0;i<dist;i+=11)line(c,[i,-8,i,8],'#ffd481',6.5)
   for(let d of [-1,1]){
    line(c,[0,d*12,dist,d*12],'#9e523f',3)
    for(let i=26;i<dist;i+=41){
     oval(c,i,12*d,4,4,'#ffe8ac',0,'#81403e',2)
    }
   }
  })
 }
 for(let n of nodes.slice(1))bridge(nodes[0],n)
 // Individual cliff faces, meadow paths, firs, rock clefts and buttercups.
 const scale=min(1.17,h/570)
 for(let [j,[x,y]] of nodes.entries()){
  place(c,x,y+18*scale,scale,()=>{
   oval(c,-3,60,89,21,'#5939542b')
   for(let i=-4;i<=4;i++){
    const depth=(1-abs(i)/7)*(tall?84:57)+rnd()*21
    const dx=i*19,base=4-Math.pow(i*.8,2)
    const co=i<0?'#774d63':'#9b6070'
    poly(c,[dx-16,base,dx+16,base,dx+13,depth-14,dx+3,depth,dx-13,depth-10],co)
    poly(c,[dx-12,base,dx+2,base,dx-5,depth-6,dx-11,depth-20],'#613d5f9b')
    if(i%2)poly(c,[dx+7,base,dx+13,base,dx+10,depth-14],'#e68c70')
   }
   for(let i=0;i<5;i++){
    const X=72*cos(i*2.417),dy=8+rnd()*16
    place(c,X,dy,1,()=>path(c,'M-11 -9Q-1 39 13 -9Z','#2c866b'))
   }
   oval(c,0,1,99,36,'#206d64')
   oval(c,0,-8,100,36,'#70b870')
   oval(c,0,-13,96,35,'#b2d66c')
   oval(c,-11,-14,78,23,'#d9e185')
   if(!j||j===1||j===3)line(c,[j===1?0:-95,-13,j===3?0:95,-13],'#ffe094',14)
   if(!j||j===2||j===4)line(c,[0,j===4?-11:-46,0,j===2?-13:16],'#ffe094',18)
   for(let d of [-1,1]){
    for(let i=0;i<3;i++){
     const sz=.53+rnd()*.45
     pine(c,d*(58+15*i),-17+11*rnd(),sz,'#276f61','#3b9571')
    }
    for(let i=0;i<4;i++){
     const x=55+rnd()*29,y=-4+10*rnd()
     oval(c,d*x,y,4,3,'#79964b');oval(c,d*x,y-3,3.6,3.6,i%2?'#f76c45':'#ffecb5')
    }
   }
  })
 }
}
const still=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
// A gold star marks a restored beacon. The green tick records a visit.
export function beacon(ctx,c,id,x,y){
 const bit=id==='vinyl'?1:id==='glide'?2:id==='stars'?4:0
 if(!(ctx.state.broadcast?.mask&bit))return
 const r=16+(still?0:sin(ctx.time*3+bit)*2)
 oval(c,x,y,r,r,'#fff39875')
 oval(c,x,y,11,11,'#66415a',0,paper,2)
 icon(c,'star',x,y,.5,honey)
}
export function broadcastHint(s,id){
 const b=s.broadcast
 if(!b)return
 if(id==='radio'&&b.live)return 'You’re on air! Visit the tower for listener requests.'
 if(id==='radio'&&b.mask===7)return 'All three beacons lit. Go live at the tower.'
 if(id==='vinyl'&&b.mask&1)return 'Beacon lit. Try a different record on the turntable.'
 if(id==='glide'&&b.mask&2)return 'Beacon lit. Catch all 17 signals for a perfect flight.'
 if(id==='stars'&&b.mask&4)return 'Beacon lit. Fill the atlas with eight constellations.'
}
export function ridgeDetails(ctx,c,w,h,hit){
 const {mask=0,live=false}=ctx.state.broadcast||{}
 const time=still?0:ctx.time
 const count=[1,2,4].filter(bit=>mask&bit).length
 const next=live||count===3?35:!(mask&1)?36:!(mask&2)?38:39
 // The carriage descends from the illustrated depot at the bottom of the chart.
 const t=.45+sin(time*.32)*.28
 place(c,-20+(w*.274+20)*t,h*.79+(h*.21+10)*t+14,.42,()=>{
  c.rotate(.19+sin(time)*.064);cablecar(c)
 })
 const tall=h>670
 const x=20,y=20,W=tall?245:217,H=tall?92:75
 const over=hit(x,y,W,H,()=>{
  ctx.modal.i=next;ctx.tone(626,.08)
 })
 rect(c,x,y,W,H,over&&!ctx.touch?'#483251':'#322441eb',22)
 const bright=live?'On air':count===3?'Ready to air':'Signal '+count+' / 3'
 text(c,bright,x+18,y+H*.28,tall?24:19,W-119,honey,'left','Body')
 for(let i=0;i<3;i++){
  const ok=mask&(1<<i),cx=x+W-74+i*23,cy=y+H*.28
  if(ok)oval(c,cx,cy,11,11,'#a0e8ac28')
  oval(c,cx,cy,6,6,ok?'#8ef3bf':'#756588',0,ok?'#c2fcbd':'#bfb0d2',1.5)
 }
 text(c,live?'Signal Tower':stations[next][2],x+18,y+H*.7,tall?29:23,W-68,white,'left')
 arrow(c,x+W-25,y+H*.69,1,honey,.62)
}

let terrain
function landscape(h,d){
 if(terrain?.d===d&&terrain.h===h)return terrain.sheet
 const sheet=document.createElement('canvas')
 sheet.width=720;sheet.height=h
 const c=sheet.getContext('2d')
 c.lineJoin=c.lineCap='round'
 if(d===4){
  ridgeChart(c,720,h,ridgeStops(h))
  terrain={sheet,h,d}
  return sheet
 }
 const lower=d===2,sunset=d===3,light=d<2
 let seed=8197
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 // Paper land, wash of sea, highlands and little clusters of firs.
 rect(c,0,0,720,h,[ '#b7d789','#bdd78e','#5d486f','#fcba89'][d])
 for(let i=0;i<43;i++){
  const x=rnd()*720,y=rnd()*h
  oval(c,x,y,24+rnd()*81,21+rnd()*39,i%2?'#fff9ba1f':'#55653f12')
 }
 if(light||lower){
  for(let i=0;i<11;i++)mountain(c,77*i-29,h*(.013+rnd()*.04),.47+rnd()*.91,lower)
 }
 const water=d===3?'#8d7abe':'#58b8b6',foam=d===3?'#d3acde':'#91e2d1'
 if(!lower){
  place(c,0,0,1,()=>{
   c.scale(1,h/1000)
   const coast=[
    'M-140 919Q43 826 175 879Q271 899 389 910Q516 926 633 868L850 826V1140H-140Z',
    'M-100 818Q89 867 207 821T471 888Q590 938 815 765V1180H-100Z',
    'M-80 761Q85 882 359 796T823 836V1290H-80Z'
   ][sunset?2:d]
   const lake='M-61 313Q23 254 124 296T138 483Q92 546 -34 522Z'
   const river='M65 -41Q34 213 154 244T202 433Q119 539 193 660T169 915'
   for(const [w,col] of [[79,'#f7d596'],[54,cream],[34,foam],[16,water]]){
    if(!sunset)path(c,d===0?lake:river,d===0?water:null,col,w+(d===1?54:0))
    path(c,coast,water,col,w)
   }
   if(sunset){
    oval(c,359,958,144,63,'#ffc593',0,'#e8c7bf',12)
    for(let i=0;i<6;i++)oval(c,319+96*rnd(),949+47*rnd(),10+24*rnd(),5,'#ffdec2')
   }
  })
  for(let j=0;j<46;j++){
   const x=rnd()*720,y=h*(.924+.08*rnd())
   line(c,[x-9,y,x+9,y],foam,3)
  }
 }else{
  for(let i=0;i<59;i++){
   let x=rnd()*730,y=h*rnd()
   gem(c,x,y,rnd()*.65+.24,i%4===0?'#76e4e4':'#b79ada')
  }
 }
 const stops=stations.slice(edges[d],edges[d+1])
 for(let j=0;j<200;j++){
  const x=720*rnd(),y=rnd()*h
  if(y<.025*h||y>h*(sunset?.735:.806)||(!d&&x<174&&y>h*.29&&y<h*.56)||(d===1&&x<187))continue
  if(stops.some(([a,b])=>Math.abs(a-x)<57&&Math.abs(b*h-y)<60))continue
  if(j<70&&!lower)pine(c,x,y,.35+rnd()*.61,sunset?'#bf695e':'#498f69',sunset?'#ee815f':'#79bd6e')
  else if(j%4===0||lower)icon(c,'star',x,y,rnd()*.42+.12,lower?'#ebcc7c':cream)
  else {line(c,[x-4,y-4,x-2,y,x+2,y-8,x+5,y],'#92b871',3)}
 }
 if(sunset){
  // A string of bulbs hung across the square.
  for(let row=0;row<2;row++){
   const offset=(row?1:.5)*h*.095,pts=[]
   for(let i=-1;i<=16;i++){
    const x=i*48,y=offset+((i+row*4)%8-4)**2*-2+sin(i*.47)*21
    pts.push(x,y)
   }
   line(c,pts,trim,3)
   for(let i=0;i<pts.length;i+=2){
    const x=pts[i],y=pts[i+1]
    line(c,[x,y,x,y+8],trim,3)
    oval(c,x,y+12,14,14,'#fff59e52')
    oval(c,x,y+12,6,8,[tile,'#ffffca',teal,white,honey][(i+row)%5])
   }
  }
 }
 // Thin winding routes behind the individual stop illustrations.
 lines[d].forEach(route=>{
  c.beginPath()
  route.forEach((n,j)=>{
   const [x,v]=stations[n],y=v*h
   if(!j)c.moveTo(x,y)
   else {
    const [px,pv]=stations[route[j-1]],py=pv*h
    if(Math.abs(px-x)>Math.abs(py-y))c.bezierCurveTo((px+x)/2,py,(px+x)/2,y,x,y)
    else c.bezierCurveTo(px,(py+y)/2,x,(py+y)/2,x,y)
   }
  })
  for(const [co,lw] of [[light?'#bf975d':'#50385c',17],[light?'#fcd997':'#c48981',13],['#fff0bb',5]]){
   c.lineWidth=lw;c.strokeStyle=co
   c.setLineDash(lw===5?[3,16]:[]);c.stroke()
  }
  c.setLineDash([])
 })
 terrain={sheet,h,d}
 return sheet
}
function rail(ctx,c,H,tap){
 const u=ctx.modal,s=ctx.state,p=sites[u.i]
 const d=districtOf(u.i)
 const t=202,b=H-(H>=1110?286:H>=880?218:140),h=b-t
 tabs(c,tap,159,districts,d,j=>{u.i=edges[j]})
 // List option retains the full names of all stations on small screens.
 if(u.list)icon(c,'map',654,68,1.3)
 else for(let i=-1;i<=1;i++){oval(c,635,68+i*14,3.5,3.5,ink);line(c,[648,68+i*14,674,68+i*14],ink,5)}
 tap(610,20,90,94,()=>{u.list=!u.list})
 const choose=i=>()=>{u.i=i;ctx.tone(530,.06)}
 if(!u.list){
  c.drawImage(landscape(h,d),0,t)
  if(d===4){
   c.save();c.translate(0,t);c.beginPath();c.rect(0,0,720,h);c.clip()
   ridgeDetails(ctx,c,720,h,(x,y,w,h,fn)=>tap(x,t+y,w,h,fn))
   c.restore()
  }
  const k=min(d===3?2.1:d?1.5:1.15,h/(d===3?478:d?635:758))
  const size=min(29,max(22,h*.044)),dy=44*k+12
  for(let i=edges[d];i<edges[d+1];i++){
   const [x,v,name]=stations[i],y=min(t+h*v,b-dy-22),on=i===u.i
   if(on){
    oval(c,x,y,52*k,52*k,honey,0,white,max(3,4*k))
    oval(c,x,y,44*k,44*k,'#fff1b3')
   }else oval(c,x,y+31*k,41*k,12*k,'#40334b35')
   place(c,x,y-3*k,k,()=>sign(c,sites[i].id))
   if(d===4)beacon(ctx,c,sites[i].id,x-35*k,y-26*k)
   c.font=size+'px Fat,sans-serif'
   const len=min(d?165:143,c.measureText(name).width)
   if(on)rect(c,x-len*.5-13,y+dy-size*.69,len+26,size*1.37,ink,21)
   const fs=min(size,size*(d?166:144)/c.measureText(name).width)
   txt(c,name,x,y+dy,fs,on||d===2?white:ink,'center','Fat',on?0:6,d===2?ink:paper)
   if(s.visits[sites[i].id]){
    oval(c,x+33*k,y-26*k,11,11,moss,0,paper,2)
    icon(c,'tick',x+33*k,y-26*k,.64,white)
   }
   // Split the empty space with the stop directly above or below.
   // This keeps a label tappable even on very short tablets.
   let y0=max(t,y-max(48,55*k)),y1=min(b,y+dy+31)
   for(let j=edges[d];j<edges[d+1];j++){
    if(i===j||abs(stations[j][0]-x)>150)continue
    const next=min(t+h*stations[j][1],b-dy-22)
    const split=(y+next+dy)*.5
    if(next<y)y0=max(y0,split)
    else y1=min(y1,split)
   }
   const hitWidth=d===4?202:152
   tap(x-hitWidth/2,y0,hitWidth,y1-y0,choose(i))
  }
 }else{
  const n=edges[d+1]-edges[d],cols=n>8||h<8*76&&n>4?2:1
  const rh=min(135,(h-10)/Math.ceil(n/cols)),rw=688/cols
  for(let j=0;j<n;j++){
   const i=edges[d]+j,a=sites[i],x=16+j%cols*rw,y=t+floor(j/cols)*rh+5
   const on=i===u.i
   if(on)rect(c,x,y+2,rw-6,rh-5,mint,19)
   const k=min(.79,(rh-12)/90)
   place(c,x+50,y+rh/2,k,()=>sign(c,a.id))
   if(d===4)beacon(ctx,c,a.id,x+50-35*k,y+rh/2-26*k)
   const visited=s.visits[a.id]
   text(c,a.name,x+104,y+rh*.5,min(30,rh*.48),rw-(visited?165:125),on?moss:ink,'left')
   if(visited){
    oval(c,x+rw-36,y+rh*.5,13,13,moss)
    icon(c,'tick',x+rw-36,y+rh*.5,.8,white)
   }
   tap(x,y,rw,rh,choose(i))
  }
 }
 const compact=H<880,show=H>=1110
 rect(c,0,b,720,H-b,paper)
 if(!compact){
  text(c,p.name,42,b+49,38,435,ink,'left')
  if(show)para(c,broadcastHint(s,p.id)||stations[u.i][3],42,b+77,629,69,29)
 }
 const vy=compact?H-82:b+49,r=compact?46:32
 rect(c,470,vy-r,214,2*r,'#342847',r)
 text(c,'Cinder Vale  ›',577,vy,27,186,white)
 tap(470,vy-46,220,92,ctx.vale)
 action(c,tap,42,H-128,compact?412:636,92,compact?'Travel to '+stations[u.i][2]:'Travel here',ctx.choose)
 if(!compact)place(c,228,H-82,.52,()=>sign(c,'station'))
}
export function phoneMenu(ctx,c,H,pill,tap){
 c.save();c.lineJoin=c.lineCap='round'
 const k=ctx.modal.name
 rect(c,0,0,720,H,paper)
 oval(c,66,68,39,39,'#f2e6cc');arrow(c,64,68,-1,ink)
 tap(16,16,100,100,'Escape')
 text(c,heading[k],360,68,46,473)
 if(k==='map')rail(ctx,c,H,tap)
 else if(k==='journal')journal(ctx,c,H,tap)
 else if(k==='neighbors')neighbors(ctx,c,H,tap)
 else trade(ctx,c,H,tap)
 c.restore()
}
function journal(ctx,c,H,tap){
 const s=ctx.state,u=ctx.modal,st=badges(s)
 const n=st.filter(a=>a[1]).length,tab=u.stamps?0:u.night?2:1
 const [goal,id]=ctx.goal(),tall=H>=1130,y=tall?249:166
 if(tall)supplies(c,s,151)
 rect(c,30,y-44,660,88,mint,28)
 place(c,81,y,.69,()=>star(c,0,0,32))
 text(c,goal,128,y,32,485,ink,'left')
 arrow(c,648,y,1)
 tap(30,y-44,660,88,()=>ctx.open('map',sites.indexOf(site(id))))
 tabs(c,tap,y+98,['Stamps  '+n+'/12','County','Night shift'],tab,j=>{u.stamps=j===0;u.night=j===2})
 const top=y+148,h=H-top-232
 if(tab===0){
  const rh=(h-(h>471?78:0))/6
  for(let i=0;i<12;i++){
   const [label,earned]=st[i],x=31+i%2*335,y=top+(floor(i/2)+.5)*rh
   if(h>=568){
    oval(c,x+29,y,27,27,earned?moss:'#efe3cb',0,earned?moss:'#d9c9ab',3)
    if(earned)icon(c,'tick',x+29,y,1.25,white)
    else text(c,i+1,x+29,y,23,48,'#9e876e')
   }else oval(c,x+28,y,10,10,earned?moss:'#dfcfae')
   text(c,label,x+70,y,min(29,rh*.61),249,earned?moss:stone,'left')
  }
  if(h>471)text(c,s.flags.deed?'You own the cabin.':'Bring eight stamps to the depot for your deed.',360,top+h-43,28,648,moss,'center','Body')
 }else{
  const rows=journalRows(s,tab===2),rh=h/rows.length
  const marks=tab===2?['clock','station','gem','smith','rescue','golf','pinball','freight']:['pick','mine','fish','race','bowl','fair','tin','home']
  rows.forEach(([name,num],i)=>{
   const z=top+(i+.5)*rh,k=min(.77,rh/118)
   if(i)line(c,[43,z-rh*.5,677,z-rh*.5],rule,2)
   if(rh>=63)place(c,78,z,k,()=>{if(marks[i]==='gem')gem(c,0,12,1.3,'#89e2dc');else sign(c,marks[i])})
   const x=rh>=63?142:45,fs=min(34,rh*.66)
   text(c,name,x,z,fs,340,ink,'left','Body')
   text(c,num,669,z,fs,184,moss,'right')
  })
 }
 const ys=H-171
 action(c,tap,34,ys-41,317,83,'Neighbors','KeyQ',false)
 action(c,tap,369,ys-41,317,83,'County rail','KeyM',false)
 for(let j=0;j<2;j++){
  const x=190+335*j
  text(c,j?'Load file':'Save file',x+25,H-64,28,214,moss)
  const sy=H-64
  place(c,x-60,sy,1,()=>{
   const d=j?-1:1
   line(c,[0,-14*d,0,6*d],moss,4)
   line(c,[-8,-2*d,0,7*d,8,-2*d],moss,4)
   line(c,[-15,9,-15,15,15,15,15,9],moss,4)
  })
  tap(x-139,sy-45,279,90,j?ctx.upload:ctx.download)
 }
}
function trade(ctx,c,H,tap){
 const s=ctx.state,u=ctx.modal,shop=u.name==='shop',val=s.coal*5+s.gems*35
 const rows=shop?[['load','Sell haul',s.coal+' coal × 5    +    '+s.gems+' gems × 35',val?'+'+val+' scrip':'Empty'],...tools.map(([id,n,t])=>[id,n+'   Lv. '+(s[id]+1),t,s[id]===3?'Max level':xp[s[id]]+' scrip'])]:projects.map(p=>[p.id,p.name,p.desc,s.projects[p.id]?'Built':p.coal+' coal + '+p.money+' scrip'])
 supplies(c,s,150)
 const room=H-365,tall=H>1120,rh=min(shop?197:225,(room-(H>=890&&!tall?88:0))/4),top=201
 for(let i=0;i<4;i++){
  const [id,title,note,cost]=rows[i],on=u.i===i
  const cy=top+rh*(i+.5),fg=on?moss:ink,xx=rh<127?124:169
  if(on)rect(c,22,cy-rh*.5+6,676,rh-12,'#dcf1d7',30)
  else if(i&&u.i!==i-1)line(c,[50,cy-rh*.5,669,cy-rh*.5],rule,2)
  const k=min(1.02,rh/156)
  place(c,xx*.5+16,cy,k,()=>{
   oval(c,0,1,55,55,on?white:'#f5e8c9')
   sign(c,id)
  })
  const ty=cy-(tall?(shop?26:44):0)
  text(c,title,xx,ty,34,shop?290:265,fg,'left')
  text(c,cost,667,ty,29,shop?165:219,fg,'right')
  if(tall)para(c,note,xx,ty+32,505,rh/2+(cy-ty)-53,28)
  tap(27,cy-rh*.5,666,rh,()=>{u.i=i;ctx.tone(530,.07)})
 }
 if(!tall&&H>=890)para(c,rows[u.i][2],48,top+4*rh+3,625,H-155-(top+4*rh),26)
 if(tall&&H-160-(top+4*rh)>89){
  const m=top+4*rh+(H-166-(top+4*rh))/2
  let msg
  if(!shop)msg=Object.keys(s.projects).length+' of 4 town projects built'
  else if(!u.i)msg=val?'Coal earns 5 each. Gems earn 35 each.':'Bring your coal and gems here after a shift.'
  else{
   const level=s[tools[u.i-1][0]],balance=s.money-xp[level]
   msg=level===3?'This tool is fully upgraded.':balance>=0?'Balance after purchase     '+balance+' scrip':'You need '+(-balance)+' more scrip.'
  }
  text(c,msg,360,m,30,616,moss,'center','Body')
 }
 const label=shop?u.i?'Upgrade '+tools[u.i-1][1]:val?'Sell haul for '+val+' scrip':'Empty haul':(s.projects[rows[u.i][0]]?'Visit ':'Build ')+rows[u.i][1]
 action(c,tap,42,H-128,636,92,label,ctx.choose)
}
// The address book uses ten small animal portraits. Hair, ears and muzzle
// remain readable at phone scale, with a second line for friendship hearts.
const coats=['#e5af4e','#958a9d','#f0a83a','#aa694c','#cb8355','#817575','#fff9ed','#e66e35','#c38853','#955a42']
function portrait(c,i){
 const coat=coats[i]
 oval(c,0,3,41,36,'#eddbb2')
 if(i===0){
  for(let j=-1;j<=1;j++)oval(c,9*j,-30-4*(j===0),6,10,tile,j*.3)
 }
 for(let d of [-1,1]){
  if(i===6)oval(c,d*14,-22,10,24,coat,d*.15,trim,3)
  else if(i===4)oval(c,d*28,-5,10,23,trim,d*.15)
  else if(i===2||i===7||i===8)poly(c,[d*8,-18,d*28,-36,d*27,-1],coat,trim,3)
  else if(i!==0){
   const r=i===1?15:11
   oval(c,d*22,-17,r,r,coat,0,trim,3)
   oval(c,d*22,-17,r*.56,r*.56,peach)
  }
 }
 oval(c,0,5,31,27,coat,0,trim,3)
 if(i!==0)oval(c,0,15,19,14,cream)
 for(let d of [-1,1]){
  if(i===5||i===8)oval(c,d*14,3,12,11,i===5?ink:cream)
  oval(c,d*13,2,3.5,5,i===5?paper:trim)
  oval(c,d*20,13,5,3,i===6?'#ffada1':peach)
  if(i===9)line(c,[d*16,20,d*32,24],trim,1.8)
  if(i!==0&&i!==8)place(c,d*4,16,1,()=>path(c,'M-4 0Q0 5 4 0',null,trim,2.2))
 }
 if(i===0||i===8)poly(c,[-8,10,0,6,8,10,0,17],brass,trim,2)
 else oval(c,0,11,5,4,trim)
}
function neighbors(ctx,c,H,tap){
 const u=ctx.modal,s=ctx.state,top=132
 const rh=min(152,(H-371)/5.75)
 villagers.forEach((v,i)=>{
  const x=23+(i%2)*341,y=top+(floor(i/2)+.5)*rh,sel=i===u.i
  if(sel)rect(c,x,y-rh*.5+4,333,rh-8,mint,26)
  if(i>1&&!sel&&u.i!==i-2)line(c,[x+12,y-rh*.5,x+314,y-rh*.5],rule,2)
  place(c,x+59,y,min(1.09,rh/109),()=>portrait(c,i))
  const small=rh<84
  text(c,v.name,x+124,y-(small?0:16),32,189,ink,'left')
  if(!small)for(let j=0;j<3;j++){
   const yes=[s.friends,s.favors,s.besties][j][v.kind]
   heart(c,x+139+36*j,y+23,.72,yes?tile:sel?'#90bfa3':'#dbcab1')
  }
  tap(x,y-rh/2,333,rh,()=>{u.i=i;ctx.tone(530,.07)})
 })
 const v=villagers[u.i],id=v.kind,[want,spot,met,ask,thanks]=favors[id]
 const full=s.besties[id],done=s.favors[id],intro=!s.friends[id],ready=met(s)
 const start=top+5*rh,room=H-149-start
 const label=intro?v.name+'    •    '+site(v.home).name:full?'Best friends':done?'Favor complete':ready?'Ready to turn in':want
 const msg=intro?'Say hello to '+v.name+' outside '+site(v.home).name+' to learn what they need.':done?thanks:ask
 const hint=full?'Invite a friend for a walk.':done?'Come back another day for your third heart.':ready&&!intro?'Talk again to collect 60 scrip.':'Talk, do a favor, then visit another day.'
 const y=start+room*.5
 if(room>=161)rect(c,29,start+22,662,room-34,'#f6eaca',34)
 if(room>413)place(c,360,y-135,1.87,()=>portrait(c,u.i))
 const ty=y+(room>413?0:room>161?-room*.21:0)
 text(c,label,360,ty,34,612,moss)
 if(room>161)para(c,msg,360,ty+24,571,min(132,room*.5),29,ink,'center')
 if(room>413)text(c,hint,360,y+room*.38,26,590,stone,'center','Body')
 const extra=full||!intro&&!done&&!ready
 action(c,tap,32,H-128,extra?320:656,92,full?(s.buddy===id?'Walk alone':'Take a stroll'):'Find neighbor',ctx.choose)
 if(extra)action(c,tap,367,H-128,319,92,full?'Find home':'Go to task',()=>ctx.open('map',sites.indexOf(site(full?v.home:spot))),false)
}

// Shared with the wide county menus.
export {landscape,stations,edges,sign,portrait}
