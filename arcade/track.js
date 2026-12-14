const R=Runner, Y0=133, LINE=466, HEIGHT=LINE-Y0, LANE=258;
const laneX=i=>640+LANE*(i-1);
const worldY=z=>Y0+HEIGHT*z;
const zz=d=>1/(1+.726*d);
let mats={};
function spriteTemp(w,h,paint){
 let cached=document.createElement('canvas');cached.width=w;cached.height=h;
 const old=c;c=cached.getContext('2d');c.lineJoin=c.lineCap='round';paint(w,h);c=old;
 return cached
}
function buildMats(){
 mats.glow=spriteTemp(196,196,()=>{let f=c.createRadialGradient(98,98,0,98,98,96);f.addColorStop(0,'#fff8a9f2');f.addColorStop(.19,'#ffcb5299');f.addColorStop(.5,'#ff8c222f');f.addColorStop(1,'#ff912000');circle(98,98,97,f)});
 mats.shadow=spriteTemp(200,70,()=>shade(100,35,100,35,.76));
 mats.rocks=spriteTemp(1850,1200,(w,h)=>{
  c.translate(w*.5,h*.5);
  let lo=[],hi=[],rnd=R.rand(674);const stone=['#4d3654','#5e3b54','#533953','#614660','#5c3856','#4c3654','#59405c','#392d4c','#41314d'];
  for(let l=0;l<6;l++){
   for(let i=0;i<36;i++){
    let a=(i+l*.47)*TAU/36,d=.74+rnd()*.47,r=1-(l*.189);
    hi[i]=[r*d*1047*cos(a),r*d*698*sin(a)]
   }
   if(l)for(let i=0;i<36;i++){
    let j=(i+1)%36,b=stone[floor(rnd()*stone.length)],f=stone[floor(rnd()*stone.length)];
    path([...lo[i],...lo[j],...hi[i]],b,b,1.6);path([...lo[j],...hi[i],...hi[j]],f,f,1.6)
   }
   lo=hi;hi=[]
  }
 })
}
function hall(s){
 const t=s.t,d=t*.726,bc=R.beat(t),pulse=(1-bc+floor(bc))**5;
 let sw=sin(t*.37)*.48+sin(t*.616)*.19,pan=sw*57-(s.x-1)*30;
 const bend=z=>640+pan*(1-z)*(1-z);
 rect(-20,-20,W+40,H+40,0,'#351f42');
 let beatlight=t>48&&t<72;
 c.drawImage(mats.rocks,640+pan-980-35*cos(.94*t),Y0-800,1960+70*cos(.94*t),1480);
 if(beatlight){rect(-24,-24,1330,790,0,'#5728b435')}
 const ground=grad(Y0,720,'#382342','#613544','#975544','#b5714e');
 path([640+pan,Y0,2250,787,-948,787],ground);
 const zN=1.88,zF=.031;
 const V=(u,z)=>[bend(z)+u*z,worldY(z)];
 const strip=(u0,u1,col,z1=zF,z2=zN)=>path([...V(u0,z1),...V(u1,z1),...V(u1,z2),...V(u0,z2)],col);
 strip(-405,405,grad(140,720,'#291936','#51323e','#734634','#92573b'));
 for(let l=0;l<3;l++){
  let off=(l-1)*LANE;
  if(s.lane===l)strip(off-117,off+117,grad(216,590,'#ffd65200','#ffb33047','#ffe35817'),.17);
  for(let i=0;i<19;i++){
   let w=.52+.211*i-(d%.211),z=1/w;if(z>2.32)continue;
   let z2=1/(w+.108);
   strip(off-104,off+104,(i+floor(d/.211))%2?'#945238':'#a76241',z2,z);
   strip(off-104,off+104,'#5e3030',z,z+.017*z*z);
   strip(off-104,off+104,'#cb8351',z2,z2+.01*z*z)
  }
  for(let a of [-67,67]){
   const u=off+a;
   strip(u-11,u+12,'#332839');
   strip(u-10,u+8,'#71616b');
   strip(u-9,u-4,'#b79984');
   if(l===s.lane)strip(u-7,u+2,'#ffc86ca6');
  }
 }
 // Support frames, miner cameos and scenery move with the tracks.
 const gap=.708;
 for(let i=11;i>=-1;i--){
  let dz=.6+i*gap-(d%gap);if(dz<.4)continue;
  let z=1/dz,ax=bend(z),ay=worldY(z),idx=i+floor(d/gap);
  if(i>6)c.globalAlpha=(12-i)/6;
  if(dz<4.4){
   for(let j of [-1,1]){
    let r=Math.abs(idx*7+Math.round(2.5*j));
    let decoX=ax+j*515*z;
    if(decoX< -186||decoX>1466)continue;
    if(r%4===1){
     let k=['boss','pup','bear','cat','coon'][floor(r/2)%5],h=296*z;
     tr(decoX+88*j*z,ay+5*z,-j*z,z);img(k,0,-137-10*pulse,192);back()
    }else{
     tr(decoX,ay,-j*z,z);img('deco'+(r%5%4),0,-80,259);back()
    }
   }
  }
  let w=1210*z,h=w*.70854;
  if(z<.65)c.drawImage(art.arch,ax-w*.5,ay-h*.89,w,h);
  else{
   // Once the top is past the camera, skip the fully transparent middle.
   const aw=art.arch.width,ah=art.arch.height,b=aw*.241;
   c.drawImage(art.arch,0,0,b,ah,ax-w*.5,ay-h*.89,.241*w,h);
   c.drawImage(art.arch,aw-b,0,b,ah,ax+w*.259,ay-h*.89,.241*w,h);
  }
  for(let a of [-1,1]){
   let x=ax+434*z,y=ay-418*z;
   if(a<0)x=ax-434*z;
   let rad=z*(144+23*pulse);
   c.drawImage(mats.glow,x-rad,y-rad,2*rad,2*rad)
  }
  c.globalAlpha=1;
 }
 // The galleries change with the music.
 let zone=t<29?0:t<48?1:t<72?2:t<90?3:4;
 let paint=['#00000000','#2cb4fc26','#e535bc28','#5affb127','#ff622829'][zone];
 if(zone){
  tr(0,0);
  let start=[0,29,48,72,90][zone],end=[29,48,72,90,111][zone];c.globalAlpha=clamp(min(t-start,end-t)*1.6);
  rect(-20,-20,1320,760,0,paint);
  for(let j=0;j<18;j++){
   let x=(j%2===0?1:-1)*(315+266*abs(sin(j*1.893+.53*t)));
   let y=(t*68+j*406.12)%749;
   let size=1.5+2.1*abs(cos(j*7.3+t*3));
   circle(640+x,y,size,['#ffd876','#67fffc','#fdadff','#dfff67','#ffdb8f'][zone])
  }
  back()
 }
 let fog=c.createRadialGradient(640+pan,Y0,16,640+pan,Y0,245);fog.addColorStop(0,'#2a1738');fog.addColorStop(.33,'#392040e8');fog.addColorStop(.61,'#481f4961');fog.addColorStop(1,'#381b2c00');rect(335,-14,620,445,0,fog)
 let vign=c.createLinearGradient(0,0,W,0);vign.addColorStop(0,'#170f295e');vign.addColorStop(.245,'#1c091500');vign.addColorStop(.745,'#1c091500');vign.addColorStop(1,'#1c0c2559');rect(-20,-10,1340,750,0,vign);
 // The three targets always line up with the same place on-screen.
 const near=s.rows[s.i],eta=near?near.t-t:2,open=abs(eta)<=R.WINDOW;
 path([bend(1)-387,LINE,bend(1)+387,LINE],'',open?'#fff4ad':'#fff5c29e',open?7:3)
 for(let i=0;i<3;i++){
  const chosen=s.lane===i,x=laneX(i);
  tr(x,LINE,1,.354);
  circle(0,10,109,'#221525');circle(0,0,106,chosen?(open?'#fffabc':'#ff9822'):'#42233d',chosen?'#fff1ab':'#cf9f87',5);
  circle(0,0,90,chosen?'#97511c':'#6b4450',chosen?'#743713':'#321b32',4);
  circle(0,0,82,chosen?(open?'#fff68c':'#cd7335'):'#483649',chosen?'#ffd24b':'#85616b',4);
  if(eta<.79)circle(0,0,99+max(0,eta)*53,'',chosen?'#fffad7':'#ffecbe90',6);
  if(chosen)path([57,-17,38,-42,0,-4,-38,-42,-57,-17,0,43],'#fff2b9')
  back()
 }
 let rows=R.visible(s,3.58);
 for(let j=rows.length-1;j>=0;j--){
  let row=rows[j],z=zz(row.eta),ax=bend(z),y=worldY(z);
  c.globalAlpha=clamp((3.58-row.eta)*2.47);
  for(let lane=0;lane<3;lane++){
   const k=row.tiles[lane];if(!k)continue;
   let x=ax+(lane-1)*LANE*z;
   c.drawImage(mats.shadow,x-86*z,y-21*z,172*z,43*z);
   let ry=y-z*(47+4*sin(t*6+row.j)+6*pulse)
   tr(x,ry,z);
   if(k==='bank'||k==='dare'||k==='exit')gate(k,s.risk);
   else token(k,0,0,1,t+lane*.34);
   back()
  }
  c.globalAlpha=1
 }
}
function gate(k,r){
 const b=k!=='dare',win=k==='exit';
 rect(-112,-73,224,134,24,b?'#246557':'#663988','#251633',9);
 rect(-106,-68,212,125,19,b?'#48c680':'#aa59d4',b?'#c8ff9c':'#f6b6ff',4)
 if(b){img('bank',0,-31,124);txt(win?'EXIT':'BANK',0,29,46,'#ffffd1',8,'#133e3a')}
 else {txt('RISK',0,-29,35,'#ffeaff',7,'#592077');txt('×'+min(3,r+1),0,16,68,'#fff37a',8,'#592077')}
}
function token(k,x,y,s=1,t=0){
 tr(x,y,s)
 if(k==='coal'){
  circle(0,0,48,'#b35416','#452035',6);circle(0,-4,48,'#ffae13','#ffed79',5);
  circle(0,-4,39,'#603848','#c66910',4);img('coal',0,-4,84)
  sheen(-28,-35,9+4*sin(t*7));
 }else if(k==='fiesta'){
  circle(0,0,61,'#ff5489','#ffedb0',6);img(k,0,-9,131)
 }else if(k==='seam'){
  circle(0,-2,61,'#0f9bb577','#80ffff',5);img(k,0,-5,134)
 }else if(k==='rock')img(k,0,-6,129);
 else if(k==='fries'||k==='gold'){circle(0,2,54,'#a96723','#fffaba',4);img(k,0,-4,121);sheen(23,-44,15+4*sin(5*t))}
 else img(k,0,0,96);
 back()
}
function character(s){
 let t=s.t,x=laneX(s.x),b=R.beat(t),k=floor((b+5)*12)%12;
 const slam=clamp(1-(t-s.stomp)/.143),bounce=clamp(1-(t-s.bounce)/.334),hurt=clamp(1-(t-s.hurt)/.386);
 let y=650+4*sin(4*pi*b)-53*sin(bounce*pi);
 let scale=R.scale(s);
 c.drawImage(mats.shadow,x-122*scale,y-37+50*sin(pi*bounce),244*scale,63);
 let v=slam*slam;
 tr(x,y,1+v*.26,1-v*.194,s.tilt*.42+.058*cos(TAU*b)+.127*hurt*sin(t*58))
 if(hurt>0)c.globalAlpha=.79+.21*cos(t*48)
 let strip=scale<1.115?0:scale<1.237?1:2;
 if(t>71.536&&t<72.614){
  let p=(t-71.536)/1.078;tile('spin',floor(p*10),5,2,0,-98-sin(p*pi)*131,208)
 }else{
  tile('run'+strip,k,4,3,0,-92,202);
  if(s.guards)img('hat',7*sin(b*TAU),-161,110)
 }
 back()
}
