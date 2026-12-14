import {site} from './places.js'

// Enamel station seals. Each glyph is drawn on a 24-unit grid.
const stops=[
 ['freight','M6 14L6 7Q6 5 8 5H16Q18 5 18 7V14Q18 16 16 16H8Q6 16 6 14ZM7 11H17M12 5V11M9 14h.3M15 14h.3M9 16L6 20M15 16L18 20M8 19H16'],
 ['clock','M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 7V12L16 14'],
 ['rescue','M7 15Q12 6 17 15Q20 21 12 19Q4 21 7 15M5 10l.45 1M9 6l.2 1.6M15 6l-.2 1.6M19 10l-.45 1',3],
 ['golf','M9 16V4L18 7L9 10M5 15C-1 21 24 21 19 15Q18 14 15 14'],
 ['foundry','M4 9H10V7H20V12H17Q13 14 18 18H7Q12 13 9 13Q5 13 4 9Z'],
 ['lift','M6 10L12 5L18 10M6 14L12 19L18 14',2.8],
 ['stage','M12 3L14.5 9L21 9.5L16 14L17.5 20L12 16.8L6.5 20L8 14L3 9.5L9.5 9Z'],
 ['pinball','M5 8V14L11 18M19 8V14L15 16.7M15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9',2.6]
]
export function finishStreets(c){
 c.save()
 const lanes=[-32,-22,-10,10,22,32]
 // Border each uninterrupted run with a row of fired tiles and brass studs.
 function curb(x,z,n,angle){
  c.save();c.translate(x,z);c.rotate(angle)
  c.fillStyle='#36253a87';c.fillRect(0,-.18,n,.35)
  for(let i=0;i<n;i++){
   c.fillStyle=['#ad6d54a3','#c88061a1','#b76b54a8'][(i+Math.abs(x+z))%3]
   c.fillRect(i+.03,-.11,.94,.21)
  }
  c.fillStyle='#ffc871aa';c.fillRect(0,-.15,n,.046)
  c.fillRect(0,.094,n,.046)
  for(let i=.5;i<n;i++){
   c.save();c.translate(i,0);c.rotate(Math.PI/4)
   if(i===.5||i===n-.5){
    c.fillStyle='#563547';c.fillRect(-.18,-.18,.36,.36)
    c.fillStyle='#ffdb8b';c.fillRect(-.095,-.095,.19,.19)
   }else{
    c.fillStyle='#ffe4a581';c.fillRect(-.05,-.05,.1,.1)
   }
   c.restore()
  }
  c.restore()
 }
 for(const d of [-1,1]){
  for(const z of [-11,-7,0,4,13,17]){
   let start=4
   for(const end of [8,20,30,42]){
    curb(d>0?start:-end,z,end-start,0)
    start=end+4
   }
  }
  for(const x of lanes)for(const z of [-7,4])
   curb(x+2*d,z,z<0?7:9,Math.PI/2)
 }
 function disc(r,fill,edge,width){
  c.beginPath();c.arc(0,0,r,0,Math.PI*2)
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 }
 for(const [id,symbol,width=2.2] of stops){
  const {x,z}=site(id)
  c.save();c.translate(x-300,z+4.25)
  disc(1.37,'#452a427e','#ffd888aa',.065)
  disc(1.15,'#573242a6','#dea268',.07)
  disc(1.04,null,'#fbbf6780',.04)
  for(let i=0;i<8;i++){
   c.rotate(Math.PI/4)
   c.fillStyle='#ffe296';c.fillRect(-.06,1.21,.12,.11)
  }
  c.scale(.083,.083);c.translate(-12,-12)
  c.lineCap=c.lineJoin='round';c.strokeStyle='#ffe293';c.lineWidth=width
  c.stroke(new Path2D(symbol))
  c.restore()
 }
 c.restore()
}
