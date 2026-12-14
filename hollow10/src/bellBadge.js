import {panel,txt} from './ui.js'
import {rect,oval,poly,line} from './painter.js'

const ink='#182342',sea='#24516a',foam='#a3f5e5',cream='#fff6db',honey='#ffcc64'
const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches

function charm(c,won,swing){
 c.save()
 c.translate(27,25)
 c.rotate(swing)
 if(won){
  // Whale, forked tail and a little fountain.
  poly(c,[8,2,9,-9,15,-5,21,-9,18,-1,12,4],'#72c2f5',ink,1.6)
  oval(c,-2,1,14,10,'#67b6f3',.12,ink,1.8)
  oval(c,-4,5,10,4,cream,.1)
  oval(c,3,6,5,2.6,'#4083cd',.65)
  oval(c,-9,-.3,1.85,1.95,ink)
  line(c,[-3,-12,-6,-16,-9,-15],foam,2.1)
  line(c,[0,-12,3,-15,5,-14],foam,2)
 }else{
  oval(c,0,-11,3,4.5,'#d98440',0,honey,1.9)
  oval(c,0,8,4,4.7,honey,0,ink,1.8)
  c.beginPath();c.moveTo(-13,7)
  c.bezierCurveTo(-6,1,-13,-11,0,-11)
  c.bezierCurveTo(13,-11,6,1,13,7)
  c.closePath();c.fillStyle=honey;c.fill();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke()
  line(c,[-5,-1,-4,-5,-2,-7],cream,2.5)
  rect(c,-13,4,26,4,'#f39941',2,ink,1.4)
  line(c,[-10,5,9,5],cream,1.5)
 }
 c.restore()
}

export function bellBadge(ctx,c,tap,t,mirror=false){
 const bell=ctx.state.mine.bell
 const cuts=bell?.cuts||0,songs=bell?.songs||0,goal=Math.min(9,3*(songs+1))
 const won=songs===3,ready=cuts>=goal
 const phone=ctx.portrait,w=phone?408:259,h=phone?70:49
 const x=phone?360-w/2:ctx.touch?95:26,y=phone?245-h/2:mirror?164:213
 const over=tap?.(x,y,w,h,()=>ctx.press('KeyL'))
 const pulse=still?.5:.5+.5*Math.sin(t*3.6)
 c.save();c.translate(x,y);c.scale(w/259,h/49)
 c.lineCap=c.lineJoin='round'
 panel(c,0,0,259,49,over?cream:ready?foam:ink,ready?honey:foam,24,2)
 oval(c,27,24.5,20,20,ready?ink:sea)
 charm(c,won,ready&&!still?.13*Math.sin(t*3.6):0)
 if(ready&&!won){
  const r=3+4*pulse
  c.save();c.translate(38,14);c.scale(r,r)
  poly(c,[-1,0,-.22,-.22,0,-1,.22,-.22,1,0,.22,.22,0,1,-.22,.22],cream)
  c.restore()
 }
 txt(c,'Bellwater',55,25,22,ready||over?ink:cream,'left')
 if(ready){
  const key=ctx.padActive?ctx.padLabel('Y'):ctx.touch?'':'L'
  rect(c,162,7,90,35,ink,18)
  if(key)txt(c,key,180,25,19,honey)
  txt(c,won?'Visit':'Enter',key?218:207,25,18,cream)
  if(!key)line(c,[235,20,240,25,235,30],honey,2.4)
 }else{
  rect(c,162,7,90,35,sea,18)
  txt(c,'Dig  '+cuts+'/'+goal,207,25,19,foam)
 }
 c.restore()
}
