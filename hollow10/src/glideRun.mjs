// Track space is measured in metres. Flight advances continuously with a
// bounded integration step, and crossings interpolate between both samples.
const {abs,max,min,sin,exp,round}=Math
export const limit=(a,b=0,c=1)=>min(c,max(b,a))
export const smooth=u=>(u=limit(u),u*u*(3-2*u))
export const need=6
export const route=[
 // distance, offset, altitude, type
 [69, 2, .2], [141,-6,.1],[216,7,1,'lift'],[299,9,1.25],
 [384,-6,3.9,'split'], [453,-9,.2],[520,5,1],[580,10,1.6,'lift'],
 [649,2,1],[711,-8,.3],[800,7,3.9,'split'], [868,-5,1.7],
 [929,-10,1.5,'lift'], [991,5,.4],[1050,9,1],[1137,-7,3.9,'split'],[1218,4,.4]
].map(([s,x,y,kind='wake'],i)=>({s,x,y,kind,i,width:i<4?5.65:4.7}))
export const bridges=route.filter(g=>g.kind==='split')
export const total=1270
export const path=s=>26*sin(s*.0093)+7*sin(s*.0154+.4)
export const level=s=>-.155*s+4.3*sin(s*.0158)
export const direction=s=>(path(s+12)-path(s-5))/17
export const region=s=>s<350?'Pine Needle Pass':s<768?'Silver Falls':s<1100?'Honeycomb Bluff':'Signal Ridge'
export function airfoil(){
 return {s:0,x:0,y:0,vx:0,vy:0,speed:23,time:0,boost:0,bank:0,dive:0,
  caught:0,chain:0,streak:0,skims:0,cuts:0,i:0,score:0,hits:[],prize:0,
  medal:0,settled:false,done:false,get next(){return route[this.i]}}
}
function collect(r,a,x,y){
 const split=a.kind==='split',tunnel=split&&y<0,target=tunnel?-a.x:a.x
 const dx=abs(x-target),dy=abs(y-(tunnel?-5.8:a.y))
 const hit=dx<=a.width&&dy< (split?3.4:4.55)
 const close=!hit&&dx<a.width+1.85&&dy<5
 const type=hit?(tunnel?'cut':a.kind==='lift'?'lift':'wake'):close?'skim':'miss'
 const centered=hit&&dx<1.8&&dy<2.3
 let value=0
 if(hit){
  r.caught++
  r.chain++
  r.streak=max(r.streak,r.chain)
  value=100+min(r.chain-1,6)*25+(centered?50:0)
  if(tunnel){r.cuts++;value+=200;r.boost=2.2}
  if(a.kind==='lift'){r.boost=2.9;r.vy+=3}
 }else if(close){
  value=30;r.skims++
 }else r.chain=0
 r.hits.push(type)
 r.score+=value;r.i++
 return {type,value,centered,unlock:hit&&r.caught===need}
}
function integrate(r,dt,x,z,emit){
 const oldX=r.x,oldY=r.y,oldS=r.s
 r.time+=dt
 r.boost=max(0,r.boost-dt)
 const height=limit(-z,-1,1),steer=limit(x,-1,1)
 // Help the pilot glide over a trestle by default. Deliberately diving
 // switches to the lower passage. Keep the chosen line until the tail clears.
 let over=0
 for(const b of bridges){
  const delta=b.s-r.s
  if(delta<57&&delta>-39){
   over=smooth((57-delta)/35)*smooth((delta+39)/26)
   if(delta<=20&&r.pass!==b.i){r.pass=b.i;r.under=height<-.35||r.y<-.2}
   if(delta>20)r.under=height<-.35
   break
  }
 }
 const normal=height*(height>0?4.95:5.72)+sin(r.time*1.8)*.21
 const thermal=smooth(r.boost/1.95)
 const target=(normal+thermal*1.1)*(1-over)+over*(r.under?-5.85:4.05)
 r.dive+=((height<-.18?1:0)-r.dive)*(1-exp(-dt*7))
 const aim=26.3+3*sin(r.s*.007)**2+min(8,10*thermal)+5*r.dive+(r.cuts?min(2,r.cuts*.65):0)
 r.speed+=(aim-r.speed)*(1-exp(-dt*2.3))
 r.s=min(total,r.s+dt*r.speed)
 // The river current draws released wings gently back to the midline.
 // Steering overrides it, so big direction changes still feel immediate.
 r.vx+=(steer*15.2-r.x*.205*(1-abs(steer))-r.vx)*(1-exp(-dt*(abs(steer)<.03?9.6:7.6)))
 r.x=limit(r.x+r.vx*dt,-14.4,14.4)
 if(abs(r.x)>=14.4)r.vx=0
 r.bank+=((steer*.3+r.vx*.046)-r.bank)*(1-exp(-dt*8.5))
 const d=target-r.y
 r.vy+=(d*53-r.vy*13.55)*dt
 r.y=limit(r.y+r.vy*dt,-6.4,6.6)
 const a=r.next
 if(a&&r.s>=a.s){
  const k=limit((a.s-oldS)/(r.s-oldS||1))
  emit(collect(r,a,oldX+k*(r.x-oldX),oldY+k*(r.y-oldY)))
 }
 if(r.s>=total){
  r.done=true
  if(r.caught>=need){
   r.medal=r.caught>=15&&r.cuts>=2?3:r.caught>=11?2:1
   r.score+=round(max(0,49-r.time)*40)
   r.prize=35
  }
 }
}
export function soar(r,dt,x,z,emit=()=>{}){
 const count=Math.ceil(dt*110)
 for(let j=0;j<count&&!r.done;j++)integrate(r,dt/count,x,z,emit)
}
export function settle(r,s){
 if(!r.done||r.settled)return false
 r.settled=true
 const stats=s.broadcast.glide
 const best=max(0,stats.best||0)
 stats.plays=(stats.plays||0)+1
 stats.wins=(stats.wins||0)+(r.medal?1:0)
 stats.best=max(best,r.score)
 stats.medal=max(stats.medal||0,r.medal)
 stats.streak=max(stats.streak||0,r.streak)
 if(r.medal){
  stats.fastest=min(stats.fastest||Infinity,round(r.time*1000))
  s.money+=r.prize
 }
 return r.score>best
}
