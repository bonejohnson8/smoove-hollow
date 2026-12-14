'use strict'
let cv=document.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),TAU=2*Math.PI,pi=Math.PI,{sin,cos,abs,exp,sqrt,min,max,round,floor,pow}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(a,b,x)=>a+(b-a)*x,ease=x=>1-(1-clamp(x))**3,ino=(x,l,r)=>x>=l&&x<=r;
let W=1280,H=720,dpr=1,vertical=false,buttons=[],screen='home',fromHelp='home',art={},clock=0,uiTime=0,uiCursor=-1,pointer={x:-1,y:-1},keys=new Set(),game,fx=[],floaters=[],shake=0,freeze=0,blink=0,ac=null,bus=null,audioOK=true,loaded=false,phaseT=0,flash=0;
const music=new Audio(SONG);music.loop=true;music.preload='auto';music.volume=.71;
const read=(k,d)=>{try{return localStorage.getItem('bf-'+k)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('bf-'+k,v)}catch{}};
let best=Number(read('record',0))||0,muted=read('mute','n')==='y';
function fit(){
 const x=innerWidth,y=innerHeight;vertical=y>x;
 const a=min((vertical?y:x)/W,(vertical?x:y)/H);
 let dx=a*W,dy=a*H;
 cv.style.width=dx+'px';cv.style.height=dy+'px';cv.style.transform=vertical?'rotate(90deg)':'none';
 dpr=clamp(a*(devicePixelRatio||1),.81,1.5);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 c.setTransform(cv.width/W,0,0,cv.height/H,0,0); c.imageSmoothingQuality='medium';
}
addEventListener('resize',fit);fit();
const loc=e=>{let r=cv.getBoundingClientRect();return vertical?{x:(e.clientY-r.top)/r.height*W,y:(r.right-e.clientX)/r.width*H}:{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
function unlock(){
 if(!ac){try{ac=new AudioContext;bus=ac.createGain();bus.gain.value=.41;bus.connect(ac.destination)}catch{audioOK=false}}
 if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});
}
function ping(a,b,t=.1,v=.14,type='sine',wait=0){
 if(!ac||muted)return;
 const f=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+wait;
 f.type=type;f.frequency.setValueAtTime(a,n);f.frequency.exponentialRampToValueAtTime(max(1,b),n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+t);f.connect(g);g.connect(bus);f.start(n);f.stop(n+t+.01)
}
function chime(arr=[440,660,880],dt=.069){arr.forEach((f,j)=>ping(f,f*.999,.256,.3,'triangle',j*dt))}
function playSong(reset=false){if(reset)music.currentTime=0;music.muted=muted;music.play().catch(()=>{})}
function mute(){muted=!muted;music.muted=muted;save('mute',muted?'y':'n');if(!muted){unlock();chime([392,523])}}
function fullscreen(){try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}}
function rect(x,y,w,h,r,fill,border='',lw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke()}}
function circle(x,y,r,f,s,w=1){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
function grad(t,b,...cols){let g=c.createLinearGradient(0,t,0,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function path(pts,fill,edge,lw=1,closed=true){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(closed)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}}
function tr(x,y,sx=1,sy=sx,r=0){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy)}
function back(){c.restore()}
function txt(t,x,y,n,col='#fff3cc',stroke=0,bg='#32192c',font='Fat',align='center'){
 c.font=n+'px '+font;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';if(stroke){c.strokeStyle=bg;c.lineWidth=stroke;c.strokeText(t,x,y)}
 c.fillStyle=col;c.fillText(t,x,y)
}
function img(n,x,y,w,h){const im=art[n];h=h||w*im.height/im.width;c.drawImage(im,x-w*.5,y-h*.5,w,h)}
function tile(n,k,cols,rows,x,y,w,h){let im=art[n],a=im.width/cols,b=im.height/rows;h=h||w*b/a;c.drawImage(im,(k%cols)*a,Math.floor(k/cols)*b,a,b,x-w/2,y-h/2,w,h)}
function shade(x,y,rx,ry,alpha=.46){tr(x,y,rx,ry);let g=c.createRadialGradient(0,0,.07,0,0,1);g.addColorStop(0,'rgba(29,10,27,'+alpha+')');g.addColorStop(.62,'rgba(33,12,26,'+alpha*.64+')');g.addColorStop(1,'rgba(39,12,28,0)');circle(0,0,1,g);back()}
function star(x,y,r,fill='#ffde48',edge='#482131',lw=3,rot=0,N=5,inner=.59){
 if(r<=0)return;let p=[];for(let j=0;j<2*N;j++){let t=j*pi/N+rot,s=j%2?inner*r:r;p.push(x+s*sin(t),y-s*cos(t))}path(p,fill,edge,lw)
}
function sheen(x,y,r,a=0){star(x,y,r,'#fffab2','',0,a,4,.22);star(x,y,r*.51,'#fffffe','',0,a,4,.25)}
function icon(kind,x,y,size=1,col='#fff2d0'){
 tr(x,y,size,size);c.lineWidth=4;c.lineJoin='round';c.lineCap='round';
 if(kind==='mute'||kind==='music'){
 path([-16,-5,-10,-5,-2,-13,-2,13,-10,5,-16,5],col,col,2);
 if(kind==='mute'){path([5,-6,16,6],'',col,4,false);path([16,-6,5,6],'',col,4,false)}
 else for(let r of [9,16]){c.beginPath();c.arc(0,0,r,-.725,.725);c.strokeStyle=col;c.lineWidth=3.3;c.stroke()}
 }else if(kind==='full'){for(let j=0;j<4;j++){path([4,-13,13,-13,13,-4],'',col,3.8,false);c.rotate(pi/2)}}
 else if(kind==='pause'){for(let i of [-1,1])rect(i*6-3.5,-12,7,24,2,col)}
 else if(kind==='play'){path([-9,-14,13,0,-9,14],col,col,4)}
 else if(kind==='x'){path([-10,-10,10,10],'',col,5);path([10,-10,-10,10],'',col,5)}
 else if(kind==='home'){path([-16,0,0,-14,16,0,11,0,11,12,3,12,3,2,-3,2,-3,12,-11,12,-11,0],col,col,2)}
 else if(kind==='arrow')path([-9,-7,-1,-7,-1,-14,14,0,-1,14,-1,7,-9,7],col,col,3);
 else txt(kind,0,2,33,col);
 back();
}
function hot(x,y,w,h){return abs(pointer.x-x)<w*.5&&abs(pointer.y-y)<h*.5}
function reg(x,y,w,h,fn,key){buttons.push({x,y,w,h,fn,key});return hot(x,y,w,h)}
function badge(k,x,y,fn,r=29){
 const over=reg(x,y,2*r+5,2*r+5,fn,k);tr(x,y,over?1.081:1)
 circle(0,4,r+2,'#291620');circle(0,0,r+1,'#321c2c','#311721',5);
 circle(0,0,r,grad(-r,r,over?'#bf703a':'#92552e','#603239','#4a2531'),'#f7bc68',3.1);
 c.beginPath();c.arc(0,0,r-4,-2.67,-.792);c.lineWidth=2.5;c.strokeStyle='#ffe1a888';c.stroke();
 icon(k,0,0,r/29);back()
}
function button(str,x,y,w,h,fn,style=0,symbol=null){
 let over=reg(x,y,w,h,fn,str);const k=over?1.038:1;
 tr(x,y-(over?3:0),k,k);
 let a=w/2,b=h/2,R=b*.91;
 let palette=[['#2b6750','#96f06c','#5ac849','#2c9a57','#164532'],['#673325','#ffc765','#e3923a','#bd5729','#622a20'],['#352139','#996045','#80442e','#642e2c','#3a1a2c']][style];
 rect(-a-3,-b+5,w+6,h+5,R+1,'#2a1726','#261320',6);
 rect(-a,-b,w,h+6,R,palette[0],'#ffe4a7',4);
 rect(-a+2,-b+1,w-4,h-3,R-2,grad(-b,b,palette[1],palette[2],palette[3]),palette[4],2);
 rect(-a+b*.83,-b+6,w-b*1.66,4,2,'#ffffcf80');
 if(symbol)icon(symbol,-a*.64,0,h/74,'#fff9d6');
 txt(str,symbol?a*.128:0,0,h*.55,'#ffffdb',h*.088,palette[4]);back()
}
function sounds(extra=false){
 if(document.fullscreenEnabled)badge('full',1225,53,fullscreen,27)
 badge(muted?'mute':'music',document.fullscreenEnabled?1156:1225,53,mute,27)
}
function emb(txt1,x,y,w,h,cols,arc,variation){
 c.save();c.translate(x,y);
 c.font='148px Title';c.textBaseline='middle';c.textAlign='center';
 let ls=[...txt1],ws=ls.map(a=>c.measureText(a).width),scale=w/ws.reduce((a,b)=>a+b,0),prev=-w*.5;
 let letters=ls.map((a,j)=>{let width=ws[j]*scale,mid=prev+width*.5,ph=mid/w*2;prev+=width;
 return {a,mid,v:arc*ph*ph+3*cos(j*4.67),r:arc*4*ph/w+.045*cos(j*1.5),z:1+variation*cos(j*2.6)}});
 for(const [d,l,f] of [[16,24,'#29142a'],[9,23,'#331829'],[2,21,'#321822'],[13,13,'#84331f'],[7,13,'#a0411d'],[1,11,'#fff2bc'],[1,6,cols[2]],[0,0,'']]){
 for(let m of letters){
 tr(m.mid,m.v+d,scale,h/110*m.z,m.r);
 if(l){c.strokeStyle=f;c.lineWidth=l;c.strokeText(m.a,0,0);c.fillStyle=f;c.fillText(m.a,0,0)}
 else {c.fillStyle=grad(-62,50,...cols);c.fillText(m.a,0,0)}
 back()}}
 back()
}
let logo;
function titleMark(){
 if(!logo){
 const old=c.canvas;logo=document.createElement('canvas');logo.width=1550;logo.height=860;
 const g=logo.getContext('2d');[c,logo._keep]=[g,c];c.scale(2,2);tr(385,192,1,1,-.064);c.lineJoin='round';c.lineCap='round';
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){let t=s*(.89+j*.347);tr(s*(240+j*12),74,1,1,t);path([-6,-12,-13,-76,13,-76,6,-12],'#ffad29','#401c26',6);back()}
 }
 emb('BOOTYHOLE',0,-49,679,116,['#fffbbd','#ffd535','#ff961c'],26,.044);
 emb('FIRST',-.5,76,445,131,['#fffde8','#fff6ce','#ffcf6d'],8,.074);
 for(let s of [-1,1]){
  star(277*s,92,39,'#b94b1b','#331529',12,.18*s);
  star(277*s,86,37,grad(47,117,'#fff994','#ffb10c'),'#ffec98',3,.18*s)
 }
 back();c=logo._keep;delete logo._keep;
 }
 c.drawImage(logo,9,55+5*sin(clock*1.87),746,414)
}
function menu(){
 let pan=pointer.x<0?0:(pointer.x-640)/640,sy=sin(clock*1.5);
 img('mine',640-pan*7,360-sy*4,1317);
 let d=c.createLinearGradient(0,0,1190,430);d.addColorStop(0,'#2613356b');d.addColorStop(.52,'#2711296f');d.addColorStop(1,'#50283e05');rect(0,0,W,H,0,d);
 for(let i=0;i<42;i++){let x=(i*167.94+sin(i)*62+clock*7)%1300,y=720-((i*139.1+clock*16)%730);circle(x,y,1.1+.96*sin(clock*3+i),'#ffe79899')}
 shade(932,611,271,53,.77);
 shade(665,570,87,17,.6);shade(157,592,88,16,.67);img('pup',155,502+sin(clock*3)*4,143);img('boss',668,461+sin(clock*5)*5,170);
 tile('hero',Math.floor(clock*10)%16,4,4,933+3*sy,357,558);
 shade(1133,654,157,33,.76);tr(1133,664,1,1+.014*sin(clock*7));img('mascot',0,-149,241);back();
 titleMark();
 for(const [x,y,i] of [[86,183,4],[498,118,0],[654,404,6],[1080,422,4],[866,496,1],[1199,337,2]]){
  let s=14*pow(.5+.5*cos(clock*2.7+i),4);if(s>1)sheen(x,y+5*sin(clock*1.87),s,.17*clock)
 }
 button('Play',386,507,310,88,begin,0,'play');
 button('How to play',386,607,256,58,openHelp,2)
 sounds();
}
function change(next){screen=next;uiTime=0;buttons=[];keys.clear()}
function openHelp(){fromHelp=screen;if(screen==='play')pause();change('help')}
function closeHelp(){if(fromHelp==='play')resume();else change(fromHelp)}
function menuHome(){music.pause();change('home');game=null;fx=[];floaters=[]}
function pause(){if(screen!=='play')return;music.pause();change('pause')}
function resume(){change('play');playSong()}
function showPause(){
 dim();panel(640,360,464,450);txt('On break',640,222,62,'#ffdb5f',8);
 button('Resume',640,321,306,73,resume,0,'play');button('How to play',640,411,305,58,openHelp,2);button('End shift',640,495,305,58,menuHome,2);sounds()
}
function dim(){rect(0,0,W,H,0,'#180d22b3')}
function panel(x,y,w,h){
 rect(x-w/2-2,y-h/2+6,w+4,h,40,'#271624','#241221',9);
 rect(x-w/2,y-h/2,w,h,36,grad(y-h/2,y+h/2,'#83453a','#4e2734','#42212d'),'#ffc36d',6);
 rect(x-w/2+9,y-h/2+9,w-18,h-18,30,'','#f4be7655',2);
 for(let sx of [-1,1])for(let sy of [-1,1])circle(x+sx*(w/2-27),y+sy*(h/2-27),5,'#ffc153','#562831',3)
}
let lt=0;
function animate(now){
 let dt=min(.09,(now-lt)/1000||.016);lt=now;clock+=dt;uiTime+=dt;buttons=[];c.lineJoin=c.lineCap='round';
 if(screen==='home')menu();else if(screen==='help')help();else{if(screen==='play')update(dt);board();if(screen==='pause')showPause();else if(screen!=='play')summary()}
 cv.style.cursor=buttons.some(b=>hot(b.x,b.y,b.w,b.h))?'pointer':screen==='play'?'crosshair':'default';requestAnimationFrame(animate)
}
async function init(){
 await Promise.all([document.fonts.load('100px Title'),document.fonts.load('20px Body'),document.fonts.load('20px Fat'),
 ...Object.keys(DATA).map(async k=>{let im=new Image;art[k]=im;im.src=DATA[k];await im.decode()})])
 loaded=true;fit();document.querySelector('#load').remove();requestAnimationFrame(animate)
}
