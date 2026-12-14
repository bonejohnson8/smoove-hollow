import {radioMark} from './airArt.js'
import {coalie} from './hud.js'
import {txt} from './ui.js'
import {rect,line,oval,icon,splash} from './painter.js'
import {mark,disk,face,dusk,pine,paper,honey,mint} from './touchart.js'
import {sites,site} from './places.js'
import {forecast} from './weather.js'
import {bugs} from './insects.js'
const {min,max,round,abs,sin,cos,PI}=Math
const smoke='#201b32c7'
const clock=s=>(Math.floor(s.hour)%12||12)+':'+String(Math.floor(s.hour*60)%60).padStart(2,'0')+(s.hour<12?' AM':' PM')
const startIndex=s=>s.x>600?35:s.x>400?32:s.x>200?24:s.x>=56?16:0
function day(s){return (/rain|shower/.test(forecast(s.day,s.hour))?'rain':s.hour>18.5||s.hour<6?'moon':'sun')}
function glass(c,x,y,id,fn,tap,r=38){
 disk(c,x,y,r,id);tap(x-47,y-47,94,94,fn)
}
export function porch(ctx,c,H,tap){
 splash(ctx,c,{H,tap})
}
export function toast(c,w,y,str,color=dusk){
 const fs=min(30,(w-64)*1.78/str.length)
 c.font=fs+'px Fat'
 const width=min(w-28,c.measureText(str).width+66)
 face(c,(w-width)/2,y-37,width,74,color,37,4)
 txt(c,str,w/2,y,fs,paper)
}
export function bag(ctx,c,W,H,tap){
 const s=ctx.state,u=ctx.modal
 const tall=W===720,scale=min(1,(H-22)/1002)
 const width=tall?720:720*scale,offset=(W-width)/2,y=H-866*scale
 rect(c,0,0,W,H,'#130f235d')
 tap(0,0,W,H,ctx.close)
 tap(offset,y-136*scale,width,H-y+136*scale,()=>{})
 const hit=(x,y0,w,h,fn)=>tap(offset+x*width/720,y+y0*scale,w*width/720,h*scale,fn)
 c.save();c.translate(offset,y);c.scale(width/720,scale)
 face(c,0,-136,720,1116,'#fffaf0',58,12)
 rect(c,308,-116,104,8,'#a795794a',5)
 txt(c,'My pocket',44,-45,52,dusk,'left')
 for(let [x,g,fn] of [[545,s.muted?'mute':'sound',ctx.mute],[645,'close',ctx.close]]){
  disk(c,x,-50,37,g,'#f2ebde');hit(x-46,-97,92,92,fn)
 }
 const grad=c.createLinearGradient(35,0,685,134)
 grad.addColorStop(0,'#282545');grad.addColorStop(1,'#674177')
 rect(c,35,17,650,103,grad,34)
 for(let i=0;i<29;i++)oval(c,59+(i*369)%605,34+(i*i*53)%69,i%3+1,i%3+1,'#ffe4af31')
 oval(c,99,68,37,37,'#fea879');coalie(c,99,70,1.23)
 txt(c,'Cinder Vale',164,54,34,paper,'left')
 txt(c,s.vale.wins?'Best time   '+s.vale.best.toFixed(1)+'s':'Three islands. One grumpy king.',164,89,24,mint,'left','Body')
 hit(35,17,650,103,ctx.vale)
 if(s.vale.wins){
  rect(c,456,33,208,71,'#ffffff20',35)
  txt(c,s.vale.crown?'Crown on':'Crown off',560,68,27,honey)
  hit(456,17,229,103,()=>{s.vale.crown=!s.vale.crown;ctx.save();ctx.tone(610,.12)})
 }else mark(c,'next',634,68,38,paper)
 const icons=[['scrip',s.money,'scrip'],['coal',s.coal,'coal'],['gem',s.gems,'gems']]
 for(let i=0;i<3;i++){
  const [g,v,k]=icons[i],x=65+218*i
  icon(c,g,x,167,1.15)
  txt(c,v+' '+k,x+30,168,min(28,289/(String(v).length+k.length)),dusk,'left','Body')
 }
 const [task,id]=ctx.goal()
 rect(c,35,222,650,137,'#d7edcf',35)
 mark(c,'map',102,290,69);mark(c,'next',634,290,38,pine)
 txt(c,'Up next',163,261,25,pine,'left','Body')
 txt(c,task,163,308,min(32,764/task.length),dusk,'left')
 hit(35,222,650,137,()=>ctx.open('map',sites.indexOf(site(id))))
 const items=[
  ['journal','Journal',()=>ctx.open('journal'),'#ffe2a2'],
  ['butterfly','Field guide',()=>{ctx.close();ctx.enter('guide')},'#c4eadf'],
  ['camera','Camera',ctx.photo,'#d6e7f4'],
  ['friends','Friends',()=>ctx.open('neighbors'),'#ffdcc4'],
  ['flight','Flight',()=>{ctx.close();ctx.enter('flight')},'#f9d0c9'],
  ['cinema','Cinema',()=>{ctx.close();ctx.cinema()},'#e2d7f4']
 ]
 items.forEach(([g,label,fn,fill],i)=>{
  const x=144+i%3*216,Y=464+202*Math.floor(i/3)
  face(c,x-62,Y-62,124,124,fill,43,3);mark(c,g,x,Y,76)
  txt(c,label,x,Y+99,30,dusk)
  hit(x-98,Y-81,196,198,fn)
 })
 txt(c,ctx.world.zone+'    •    Day '+s.day+'    •    '+clock(s),360,819,26,'#796451','center','Body')
 c.restore()
}
export function roam(ctx,c,W,H,tap,flash,thumb,held){
 const s=ctx.state,w=ctx.world,n=w.near,b=w.net.target,T=ctx.time
 const small=H<1010,wide=W>720,edge=wide?72:65
 const u=W-edge,Y=68
 face(c,26,26,small?256:275,84,'#fffaf0f7',37,5)
 mark(c,day(s),73,Y,49)
 txt(c,w.zone,112,51,min(26,288/w.zone.length),dusk,'left')
 txt(c,clock(s),112,84,24,'#765c4b','left','Body')
 tap(22,19,283,98,()=>ctx.open('journal'))
 face(c,u-244,Y-42,84,84,paper,42,5);radioMark(c,u-202,Y,1.19)
 tap(u-249,Y-47,94,94,()=>ctx.radio())
 glass(c,u-101,Y,'map',()=>ctx.open('map',startIndex(s)),tap,42)
 glass(c,u,Y,'grid',()=>ctx.open('pocket'),tap,42)
 // Only the relevant action sits beneath the right thumb.
 const x=W-120,y=H-145
 if(n){
  const sz=min(29,552/n.text.length)
  c.font=sz+'px Fat'
  const m=c.measureText(n.text).width,ww=m+106
  const left=W-ww-37
  face(c,left,y-48,ww,96,honey,48)
  mark(c,n.kind==='villager'?'chat':'door',left+50,y,43)
  txt(c,n.text,left+80,y+1,sz,dusk,'left')
  tap(left-8,y-61,ww+16,122,'Space')
 }
 const nx=n?W-90:x,ny=n?y-141:y,nr=n?51:68
 if(b){
  const pulse=.5+.5*sin(T*4.5)
  oval(c,nx,ny,nr+6+pulse*9,nr+6+pulse*9,'#ffed9550',0,'#fff7d781',2)
  const pt=w.project(b.x,b.y+1.05,b.z)
  if(pt.inside){
   const bx=pt.x*W/1280,by=pt.y*H/720
   if(by>180&&by<H-235){
    const label=bugs[b.id].name
    c.font='24px Fat'
    const z=c.measureText(label).width+45,ax=max(z/2+25,min(W-z/2-25,bx))
    face(c,ax-z/2,by-48,z,48,smoke,24,3);txt(c,label,ax,by-24,24,paper)
    tap(ax-z/2-13,by-55,z+26,135,'KeyB')
   }
  }
 }
 disk(c,nx,ny,nr,'net',held('KeyB')?mint:b?honey:'#fff8e7e8')
 tap(nx-nr-13,ny-nr-13,nr*2+26,nr*2+26,'KeyB')
 if(thumb)thumb()
 const a=w.catchNote
 if(a){
  const label=(a.fresh?'New   ':'')+bugs[a.id].name
  const y=small?156:184
  c.save();c.globalAlpha=min(1,a.ttl/.22)
  face(c,W/2-219,y-44,438,88,'#282039e8',44)
  mark(c,'butterfly',W/2-178,y,49)
  txt(c,label,W/2-135,y,min(28,409/label.length),paper,'left')
  txt(c,'+'+a.prize,W/2+144,y,28,honey,'right');icon(c,'scrip',W/2+172,y,1.1)
  let note=a.unlock?'Glow buddy unlocked!':a.fresh&&a.n===16?'All 16 found!':a.n+' of 16   ·   Open guide'
  face(c,W/2-135,y+55,270,60,paper,30)
  txt(c,note,W/2,y+85,25,dusk)
  tap(W/2-220,y-44,440,170,()=>ctx.enter('guide'));c.restore()
 }else if(flash&&!flash.hint)toast(c,W,small?163:183,flash.text)
}
