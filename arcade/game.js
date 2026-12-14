let runSeed=0,attempts=0,metric=0,report,comment=null,howFrom=0,
    over=false,ducker=0,endAge=0,lastFeedback=-2,disabled=false,fxRand=R.rand(14),lastBeat=-1,tapBurst=0,clockGap=0,simOnly=false,slowWarn=0;
const fmt=x=>Math.round(x).toLocaleString('en-US'),pos=(s,t)=>clamp(1-(s.t-t)/.26);
const stamp=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
const readyAction=()=>game&&game.rows[game.i];
function begin(retry=false){
 unlock();
 if(!retry||!runSeed)runSeed=(Math.random()*0x7fffffff|0)+1;
 game=R.create(runSeed);fx=[];floaters=[];comment=null;over=false;ducker=0;lastBeat=-1;tapBurst=0;clockGap=0;disabled=false;slowWarn=0;
 game.hatT=-5;game.bagT=-5;game.bankT=-5;
 lastFeedback=-1;phaseT=0;flash=0;shake=0;attempts++;fxRand=R.rand(runSeed+17436);change('play');
 music.loop=false;music.volume=.76;playSong(true);chime([330,440,659],.094);
}
function stopRun(){
 if(screen!=='play')return;
 music.pause();fx=[];floaters=[];let win=game.bank>=R.GOAL,record=game.bank>best;
 if(record){best=game.bank;save('record',best)}
 report={score:game.bank,win,record,best:game.best,perfect:game.perfect,lost:game.spilled};
 change('done');if(win){chime([392,494,587,784,988,1175],.104);confetti(620,115,94)}else chime([392,330,262,196],.166)
}
function popup(value,x,y,col,n=38,r=0,d=.63){
 floaters.push({value,x,y,col,n,r,born:game.t,d});if(floaters.length>12)floaters.shift()
}
function confetti(x,y,n=20,palette=['#65f5df','#ffed63','#fe7a91','#eba8ff','#9ef462'],speed=1){
 for(let i=0;i<n;i++){
  const a=(fxRand()-.5)*pi*1.16,v=(178+fxRand()*429)*speed;
  fx.push({x,y,vx:sin(a)*v,vy:-cos(a)*v,age:0,max:.54+fxRand()*.91,col:palette[floor(fxRand()*palette.length)],spin:fxRand()*21-10,size:3+fxRand()*9,kind:i%6})
 }
 if(fx.length>230)fx.splice(0,fx.length-230)
}
function tickFX(dt){
 for(let j=fx.length-1;j>=0;j--){const p=fx[j];p.age+=dt;
  if(p.age>=p.max||p.y>796)fx.splice(j,1);
  else{p.x+=p.vx*dt;p.y+=p.vy*dt+348*dt*dt;p.vy+=696*dt}
 }
 flash=max(0,flash-5*dt);shake=max(0,shake-54*dt);tapBurst=max(0,tapBurst-dt);
 if(ducker>0){ducker=max(0,ducker-dt);music.volume=.76-.282*min(1,ducker*5)}
}
function drawFX(){
 for(const p of fx){tr(p.x,p.y,1,1,p.age*p.spin);c.globalAlpha=clamp((p.max-p.age)*3);
 if(!p.kind)star(0,0,p.size*1.42,p.col,'',0,0);else{c.fillStyle=p.col;c.fillRect(-p.size*.4,-p.size*.52,p.size*.8*cos(17*p.age),p.size*1.23)}
 back()}
}
function reaction(e){
 const s=game,now=s.t,x=laneX(e.lane),y=LINE,ty=e.type;
 if(ty==='move'){ping(208,348,.063,.065,'triangle');return}
 if(ty==='slam'){
  ping(165,43,.13,.57,'sine');tapBurst=.152;if(!e.timed&&s.t>1.75){popup('OFF BEAT',x,510,'#ffe6cb',22,-.05,.39)}
  return
 }
 if(ty==='loot'){
  s.bagT=now;
  const n=[392,440,494,587,659,784,880,988,1175][min(8,s.combo)];
  ping(n,n,.165,e.hit?.26:.12,'triangle');
  if(e.precise)ping(n*1.5,n*1.49,.126,.124,'sine',.058);
  let gold=e.k==='gold'||e.k==='fries',nice=e.precise?'SMOOVE!':e.hit?'NICE!':'',col=e.precise?'#fff461':e.hit?'#87fff3':'#fff9ce';
  const tx=clamp(x+(e.lane===2?-142:142),104,1176);
  if(nice)popup(nice,tx,544,col,30,-.071,.52);
  popup('+'+e.value,tx,578,'#fffadd',35,.032,.56);
  confetti(x,LINE,e.precise?17:e.hit?11:5,e.k==='seam'?['#39e4ff','#ffffff','#1984f7']:['#fff197','#ffbf22','#ffc767'],.58);
  if(e.hit)shake=e.precise?3.43:2.17;
  if(gold)ping(988,1320,.135,.14,'sine',.09)
 }else if(ty==='spill'){
  shake=10;flash=.68;ducker=.27;ping(224,61,.31,.34,'sawtooth');confetti(x,y,17,['#c1482a','#ff7e38','#ffbf36','#412e37'],.6);
  popup(e.k==='rock'?'BONK!':'MISSED!',x,420,'#ff997f',35,-.065,.63);
  if(e.value)popup('−'+e.value,x,460,'#ffddd3',33,0,.66)
 }else if(ty==='guard'){
  shake=4;popup('HAT SAVED YOU',x,433,'#fff2a2',32);confetti(x,y,20,['#fffdd9','#ffba35']);chime([523,392,659])
 }else if(ty==='bank'||ty==='exit'){
  s.bankT=now;ducker=.38;
  if(ty==='bank')s.hatT=now;
  confetti(x,LINE,41,['#d4fe8c','#fffada','#77ef84','#ffa629']);
  popup('BANKED +'+fmt(e.value),x,426,'#bdff94',38,-.044,.793);
  chime([523,659,784,1047],.061);
 }else if(ty==='dare'){
  ping(146,392,.23,.28,'triangle');popup('RISK ×'+e.value,x,432,'#deb2ff',44,-.063,.68);confetti(x,LINE,24,['#bc97ff','#ea9cff','#ffdc77']);
 }
}
function syncTo(t){
 if(!game||screen!=='play')return;
 let s=game;
 R.advance(s,t);
 for(const e of R.drain(s)){if(e.type!=='end')reaction(e)}
 if(s.t>=R.CRASH&&!over){
  over=true;chime([523,784,988,1046],.062);confetti(640,365,188,undefined,1.19);shake=5;ducker=.25
 }
 if(s.end)stopRun()
}
function update(dt){
 if(!loaded||!game)return;
 tickFX(dt);
 if(simOnly)return;
 const pos=music.currentTime;
 if(!music.paused&&pos>game.t)clockGap=0;
 else clockGap+=dt;
 if(music.ended){syncTo(R.END);return}
 if(!disabled&&(music.error||clockGap>2.15)){
  disabled=true;music.pause()
 }
 syncTo(disabled?game.t+dt:pos)
}
function act(a){
 if(!game||screen!=='play')return;
 if(!simOnly&&!disabled)syncTo(music.currentTime);
 if(screen!=='play')return;
 const ok=R.action(game,a);
 if(a==='slam'&&!ok&&game.fast>1)slowWarn=game.t+.94;
 for(const e of R.drain(game))reaction(e)
}
function hudPlate(x,y,w,h,co){
 rect(x,y+5,w,h,24,'#25152e','#30192a',5);
 rect(x,y,w,h,24,grad(y,y+h,co||'#804433','#4e282c','#402135'),'#301626',6);
 rect(x+2,y+2,w-4,h-4,22,null,'#f5b967',3);
 rect(x+13,y+7,w-26,3,1.5,'#ffebb32a');
}
function hud(s){
 const bank=s.bank,now=s.t,p=now/R.END,m=1+.083*pos(s,s.bankT);
 tr(159,56,m,m);hudPlate(-136,-35,272,70);img('bank',-94,-2,78);
 txt('BANKED',-49,-14,17,'#ffd682',0,'','Body','left');
 txt(fmt(bank),-51,13,29,bank>=R.GOAL?'#c6ff8b':'#fffbe3',0,'','Fat','left');
 txt('/ '+fmt(R.GOAL),116,14,22,'#ffc674',0,'','Fat','right');back();
 // The cart moves with the song. Each diamond is a cash-out.
 rect(349,41,461,21,10,'#271a2b','#3c2030',5);
 rect(350,41,458,20,10,null,'#ca8255',2.6);
 rect(355,46,8+440*p,10,5,'#ffca3d');
 for(let j of R.gates){const u=R.pulses[j]/R.END;tr(357+u*440,51,1,1,.785);rect(-6,-6,12,12,2,p>=u?'#c4f479':'#613650',p>=u?'#ebf477':'#eca35e',2);back()}
 img('fiesta',359+438*p,41,54);
 txt(stamp(Math.ceil(R.END-now)),815,51,23,'#fff3da',5,'#26172c','Fat','left');
 const bump=1+.09*pos(s,s.bagT);
 tr(1009,55,bump);hudPlate(-110,-34,220,68,'#374879');
 // a sewn denim pocket
 tr(-73,1,1,1,-.08);path([-21,-22,21,-22,19,12,0,23,-19,12],'#37639c','#232644',4);
 path([-17,-13,17,-13,15,10,0,18,-15,10],'','#ffbe62',2);rect(-22,-21,44,7,2,'#92bfee');back()
 txt('POCKET',-39,-13,17,'#ffda8a',0,'','Body','left');txt(fmt(s.bag),-40,13,29,'#ffffe5',0,'','Fat','left');
 circle(75,0,25,s.risk>1?'#8d48bc':'#60394b','#ffb656',2);
 txt('×'+s.risk,75,1,25,'#ffeb87',3,'#43233c');back();
 badge(muted?'mute':'music',1169,53,mute,26);badge('pause',1233,53,pause,26);
 if(s.guards){img('hat',50,113,53);txt('Protected',79,115,21,'#fff1b3',5,'#2a172c','Fat','left')}
 if(s.combo>=2){
 const f=1+.12*pos(s,s.bagT);tr(1130,138,f,f,.07);
 txt(s.combo+' HIT',0,0,41,'#ffdb49',7,'#2a1531','Title');txt('COMBO',0,31,23,'#ffffed',5,'#2a1531','Title');back()
 }
}
function pads(s){
 let t=s.t,beat=R.beat(t),size=pow(1-(beat-floor(beat)),5);
 for(let i=0;i<2;i++){
  let x=82+i*108,y=628,kr=i?'ArrowRight':'ArrowLeft',pressed=keys.has(kr)||keys.has(i?'KeyD':'KeyA');
  let over=reg(x,y,101,114,()=>act(i?'right':'left'),kr);
  tr(x,y,pressed?.92:over?1.058:1);
  circle(0,5,43,'#31182a','#231529',5);
  circle(0,0,43,grad(-42,43,'#b16035','#904127','#5b2f36'),'#2d182b',5);circle(0,0,40,null,'#ffca71',3);
  tr(0,0,i?1.684:-1.684,1.284);icon('arrow',0,0,1);back();
  back()
 }
 let ready=abs(t-(s.rows[s.i]?.t??1000))<=R.WINDOW;
 const pop=tapBurst>0?.93:1+.058*size,h=reg(1152,624,196,131,()=>act('slam'),'slam');
 tr(1152,624,pop,pop,-.062);
 rect(-94,-42,188,97,38,'#492430','#231022',6)
 rect(-95,-50,190,96,38,ready?grad(-50,48,'#fffbbd','#ffd74c','#fc8b1e'):grad(-50,48,'#ffb343','#ef6a27','#cd3d2b'),ready?'#fffce1':'#ffde8d',5);
 if(h)rect(-91,-46,182,86,35,'#fff2b426')
 txt('SLAM',0,-11,44,'#fffbee',7,'#77252a','Title');txt(coarse?'TAP':'SPACE',0,22,17,'#fff0b4',3,'#813122','Body');
 back()
}
function hint(s){
 let t=s.t,n=s.rows[s.i],gateRow=s.rows.slice(s.i,s.i+3).find(v=>v.tiles.includes('bank')&&v.t-t<2.32);
 let line='';
 if(disabled)line='Audio unavailable  •  Follow the gold line';
 else if(t<3.16)line=coarse?'Tap a track to move. Tap again to slam.':'Arrow keys to steer    •    Space to slam on the beat';
 else if(t<5.28)line='Follow the coal. Dodge red crates!';
 else if(t<9.53)line='Slam blue crystals as they hit the line!';
 else if(gateRow)line='Bank +12% and a hard hat, or risk it for ×'+min(3,s.risk+1)+'!';
 else if(t>14.78&&t<17.04&&s.guards)line='Your hard hat blocks one hit';
 else if(t>14.78&&t<17.04&&s.risk>1)line='More loot, bigger pockets, heavier turns!';
 else if(t>20.8&&t<23.66)line='Keep the beat for bigger combos!';
 else if(t>38.59&&t<42.22)line='FRIES IN THE BAG!';
 else if(t>57.01&&t<60.26)line='SMOOVE OFF YOUR SHOULDERS!';
 else if(t>71.53&&t<73.25)line='IT’S OVER!';
 else if(t>90.19&&t<92.44)line='Last cart coming up!';
 else if(t>101.21)line='Clocking out! All remaining loot goes to the bank.';
 if(t<slowWarn)line='Easy there! One slam per beat.';
 if(line){
  c.font='23px Body';const w=min(744,c.measureText(line).width+54);
  rect(640-w/2,660,w,44,22,'#261426ed','#e9a855',2)
  txt(line,640,683,23,'#fff2c9',0,'','Body')
 }
}
function board(){
 const s=game;if(!s)return;
 tr(shake*(sin(clock*123)),shake*.69*cos(clock*165));
 hall(s);character(s);
 if(flash>0)rect(-22,-18,W+44,H+36,0,'rgba(255,37,69,'+(flash*.315)+')');
 if(screen!=='done')drawFX();back()
 if(screen==='play'){
  hud(s);pads(s);hint(s);
  for(let j=floaters.length-1;j>=0;j--){
   let f=floaters[j],k=(s.t-f.born)/f.d;if(k>=1){floaters.splice(j,1);continue}
   let a=.826+.174*ease(k*7)+.162*sin(clamp(k*3)*pi);tr(f.x,f.y-61*ease(k*.86),a,a,f.r);c.globalAlpha=clamp((1-k)*4);
   txt(f.value,0,0,f.n,f.col,7);back()
  }
 }
}
function help(){
 img('mine',640,360,1280);dim();panel(640,359,1002,616);
 txt('How to play',640,120,60,'#ffdc5d',8);
 txt('Bank 1,950 points before the song ends.',640,178,28,'#fff4d6',0,'','Body')
 const rows=[
  ['coal','Switch tracks',coarse?'Tap a track or use the arrows to grab coal.':'Steer with arrow keys or A / D. Coal is automatic.'],
  ['seam','Slam to the beat',coarse?'Tap SLAM on the line. Blue crystals need a slam.':'Press SPACE at the line. Blue crystals need a slam.'],
  ['rock','Dodge red crates','Hits spill pocket loot. Banked points stay safe.'],
  ['bank','Choose at carts','Bank for +12% and a shield, or risk it for up to ×3.']
 ];
 for(let i=0;i<4;i++){
  let y=254+80*i;rect(184,y-34,912,70,23,'#31182968');token(rows[i][0],241,y,.546,clock)
  txt(rows[i][1],297,y,26,'#ffd888',0,'','Fat','left');
  txt(rows[i][2],514,y,21,'#fff1d1',0,'','Body','left')
 }
 button(fromHelp==='home'?'Play':'Back',640,588,297,71,fromHelp==='home'?()=>begin():closeHelp,0);
 badge('x',1086,110,closeHelp,24)
}
function summary(){
 if(!report)return;
 const r=report;
 tickFX(.016);dim();drawFX();panel(640,360,790,590);
 const win=r.win;
 tr(640,147,.8+.2*ease(uiTime*4));
 txt(win?'QUOTA HIT!':'UNACCEPTABLE!',0,0,win?71:67,win?'#ffdc49':'#ffb771',10,'#271528','Title');back()
 img(win?'bear':'boss',377,321+6*sin(clock*3),190)
 txt('BANKED',731,213,25,'#ffdfae',0,'','Body');
 txt(fmt(r.score*ease(uiTime*1.8)),730,285,101,'#ffde5c',8);
 txt(win?(r.record?'New best!':'Shift complete'):(fmt(R.GOAL-r.score)+' short of quota'),730,355,29,'#ffefc6',0,'','Body');
 txt(r.perfect+' perfect slams    •    '+r.best+' best combo',730,400,24,'#ffe1c5',0,'','Body')
 if(uiTime>.41){button('Retry',483,504,282,74,()=>begin(true));button('New track',807,504,285,74,()=>begin(),1);badge('home',335,586,menuHome,26)}
 txt('Best   '+fmt(best)+'      •      Track   '+runSeed,680,590,21,'#fbd09e',0,'','Body');

}
const coarse=matchMedia('(pointer: coarse)').matches;
function controls(e){
 let k=e.code;
 if(!['ArrowLeft','ArrowRight','ArrowDown','KeyA','KeyD','KeyS','Digit1','Digit2','Digit3','KeyP','KeyM','KeyH','Space','Enter','Escape','KeyF','KeyR'].includes(k))return;
 if(!loaded)return;e.preventDefault();if(e.repeat)return;
 keys.add(k);unlock();
 if(k==='KeyM'){mute();return}
 if(k==='KeyF'){fullscreen();return}
 const ok=k==='Enter'||k==='Space',esc=k==='Escape'||k==='KeyP';
 if(k==='KeyH'){if(screen==='help')closeHelp();else if(screen!=='done')openHelp();return}
 if(screen==='home'&&ok)begin();
 else if(screen==='play'){
  if(esc){pause();return}
  const a=({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'slam',KeyS:'slam',Space:'slam',Enter:'slam',Digit1:0,Digit2:1,Digit3:2})[k];if(a!==undefined)act(a);
 }else if(screen==='pause'){if(ok||esc)resume();else if(k==='KeyR')begin(true)}
 else if(screen==='help'){if(esc)closeHelp();else if(ok){if(fromHelp==='home')begin();else closeHelp()}}
 else if(screen==='done'&&uiTime>.56){if(ok||k==='KeyR')begin(true);else if(esc)menuHome()}
}
cv.addEventListener('pointermove',e=>{pointer=loc(e)});
cv.addEventListener('pointerleave',()=>{pointer={x:-1,y:-1}});
cv.addEventListener('pointerdown',e=>{
 if(!loaded||e.button!==0)return;e.preventDefault();unlock();cv.focus({preventScroll:true});pointer=loc(e);
 const target=buttons.slice().reverse().find(b=>hot(b.x,b.y,b.w,b.h));
 if(target){if(!['slam','ArrowLeft','ArrowRight'].includes(target.key))ping(551,770,.074,.16,'triangle');target.fn();return}
 if(screen!=='play')return;
 let z=clamp((pointer.y-Y0+33)/HEIGHT,.39,1.15),lane=clamp(round((pointer.x-640)/(LANE*z))+1,0,2);
 if(pointer.y<111)return;
 if(pointer.y>543&&abs(pointer.x-640)<306){act('slam');return}
 if(game.lane===lane)act('slam');else act(lane)
});
window.addEventListener('keydown',controls);window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{keys.clear();pause()});
buildMats();init()
