import {requestPay} from './porchBook.mjs'
import {txt} from './ui.js'
import {rect,oval,line} from './painter.js'
import {mark} from './touchart.js'
import {surface,gradient,text,emblem,copy,ink,pine,paper,gold,white,stone} from './folio.js'
import {radioMark,sleeve,platter,colors} from './airArt.js'
import records from './records.json'
const {min,max,PI,sin,floor}=Math
const letters={
 'Mr. Peck':[0,'I need something the crew can dig to. They’ve started whistling on company time.','We hit a seam during the chorus. I have put the chorus on payroll.'],
 'Mabel':[9,'Play the one about the fries. Table four has been waiting since the first verse.','Two plates, still hot. The jukebox can have its job back.'],
 'Old Lou':[3,'Play me a waltz. There’s a trout out here that only comes up to dance.','He asked for one more song. I let him go so he could bring a date.'],
 'Red':[7,'The old cart rattles in seven. Find me a song that makes it sound intentional.','The whole car was clapping. Even the loose wheel came in on time.'],
 'Clover':[6,'I left a song up in the clouds. Catch six notes and bring it down for me.','I can hear it through the steam at the springs. Thank you, sweet pea.'],
 'Wally':[2,'I need a quiet song for my putt. My last ball is still making its way down the lift.','Heard that little clink all the way up here. The ball sent a postcard.'],
 'Crumbs':[1,'Give that train record a spin. My nephew’s on the cover. Third window from the left.','He saw you play it! He’s waving through the window like a maniac.']
}
const waveforms=records.map(rec=>{
 const bars=new Uint8Array(64)
 for(const note of rec.notes){
  const idx=min(63,floor(note[0]/rec.beats*64))
  bars[idx]=min(255,bars[idx]+note[3]/3)
 }
 return bars
})
const clock=sec=>floor(sec/60)+':'+String(floor(sec%60)).padStart(2,'0')
function player(ctx,c,x,y,w,h,id,time,spark,tall){
 const i=id<0?7:id,pal=colors[i],v=ctx.music.position(),rec=records[i]
 const length=(rec.beats||0)*60/rec.bpm,elapsed=(v.beat||0)*60/(v.bpm||1)
 const p=min(1,elapsed/length),small=tall&&h<205
 const title=id<0?'County classics':rec.title
 const artist=id<0?'Original score':rec.artist
 c.save()
 rect(c,x,y,w,h,gradient(c,x,y,w,h,pal[0],pal[4]),35)
 c.clip()
 for(let j=0;j<13;j++)oval(c,x+w*.78,y+h*.36,60+j*21,60+j*21,'transparent',0,'#fff5dc13',1.7)
 const L=tall?min(w*.336,h*.77):min(w*.59,h*.53)
 const X=tall?x+(small?17:30):x+w*.5-L*.66,Y=tall?y+(h-L)*.5:y+65
 c.save();c.shadowBlur=26;c.shadowColor='#100b1e53';c.shadowOffsetY=11
 platter(c,X+L*(.845+.04*spark),Y+L*.5,L*.477,i,v.playing?time*.83:0)
 rect(c,X,Y,L,L,'#211c35',L*.066)
 c.restore()
 sleeve(c,i,X,Y,L,L*.066)
 const xx=tall?X+1.32*L+23:x+w*.5,tw=tall?x+w-xx-24:w-44
 const mid=tall?y+h*.455:y+h-145
 const align=tall?'left':'center',sm=tall?min(1,h/246):1
 const ty=tall?mid-55*sm:y+33
 const cue=ctx.state.muted?'MUTED':ctx.state.broadcast.mode==='zone'?'AUTO  /  BY ZONE':id<0?'CLASSIC':'NOW PLAYING'
 text(c,cue,tall?xx:x+30,ty,tall?21:17,tw,pal[2],'left')
 if(!tall)text(c,id<0?'88.7 FM':'SIDE  '+String(i+1).padStart(2,'0')+'   /   08',x+w-29,ty,17,w*.4,pal[2],'right')
 text(c,title,xx,mid,sm*(tall?40:37),tw,white,align)
 if(!small)text(c,artist,xx,mid+35,23,tw,'#ffffffd9',align,'Body')
 if(!small&&id>=0){
  const positions=64
  const yy=tall?y+h-51:y+h-64,origin=tall?xx:x+34,S=tall?tw:w-68
  const bars=waveforms[i]
  for(let j=0;j<positions;j++){
   const d=S/positions,height=5+min(22,bars[j]*.085)
   rect(c,origin+j*d,yy-height*.5,d*.63,height,p>=j/positions?pal[2]:'#ffeae05b',3)
  }
  txt(c,clock(elapsed),origin,yy+29,17,white,'left','Body')
  txt(c,clock(length),origin+S,yy+29,17,white,'right','Body')
 }else if(!small)text(c,'Changes as you explore',xx,y+h-44,21,tw,pal[2],align,'Body')
 c.restore()
}
function dial(ctx,c,sheet,api,W,H,tall){
 const start=tall?207:109,bottom=tall?H-26:H-66
 const total=bottom-start,discH=tall?min(390,max(106,total*.312)):total
 const x=tall?24:621,w=tall?672:609
 player(ctx,c,tall?24:50,start,tall?672:544,discH,api.current,sheet.time,api.spark,tall)
 const top=tall?start+discH+18:start,controls=tall?min(88,max(59,(bottom-top)*.107)):58
 const row=(bottom-top-controls-12)/8
 surface(c,x,top,w,row*8,30,white,1,'#36243211')
 const primary=ctx.state.broadcast.mode==='pin',active=primary?api.current:api.current<0?9:8
 for(let i=0;i<8;i++){
  const y=top+i*row,m=y+row*.5,a=records[i],size=min(row*.79,tall?77:49)
  const hot=ctx.button(x,y,w,row,()=>api.pick(i))
  const chosen=sheet.idx===i,playing=api.current===i
  if(chosen||hot||playing)rect(c,x+4,y+1,w-8,row-2,chosen?ink:hot?'#ffebcd':'#e0f3ea',min(26,row*.4))
  const fg=chosen?paper:ink,sub=chosen?'#cac4d2':stone
  const base=x+size+32
  sleeve(c,i,x+15,m-size*.5,size)
  const stack=tall&&row>74
  text(c,a.title,base,m-(stack?13:0),min(row*.58,tall?29:23),stack?w-size-123:w*.426,fg)
  text(c,a.artist,stack?base:x+w-71,m+(stack?17:1),min(row*.48,tall?23:18),stack?w-size-130:w*.283,sub,stack?'left':'right','Body')
  if(playing){
   for(let j=-1;j<2;j++){
    const z=ctx.state.muted?6:13+11*sin(sheet.time*7+j*2)
    rect(c,x+w-39+9*j,m-z/2,5.6,z,chosen?gold:pine,3)
   }
  }else txt(c,clock(a.beats*60/a.bpm),x+w-36,m+1,tall?20:17,sub,'center','Body')
 }
 for(let i=0;i<2;i++){
  const xx=x+(w+14)*.5*i,ww=(w-14)*.5,yy=bottom-controls
  const hot=ctx.button(xx,yy,ww,controls,()=>api.pick(8+i)),focus=sheet.idx===8+i,sel=active===8+i
  rect(c,xx,yy,ww,controls,sel?pine:focus?ink:hot?'#ffe6b1':'#eee8dc',controls/2)
  if(focus&&sel&&ctx.padActive)rect(c,xx+4,yy+4,ww-8,controls-8,'transparent',controls/2-4,gold,2)
  const fg=sel||focus?white:ink
  text(c,i?'Classic score':'Auto by zone',xx+ww*.5,yy+controls*.5,tall?27:22,ww-46,fg,'center')
  if(sel)oval(c,xx+26,yy+controls*.5,6,6,gold)
 }
}
function campaign(ctx,c,sheet,api,W,H,tall){
 const b=ctx.state.broadcast,count=[1,2,4].filter(v=>b.mask&v).length
 const start=tall?207:109,bottom=tall?H-30:H-66
 const left=tall?24:50,w=tall?672:477,h=tall?min(470,max(127,(bottom-start)*.34)):bottom-start
 const small=tall&&h<290
 const q=api.request,done=b.day===ctx.state.day
 c.save();rect(c,left,start,w,h,gradient(c,left,start,0,h,'#292455','#9a496c'),35);c.clip()
 const cx=left+w/2,cy=start+h*.363
 for(let i=0;i<43;i++){
  const x=left+(i*.732%1)*w,y=start+(i*.191%1)*h*.82
  oval(c,x,y,1.7,1.7,'rgba(255,242,214,'+(.56+.4*sin(i+sheet.time*2))+')')
 }
 const O=small?left+h*.55:cx
 for(let j=0;j<3;j++){
  const z=((sheet.time*.19+j/3)%1)
  oval(c,O,cy,h*.59*z,h*.59*z,'transparent',0,'rgba(255,227,153,'+(.48*(1-z))+')',2)
 }
 if(b.live){
  const [portrait,before,after]=letters[q[0]],ly=start+h*.31
  if(small){
   emblem(c,portrait,O,start+h/2,h*.0076)
   text(c,q[0]+'  •  Day '+ctx.state.day,left+h*1.08,start+h*.208,27,w-h*1.16,gold)
   copy(c,'“'+(done?after:before)+'”',left+h*1.08,start+h*.33,w-h*1.2,h*.558,25,white,'left',true)
  }else{
   text(c,'DAY '+ctx.state.day+'   /   REQUEST LINE',cx,start+h*.096,21,w-38,gold,'center')
   emblem(c,portrait,cx,ly+sin(sheet.time*1.6)*3,h*.00355)
   text(c,q[0],cx,start+h*.548,min(43,h*.092),w-44,white,'center')
   copy(c,'“'+(done?after:before)+'”',cx,start+h*.611,w-74,h*.239,tall?28:24,paper,'center',true)
   text(c,b.letters===1?'1 request filled':b.letters+' requests filled',cx,start+h*.916,22,w-42,gold,'center')
  }
 }else{
 emblem(c,'radio',O,small?start+h/2:cy,(small?.65:.42)*h/65)
 const tx=small?left+h*1.1:cx,ty=small?start+h*.31:start+h*.688
 text(c,'Light the ridge',tx,ty,tall?40:42,small?w-h*1.13:w-32,white,small?'left':'center')
 text(c,count+' of 3 beacons   •   88.7 FM',tx,ty+min(48,h*.196),tall?26:23,small?w-h*1.16:w-47,'#ffe3a9',small?'left':'center','Body')
 if(!small)for(let j=-1;j<=1;j++){
  const x=cx+j*43,y=start+h*.91
  oval(c,x,y,13,13,'#2b193f');oval(c,x,y,9,9,b.mask&(1<<(j+1))?gold:'#744d78')
 }
 }
 c.restore()
 const x=tall?24:554,right=tall?672:676,top=tall?start+h+19:start
 const rows=b.live?[
  [q[2],done?'Request filled':q[0]+'  •  +'+requestPay(ctx.state)+' scrip',done?'Tune in tomorrow for a new caller.':q[1]+' to “'+records[q[3]].title+'”'],
  ['radio','Play an encore','Take the booth for another sunset set.'],
  ['vinyl','Browse the records','Listen to all eight arrangements.'],
  ['home','Porchlight',ctx.state.porch?.shows?'Play another set with the porch band.':'Gather the band at home. Earn 88 scrip.']
 ]:[
  ['vinyl','Needle Drop','Land three cues on a record.'],
  ['glide','Cloudline','Glide through six notes over the pass.'],
  ['stars','Starfall','Trace one constellation at the observatory.'],
  ['radio',count===3?'Start the broadcast':'Signal Tower',count===3?'Play the sunset show for 250 scrip.':'Light all three beacons for the sunset show.']
 ]
 const gap=tall?14:13,rh=(bottom-top-(rows.length-1)*gap)/rows.length
 rows.forEach(([id,title,sub],i)=>{
  const y=top+i*(rh+gap),m=y+rh*.5,selected=sheet.mission===i
  const hot=ctx.button(x,y,right,rh,()=>api.mission(i))
  const lit=b.live?i===0&&done:i!==3&&!!(b.mask&(1<<i))
  const go=i===3
  surface(c,x,y,right,rh,min(32,rh*.36),selected?ink:hot?'#ffedba':go?gold:white,1)
  const sz=min(rh*.68,tall?112:90),ix=x+sz*.6+15,xx=x+sz*1.18+33
  emblem(c,id,ix,m,sz/78)
  const fg=selected?white:ink
  text(c,title,xx,m-min(16,rh*.14),min(32,rh*.301),right-(xx-x)-93,fg)
  text(c,sub,xx,m+min(19,rh*.182),min(23,rh*.232),right-(xx-x)-80,selected?'#f0e2cd':stone,'left','Body')
  if(lit){
   oval(c,x+right-47,m,22,22,pine);line(c,[x+right-57,m-1,x+right-50,m+6,x+right-37,m-8],white,4)
  }else mark(c,'next',x+right-43,m,38,selected?gold:pine)
 })
}
export function radioScreen(ctx,c,sheet,api){
 const tall=ctx.portrait,W=tall?720:1280,H=tall?ctx.phoneH:720
 rect(c,0,0,W,H,gradient(c,0,0,W,H,'#fffaf0','#f7eee1'),0)
 radioMark(c,tall?65:76,tall?64:55,tall?1.55:1.19)
 text(c,'Hollow Radio',tall?115:118,tall?66:56,tall?40:34,tall?379:276)
 const cx=tall?360:702,cy=tall?153:55,ww=tall?672:452,hh=tall?80:62
 rect(c,cx-ww/2,cy-hh/2,ww,hh,'#ece5d8',hh/2)
 for(let i=0;i<2;i++){
  const x=cx-ww/2+i*ww/2
  const hot=ctx.button(x,cy-hh/2,ww/2,hh,()=>api.page(i)),active=i===sheet.page
  if(active||hot)surface(c,x+5,cy-hh/2+5,ww/2-10,hh-10,hh/2-5,active?white:'#ffeed1',active?1:0)
  text(c,i?'Signal Ridge':'Records',x+ww/4-(i&&!ctx.state.broadcast.live?9:0),cy+1,tall?30:23,ww/2-50,active?ink:stone,'center')
  if(i&&!ctx.state.broadcast.live)oval(c,x+ww/2-(tall?54:27),cy,tall?8:6,tall?8:6,'#ee7144')
 }
 for(let i=0;i<2;i++){
  const x=W-(tall?67:78)-(tall?97:79)*(1-i),y=tall?64:55,r=tall?39:29
  const hot=ctx.button(x-r-6,y-r-6,r*2+12,r*2+12,i?api.close:ctx.mute)
  oval(c,x,y,r,r,hot?gold:i?ink:'#ede5d6');mark(c,i?'close':ctx.state.muted?'mute':'sound',x,y,tall?43:34,i?white:ink)
 }
 if(sheet.page)campaign(ctx,c,sheet,api,W,H,tall)
 else dial(ctx,c,sheet,api,W,H,tall)
 if(!tall){
  text(c,'88.7 FM   /   SMOOVE HOLLOW',52,688,17,310,pine)
  const label=ctx.padActive?'D-pad    Browse      '+ctx.padLabel('A')+'    Select      '+ctx.padLabel('B')+'    Back':'A D    Tabs       W S    Browse       Space    Select       Esc    Back'
  text(c,ctx.touch?'Tap a record to keep it playing as you travel.':label,1227,688,19,800,stone,'right','Body')
 }
}
