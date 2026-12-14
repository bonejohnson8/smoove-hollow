import {mark,face,shade} from './touchart.js'
import {txt} from './ui.js'
import {line,rect,oval,poly} from './painter.js'
import {route,need,region,smooth,total} from './glideRun.mjs'
const {min,max,round,cos,sin}=Math
const paper='#fff9eb',gold='#ffce56',mint='#89ffda',coral='#ff8165',ink='#15273c',glass='#13233bdb',blue='#0a7d91'
function pane(c,x,y,w,h,col=glass,r=h/2){
 face(c,x,y,w,h,col,r,5)
 rect(c,x+1,y+1,w-2,h-2,'transparent',r-1,'#ffffff49',1.5)
}
function note(c,x,y,k,col=paper){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.14)
 oval(c,-4.8,7.9,9.2,6.7,col,-.27)
 rect(c,-.74,-14,5.1,22,col,2.5)
 rect(c,1.7,-14,13.5,7.3,col,2.8)
 c.restore()
}
function plane(c,x,y,k,bank=0,light=paper){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(bank)
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  poly(c,[0,-12,30,4,31,10,0,2],light,ink,2.4)
  poly(c,[1,-10,15,-2,15,4,1,1],gold)
  poly(c,[23,2,29,5,29,8,23,6],coral)
  c.restore()
 }
 oval(c,0,2.5,4.6,5.4,ink)
 c.restore()
}
function twinStar(c,x,y,size,col){
 c.save();c.translate(x,y);c.scale(size,size)
 poly(c,[0,-1,.27,-.23,.9,0,.27,.23,0,1,-.27,.23,-.9,0,-.27,-.23],col)
 c.restore()
}
function wordmark(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.048)
 c.transform(1,0,-.093,1,0,0)
 c.font='98px Title'
 const width=c.measureText('CLOUDLINE').width
 c.scale(511/width,1)
 c.shadowColor='#22162835';c.shadowBlur=12
 txt(c,'CLOUDLINE',0,10,98,ink,'center','Title',11,ink)
 c.shadowBlur=0
 txt(c,'CLOUDLINE',0,6,98,'#d98a32','center','Title',5,'#d98a32')
 const g=c.createLinearGradient(0,-42,0,27)
 g.addColorStop(0,'#fffee6');g.addColorStop(.54,'#fff8cd');g.addColorStop(1,'#ffdd82')
 txt(c,'CLOUDLINE',0,0,98,g,'center','Title',3,paper)
 c.restore()
}
function recordTime(millis){
 return Math.floor(millis/60000)+':'+String(Math.floor(millis/1000)%60).padStart(2,'0')+'.'+Math.floor(millis%1000/100)
}
function stamp(c,x,y,r,m){
 const col=['#6492a2','#dd9254','#a8c3cf','#ffc136'][m]
 c.save();c.translate(x,y);c.scale(r/50,r/50)
 for(let i of [-1,1]){
  c.save();c.scale(i,1)
  poly(c,[3,14,31,13,51,64,29,56,18,74],blue)
  poly(c,[13,25,21,21,37,55,29,53],mint)
  c.restore()
 }
 oval(c,0,0,50,50,col,0,ink,3.4)
 oval(c,0,0,41,41,'#ffffff3c',0,paper,3.6)
 plane(c,0,-2,1.19)
 for(let i=0;i<m;i++)twinStar(c,(i-(m-1)/2)*14,23,7,paper)
 c.restore()
}
export function overlay(ctx,c,u){
 const {W,H,tap,mode,r,news,stats,drag,start,quit,reduced,record}=u
 const tall=W===720,small=tall&&H<1050,compact=tall&&H<870
 const pad=ctx.padActive,touch=ctx.touch&&!pad,A=pad?ctx.padLabel?.('A')||'A':'Space'
 const ready=mode==='ready',play=mode==='play',paused=mode==='pause',finish=mode==='results'
 const back=()=>quit()
 function hit(x,y,w,h,fn){
  const p=ctx.pointer
  tap(x,y,w,h,fn)
  return !touch&&!pad&&p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h
 }
 function action(cx,cy,w,h,text,fn,outline=false){
  const x=cx-w/2,y=cy-h/2,over=hit(x,y,w,h,fn)
  pane(c,x,y,w,h,over?mint:outline?glass:gold)
  const fg=outline&&!over?paper:ink,fs=tall?min(h*.41,36):min(30,h*.447)
  const cue=touch?'':outline?pad?ctx.padLabel?.('B')||'B':'Esc':A
  c.save();c.font=fs+'px Fat'
  const key=cue?fs*(cue.length>2?2.12:1.23):0
  const body=c.measureText(text).width
  if(cue){
   const fx=cx-(key+body+14)/2
   rect(c,fx,cy-fs*.54,key,fs*1.08,fg,fs*.37)
   txt(c,cue,fx+key/2,cy,fs*.62,outline&&!over?ink:paper)
  }
  txt(c,text,cx+(cue?key/2+7:0),cy+1,fs,fg)
  c.restore()
 }
 function disk(cx,cy,id,fn){
  const radius=tall?39:ctx.touch?34:28,rr=radius+8
  const hot=hit(cx-rr,cy-rr,rr*2,rr*2,fn)
  pane(c,cx-radius,cy-radius,2*radius,2*radius,hot?gold:glass)
  mark(c,id,cx,cy,radius*1.12,hot?ink:paper)
 }
 const y=tall?66:49,x=tall?65:55
 if(ready&&!tall){
   const bg=c.createLinearGradient(0,0,722,0)
   bg.addColorStop(0,'#0e254fc9');bg.addColorStop(.63,'#13264a83');bg.addColorStop(1,'#1e264600')
   rect(c,0,0,W,H,bg,0)
 }
 if(!finish&&!paused){
  disk(x,y,ready?'back':'pause',back)
  disk(W-x,y,ctx.state.muted?'mute':'sound',ctx.mute)
 }
 if(ready){
  const cx=tall?W/2:341,base=tall?max(compact?147:201,min(324,H*.205)):238
  if(tall){
   shade(c,0,base+114,'#20284d42','#14274100',W)
   shade(c,H-(compact?243:365),compact?243:365,'#0c2c4b00','#0d203cdc',W)
  }
  const titleScale=compact?.91:tall?1.11:1
  const iy=tall?66:base-100
  if(!tall)pane(c,cx-127,iy-25,254,50,glass)
  plane(c,cx-(tall?103:89),iy,tall?1:.85,-.19)
  txt(c,'SIGNAL RIDGE',cx+32,iy+1,tall?30:23,tall?ink:paper)
  wordmark(c,cx,base,titleScale)
  const titleY=base+(compact?54:tall?81:80)
  pane(c,cx-(tall?267:231),titleY-29,tall?534:462,58,glass)
  note(c,cx-(tall?222:187),titleY,1.07,mint)
  txt(c,'Catch '+need+' notes for the power coil',cx+21,titleY+1,tall?30:26,paper)
  const by=tall?H-(compact?77:small?91:130):524
  const steering=touch?'Drag to bank. Pull down to dive.':pad?'Left stick to bank. Hold '+A+' to dive.':'A / D to bank. Hold Space to dive.'
  const top=by-(tall?compact?85:111:119)
  c.save();c.shadowColor='#13243c91';c.shadowBlur=10;c.shadowOffsetY=3
  txt(c,steering,cx,top,tall?31:25,paper)
  if(!compact)txt(c,'Take the low route under bridges for a boost.',cx,top+(tall?39:34),tall?25:21,'#eafff8','center','Body')
  c.restore()
  action(cx,by,tall?446:357,tall?compact?83:99:75,'Take flight',start)
  if(stats.best&&!small){
   pane(c,cx-142,by+(tall?67:64),284,44,glass)
   txt(c,'Best   '+stats.best+' pts'+(stats.fastest?'   ·   '+recordTime(stats.fastest):''),cx,by+(tall?89:86),21,paper)
  }
  return
 }
 if(play){
  const k=tall?1.24:1
  // Small flashes around the actual wing position, including while banking.
  if(!reduced&&news&&news.age<.52&&news.type!=='skim'){
   const f=news.age/.52
   const cx=(u.focus.x+1)*W/2,cy=(1-u.focus.y)*H/2
   c.save();c.globalAlpha=1-smooth(f)
   for(let j=0;j<12;j++){
    const a=j*.5236+r.bank*.42
    const spread=(tall?267:217)*(.34+.84*Math.sqrt(f))*(j%2?.78:1)
    const color=news.type==='wake'&&!news.unlock?mint:gold
    const x=cx+spread*cos(a),y=cy+.48*spread*sin(a)+26*f*f
    twinStar(c,x,y,(j%2?10:15)*(1-f*.72),color)
    twinStar(c,x,y,(j%2?5:8)*(1-f*.72),paper)
   }
   c.restore()
  }
  const boost=smooth(r.boost/1.48)
  if(boost>0&&!reduced){
   c.save();c.translate(W/2,H*.585)
   c.globalAlpha=boost*.69
   for(let i=0;i<23;i++){
    let j=(r.time*1.74+i*.572)%1
    c.save();c.rotate(i*2.4)
    const v=Math.hypot(W,H)*.34
    line(c,[0,(.63+.73*j)*v,0,(.68+.87*j)*v],'#fffdeebb',1.4+j*1.85)
    c.restore()
   }
   c.restore()
  }
  const rx=tall?360:640,ry=tall?68:49
  c.save();c.translate(rx,ry);c.scale(k,k)
  pane(c,-167,-30,334,60)
  txt(c,region(r.s),0,-6,21,paper)
  rect(c,-119,10,238,5,'#ffffff40',3)
  if(r.s>2)rect(c,-119,10,238*r.s/total,5,mint,3)
  for(const b of [350,768,1100]){
   const x=-119+238*b/total
   oval(c,x,12,4,4,b<r.s?mint:paper)
  }
  c.restore()
  const heads=tall?166:49
  const scoreX=tall?530:1071,countX=tall?190:209
  c.save();c.translate(countX,heads);c.scale(k,k)
  pane(c,-101,-28,202,56,r.caught>=need?'#106354ef':glass)
  oval(c,-65,0,18,18,blue)
  note(c,-65,0,.74,paper)
  txt(c,r.caught>=need?r.caught+' notes':r.caught+'  /  '+need,13,1,25,paper)
  if(r.caught>=need)mark(c,'check',76,0,29,mint)
  c.restore()
  c.save();c.translate(scoreX,heads);c.scale(k,k)
  pane(c,-104,-28,208,56)
  twinStar(c,-73,0,12,gold)
  txt(c,r.score,1,1,26,paper,'right')
  txt(c,r.chain>1?'×'+r.chain:'pts',46,1,21,r.chain>1?mint:'#ffe4aa')
  c.restore()
  if(news&&news.age<1){
   const z=news.age,lev=1-smooth((z-.72)/.28),sy=tall?min(H*.36,285):137
   const desc=news.unlock?'Coil charged!':news.type==='cut'?'Underpass':news.type==='lift'?'Thermal lift':news.type==='skim'?'Wingtip':news.centered?'Spot on!':'Note'
   c.save();c.globalAlpha=lev;c.translate(rx,sy-(1-lev)*15)
   const size=min(1,.81+z*2)*k
   c.scale(size,size)
   pane(c,-110,-22,220,44,news.unlock?mint:glass)
   txt(c,desc+'   +'+news.value,0,1,22,news.unlock?ink:gold)
   c.restore()
  }
  const a=r.next,sy=H-(tall?small?89:129:59)
  const shift=!!a&&a.kind==='split',low=shift&&((a.s-r.s<20&&r.under)||(a.s-r.s>=20&&u.controlZ>.35))
  const stageWidth=tall?508:396,gap=stageWidth/32
  if(a){
   pane(c,rx-stageWidth/2-18,sy-26,stageWidth+36,52)
   const left=rx-stageWidth/2
   rect(c,left,sy-3,stageWidth,6,'#ffffff3f',3)
   for(let j=-3;j<=3;j++)oval(c,rx+j*gap*4,sy,2,2,'#fff8eaa8')
   const x=rx+a.x*gap
   if(shift){
    rect(c,rx-(a.x+a.width)*gap,sy-10,2*a.width*gap,20,'#ffbb4c99',10)
    note(c,rx-a.x*gap,sy,.47,gold)
   }
   rect(c,x-a.width*gap,sy-10,2*a.width*gap,20,low?'#ffffff44':'#6ffff59c',10)
   note(c,x,sy,.47,paper)
   plane(c,rx+r.x*gap,sy,1.05,-r.bank*.48)
   let hint=''
   if(shift)hint=low?'Fast line   ·   Hold low':touch?'Pull down for the gold note':pad?'Hold '+A+' for the gold note':'Hold Space for the gold note'
   else if(r.s<106)hint=touch?'Drag to line up the wings':pad?'Bank with the left stick':'A / D   ·   Line up the wings'
   if(hint){
    pane(c,rx-177,sy-84,354,46)
    txt(c,hint,rx,sy-61,tall?24:19,shift?gold:paper)
   }
  }
  if(!tall){
   pane(c,34,H-82,148,53)
   txt(c,round(r.speed*3.6),108,H-54,26,boost?gold:paper,'right')
   txt(c,'km/h',118,H-55,18,paper,'left','Body')
  }else if(!small){
   txt(c,round(r.speed*3.6)+' km/h',rx,H-50,26,paper,'center','Fat',6,'#26324e92')
  }
  if(drag&&touch){
   const dx=drag.startX,dy=drag.startY
   oval(c,dx,dy,61,61,'#082b433d',0,'#fffaf09c',2)
   oval(c,dx+drag.dx*42,dy+drag.dz*42,22,22,'#ffebaffe')
  }
  return
 }
 const success=r.medal>0
 rect(c,0,0,W,H,'#08152f72')
 const scale=tall?min(1.23,(H-72)/480):1
 const cx=W/2,cy=H/2
 c.save();c.translate(cx,cy);c.scale(scale,scale)
 pane(c,-253,-237,506,474,paper,46)
 if(paused)plane(c,0,-168,2.1,-.15)
 else stamp(c,0,-172,42,r.medal)
 txt(c,paused?'In the clouds':success?['','Bronze wings','Silver wings','Golden wings'][r.medal]:'Almost there!',0,-86,42,ink)
 txt(c,paused?'Bank toward the notes. Dive for gold.':r.caught+' / '+route.length+' notes   ·   '+r.score+' pts   ·   '+recordTime(r.time*1000),0,-39,23,'#4d5669','center','Body')
 const text=paused?'Resume or head back to the ridge.':success?'Power coil charged    +'+r.prize+' scrip':'Catch at least '+need+' notes to power the coil.'
 txt(c,text,0,2,22,blue)
 const extra=paused?'':!success?'The blue lane shows the next note.':r.medal===3?(record?'New best':'Gold medal')+'   ·   '+r.cuts+' fast lines':r.medal===2?'Gold takes 15 notes and 2 fast lines.':'Collect 11 notes for silver wings.'
 if(extra)txt(c,extra,0,36,20,'#675364','center','Body')
 c.restore()
 action(cx,cy+101*scale,411*scale,68*scale,paused?'Resume':'Fly again',start)
 action(cx,cy+179*scale,411*scale,63*scale,'Back to the ridge',back,true)
}
