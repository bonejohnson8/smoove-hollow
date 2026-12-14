import {board,neighbors,projects} from './county.js'
import {oval,line,icon,rect} from './painter.js'
import {sites,site,villagers} from './places.js'
import {ink,paper,stone,mint,pine,white,rule,gradient,catalog,action,frame,tabs,footer,copy,text,emblem,arrow,surface,assets} from './folio.js'
import {travelMap} from './rail.js'
export const actions={radio:'Visit Signal Tower',vinyl:'Play Needle Drop',glide:'Fly Cloudline',stars:'Look through the telescope',tram:'Ride to town',cinema:'Watch the big screen',popcorn:'Work the popcorn stand',smith:'Visit Gus the blacksmith',clock:'Check the punch clock',rescue:'Adopt a little pal',freight:'Switch the rails',golf:'Play Glow Putt',pinball:'Play Ratball',foundry:'Forge moonstone tools',stage:'Take the stage',lift:'Ride up to Mine No. 1',union:'Fund town projects',cart:'Ride the minecart',diner:'Work a diner shift',hall:'Visit Rock Hall',market:'Shop for hats',lodge:'Visit the hot springs',falls:'Look under the bridge',wheel:'Visit Jubilee Pier',home:'Go home',shop:'Buy & sell',mine:'Enter Mine No. 1',fish:'Fish the lake',race:'Race lawn mowers',arcade:'Play Bootyhole First',bowl:'Go bowling',museum:'Visit aquarium',station:'Ride the railway',coast:'Fish the coast',deep:'Fish the Sunken Pit',forest:'Visit Old Lou',farm:'Visit turnip farm',grove:'Play Chop or Stop',fair:'Sing with the rats',light:'Inspect the lighthouse'}
export const notes={
 radio:'Bring the county station back on air. Light the three beacons, then return for opening night.',
 vinyl:'Cue the record when the needle lines up. Three good drops will tune the first beacon.',
 tram:'The mountain line runs from here to the rail depot in Smoove Hollow.',
 glide:'Catch six signals on a glider flight through the mountain passes.',
 stars:'Find the golden star and trace a constellation. Eight charts fill the star atlas.',
 cinema:'Catch Slop TV, play a local film or watch the matinee. Press C outdoors for a seat.',
 smith:'Gus builds the Slop Cannon. Find his lens and film reel, then bring five coal to light the forge.',
 popcorn:'Catch 18 pops in 24 seconds to win a film reel for Gus. Gold popcorn is worth three.',
 clock:'The night shift never went home. Find three brass gears and your time card from Gallery 4 to restart the clock.',
 golf:'Six holes of glowing cave golf. Aim, set your power and sink one ball for a brass gear.',
 pinball:'Three balls. Two flippers. One enormous rat. Hit 20 bumpers across games for a brass gear.',
 freight:'Turn the switches to guide trains to matching depots. Solve a puzzle for a brass gear.',
 rescue:'Four small friends need a home. Adopt one and take them for walks around the county.',
 foundry:'Crack a blue geode in the mine. Bring its moonstone and some coal to forge permanent gear.',
 stage:'Take a solo with the underground orchestra. Fix the clock for the midnight performance.',
 lift:'A hand-cranked shortcut to the surface. It comes out right in front of Mine No. 1.',
 union:'Turn coal and scrip into town projects. Build a bridge, orchard, boiler or Ferris wheel.',
 diner:'Take over the grill for six orders. Stack burgers for Mabel and hit gold for extra tips.',
 cart:'Ride the rails through the ridge. Switch tracks and jump barriers for coal and scrip.',
 hall:'Tap a shelf or drag a specimen. Earn bonuses at 3, 6 and 12 discoveries.',
 market:'Shop for new hats and try each one on. The booths stay open around the clock.',
 lodge:'Restore the boiler at Union Hall, then soak to carry six extra items until tomorrow.',
 falls:'Walk across the river just below the falls. Someone left a note on the railing.',
 wheel:'Help rebuild the Ferris wheel at Union Hall. Take your seat for the evening show.',
 home:'Decorate the cabin or sleep until tomorrow. The turnips grow overnight.',
 shop:'Cash in coal and gems. Upgrade your pick, fishing rod and mower.',
 mine:'Hold Space to dig north to the lift. Press Esc to bank your haul.',
 fish:'A quiet lake full of fish. Watch the bobber and work the line.',
 race:'Race the neighbors on riding mowers. Steer with A and D. Space hits the turbo.',
 arcade:'The entire original rhythm runner lives in one slightly sticky cabinet.',
 bowl:'Three frames against Mr. Peck. Line up your throw and give it some spin.',
 museum:'See your catches swimming in the tank. Bring five different fish for a prize.',
 station:'County rail goes everywhere. Open the map from any path and ride for free.',
 coast:'Saltwater fishing. A whole different set of fish lives out here.',
 deep:'Reach Gallery 2 of the mine to open this flooded shaft for fishing.',
 forest:'Old Lou keeps a record of the fish in the county. Catch three for him.',
 farm:'The four plots east of the cabin are yours. Plant today and harvest tomorrow.',
 grove:'Old Lou has a pile of logs, a stopwatch and an alarming number of chicks.',
 fair:'Join the rat choir in a live performance of Smoove Off. Hit the notes on time.',
 light:'The lamp went out in 1886. It takes a strange kind of paperwork to get it going again.'
}
export const tools=[['pick','Pickaxe','Cut faster. Haul 4 more pieces.'],['rod','Fishing rod','Reel more easily under tension.'],['motor','Mower engine','Raise top speed on the track.']]
export const xp=[75,180,360]
export function showGoal(s){
 let q=s.show
 if(!q.started)return ['Meet Gus the blacksmith','smith']
 if(!q.lens)return ['Find Flick by the mine entrance','mine']
 if(!q.reel)return ['Win the popcorn stand reel','popcorn']
 if(!q.built&&s.coal<5)return ['Bank five coal for Gus','mine']
 if(!q.built)return ['Build the Slop Cannon','smith']
 if(!q.premiere)return ['Run the premiere at the cinema','cinema']
 return ['See the big show','cinema']
}
export function goal(s){
 if(s.x>600){
  const b=s.broadcast
  if(!b?.started&&!b?.mask)return ['Visit Signal Tower','radio']
  if(!(b.mask&1))return ['Calibrate the turntable','vinyl']
  if(!(b.mask&2))return ['Catch six sky signals','glide']
  if(!(b.mask&4))return ['Chart a constellation','stars']
  return [b.live?'Check requests at the tower':'Go live at Signal Tower','radio']
 }
 if(s.x>400||(s.show.started&&!s.show.premiere&&s.x<200))return showGoal(s)
 if(s.x>200&&!s.flags.midnight){
  if(!s.visits.clock)return ['Visit the punch clock','clock']
  if(!s.golf.holes)return ['Sink a putt for a brass gear','golf']
  if(!(s.pinball.hits>=20))return ['Hit 20 Ratball bumpers','pinball']
  if(!s.freight.solved)return ['Route a freight train','freight']
  if(!s.flags.timecard)return ['Find the card in Gallery 4','mine']
  if(s.coal<6)return ['Bring back six coal','mine']
  return ['Restart the punch clock','clock']
 }
 if(s.flags.midnight&&!s.flags.encore)return ['Play the midnight show','stage']
 if(s.x>200&&!s.pets.owned?.length)return ['Meet the rescue animals','rescue']
 if(!s.flags.dug&&!s.coal&&!s.gems)return ['First shift at Mine No. 1','mine']
 if(!s.projects.bridge&&s.coal>=4&&s.money>=40)return ['Fix South bridge at Union Hall','union']
 if(!s.flags.sold&&(s.coal||s.gems))return ['Sell your haul at the store','shop']
 if(!s.cart.plays)return ['Try Cart Run in Copper Falls','cart']
 if(!s.diner.plays)return ['Take a shift at the diner','diner']
 if(!s.fish.total)return ['Catch a fish at Blackwater','fish']
 if(!s.flags.deep)return ['Find the first lift in the mine','mine']
 if(!s.hall.paid&&Object.keys(s.relics).length>=3)return ['Collect your Rock Hall prize','hall']
 if(!s.race.finishes)return ['Finish the mower race','race']
 if(!s.flags.timecard)return ['Follow the lifts to Gallery 4','mine']
 if(!s.flags.light)return ['Return the time card','light']
 if(!s.flags.midnight)return ['Visit the punch clock','clock']
 if(!s.flags.lou)return ['Check in at Old Lou’s cabin','forest']
 if(Object.keys(s.projects).length<4)return ['Finish the town projects','union']
 if(!s.flags.deed&&badges(s).filter(x=>x[1]).length<8)return ['Earn eight stamps for a deed','home']
 if(!s.flags.deed)return ['Visit the depot for your deed','station']
 return ['Home sweet Hollow','home']
}
export function badges(s){
 return [['Work a shift',s.flags.dug],['Sell a haul',s.flags.sold],['Fish 5 species',Object.keys(s.fish.book||{}).length>=5],
 ['Win a race',s.race.wins],['Beat Mr. Peck',s.bowling.wins],['Sing with rats',s.karaoke.plays],['Beat Old Lou',s.lumber.wins],['Visit arcade',s.flags.arcade],['Meet 6 locals',Object.keys(s.friends).length>=6],['Grow turnips',s.flags.harvest],['Find 8 boxes',s.cache.filter(Boolean).length>=8],['Light beacon',s.flags.light]]
}
function journal(ctx,c,u){
 const s=ctx.state,checks=badges(s),count=checks.filter(a=>a[1]).length
 frame(ctx,c,'Miner’s journal')
 assets(c,s)
 action(ctx,c,397,48,178,52,'Neighbors',()=>ctx.open('neighbors'),'secondary',23)
 text(c,'Day '+s.day,703,75,22,110,stone,'right','Body')
 const [title,id]=ctx.goal()
 const hover=ctx.button(75,122,686,113,()=>ctx.open('map',sites.indexOf(site(id))))
 const fill=gradient(c,75,122,686,113,'#116957',hover&&!ctx.touch?'#299a79':'#238469')
 surface(c,75,122,686,113,26,fill)
 oval(c,135,178,40,40,'#f6f0d9')
 emblem(c,id,135,178,.76)
 text(c,'Up next',199,160,21,140,'#fff1ad')
 text(c,title,199,195,29,479,white)
 arrow(c,722,179,1,white,1.25)
 surface(c,75,254,686,362,26)
 text(c,'Union stamps',102,296,29,350)
 text(c,count+' / 12',733,296,24,130,pine,'right')
 const stamps=['mine','shop','fish','race','bowl','fair','grove','arcade','rescue','farm','tin','light']
 checks.forEach(([name,done],i)=>{
  const x=103+i%3*213,y=355+Math.floor(i/3)*58
  if(i>2)line(c,[x,y-29,x+194,y-29],rule,1)
  oval(c,x+19,y,20,20,done?'#ffebac':'#f4f0e9')
  c.save()
  if(!done)c.globalAlpha=.52
  emblem(c,stamps[i],x+19,y,.356)
  c.restore()
  if(done){
   oval(c,x+33,y+13,9,9,pine,0,white,2)
   icon(c,'tick',x+33,y+13,.46,white)
  }
  text(c,name,x+51,y+1,21,148,done?pine:stone,'left',done?'Fat':'Body')
 })
 text(c,s.flags.deed?'You own the cabin.':'Bring 8 stamps to the depot for your deed.',102,585,20,618,pine,'left','Body')
 const night=!!u.night,stats=journalRows(s,night)
 surface(c,781,122,423,494,26)
 tabs(ctx,c,802,141,381,53,['County','Night shift'],night?1:0,k=>u.night=!!k)
 stats.forEach(([label,num],i)=>{
  const y=225+i*41
  if(i)line(c,[811,y-20,1175,y-20],rule,1)
  text(c,label,811,y,21,243,stone,'left','Body')
  text(c,num,1175,y,22,129,ink,'right')
 })
 action(ctx,c,801,546,185,53,'Save file',ctx.download,'secondary',22)
 action(ctx,c,1000,546,184,53,'Load file',ctx.upload,'secondary',22)
 const status=ctx.storage?'Autosaves in this browser':'Use Save file to keep progress'
 footer(ctx,c,[['A / D','Stats'],['Q','Neighbors'],['I','Close']],status,true)
 if(!ctx.touch)text(c,status,803,653,19,286,stone,'right','Body')
}
function store(ctx,c,u){
 const s=ctx.state,value=s.coal*5+s.gems*35
 const sale={id:'load',title:'Sell entire haul',cost:s.coal+' coal  +  '+s.gems+(s.gems===1?' gem':' gems'),desc:'Earn 5 per coal and 35 per gem.',cta:value?'+'+value+' scrip':'Empty',quiet:!value}
 const upgrades=tools.map(([id,title,desc])=>{
  const level=s[id],cost=xp[level]
  return {id,title,cost:'Level '+(level+1)+' of 4',desc,cta:level===3?'Max level':cost+' scrip',quiet:!cost||s.money<cost}
 })
 catalog(ctx,c,u,[sale,...upgrades])
}
export function shopSelect(ctx,i){
 let s=ctx.state
 if(i===0){
  let val=s.coal*5+s.gems*35
  if(!val)return ctx.toast('Come back with coal or gems.')
  s.money+=val;s.coal=s.gems=0;s.flags.sold=true;ctx.toast('Sold for '+val+' scrip!')
 }else{
  let [id,name]=tools[i-1],cost=xp[s[id]]
  if(!cost)return ctx.toast('Already fully upgraded.')
  if(cost>s.money)return ctx.toast('You need '+(cost-s.money)+' more scrip.')
  s.money-=cost;s[id]++;ctx.toast(name+' upgraded to level '+(s[id]+1)+'!')
 }
 ctx.jingle();ctx.save()
}
function conversation(ctx,c,u){
 const v=villagers.findIndex(a=>a.name===u.title)
 const mark=v>=0?v:projects.find(a=>a.name===u.title)?.id||({
  'Under the railing':'bridge','Copper Falls':'falls','Jubilee Pier':'wheel','Cedar Springs':'bath',
  'Turnip co-op':'farm','Lantern Point':'light','The keeper':'light','Sunken Pit':'deep'
 })[u.title]||'station'
 rect(c,0,0,1280,720,gradient(c,0,173,0,547,'#180d2600','#180d268a'))
 surface(c,123,471,1034,207,34,paper,4,'#fffdf7')
 oval(c,228,574,72,72,v>=0?'#f9ebc7':'#efe7d7')
 emblem(c,mark,228,574,v>=0?1.65:1.28)
 text(c,u.title,337,516,31,653,pine)
 copy(c,u.text,337,549,711,106,26,ink)
 oval(c,1096,615,26,26,mint)
 arrow(c,1096+Math.sin(ctx.time*4)*2,615)
 ctx.button(0,0,1280,720,ctx.choose)
}
export function menu(ctx,c){
 const u=ctx.modal
 if(u.name==='projects')board(ctx,c,u)
 if(u.name==='neighbors')neighbors(ctx,c,u)
 if(u.name==='map')travelMap(ctx,c,u,notes)
 if(u.name==='journal')journal(ctx,c,u)
 if(u.name==='shop')store(ctx,c,u)
 if(u.name==='chat')conversation(ctx,c,u)
}

export function journalRows(s,night){
 let stats=[['Pick  /  Rod  /  Motor',[s.pick+1,s.rod+1,s.motor+1].join('  /  ')],['Mine gallery',1+(s.mine.depth||0)],['Fish species',Object.keys(s.fish.book||{}).length+' / 144'],['Race wins',s.race.wins||0],['Best bowling',s.bowling.best||0],['Karaoke', (s.karaoke.best||0)+'%'],['Lunchboxes',s.cache.filter(Boolean).length+' / 8'],['Neighbors',Object.keys(s.friends).length+' / 10']]
 if(night){
  let gear=[s.pinball.hits>=20,s.freight.solved,s.golf.holes].filter(Boolean).length
  stats=[['Brass gears',gear+' / 3'],['1886 time card',s.flags.timecard?'Found':'Gallery 4'],
   ['Moonstones',s.moonstone],['Gear forged',Object.values(s.forge).filter(Boolean).length+' / 3'],
   ['Pets adopted',(s.pets.owned?.length||0)+' / 4'],['Holes in one',s.golf.aces||0],
   ['Ratball best',s.pinball.best||0],['Rail yards',(s.freight.solved||0)+' / 8']]
 }
 return stats
}
