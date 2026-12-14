()=>{
 const g=game,c=g.ctx,s=g.s
 const check=(ok,msg)=>{if(!ok)throw Error(msg+': '+JSON.stringify([g.mode,g.stage?.mode,s.porch,s.money]))}
 const f=(n=1,k='',draw=false)=>{if(k)g.hit(k);for(let i=0;i<n;i++)g.step(1/60,draw&&i===n-1)}
 function air(){
  for(const [j,[,count]] of window.list.entries())for(let i=0;i<count;i++)window.next([j,i,false])
  check(s.broadcast.live,'tower');f(36,'Escape')
 }
 function radio(){
  f(4,'KeyR');f(2,'KeyD');check(c.radioOpen,'radio')
  f(3,'KeyW')
  if(s.broadcast.day===s.day)f(3,'KeyW')
 }
 function porch(){
  radio();f(40,'Space');check(g.mode==='porch','porch')
 }
 function answer(i,right=false){
  check(g.stage.index===i&&g.stage.mode==='ask','invitation')
  if(right)f(4,'KeyD')
  f(30,'Space');check(g.stage.mode==='reply','response');f(30,'Space')
 }
 function dance(){
  check(g.stage.mode==='ready','ready')
  f(72,'Space')
  for(let i=0;i<8;i++)f(36,'Space')
  f(55);check(g.stage.mode==='finish'&&g.stage.score===8,'timing')
 }
 Object.assign(window,{g,c,s,check,f,air,radio,porch,answer,dance})
}
