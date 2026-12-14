import {memory} from './porchBook.mjs'
import {sites,site,villagers} from './places.js'
import {oval,line,rect} from './painter.js'
import {ink,pine,stone,mint,rule,frame,emblem,text,copy,action,surface,footer,catalog} from './folio.js'

export const projects=[
 {id:'bridge',name:'South bridge',money:40,coal:4,where:'falls',desc:'Rebuild the crossing at Lantern Point for a shortcut between the two shores.',done:'A new red bridge spans the river south of town. You can walk between Lantern Point and Market Row.'},
 {id:'orchard',name:'Community orchard',money:65,coal:6,where:'union',desc:'Plant four apple trees just west of Union Hall. Pick a fresh crop each day.',done:'The trees took to that hillside. Each morning, pick four apples just left of Union Hall for 18 scrip each.'},
 {id:'bath',name:'Spring boiler',money:90,coal:9,where:'lodge',desc:'Bring back the hot springs. A soak adds six slots to your mining bag for the rest of the day.',done:'The water is hot again. Soak at Cedar Springs before a shift for six extra pockets. The effect lasts until tomorrow.'},
 {id:'wheel',name:'Jubilee wheel',money:180,coal:15,where:'wheel',desc:'Rebuild the Ferris wheel at Jubilee Pier and bring back the evening light show.',done:'The last bolt is in. Take a seat at Jubilee Pier and watch the whole coast light up.'}
]
export const favors={
 boss:['Beat Mr. Peck at bowling','bowl',s=>s.bowling.wins,'Beat me at the lanes. I need an excuse to cancel the company tournament.','I hope you’re happy. We’re a competitive knitting company now.'],
 rat:['Serve six diner orders','diner',s=>s.diner.served>=6,'Mabel needs a hand in Copper Falls. Serve six burgers. She isn’t letting me near the grill.','Mabel called. Six burgers, and you washed your hands. I’m never getting that job back.'],
 cat:['Visit the arcade','arcade',s=>s.flags.arcade,'Go check the arcade. Is my picture still up on that machine?','That’s a rat? I owe two people an apology.'],
 bear:['Collect three different fish','fish',s=>Object.keys(s.fish.book||{}).length>=3,'Show me records for three different fish and I’ll retire my lucky lure.','You caught more species this week than I did last year. My lucky lure was a key.'],
 pup:['Rebuild South bridge','union',s=>s.projects.bridge,'Fix South bridge at Union Hall, would you? I’ve been taking the train across to walk my dog.','My dog loves the bridge. I love that we live in a county where nobody asks about my dog.'],
 coon:['Finish a mower race','race',s=>s.race.finishes,'Run two laps at Hog Mountain. I need an outside opinion on the smell.','So that’s what a parking brake does.'],
 bunny:['Soak in the springs','lodge',s=>s.bathDay>0,'The old boiler is cold. Fund it at Union Hall, then try out the springs for me.','You left an entire coal seam in the towel. I’m going to have that framed.'],
 fox:['Finish Cart Run','cart',s=>s.cart.plays,'Ride my cart down the grade. See if it makes that noise again.','That high squealing noise was you? Best news I’ve had all year.'],
 owl:['Discover three relics','mine',s=>Object.keys(s.relics).length>=3,'Look for glittering seams. Bring three kinds of stone or fossils to our collection.','Three specimens! I wrote to the capital. They replied with a heavier shelf.'],
 otter:['Pick your first apple','union',s=>s.flags.apple,'Help get the orchard planted near Union Hall. Pick an apple and I’ll share the family recipe.','One apple. One pie crust. Marry somebody with an oven. That last part took years.']
}
// A first sighting of the crown gets a personal response. Use the existing
// flags object so greetings never count as a new favor or an extra payout.
const recognition={
 boss:'Your Majesty. You’re eleven minutes late.',
 rat:'He gave you the crown? I got a little paper hat and a six-hour shift.',
 cat:'King Kiln let me try that on once. My whiskers grew back in the spring.',
 bear:'Last time I saw that crown, a bass was wearing it. Ask the king about his fishing trip.',
 pup:'Royalty rides free. Everybody rides free. I do like getting to say it, though.',
 coon:'Trade you the mower for that crown. Keep the crown. Please take the mower.',
 bunny:'Oh, that explains why the snow’s melting in a little circle around you.',
 fox:'You beat the king? Good. He still owes me a cart.',
 owl:'One ember crown, current location… I’ll put down “walking around.”',
 otter:'Stand under this tray a second. I’ve got six biscuits going cold.'
}
const listeners={
 boss:'I put a radio down in the shaft. We all clap when you say “good morning.” You’re the only one who knows it is.',
 rat:'I called in under a fake name to request my own record. They said “Crumbs, get off the line.”',
 cat:'I fell asleep with your show on. Had a dream I was inside a pinball machine. Same as usual but the music was terrific.',
 bear:'You can hear your station through the aluminum bottom of my boat. The catfish know all the words.',
 pup:'I used to make up a reason to blow the whistle by the tower. Now I’m part of the theme song.',
 coon:'I bolted a radio to my mower. I’ve got eight stations and one working wheel.',
 bunny:'I asked for a love song and you played the one about the fries. Anyway, we’re getting married.',
 fox:'The passengers asked me to slow down so they could hear the end of your show. First time anybody gave me a reason.',
 owl:'I found a request slip dated 1886. They’d like you to turn it up a little.',
 otter:'I used to count the minutes until closing. Now I count the songs. Five on a good night.'
}
export function meet(ctx,v,chat){
 let s=ctx.state,id=v.kind,f=favors[id],n=s.friends[id]||0
 s.friends[id]=n+1
 const story=memory(s,id)
 let line=v.lines[s.flags.mirror?2:n%2]
 if(story)line=story
 else if(s.vale?.crown&&recognition[id]&&!s.flags['sawCrown_'+id]){
  line=recognition[id];s.flags['sawCrown_'+id]=true
 }else if(s.broadcast?.live&&listeners[id]&&!s.flags['heardRadio_'+id]){
  line=listeners[id];s.flags['heardRadio_'+id]=true
 }
 if(!n){s.money+=10;ctx.jingle()}
 let finish=()=>{
  if(!s.favors[id]&&f[2](s)){
   s.favors[id]=s.day;s.money+=60;ctx.jingle();ctx.save()
   chat(v.name,f[4]+'   (+60 scrip)')
  }else if(!s.favors[id]){
   chat(v.name,f[3])
  }else if(s.day>s.favors[id]&&!s.besties[id]){
   s.besties[id]=true;s.money+=25;ctx.jingle();ctx.save()
   chat(v.name,'Here’s a little something for helping me out. You always have a place at my table.   (+25 scrip, best friends!)')
  }
 }
 chat(v.name,line+(!n?'   (+10 welcome scrip)':''),finish)
 ctx.save()
}
export function fund(ctx,i,chat){
 let s=ctx.state,p=projects[i]
 if(!p)return
 if(s.projects[p.id]){if(p.id==='bridge'){ctx.close();s.x=62;s.z=32;ctx.world.warp();ctx.save();return}ctx.open('map',sites.indexOf(site(p.where)));return}
 let need=[p.coal>s.coal?(p.coal-s.coal)+' coal':'',p.money>s.money?(p.money-s.money)+' scrip':''].filter(Boolean)
 if(need.length)return ctx.toast('Still need '+need.join(' and ')+'.')
 s.coal-=p.coal;s.money-=p.money;s.projects[p.id]=true;ctx.jingle();ctx.save()
 chat(p.name,p.done,()=>{if(p.id==='bridge'){s.x=62;s.z=32;ctx.world.warp();ctx.save()}else ctx.open('map',sites.indexOf(site(p.where)))})
}
export function board(ctx,c,u){
 const s=ctx.state
 const rows=projects.map(({id,name,money,coal,desc})=>{
  const done=s.projects[id]
  return {id,title:name,desc,cost:done?'Open to everyone':coal+' coal  +  '+money+' scrip',cta:done?'Visit':'Build',quiet:!done&&(money>s.money||coal>s.coal)}
 })
 catalog(ctx,c,u,rows)
}
function heart(c,x,y,color){
 c.save();c.translate(x,y)
 c.fillStyle=color
 c.fill(new Path2D('M0 8C-5 4 -10 0 -10 -4Q-8 -12 0 -6Q9 -12 10 -4C10 0 5 4 0 8Z'))
 c.restore()
}
export function neighbors(ctx,c,u){
 const s=ctx.state
 frame(ctx,c,'Neighbors','rescue')
 text(c,Object.keys(s.favors).length+' of 10 favors done',871,75,23,227,stone,'right','Body')
 line(c,[896,62,896,87],rule,2)
 const friends=Object.keys(s.besties).length
 text(c,friends+(friends===1?' best friend':' best friends'),1097,75,23,184,pine,'right')
 surface(c,75,122,557,494,27)
 villagers.forEach((v,i)=>{
  const x=84+Math.floor(i/5)*270,y=132+i%5*95,on=u.i===i
  const hover=ctx.button(x,y,270,95,()=>{u.i=i;ctx.tone(530,.06)})
  if(on||hover&&!ctx.touch)rect(c,x+2,y+2,265,91,on?mint:'#f8f4ec',21)
  else if(i%5&&u.i!==i-1)line(c,[x+15,y,x+248,y],rule,1)
  emblem(c,i,x+52,y+47,.88)
  text(c,v.name,x+108,y+31,26,135,on?pine:ink)
  for(let j=0;j<3;j++){
   const earned=[s.friends,s.favors,s.besties][j][v.kind]
   heart(c,x+118+j*26,y+64,earned?'#de6459':on?'#adcec1':'#dfd6c6')
  }
  if(s.friends[v.kind]&&favors[v.kind][2](s)&&!s.favors[v.kind])text(c,'Ready',x+244,y+64,18,54,pine,'right')
 })
 const v=villagers[u.i],id=v.kind,[want,spot,met,ask,thanks]=favors[id],ready=met(s)
 const intro=!s.friends[id],done=s.favors[id],full=s.besties[id]
 const q=full?'Best friends':done?'Favor complete':intro?'Introduce yourself':ready?'Ready to turn in':want
 const message=intro?'Say hello to '+v.name+' outside '+site(v.home).name+' to learn what they need.':done?thanks:ask
 const hint=full?'You’ve earned all three hearts.':done?s.day>done?'Visit again today for your third heart.':'Visit on another day for your third heart.':ready&&!intro?'Talk again to collect 60 scrip.':'Talk, do a favor, then visit another day.'
 const extra=full||!intro&&!done&&!ready
 surface(c,652,122,552,494,27)
 oval(c,758,225,73,73,'#faeac2')
 emblem(c,u.i,758,225+1.6*Math.sin(ctx.time*3.5),1.63)
 text(c,v.name,859,207,41,305)
 text(c,site(v.home).name,859,249,24,310,stone,'left','Body')
 text(c,q,685,343,28,482,pine)
 copy(c,message,685,372,482,104,23,ink)
 text(c,hint,685,499,20,482,stone,'left','Body')
 action(ctx,c,683,535,extra?240:490,58,full?(s.buddy===id?'Walk alone':'Take a stroll'):'Find neighbor',ctx.choose)
 if(extra)action(ctx,c,937,535,236,58,full?'Find home':'Go to task',()=>ctx.open('map',sites.indexOf(site(full?v.home:spot))),'secondary')
 footer(ctx,c,[['W / S','Browse'],['Enter','Select'],['Q','Close']],'Choose a neighbor for directions.')
 action(ctx,c,954,627,250,50,'Miner’s journal',()=>ctx.open('journal'),'secondary',21)
}
