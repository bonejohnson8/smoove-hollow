// The wide menus share a paper surface, a baseline grid and a common set of
// controls. Drawing an action and registering its full hit area stay together.
import {rect,oval,line,icon} from './painter.js'
import {txt} from './ui.js'
import {sign,portrait} from './pocket.js'

export const ink='#272336',paper='#fffaf0',pine='#116a58',mint='#ddf0e6',stone='#645f62',gold='#ffcb64',rule='#e9e3d7',white='#fffefb'
export function text(c,label,x,y,size,limit,col=ink,align='left',font='Fat'){
 const s=String(label)
 c.font=size+'px '+font+',sans-serif'
 txt(c,s,x,y,Math.min(size,size*limit/Math.max(1,c.measureText(s).width)),col,align,font)
}
// Fit the paragraph once per distinct message. A narrower measure can keep
// the same line count and prevent a single orphaned word on the final line.
const paragraphs=new Map()
function layout(c,label,w,h,size){
 const key=[w,h,size,label].join('|')
 if(paragraphs.has(key))return paragraphs.get(key)
 const words=label.split(/\s+/)
 function split(width){
  const rows=['']
  for(let word of words){
   const i=rows.length-1,next=rows[i]?rows[i]+' '+word:word
   if(rows[i]&&c.measureText(next).width>width)rows.push(word)
   else rows[i]=next
  }
  return rows
 }
 let rows,step
 for(;;size--){
  step=size*1.24
  c.font=size+'px Body,sans-serif'
  rows=split(w)
  if(rows.length*step<=h||size<=15)break
 }
 if(rows.length>1){
  let lo=w*.55,hi=w
  while(hi-lo>2){
   const trial=(lo+hi)*.5,lines=split(trial)
   if(lines.length>rows.length)lo=trial
   else{hi=trial;rows=lines}
  }
 }
 const result={rows,size,step}
 if(paragraphs.size>=160)paragraphs.clear()
 paragraphs.set(key,result)
 return result
}
export function copy(c,label,x,y,w,h,fs=22,col=stone,align='left',center=false){
 const {rows,size,step}=layout(c,label,w,h,fs)
 if(center)y+=(h-rows.length*step)*.5
 rows.forEach((v,i)=>text(c,v,x,y+(i+.5)*step,size,w,col,align,'Body'))
}
export function gradient(c,x,y,w,h,a,b){
 const g=c.createLinearGradient(x,y,x+w,y+h)
 g.addColorStop(0,a);g.addColorStop(1,b)
 return g
}
export function surface(c,x,y,w,h,r=24,fill=white,depth=1,border=null){
 c.save()
 if(depth){
  c.shadowColor=depth>2?'#140f273b':'#34254118'
  c.shadowBlur=depth*7
  c.shadowOffsetY=depth*3
 }
 rect(c,x,y,w,h,fill,r)
 c.restore()
 if(border){c.beginPath();c.roundRect(x+.7,y+.7,w-1.4,h-1.4,r);c.strokeStyle=border;c.lineWidth=1.4;c.stroke()}
}
export function emblem(c,id,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 if(typeof id==='number')portrait(c,id)
 else sign(c,id)
 c.restore()
}
export function arrow(c,x,y,d=1,color=pine,z=1){
 line(c,[x-d*4*z,y-8*z,x+d*4*z,y,x-d*4*z,y+8*z],color,3.6*z)
}
export function frame(ctx,c,title,mark){
 rect(c,0,0,1280,720,'#100d22a1')
 surface(c,46,24,1188,672,40,gradient(c,0,24,0,672,'#fffcf4','#f9f3e7'),4,'#fffdf1')
 if(mark)emblem(c,mark,108,74,.685)
 text(c,title,mark?154:84,76,39,385)
 const hover=ctx.button(1141,39,70,70,ctx.close)&&!ctx.touch
 oval(c,1176,74,26,26,hover?'#e4ddd1':'#f0ece2')
 icon(c,'x',1176,74,.93,ink)
}
export function assets(c,s){
 for(let [i,k,v] of [[0,'scrip',s.money],[1,'coal',s.coal],[2,'gem',s.gems]]){
  const cx=799+129*i
  c.font='25px Fat,sans-serif'
  const x=cx-Math.min(65,c.measureText(v).width)*.5-5
  if(i)line(c,[cx-64,62,cx-64,86],rule,2)
  icon(c,k,x,74,.95)
  text(c,v,x+24,75,25,65)
 }
}
export function action(ctx,c,x,y,w,h,label,fn,kind='primary',size=24){
 const hovered=ctx.button(x,y,w,h,fn)&&!ctx.touch
 const dark=kind==='primary',quiet=kind==='quiet'
 const fill=dark?hovered?'#188467':gradient(c,x,y,0,h,'#167763',pine):quiet?hovered?'#e7e3db':'#f0eee6':hovered?'#c3e6d7':mint
 surface(c,x,y,w,h,h/2,fill,dark?1:0,dark?'#0e6757':null)
 text(c,label,x+w/2,y+h*.5+1,size,w-24,dark?white:quiet?stone:pine,'center')
}
export function tabs(ctx,c,x,y,w,h,opts,index,pick,size=22){
 const sw=(w-8)/opts.length
 rect(c,x,y,w,h,'#ece8df',h/2)
 opts.forEach((name,j)=>{
  const a=x+4+j*sw,on=index===j
  const hover=ctx.button(a,y,sw,h,()=>{if(!on){pick(j);ctx.tone(482,.06)}})
  if(on)surface(c,a,y+4,sw,h-8,h*.5-4,white,.8)
  text(c,name,a+sw/2,y+h/2+1,size,sw-16,on||hover&&!ctx.touch?pine:stone,'center')
 })
}
export function footer(ctx,c,keys,tip,link=false){
 if(ctx.touch&&!ctx.padActive)text(c,tip,87,652,21,link?729:1105,stone,'left','Body')
 else{
  let x=88
  for(let [k,label] of keys){
   if(ctx.padActive){
    const dir=k==='W / S'?'↑ ↓':k==='A / D'?'← →':null
    k=dir||ctx.padLabel(label==='Close'?'B':k==='Q'?'X':'A')
   }
   c.font='17px Fat,sans-serif'
   const w=Math.max(33,c.measureText(k).width+20)
   rect(c,x,636,w,32,'#ede7db',10)
   text(c,k,x+w/2,653,17,w-8,stone,'center')
   x+=w+9
   text(c,label,x,653,19,200,stone,'left','Body')
   c.font='19px Body,sans-serif'
   x+=c.measureText(label).width+26
  }
 }
 if(link)valeButton(ctx,c)
}
// The Vale is a separate excursion, never a hidden 36th stop that could
// affect cycling the stations, saved trips, or the county deed.
function valeButton(ctx,c){
 const x=859,y=626,w=345,h=52
 const over=ctx.button(x,y,w,h,ctx.vale)&&!ctx.touch
 surface(c,x,y,w,h,26,gradient(c,x,y,w,0,over?'#53376e':'#322443','#67497d'),.75)
 const cy=y+29+Math.sin(ctx.time*3.8)*1.25
 const wins=ctx.state.vale?.wins||0
 oval(c,x+38,cy+1,16,14,'#312640',0,'#9882b0',1.5)
 for(let d of [-1,1]){
  const a=x+38+d*6
  oval(c,a+d*2,cy-15,4,9,'#40d298',d*.95)
  oval(c,a,cy+1,4,5,'#fff4c7')
  oval(c,a,cy+2,2,3,'#19122c')
  oval(c,a+d*4,cy+6,2,1.4,'#fb957e')
 }
 icon(c,'star',x+38,cy-7,.21,gold)
 icon(c,'star',x+62,cy-10,.34,gold)
 text(c,'Cinder Vale',x+78,y+27,23,120,white)
 text(c,ctx.padActive?ctx.padLabel('RB')+'   Visit':wins?wins+(wins===1?' win':' wins'):'Combat',x+214,y+27,19,82,'#ebd7ff','left','Body')
 arrow(c,x+315+(over?3:0),y+26,1,gold)
}
export function catalog(ctx,c,u,rows){
 const shop=u.name==='shop'
 frame(ctx,c,shop?'Company Store':'Union Hall',shop?'shop':'union')
 assets(c,ctx.state)
 if(!shop)text(c,Object.keys(ctx.state.projects).length+' of 4 built',702,75,23,183,pine,'right','Body')
 surface(c,75,122,1130,494,28)
 rows.forEach(({id,title,cost,desc,cta,quiet},i)=>{
  const y=131+i*119,cy=y+59,on=u.i===i
  const choose=()=>{u.i=i;ctx.choose()}
  const hover=ctx.button(85,y+3,1109,113,shop?choose:()=>{u.i=i;ctx.tone(530,.06)})
  if(on||hover&&!ctx.touch)rect(c,85,y+3,1109,113,on?'#e3f4e9':'#f7f5ed',21)
  else if(i&&u.i!==i-1)line(c,[118,y,1161,y],rule,1.3)
  oval(c,146,cy,42,42,on?white:'#f8f1df')
  emblem(c,id,146,cy,.75)
  text(c,title,210,cy-15,28,257,on?pine:ink)
  text(c,cost,210,cy+19,22,258,stone,'left','Body')
  copy(c,desc,492,cy-42,452,84,22,stone,'left',true)
  action(ctx,c,970,cy-30,202,60,cta,choose,quiet?'quiet':on?'primary':'secondary',24)
 })
 footer(ctx,c,[['W / S','Browse'],['Enter',shop?'Buy or sell':'Build or visit'],['Esc','Close']],shop?'Tap to sell your haul or upgrade a tool.':'Choose a project and tap Build.')
}
