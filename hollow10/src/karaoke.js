// Picnic Grounds • The Rat Union backs the evening shift.
import * as T from 'three'
import {group,box,ball,cyl,rod,ring,shadow,bake,label,lights} from './geo.js'
import {actor,head} from './actors.js'
import {txt,panel} from './ui.js'
import {liveScore} from './music.js'

const ink='#43243a', gold='#ffce4a', cream='#fff3ce', red='#ea5462', mint='#77fcd3'
const {sin,cos,min,max,PI,abs}=Math
const tau=PI*2
function mic(p,x,y,z,scale){
  const m=group(p,x,y,z)
  m.scale.setScalar(scale)
  cyl(m,0,.038,0,.195,.25,.076,ink)
  cyl(m,0,.086,0,.15,.18,.033,gold)
  cyl(m,0,.66,0,.024,.028,1.2,'#594057')
  cyl(m,0,.4,0,.041,.041,.65,'#26263b')
  cyl(m,0,.74,0,.048,.048,.075,gold)
  rod(m,[0,1.21,0],[-Math.sign(x)*.29,1.53,-.07],.048,'#25263c')
  const h=group(m,-Math.sign(x)*.29,1.53,-.07)
  box(h,0,0,0,.23,.32,.18,'#524861',.073)
  for(let j=-2;j<=2;j++)box(h,0,j*.053,.072,.223,.022,.087,'#ffbb56',.01)
  box(h,0,0,.116,.044,.255,.025,'#ffe8aa')
  return m
}
function stage(scene){
  scene.background=new T.Color('#694782')
  const {rim,sun}=lights(scene)
  rim.color.set('#ff98ab');rim.intensity=1.37
  sun.color.set('#ffe3ad')
  const bulbs=[]
  const base=group(scene), mahogany='#753543',pine='#32234b',navy='#232239'
  box(base,0,-1.31,0,22,.7,16,'#40274e')
  for(let j=-8;j<=8;j++){
    let x=j*.89
    rod(base,[x,-2,-4],[x,2,-4],.135,'#43203c')
    for(let k=0;k<3;k++)cyl(base,x,.42+k*.65+sin(j*8)*.47,-4,.02,1.11-.17*k,1.9,j%2?pine:'#403264')
  }
  box(base,0,.97,-2.9,8.9,3.89,.21,'#84294c')
  for(let j=-15;j<=15;j++)cyl(base,j*.285,1.48,-2.62,.182,.164,3.47,['#b73657','#993255','#ad3153'][(j+15)%3])
  for(let j=-7;j<=7;j++)ball(base,j*.6,3.19,-2.4,.59,.55,.34,'#d94952')
  for(let j=0;j<13;j++)box(base,0,-.083,1.91-j*.385,10.9,.166,.377,['#cc6a43','#df8150','#ce7145','#ea8f58'][j%4],.02)
  box(base,0,-.46,2,10.9,.69,.16,mahogany)
  box(base,0,-.17,2.09,10.9,.072,.12,gold)
  for(let j=-13;j<=13;j++)ball(base,j*.395,-.362,2.127,.059,.059,.045,'#ffde8b',8)
  cyl(base,0,.011,-.02,1.62,1.62,.017,'#af2c50',40)
  for(let r of [1.5,1.39])ring(base,0,.024,-.02,r,.019,gold)
  for(let s of [-1,1]){
    for(let j=0;j<4;j++){
      const q=group(base,s*(3.69+j*.226),3.67,-1.98)
      const shade=j%2?'#ec4356':'#c23251'
      cyl(q,0,-1.23,0,.46-j*.058,.198,2.62,shade)
      cyl(q,0,-3.14,0,.192,.41,1.27,shade)
      cyl(q,0,-2.51,0,.26,.26,.165,gold)
      q.rotation.z=s*(.219-j*.056)
    }
    const speaker=group(base,s*4.18,0,-.04)
    speaker.rotation.y=-s*.24
    box(speaker,0,.976,0,1.18,1.94,.9,'#953e38',.075)
    box(speaker,0,.98,.427,1.094,1.84,.132,navy,.056)
    for(let i=0;i<2;i++){
      const radius=i ? .288:.415, y=i?1.46:.61
      for(let [r,z,c] of [[1.11,.5,'#ef9953'],[1,.53,'#462949'],[.78,.56,'#181831'],[.4,.594,'#574369']]){
        cyl(speaker,0,y,z,radius*r,radius*r,.061,c,24).rotation.x=PI/2
      }
    }
    const riser=group(base,s*2.48,0,-.37)
    box(riser,0,.211,0,2.146,.423,1.36,'#277a79',.053)
    box(riser,0,.429,0,2.18,.09,1.38,'#ffae50',.04)
    label(riser,s<0?'RAT UNION':'LOCAL 404',0,.219,.692,1.55,.298)
    for(let j=0;j<2;j++){
      const x=s*(1.929+j*1.095)
      shadow(base,x,-.41,.636,.408,.372,.48)
      mic(base,x+s*.373,.476,.164,.5)
    }
    for(let j=0;j<=9;j++){
      const x=s*(2.204+.326*j),y=3.36-.868*sin(j*.314)
      const u=s*(2.204+.326*(j+1)),v=3.36-.868*sin((j+1)*.314)
      rod(base,[x,y,-1.58],[u,v,-1.58],.022,ink)
      cyl(base,x,y-.094,-1.58,.053,.053,.203,ink)
      bulbs.push([x,y-.245,-1.43])
      ball(base,x,y-.245,-1.58,.094,.119,.095,[gold,'#ffdda2','#61f6cd','#f58867'][j%4])
    }
  }
  // Timber marquee with a double gold lip and round carnival bulbs.
  for(let [w,h,z,c] of [[5.5,.965,-1.99,mahogany],[5.38,.855,-1.91,gold],[5.24,.733,-1.827,'#612245']]){
    box(base,0,3.058,z,w,h,.187,c,.093)
  }
  for(let i=-11;i<=11;i++)for(let s of [-1,1])ball(base,i*.231,3.058+s*.388,-1.724,.033,.033,.026,'#fff6bb',8)
  label(base,'Smoove Off Live',0,3.04,-1.701,4.612,.673,'#fff3cb',null,'Title')
  const stand=mic(scene,.441,.029,.876,1)
  bake(stand)
  shadow(base,0,0,1.17,.966,.45,.034)
  bake(base)
  const halo=document.createElement('canvas')
  halo.width=halo.height=64
  const radiance=halo.getContext('2d')
  const grad=radiance.createRadialGradient(32,32,.5,32,32,32)
  grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#fff6');grad.addColorStop(1,'#fff0')
  radiance.fillStyle=grad;radiance.fillRect(0,0,64,64)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(bulbs.flat(),3))
  const mat=new T.PointsMaterial({map:new T.CanvasTexture(halo),size:78,color:0xffb767,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  scene.add(new T.Points(geo,mat))
  const crowd=[]
  for(let i=-6;i<=6;i++){
    const fan=head(['coon','bear','pup','cat','boss'][(i+6)%5])
    scene.add(fan);fan.rotation.y=PI+.22*sin(i*541)
    fan.position.set(i*.92,0,3.36+.091*sin(i*3))
    crowd.push(fan)
  }
  const star=actor('theo')
  scene.add(star)
  const mouth=group(star.parts.head,.01,-.224,.47)
  ball(mouth,0,0,0,.139,.087,.026,'#552036')
  ball(mouth,0,-.047,.015,.09,.034,.016,'#f98583')
  const rats=[-3,-2,2,3].map(k=>{
    const a=actor('rat')
    scene.add(a);a.position.set(Math.sign(k)*(1.929+(abs(k)-2)*1.095),.48,-.404)
    a.scale.setScalar(1.15);a.rotation.y=-Math.sign(k)*.22
    a.mouth=ball(a.parts.head,0,-.192,.338,.071,.039,.015,'#662139')
    return a
  })
  return function animate(time,phase,power,playing,finish) {
    const beat=phase*tau
    const sway=sin(beat/2),bop=(1+cos(beat))*.5
    mat.opacity=.52+.18*bop+power*.25
    const dance=playing&&phase>30.48&&phase<35.78
    const cycle=max(0,min(1,(phase-30.48)/5.3))
    const spin=max(0,min(.5,cycle*1.52))+max(0,1.52*(cycle-1)+.5)
    stand.position.y=.029-(dance?1.88*min(1,5*cycle,5*(1-cycle)):0)
    star.tick(time,dance ? .86:.17,dance?1:.71)
    star.position.y=.027+.095*power+.058*bop
    star.rotation.z=.047*sway
    star.rotation.y=.124*sway-.073
    if(dance){
      star.rotation.y+=tau*(spin*spin*(3-2*spin))+.17*sin(beat*2)*sin(PI*cycle)
      star.position.x=.141*sin(beat)*sin(PI*cycle)
      star.position.y+=.096*abs(sin(beat))*sin(PI*cycle)
    }else star.position.x=0
    star.parts.head.rotation.x=-.126+.133*power
    star.parts.arm1.rotation.x=dance?-.23:-1.18-.213*sway
    star.parts['arm-1'].rotation.z=-.253-.46*bop-.87*power
    mouth.visible=power>0
    mouth.scale.y=.36+.94*power
    rats.forEach((r,i)=>{
      r.tick(time+i)
      r.rotation.z=(i>=2?1:-1)*sway*.138
      r.position.y=.486+(playing ? .15:.045)*max(0,cos(beat+i*PI))+.12*power
      r.parts.head.rotation.x=-.12-.14*power
      r.mouth.visible=playing&&cos(beat*2+i*.23)>-.46
      r.mouth.scale.y=.033+.017*power
    })
    crowd.forEach((a,i)=>{
      a.position.y=-.66+(.094+power*.118+(finish ? .23:0))*sin(beat+i*2.57)+cos(i)*.124
      a.rotation.z=.127*sin(beat/2+i)
    })
  }
}
function dot(c,x,y,r,col,border,w=3){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
}
function note(c,x,y,r,col){
  c.save();c.translate(x,y);c.scale(r/25,r/25);c.rotate(.154)
  dot(c,0,0,25,col,ink)
  c.beginPath()
  c.ellipse(-4,8,8.7,6.42,-.42,0,tau)
  c.rect(0,-14,4,22)
  c.moveTo(3,-14);c.quadraticCurveTo(17,-10,12,1);c.lineTo(9,-4);c.lineTo(2,-6)
  c.fillStyle=ink;c.fill();c.restore()
}
function sparkle(c,x,y,r,col){
  c.fillStyle=col;c.beginPath()
  for(let k=0;k<8;k++){
    const a=k*PI/4,b=k%2 ? .35*r:r
    c.lineTo(x+cos(a)*b*.86,y+sin(a)*b)
  }
  c.closePath();c.fill()
}
export function create(ctx){
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-5.2,5.2,2.925,-2.925,.1,55)
  camera.position.set(0,3.82,12)
  camera.lookAt(0,1.1,0)
  const animate=stage(scene)
  const {chart,beat,duration}=liveScore()
  const state=ctx.state.karaoke??={}
  state.best??=0;state.plays??=0
  let mode='intro',elapsed=0,clock=0,finishTime=0,done=false
  let index,points,streak,longest,perfect,hits,judgment,stamp,reward,record,penalty
  const pct=()=>Math.max(0,Math.round(100*(points-penalty)/chart.length))
  const leave=()=>ctx.music?.tune('silent')
  function start(){
    mode='play';elapsed=-.065
    index=points=streak=longest=perfect=hits=penalty=0
    judgment='';stamp=-1
    ctx.music?.unlock?.()
    ctx.music?.tune('live')
  }
  function finish(){
    mode='done';finishTime=clock
    leave()
    record=pct()>state.best
    state.plays++
    state.best=max(state.best,pct())
    reward=Math.floor(.5*pct())
    ctx.state.money+=reward
    ctx.save()
    if(hits)for(let [i,n] of [392,493.88,587.33,783.99].entries())ctx.tone(n,.283,'triangle',.073,n,i*.116)
  }
  function judge(){
    const current=chart[index],remaining=current?.at-elapsed
    if(!current||elapsed<1)return
    if(remaining>.179){
      if(remaining>.238&&remaining<1&&clock-stamp>.122){
        judgment='Early';streak=0;stamp=clock
        penalty+=.62
      }
      return
    }
    const clean=abs(remaining)<.094
    points+=clean?1:.69
    perfect+=clean?1:0
    hits++;index++;streak++;longest=max(longest,streak)
    judgment=clean?'Perfect!':'Nice!'
    stamp=clock
    if(ctx.music?.sing)ctx.music.sing(current.pitch,current.length)
    else ctx.tone(440*2**((current.pitch-69)/12),.146,'triangle',.056)
  }
  function update(dt){
    if(done)return
    clock+=dt
    const pointer=ctx.pointer
    if(ctx.hit('Escape')||pointer?.hit&&pointer.x<158&&pointer.y<76){
      done=true;ctx.exit();return
    }
    const tap=ctx.hit('Space')||(pointer?.hit&&pointer.y>92)
    if(mode==='play'){
      const audio=ctx.music?.liveTime?.()
      elapsed=audio??(elapsed+dt)
      while(index<chart.length&&elapsed>chart[index].at+.182){
        judgment='Miss';stamp=clock;streak=0;index++
      }
      if(tap)judge()
      if(elapsed>=duration-.16)finish()
    }else if(tap&&(mode==='intro'||clock-finishTime>.62))start()
    const impact=mode==='play'&&streak>0?max(0,1-(clock-stamp)/.358):0
    animate(clock,(mode==='play'?elapsed:clock)/beat,impact,mode==='play',mode==='done')
  }
  function drawIntro(c){
    panel(c,274,506,732,184,cream,ink,32,5)
    txt(c,'It’s Over',640,539,38,ink)
    for(const side of [-1,1]) {
      note(c,640+side*132,539,18,side>0?gold:mint)
      sparkle(c,640+side*169,535,9,red)
    }
    txt(c,'Press '+(ctx.touch?'the action button':'Space')+' when a note reaches the gold ring.',640,579,25,ink,'center','Body')
    panel(c,464,608,352,56,'#258571',ink,28,4)
    txt(c,ctx.touch?'Tap to sing':'Space  •  Start singing',640,636,28,cream)
  }
  function drawResults(c){
    panel(c,248,500,784,201,cream,ink,33,5)
    txt(c,pct()>=90?'Standing ovation!':pct()>=60?'The rats want an encore!':hits?'You made the chorus!':'Mic check!',640,531,36,ink)
    txt(c,hits+' / '+chart.length+' notes     •     '+perfect+' perfect     •     '+longest+' streak',640,568,24,ink,'center','Body')
    txt(c,pct()+'%     '+(record?'New best!':'Best '+state.best+'%')+'     +'+reward+' coins',640,602,31,'#287460')
    panel(c,455,631,370,52,'#258571',ink,28,4)
    txt(c,ctx.touch?'Tap for an encore':'Space  •  Encore',640,657,28,cream)
  }
  function drawPlay(c){
    const x=343,y=588,scale=291
    const pulse=max(0,cos(elapsed*tau/beat))**5
    const life=max(0,1-(clock-stamp)/.46)
    const progress=min(1,max(0,elapsed/duration))
    panel(c,924,18,246,58,ink,'#ffcd66',23,3)
    txt(c,hits+' / '+chart.length+' notes',1047,48,27,cream)
    panel(c,240,543,800,91,'#402349','#ffdf8d',34,5)
    c.save()
    c.beginPath();c.rect(259,539,761,99);c.clip()
    for(let k=-1;k<=6;k++){
      const bx=x+scale*(beat*(k+Math.floor(elapsed/beat))-elapsed)
      dot(c,bx,y,4,'#a76a82')
    }
    const on=chart[index]&&abs(chart[index].at-elapsed)<=.18
    dot(c,x,y,36+pulse*4,on?'#9a6342':'#693551',gold,6)
    dot(c,x,y,27,'transparent','#f3ad58',2)
    for(let i=index;i<chart.length;i++){
      const nx=x+(chart[i].at-elapsed)*scale
      if(nx>1052)break
      note(c,nx,y,24,i===index&&on?gold:mint)
    }
    c.restore()
    if(life){
      const good=streak>0
      if(good)for(let k=0;k<8;k++){
        const a=k*PI*.25, dist=46+48*(1-life)
        sparkle(c,x+dist*cos(a),y+dist*sin(a),10*life,k%2?mint:gold)
      }
      c.save();c.globalAlpha=min(1,life*2.6)
      txt(c,judgment,x+28,489+life*22,36,good?gold:'#ffb3bd','center','Fat',8,ink)
      c.restore()
    }
    if(elapsed>30.48*beat&&elapsed<34.77*beat){
      txt(c,'Dance break!',640,501,38,gold,'center','Fat',9,ink)
      for(let k=0;k<4;k++){
        const side=k%2?1:-1,b=(elapsed*(.8+.091*k)+.19*k)%1
        note(c,640+side*(233+(k>1?111:0)+sin(6*b)*23),301-b*132,18*sin(b*PI),k<2?gold:mint)
      }
    }else if(elapsed<chart[0].at-.043){
      txt(c,Math.min(4,Math.ceil((chart[0].at-elapsed)/beat)),640,498,58,gold,'center','Fat',9,ink)
    }else if(streak>=2)txt(c,streak+' in a row',914,510,32,mint,'center','Fat',8,ink)
    c.fillStyle='#3e233d';c.beginPath();c.roundRect(315,652,650,12,6);c.fill()
    c.fillStyle=gold;c.beginPath();c.roundRect(317,654,max(8,646*progress),8,4);c.fill()
    txt(c,ctx.touch?'Tap on the beat':'Space  •  Sing on the beat',640,690,23,cream,'center','Body',6,ink)
  }
  function draw(c){
    if((mode==='play'&&streak>=6)||(mode==='done'&&pct()>=75)){
      for(let j=0;j<34;j++){
        const sx=(j*373.71)%1260+15,sy=((clock*(83+8*(j%9))+j*381)%577)-20
        const x=sx+sin(j*9+clock*3)*22
        if((sx>518&&sx<759&&sy<350)||sy>525)continue
        if(j%4===0)sparkle(c,x,sy,11+sin(j+clock*8)*3,cream)
        else{
          c.save();c.translate(x,sy);c.rotate(clock*2+j)
          c.fillStyle=[gold,mint,red,cream][j%4];c.fillRect(-5,-4,11,6*cos(j+clock*5))
          c.restore()
        }
      }
    }
    if(!ctx.touch){
      panel(c,19,18,145,54,cream,ink,24,4)
      txt(c,'Esc  Back',91,46,25,ink)
    }
    if(mode==='intro')drawIntro(c)
    else if(mode==='play')drawPlay(c)
    else drawResults(c)
  }
  animate(0,0,0,false,false)
  return {scene,camera,update,draw,leave}
}
