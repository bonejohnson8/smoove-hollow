// Only transform keyboard prompts. In particular, leave the A/B/C rankings,
// score text, song titles and character dialogue untouched.
import {txt} from './ui.js'
import {rect,oval} from './painter.js'
const playstation={A:'×',B:'○',X:'□',Y:'△',LT:'L2',RT:'R2',LB:'L1',RB:'R1',View:'Share',Menu:'Options'}
export function platform(id){
 return /054c|playstation|wireless controller.*sony|dualsense|dualshock/i.test(id)?k=>playstation[k]||k:k=>k
}
export function bindingLabel(ctx,text){
 const id=ctx.activity||ctx.modal?.name
 if(!id||ctx.radioOpen||id==='vale'||ctx.touch||(!ctx.activity&&id!=='photo'))return text
 const key=ctx.padLabel
 if(id==='pinball'){
  if(/^A\s+.*flipper/i.test(text))return key('LB')+'   Left flipper'
  if(/^D\s+.*flipper/i.test(text))return key('RB')+'   Right flipper'
 }
 if(id==='guide')text=text.replace(/\bB(?=\s+Buddy)/,key('X')).replace(/\bL(?=\s+(?:Lantern|Flight))/,key('Y'))
 if(id==='mine')text=text.replace(/\bR(?=\s+(?:Amber|View|Show|Hint|Clue))/i,key('X'))
 if(id==='home')text=text.replace(/^C(?=\s)/,key('X'))
 if(id==='cinema'){
  const commands={T:'Y',B:'X',C:'Y',M:'View',H:'Menu',V:'LT'}
  text=text.replace(/\b[TBCMHV](?=\s{2,}(?:Slop TV|Big|Seats|Cheer|Program|Hide|Sound|Mute))/g,k=>key(commands[k]))
  if(text==='‹   Program')return key('B')+'   Program'
  if(text==='F   Fullscreen')return 'Fullscreen'
  if(text==='Mute'||text==='Unmute')return key('LT')+'   '+text
  if(text==='Play'||text==='Replay'||text==='Pause')return key('A')+'   '+text
 }
 if(id==='cart'&&text==='SPACE    JUMP!')return key('A')+'    JUMP!'
 if(id==='photo')text=text.replace(/^[QFAWSD](?=\s{2,})/,k=>({'Q':key('X'),F:key('Y'),A:'←',D:'→',W:'↑',S:'↓'}[k]))
 return text.replace(/\bWASD(?: or drag)?\b/g,'Stick').replace(/\bA\s*\/\s*D\b/g,'← →').replace(/\bW\s*\/\s*S\b/g,'↑ ↓')
  .replace(/\b(?:Esc|Escape)\b/g,key('B')).replace(/\bSpace\b|\bEnter(?=\s{2,})/g,key('A')).replace(/\bArrows(?=\s{2,}| to )/g,'D-pad')
}
const hints={
 vinyl:['Choose a side','Tap the beat','Change record'],stars:['Trace the stars','Hold to link stars','Change chart','Retrace solved chart'],
 onAir:['Change record','Cheer on the beat'],
 mine:['Find a seam','Dig / climb','Amber pocket'],
 fish:['Choose a fish','Cast, hook, hold to reel'],coast:['Choose a fish','Cast, hook, hold to reel'],deep:['Choose a fish','Cast, hook, hold to reel'],
 bowl:['Aim and spin','Release the ball'],race:['Steer','Start / boost'],golf:['Aim and adjust power','Putt'],
 pinball:['LB / RB','Launch / flip both'],cart:['Change tracks','Jump'],freight:['Choose switch or Send','Flip / send'],
 guide:['Browse specimens','Travel','Glow buddy','Lantern Flight'],
 popcorn:['Move the tub','Start shift'],diner:['Choose ingredient','Add to burger'],home:['Browse styles','Choose','Home cinema'],
 stage:['Choose soloist','Tap in time'],fair:['Follow the beat','Tap in time'],grove:['Watch for logs','Chop'],
 rescue:['Switch pet / action','Choose'],market:['Browse / turn','Try on or buy'],wheel:['Choose a guest','Light the sky'],
 museum:['Browse exhibits','Feed'],hall:['Select an exhibit','Inspect'],lodge:['Visit the springs','Take a soak'],
 flight:['Steer','Launch / hold steady'],glide:['Bank and climb','Launch / hold to dive'],
 vale:['Move','Hold to pulse','Dodge'],smith:['Review orders','Confirm'],clock:['Choose clue','Travel'],foundry:['Choose a stone','Heat / strike']
}
const ink='#282139',paper='#fffaf0',pine='#116a58',mint='#93e4ce'
export function pauseSheet(ctx,c,reason){
 const w=ctx.portrait?720:1280,h=ctx.portrait?ctx.phoneH:720,key=ctx.padLabel,id=ctx.activity
 const a=id==='mine'&&ctx.stage?.amber?['Choose a tile','Chip','Show clue']:hints[id]||['Move / browse','Confirm']
 const rows=[[id==='pinball'?key('LB')+' / '+key('RB'):'LS',id==='pinball'?'Flippers':a[0]],[key('A'),a[1]]]
 if(a[2])rows.push([key(id==='vale'?'B':'X'),a[2]])
 if(a[3])rows.push([key('Y'),a[3]])
 rows.push([key('B'),'Go back'])
 const ht=258+rows.length*53,scale=ctx.portrait?Math.min(1.22,(h-35)/ht):1
 c.save()
 rect(c,0,0,w,h,'#171328a9')
 c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-271,-ht/2)
 c.shadowColor='#1c0e2e57';c.shadowBlur=30;c.shadowOffsetY=11
 rect(c,0,0,542,ht,paper,39);c.shadowColor='transparent'
 txt(c,'Paused',271,60,43,ink)
 txt(c,reason||'Controller guide',271,105,23,pine,'center','Body')
 rows.forEach(([label,action],i)=>{
  const top=141+i*53
  rect(c,53,top,105,41,'#e8ede3',14)
  txt(c,label,106,top+21,20,pine)
  txt(c,action,184,top+21,23,ink,'left','Body')
 })
 rect(c,45,ht-90,452,61,pine,31)
 txt(c,ctx.padActive?key('A')+'   Resume':ctx.touch?'Tap to resume':'Click or press Space to resume',271,ht-59,24,paper)
 c.restore()
}
export function touchTip(ctx,c){
 const key=ctx.padLabel,x=ctx.portrait?360:640,y=ctx.phoneH-35
 const hint=key('A')+'   Interact      '+key('X')+'   Net      '+key('Y')+'   Map      '+key('Menu')+'   Radio'
 rect(c,x-266,y-23,532,46,'#221b35e6',23,'#ffffff3d',1.2)
 txt(c,hint,x,y,21,paper)
}
export function readyChip(ctx,c,connected){
 // Slot this above the title, away from both the start button and the mascot.
 const x=ctx.portrait?360:191,y=ctx.portrait?65:46,width=330
 c.save()
 rect(c,x-width/2,y-24,width,48,'#221b35e6',24,'#ffffff3d',1.25)
 oval(c,x-width/2+23,y,4.5,4.5,connected?mint:'#fb9269')
 txt(c,connected?'D-pad   Browse      '+ctx.padLabel('A')+'   Select':'Controller disconnected',x+9,y,20,paper)
 c.restore()
}
