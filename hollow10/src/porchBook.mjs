// The invitation and each response survive an interrupted visit.
export const neighbors=[
 {kind:'rat',name:'Crumbs',part:'Spoons',ask:'I got two spoons and a whole drawer of bad ideas. What are we keeping time on?',
 options:['The good china','My hard hat'],reply:['I’ll use the saucers. The plates are on a payment plan.','Hold real still. I just found a little more treble.'],
 later:['I’m down to one saucer. It’s in the window with the good silver.','Got a kid in here asking for the hat from the record. I sold him a saucepan.']},
 {kind:'bear',name:'Old Lou',part:'Bass',ask:'Hear that hum in the floorboards? I can get my bass down that low. Who’s this one for?',
 options:['The lake crew','The night shift'],reply:['I’ll play it slow. Some of those boys are still rowing home.','Leave a light on. They’ll come up with the last note.'],
 later:['All the boats came in at once the other night. They were following my bass.','One of the miners brought me a little piece of coal cut like a heart. Said it was a tip.']},
 {kind:'pup',name:'Dewey',part:'Whistle',ask:'First time the depot whistle’s been on the radio. How do we tell everybody it’s time?',
 options:['Two short calls','One long note'],reply:['Two shorts means supper at my house. Better peel some more potatoes.','That’ll carry clear down the line. Even the empty stops.'],
 later:['We served forty-two plates of potatoes. I’ve got all the forks back but one.','My whistle came back a minute later. Same note. From a town we don’t stop at anymore.']}
]
export function validPorch(p,live){
 if(p===undefined)return true
 const ok=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n
 return !!(live&&p&&!Array.isArray(p)&&ok(p.mask,7)&&ok(p.replies,7)&&(p.replies&p.mask)===p.replies&&ok(p.shows,1e8)&&ok(p.best,8)&&(p.shows?p.mask===7:!p.best))
}
export function book(s){
 if(!s.broadcast.live)return
 return s.porch??={mask:0,replies:0,shows:0,best:0}
}
export function join(s,i,side){
 const p=book(s)
 if(!p||!Number.isInteger(i)||i<0||i>2||p.mask&(1<<i))return false
 p.mask|=1<<i
 if(side)p.replies|=1<<i
 return true
}
export function endShow(s,score){
 const p=book(s)
 if(!p||p.mask!==7||!Number.isInteger(score)||score<0||score>8)return false
 const first=!p.shows
 p.shows=Math.min(1e8,p.shows+1);p.best=Math.max(score,p.best)
 if(first)s.money+=88
 return first
}
export const requestPay=s=>s.porch?.shows?80:60
export function memory(s,id){
 const i=neighbors.findIndex(n=>n.kind===id),p=s.porch
 if(i>=0&&p?.shows&&!s.flags['porchHeard_'+id]){
  s.flags['porchHeard_'+id]=true
  return neighbors[i].later[+(!!(p.replies&(1<<i)))]
 }
 if(id==='bear'&&s.mine.bell?.songs===3&&!s.flags.heardWhale){
  s.flags.heardWhale=true
  return 'You saw him, too? I used to lower my radio down a shaft on a piece of twine. He liked the weather.'
 }
 if(id==='rat'&&s.flags.dug&&!s.broadcast.live&&!s.flags.porchHint){
  s.flags.porchHint=true
  return 'Lou and I used to play on the radio. If you ever get Signal Ridge going again, I’ve still got my spoons.'
 }
 if(i>=0&&s.broadcast.live&&!p?.shows&&!(p?.mask&(1<<i))&&!s.flags['porchCall_'+id]){
  s.flags['porchCall_'+id]=true
  return ['Got a spoon in each pocket. Give the radio by your front door a tap when you’re ready.','I’ve got a bass for the band. Took me three tries to buy the right kind. See you at your porch.','I get a ten-minute break between trains. Let’s play something fast on your porch.'][i]
 }
 if(p?.shows&&id==='boss'&&!s.flags.porchBoss){s.flags.porchBoss=true;return 'I told the crew I’d pay for every request they got on the air. I had no idea how many of them could write.'}
}
