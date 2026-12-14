// The clips on these tickets are crops from the playable game.
import art from './tourArt.json'
import {rect,oval,line} from './painter.js'
import {text,gradient} from './folio.js'
import {mark} from './touchart.js'
const ink='#212337',paper='#fffaf0',mint='#1b796a',gold='#ffd164',mist='#eee8da'
const stops=[
 ['mine','Mine No. 1'],['fish','Blackwater Lake'],['race','Hog Mountain'],['pinball','Ratball'],
 ['glide','Cloudline'],['vinyl','Needle Drop'],['stars','Starfall'],['onAir','Signal Tower'],
 ['vale','Cinder Vale'],['flight','Lantern Flight'],['bell','Bellwater'],['porch','Porchlight']
]
export function grandTour(ctx,start,back){
 const seen=new Set(),images={}
 let open=false,index=0
 const cols=()=>ctx.portrait?3:4
  for(const [id] of stops)if(!images[id]){
   const img=new Image();img.src=art[id];images[id]=img
  }
 function show(){open=true}
 function enter(i){
  if(!open)return
  index=i;open=false
  start(stops[index][0])
 }
 function close(){open=false;back()}
 function returned(){
  seen.add(index)
  for(let i=1;i<=12;i++)if(!seen.has((index+i)%12)){index=(index+i)%12;break}
  show()
 }
 function update(){
  if(ctx.hit('Escape')||ctx.hit('KeyT')){close();return}
  const dir=+ctx.hit('KeyD')-ctx.hit('KeyA')+cols()*(ctx.hit('KeyS')-ctx.hit('KeyW'))
  if(dir){index=(index+dir+12)%12;ctx.tone(458,.059,'sine',.043,618)}
  if(ctx.hit('Space'))enter(index)
 }
 function draw(c){
  const tall=ctx.portrait,w=tall?720:1280,h=tall?ctx.phoneH:720,short=tall&&h<960
  const x=tall?24:48,gap=tall?14:20,top=tall?(short?130:171):117
  const n=cols(),rows=12/n,bottom=tall?(short?67:110):67
  const bw=(w-x*2-gap*(n-1))/n,bh=(h-top-bottom-(rows-1)*gap)/rows
  const cy=tall?61:55
  rect(c,0,0,w,h,gradient(c,0,0,w,h,'#fffaf0','#efe7d7'))
  const backHot=ctx.button(x-8,cy-44,88,88,close)
  oval(c,x+35,cy,tall?36:31,tall?36:31,backHot?mint:ink)
  mark(c,'back',x+35,cy,38,paper)
  text(c,'Grand Tour',x+94,cy,tall?47:45,295,ink)
  const count=seen.size+' / 12'
  const right=w-x
  rect(c,right-145,cy-28,145,56,seen.size===12?gold:'#d8eadf',28)
  text(c,count,right-72,cy+1,27,116,seen.size===12?ink:mint,'center')
  const note='Try any stop. Your save stays untouched.'
  text(c,note,tall?w/2:419,tall?top-30:cy+1,tall?27:24,tall?w-46:550,'#575563',tall?'center':'left','Body')
  const hand=ctx.touch&&!ctx.padActive
  stops.forEach(([id,label],i)=>{
   const left=x+i%n*(bw+gap),y=top+Math.floor(i/n)*(bh+gap)
   const hot=ctx.button(left,y,bw,bh,()=>enter(i))
   const active=!hand&&i===index
   const strip=tall?Math.min(65,bh*.306):45
   const pic=bh-strip,im=images[id]
   const r=tall?22:20
   if(active||hot)rect(c,left-5,y-5,bw+10,bh+10,active?mint:'#8bc5b5',r+5)
   rect(c,left,y+4,bw,bh,'#2519281a',r)
   c.save();c.beginPath();c.roundRect(left,y,bw,bh,r);c.clip()
   c.fillStyle=active?ink:paper;c.fillRect(left,y,bw,bh)
   if(im.naturalWidth){
    const k=Math.max(bw/im.naturalWidth,pic/im.naturalHeight)
    const sw=bw/k,sh=pic/k
    c.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)/2,sw,sh,left,y,bw,pic)
   }
   const tag=seen.has(i)
   oval(c,left+27,y+26,18,18,tag?mint:'#101a32e3',0,'#fff8d861',1)
   if(tag)line(c,[left+19,y+26,left+25,y+32,left+35,y+20],paper,3.2)
   else text(c,String(i+1).padStart(2,'0'),left+27,y+26,17,30,paper,'center')
   const mid=y+pic+strip*.5
   text(c,label,left+(tall?11:17),mid,tall?27:25,bw-(tall?40:54),active?paper:ink)
   mark(c,'next',left+bw-(tall?16:23),mid,tall?20:24,active?gold:mint)
   c.restore()
  })
  const pad=ctx.padActive
  const guide=hand?'Tap a stop to play. Exit it to come back here.':pad?'D-pad to choose     '+ctx.padLabel('A')+' to play     '+ctx.padLabel('B')+' to return':'Arrow keys to choose     •     Enter to play     •     Esc to return'
  text(c,guide,w*.5,h-bottom*.48,tall?26:22,w-40,'#504e60','center','Body')
 }
 return {get open(){return open},show,update,draw,returned,get index(){return index}}
}
