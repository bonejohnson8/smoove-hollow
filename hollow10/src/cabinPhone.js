// Painted catalogue samples use the same color combinations as each 3D finish.
import {txt} from './ui.js'
import {icon,rect,oval,line,poly} from './painter.js'
const {min,max,PI,sin,cos}=Math
const paper='#fff6de',ink='#28213d',green='#167560',muted='#846d55',amber='#ffcf64',peach='#eb8561'
function sample(c,x,y,r,n,i){
 c.save();c.translate(x,y);c.scale(r/49,r/49)
 if(n===0){
  const fill=['#f3bd70','#61c3a8','#ef917e','#374778'][i]
  rect(c,-48,-42,96,84,fill,13)
  for(let j=-1;j<=1;j++){
   if(i<2){
    rect(c,j*29-4,-42,i?9:2,84,i?'#8ad5bd':'#da9151')
    if(!i)oval(c,j*29+9,12*j,3,6,'#dc9458')
   }else for(let k=-1;k<=1;k++)if((j+k)%2===0){
    const x=j*30,y=k*25
    if(i===3)icon(c,'star',x,y,.68,paper)
    else{
     for(let m=0;m<4;m++)oval(c,x+6*cos(m*PI/2),y+6*sin(m*PI/2),5,5,'#fff7dc')
     oval(c,x,y,4,4,'#c05142')
    }
   }
  }
 }else if(n===1){
  const colors=[['#b33938','#fa8260'],['#ffbc4a','#ffdf98'],['#328c9a','#7ed8ca'],['#de5547','#f6d681','#37968d','#e17f4c']][i]
  rect(c,-47,-43,94,86,'#704a3a',9)
  for(let j=0;j<4;j++)for(let k=0;k<4;k++)rect(c,-46+k*23,-42+j*21,22,20,colors[(k+j*(i===3?3:1))%colors.length],4)
  rect(c,-47,-43,94,14,'#ffe8ba',6)
 }else if(n===2){
  const edge=['#176660','#236949','#6c362d','#9b363f'][i],bg=['#54b3a1','#8bbb50','#e58535','#c7503c'][i]
  if(i===2)for(let d of [-1,1])oval(c,31*d,-26,15,15,paper,0,edge,6)
  oval(c,0,2,43,43,bg,0,edge,5)
  if(i===2){
   oval(c,0,21,16,11,paper);oval(c,0,15,6,4,ink)
   for(let d of [-1,1])oval(c,d*15,3,4,5,ink)
  }else for(let k=0;k<12;k++){
   c.rotate(PI/6)
   if(i===3)rect(c,-3,10,6,24,amber,2)
   else if(i===1)oval(c,0,28,4,9,edge,.57)
   else poly(c,[-5,29,0,24,5,29,0,34],paper)
  }
 }else if(i===0){
  for(let j=0;j<5;j++){
   const h=61+sin(j*5)*14
   rect(c,-46+j*19,34-h,17,h,['#bd553a','#279283','#d68641','#ffb342','#6a8f52'][j],4)
   rect(c,-45+j*19,41-h,15,4,paper)
  }
  rect(c,-51,34,102,8,'#6a432b',3)
 }else if(i===1){
  line(c,[-12,-18,-36,-47],muted,4)
  rect(c,-50,-26,100,62,'#884b35',12)
  rect(c,-45,-21,90,52,'#cd884e',8)
  rect(c,-14,-14,28,10,'#237a74',2)
  for(let d of [-1,1]){
   oval(c,d*29,4,14,14,ink);oval(c,d*29,4,6,6,'#795e63');oval(c,d*7,15,5,5,paper)
  }
 }else if(i===2){
  rect(c,-49,-35,98,70,'#56cbd3',5,ink,4)
  for(let d of [-1,1])rect(c,-52,33*d-4,104,9,ink,3)
  for(let k=-4;k<=4;k++)oval(c,k*10,24,7,4,k%2?'#ffc15c':paper)
  for(let d of [-1,1]){
   const x=15*d,y=11*d-5
   oval(c,x,y,14,8,d===1?peach:amber)
   poly(c,[x+9,y,x+20,y-8,x+20,y+8],d===1?peach:amber)
   oval(c,x-7,y-2,2,2,ink)
  }
 }else{
  rect(c,-43,18,86,17,'#965a37',5);rect(c,-19,23,38,6,amber,2)
  poly(c,[-37,7,-23,-26,3,-40,38,-7,27,19,-10,20],'#f6a42d')
  poly(c,[-37,7,-23,-26,3,-40,-5,-1],amber);poly(c,[-5,-1,3,-40,38,-7],'#ffe86b')
  icon(c,'star',-24,-22,.9,paper)
 }
 c.restore()
}
export function roomLayout(H){
 const h=min(752,H*.505),top=H-h,scale=min(55,(top-129)/8.67),cy=(115+top)*.5
 return {H,h,top,scale,cy}
}
export function showroom(c,tap,ctx,ui){
 const {layout,row,trial,active,catalog,projector,select,preview,apply,watch,rest,spark,sleep,timer,message}=ui
 const {H,h,top,scale,cy}=layout,s=ctx.state
 const compact=h<570,small=h<454,selected=row<4?row:0,style=trial[selected]
 const y=top+(small?48:63),tabY=top+(small?109:compact?130:155)
 const last=H-(small?47:69),ah=small?61:compact?74:94,actionY=last-ah-(small?5:compact?7:16)
 const first=tabY+(small?38:compact?46:62),end=actionY-ah*.5-(small?9:compact?15:31),itemH=end-first
 const newStyle=style!==active[selected],own=k=>!k||s.home.owned.includes(4*selected+k)
 function label(text,x,y,size,maxWidth,col=ink){
  c.font=size+'px Fat'
  txt(c,text,x,y,min(size,size*maxWidth/max(1,c.measureText(text).width)),col)
 }
 c.save()
 for(let k=0;k<14;k++){
  const a=k*2.4,r=scale*(2.5+1.1*spark),x=360+r*cos(a),y=cy+scale*.35+r*sin(a)
  if(spark>0)icon(c,'star',x,y,spark+sin(k*2.3)*.13,paper)
 }
 // Touching a part of the dollhouse opens its finish collection.
 for(let [x,y,w,d,k] of [[-5,-3.49,10,2.24,0],[-4.9,-1.45,3.1,2.32,1],[-2,1,3.8,1.76,2],[1.55,-2.35,3.52,2.49,3]]){
  tap(360+x*scale,cy+y*scale,w*scale,d*scale,()=>select(k))
 }
 tap(360-scale,cy-.85*scale,scale*2,scale*2.36,ui.wave)
 if(projector)tap(360+1.5*scale,cy+scale*.7,scale*2,scale*2,watch)
 rect(c,0,top,720,h+50,paper,46)
 txt(c,'Redecorate',37,y,small?37:43,ink,'left')
 txt(c,'Day '+s.day,362,y,25,muted,'center','Body')
 icon(c,'scrip',518,y,1.24)
 label(String(s.money)+' scrip',607,y,28,136)
 const tabH=small?57:compact?71:82
 rect(c,26,tabY-tabH/2,668,tabH,'#f2e4c6',tabH/2)
 for(let i=0;i<4;i++){
  const x=30+165*i
  if(selected===i)rect(c,x,tabY-tabH/2+4,165,tabH-8,'#ffffff',tabH/2)
  label(catalog[i][0],x+82,tabY,27,146,selected===i?green:muted)
  tap(x,tabY-tabH/2-6,165,tabH+12,()=>select(i))
 }
 for(let j=0;j<4;j++){
  const x=111+j*166,lit=j===style,placed=j===active[selected]
  rect(c,x-77,first,154,itemH,lit?'#e4f2db':'#fffdf6',23,lit?green:'#ebdab9',lit?4:2)
  const [name,cost]=catalog[selected][j+1]
  const withCost=itemH>147,r=min(57,(itemH-(withCost?87:47))*.48)
  if(r>13)sample(c,x,first+(itemH-(withCost?70:33))*.5,r,selected,j)
  label(name,x,end-(withCost?60:24),27,140)
  if(withCost)label(placed?'In use':own(j)?'Owned':cost+' scrip',x,end-26,23,139,placed?green:muted)
  if(placed&&itemH>97){
   oval(c,x-56,first+21,14,14,green);icon(c,'tick',x-56,first+21,.79,paper)
  }
  tap(x-81,first-3,162,itemH+6,()=>preview(selected,j))
 }
 const buy='Buy for '+catalog[selected][style+1][1]+' scrip'
 const desc=row===4?'Sleep until 8 AM':row===5?'Back outside':row===6?'Home cinema':newStyle?own(style)?'Use this style':buy:'Preview next style'
 rect(c,31,actionY-ah/2,658,ah,timer>0&&message.startsWith('Need')?'#a64837':green,ah/2)
 txt(c,timer>0?message:desc,360,actionY,small?31:35,'#fffbec')
 tap(31,actionY-ah/2,658,ah,()=>{if(!timer&&!sleep)apply()})
 const x=projector?192:360
 icon(c,'moon',x-121,last,1.14,paper)
 txt(c,'Sleep until 8 AM',x+20,last,29,ink)
 tap(20,last-ah/2-3,projector?332:680,ah+7,rest)
 if(projector){
  line(c,[360,last-18,360,last+18],'#eace9e',3)
  rect(c,393,last-18,47,36,peach,8);icon(c,'go',417,last,.66,paper)
  txt(c,'Home cinema',555,last,29,ink)
  tap(365,last-ah/2-3,334,ah+7,watch)
 }
 if(sleep){
  c.globalAlpha=min(1,sleep*2.5)
  rect(c,0,0,720,H,'#25354c')
  for(let j=0;j<49;j++)icon(c,'star',j*311%720,j*227%H,.41+.18*sin(j+sleep*5),paper)
  txt(c,'Sweet dreams',360,H*.5-43,69,paper)
  txt(c,'Day '+(s.day+1)+'   •   8 AM',360,H*.5+42,39,amber)
  tap(0,0,720,H,()=>{})
 }
 c.restore()
}
