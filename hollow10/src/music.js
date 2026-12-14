/*
 * Hollow radio
 * Original 12/8 arrangements for the game's transcribed tune.
 * Each numbered slot is an eighth note. Phrase 0 is the sung call,
 * phrase 2 is the descending picked answer. No network or samples.
 */
const T = Math.PI * 2
const hz = m => 440 * Math.pow(2, (m-69)/12)
const chords = {
  N:[35,42,50,54,57,62], P:[42,45,50,54,57,62], Y:[38,45,50,55,60,64],
  G: [43,50,55,59,62,64], B:[35,47,55,59,62,67],
  C: [36,43,52,55,59,64], c:[36,43,51,55,58,62],
  D: [38,45,54,57,60,64], A:[33,40,52,55,60,64],
  E: [40,47,52,55,59,62], F:[41,48,53,57,60,64],
  X: [33,40,52,55,61,64], U:[45,52,55,59,60,64],
  H: [35,42,51,54,57,59], L:[36,43,52,57,62,64]
}
// [position, MIDI pitch, gate in eighths, optional velocity]
const air = [
  [[0,59,2.5],[3,62,1.65],[5,62,.75,.82],[6,59,1.35],[7.5,57,1],[9,55,2.7]],
  [[.5,67,1.2],[2,64,1],[3.5,64,1.1,.85],[5,62,1],[6,62,.8],[7,64,1.2],[8.5,67,2.1],[11,72,.8,.65]],
  [[1,59,1],[2,58,1],[3,55,1.75],[5,52,.8],[6,50,2.2],[8,55,1],[9,59,1],[10,55,1],[11,50,.85]],
  [[0,57,1.2],[2,60,.86],[3,59,1.2],[5,57,1],[6,54,1.7],[8,57,.8],[9,62,1.85]],
  [[0,67,1.3],[2,64,.8],[3,64,1],[4,59,1],[5,55,1],[6,71,2],[8,71,1],[9,70,1],[10,67,1.7]],
  [[0,59,1.12],[1.5,57,.74],[2.5,55,.8],[5,62,.7],[6,59,1.3],[8,55,.8],[9,57,1],[10,55,1.5]],
  [[.5,60,1.1],[2,62,.8],[3,64,1.8],[5,67,.85],[6,69,2.1],[9,64,.85],[10,60,1.64]],
  [[0,62,2.6],[3,59,2],[5,57,1],[6,55,4.2]],
  [[2,67,1],[3,64,2.5],[6,62,1.6],[8,59,.85],[9,55,2.5]],
  [[0,59,1.1],[2,59,.8],[3,57,1],[4,55,2],[6,59,.85],[7,59,.85],[8,58,.88],[9,59,1],[10,57,1.5]],
  [[0,59,2.5],[3,58,1],[4,57,1.9],[7,55,2.7],[10,52,1.7]],
  [[0,64,2],[3,67,1.3],[5,69,.8],[6,72,2.4],[9,67,1],[10,64,1]],
  [[0,67,1.8],[2,65,.8],[3,62,.9],[4,59,.8],[5,57,.8],[6,55,2]],
  [[1,64,1.5],[3,62,2.7],[6,60,1.1],[8,57,.8],[9,54,2.4]],
  [[0,52,3],[4,55,1],[5,59,1],[6,62,3.7],[10,64,1.8]],
  [[0,64,2.6],[4,62,1.7],[6,59,2],[8,57,.9],[9,54,2]],
  [[0,59,1.4],[2,62,.74],[3,63,2.25],[6,59,1.7],[8,57,.87],[9,54,2.3]],
  [[0,60,2.3],[3,58,1],[5,55,.8],[6,51,3.2],[10,55,1.5]],
  [[2,71,.88],[3,69,1.1],[5,67,.85],[6,64,1.9],[8,62,.95],[9,59,2.21]],
  []
]
// Upper-case arrangement letter controls accompaniment, lower-case letters are melodies.
// A 16-bar turn leaves little breaks at the end of each strain.
const porch = 'Ga Cb Gc Dd Ef Ct Ag Dn Ge Cb Gm Ft Ag Dn Gh Dt'
const river = 'Cs Gt Ag Dp Et Ct Gi Dh Lb Cn Bi Et Ag Dn Gh Dt'
const hollow = 'Eo Ct Ha Et Ek Cr Hq Et Ca Bi Am Hq Ek Ct Ht Et'
const dash = 'Ge Cb Gm Dd Gj Cg Gc Dj Ef Cl Gc Dt Ag Dn Gh Di'
const listing = {
  vale:[120,3,'kiln','ocarina','marimba','guitar','E C A H E C A H G P C H E N C H E C A H',.85],
  firefly:[80,3,'lantern','ocarina','marimba','guitar','G N C Y E B A D C N A E F L D G',.92],
  flight:[120,3,'rise','reed','ocarina','guitar','G P L D G N C D E N C B A D E D G C D G',.935],
  sunset:[99,3,'swing','rose','pipe','guitar','Gt Ga Cb Gc Dd Ef Ci Ag Dp Ge Cm Bm Et Ag Dn Gh',.88],
  matinee:[84,0,'moon','vibe','reed','rose','Gt Ca Gc Dp Gi Cb Gs Et Ca Gi Am Dt Cb Dn Gh Lt',.88],
  lower:[93,-2,'ripple','vibe','pipe','rose','Eo Ca Gi Dp Ek Cb Ha Et Gs Cb Am Dd Ef Cg Dn Gh',.95],
  reunion:[126,3,'swing','reed','banjo','guitar','Ga Cb Gc Dd Ge Cb Gm Dj Ef Cl Be Dt Ag Dn Gh Gt',.98],
  falls:[103,2,'swing','pipe','rose','guitar','Et Ca Bb Gm De Ft Ah Dn Ge Ec Cg Db Gc Eh Cb Dn',.88],
  // beat per minute, transpose, accompaniment, lead, alternate, strum, score, gain
  live:[106,0,'swing','reed','pip','guitar','Gt Ga Cb Gc Dd Ge Cb Gm Dt Ef Cl Gc Dd Ag Dn Gh',.91],
  town: [87,0,'swing','reed','rose','guitar',porch,.91],
  lake: [70,2,'ripple','pipe','vibe','rose',river,.83],
  coast:[98,5,'island','vibe','reed','guitar','Cb Gc Ag Dp Cl Gi Gt Dl Gb Ca Ef Dt Cg Dn Gh Gt',.92],
  mine: [76,-3,'hollow','rose','log','vibe',hollow,.87],
  race: [146,2,'chase','banjo','reed','guitar',dash,.93],
  night:[62,-5,'moon','vibe','pipe','rose','Eo Ct Ga Dt Ek Cl Bt Et Ct Gi Am Dt Ci Dp Gh Lt',.77],
  arcade:[118,3,'bop','pip','banjo','log','Gm Cb Gc Dd Ge Cf Ec Dt Cb Bt Ag Dp Ga Dn Gh Gt',.84],
  home:[82,-2,'porch','rose','vibe','guitar','Ga Ct Gc Dt Ef Cg Bi Dn Gt Cl Be Et Ag Dn Gh Dt',.83]
}
// Firefly Nights. Charts use the same G shapes as the county tune, capo 3.
// The pause on the fifth beat of the vocal call becomes the flight's lift.
const lanterns=[
  air[0],
  [[0,62,1.5],[2,66,1],[3,64,2.2],[6,62,1.3],[8,59,1],[9,57,2.4]],
  [[0,60,2.6],[3,64,1.66],[5,67,.9],[6,64,1.4],[8,62,.9],[9,59,2.4]],
  [[0,57,3.3],[5,55,.8,.67],[6,57,1.3],[8,60,.77],[9,62,2.26]],
  air[8],
  [[0,62,2.37],[3,67,1.5],[5,66,.8],[6,62,2.6],[9,59,2.5]],
  [[0,60,1],[2,62,.82],[3,64,2.57],[6,60,1.5],[8,59,.9],[9,57,2.6]],
  [[.2,54,2.55],[3,57,1.31],[5,60,1],[6,62,3.5]],
  [[0,64,1.52],[2,67,.87],[3,69,2.35],[6,67,1.4],[8,64,.84],[9,62,2.46]],
  [[0,59,3.63],[5,57,1],[6,59,2],[8,62,.86],[9,66,2.57]],
  [[0,64,2.42],[3,60,1.42],[5,57,.9],[6,55,2.51],[9,60,1.4],[11,59,.87]],
  [[0,59,5.1],[6,55,3.7]],
  [[0,57,2.1],[3,60,1.49],[5,60,.76,.73],[6,57,1.31],[7.5,55,1.17],[9,53,2.61]],
  [[0,55,2.33],[3,60,1.33],[5,64,.91],[6,67,2.71],[9,64,2.31]],
  air[13],
  [[0,55,4.2],[6,62,1.15,.7],[8,59,.76,.64],[9,57,1.36,.68]]
]
const updraft=[
  [[0,55,1.56],[2,59,.98],[3,62,2.1],[5,64,.87],[6,67,3.67],[10,64,1.12]],
  [[0,62,2.44],[3,57,1.48],[5,62,.92],[6,66,1.55],[8,64,.86],[9,62,2.71]],
  air[6],
  [[0,57,2.53],[3,62,1.4],[5,64,.93],[6,62,2.54],[9,57,1.49],[11,60,.8]],
  air[0],lanterns[1],lanterns[2],air[3],
  [[0,64,2.34],[3,67,1.31],[5,69,1],[6,71,3.6],[10,69,1.6]],
  [[0,66,2.58],[3,62,1.45],[5,59,.8],[6,62,3.82],[10,59,1.21]],
  lanterns[8],air[7],
  [[0,57,1.92],[2,60,.95],[3,64,2.1],[6,60,1.4],[8,64,.9],[9,67,2.7]],
  [[0,66,3.88],[5,62,.86],[6,60,1.35],[8,57,.94],[9,62,2.38]],
  air[8],
  [[.1,57,1.77],[2,60,.86],[3,62,2.31],[6,66,1.65],[8,64,.9],[9,62,1.52],[11,57,.9]],
  air[0].map(([t,p,...more])=>[t,p+12,...more]),
  [[0,64,1.74],[2,62,.94],[3,60,1.5],[5,62,.94],[6,64,1.64],[8,67,.9],[9,69,2.45]],
  [[0,66,2.5],[3,69,1.53],[5,67,.89],[6,66,1.56],[8,62,.89],[9,57,2.35]],
  [[0,55,1.69],[2,59,.88],[3,62,2.47],[6,67,4.45]]
]
// A little stereo call between a wind player, struck wood and the strings.
// Rise uses moving bass and a brushed backbeat. The title leaves room to hear
// single plucks under the replies. The two scores share a cadence and key.
function festival(i,ch,n,rise){
  const last=rise?19:15,quiet=rise?i===14:i===3||i===11
  const voice=rise?(i<4||i>=16?'reed':i<8?'banjo':'ocarina'):
    i<4?'ocarina':i<8?'marimba':i<12?'pipe':'rose'
  const phrase=(rise?updraft:lanterns)[i]
  for(const [t,p,d,v=1] of phrase){
    n(t,voice,p,d,(voice==='marimba'||voice==='rose'?.166:.131)*v,.066)
    if(rise&&(i<4||i>15)&&d>2.24)n(t+.04,'rose',p-12,d,.08,-.21)
    if(!rise&&[0,4,8,15].includes(i)&&t===phrase[0][0])n(t+.05,'vibe',p+12,2.96,.057,.31)
  }
  const pluck=(t,j,g=.056,b='guitar',pan=-.33)=>n(t,b,ch[j],2.45,g,pan)
  const bass=(t,k,g,d)=>n(t,'bass',k,d,g,-.064)
  const drum=(t,id,g,pan=.08)=>n(t,id,0,1.64,g,pan)
  const shimmer=(start,notes,v)=>notes.forEach((p,j)=>n(start+j,'vibe',p,2.9,v*(1-.069*j),.44-.084*j))
  const sustain=(t,j,g,d)=>n(t,'bow',ch[j],d,g,.32)
  bass(0,ch[0],rise?.113:.094,rise?2.7:4.62)
  if(!rise){
    // P-I-M-I picking with an alternating thumb on beat three.
    pluck(.052,2,.059);pluck(1.96,3,.046);pluck(3,4,.06)
    if(!quiet)pluck(5,3,.044)
    if(i!==last){
      bass(6,ch[1],.074,3.65)
      pluck(6.07,2,.053)
      if(!quiet){pluck(8,3,.042);pluck(9,5,.048);pluck(10.94,4,.039)}
    }
    if(i>0&&i<15){
      sustain(.152,3,.031,6.8)
      if(i>6)sustain(3.08,2,.031,7.45)
    }
    if(i===3)shimmer(9,[62,66,69],.062)
    if(i===7)shimmer(9,[57,60,62],.064)
    if(i===11)for(const [t,p,d] of air[2])n(t,'guitar',p+12,d,.08,-.27)
    if(i===15)shimmer(4,[55,59,62,67],.085)
    if(i>=4&&i<15&&!quiet){
      drum(3,'brush',.04,-.17);drum(9,'brush',.045,-.19)
      for(const t of [2,8])drum(t,'shake',.019,.33)
    }
    if(i===1||i===5||i===9||i===13){
      pluck(7,4,.065,'log',.42);pluck(10,3,.065,'log',.42)
    }
    return
  }
  let drive=i>=4&&i<14||i>=16
  if(!quiet&&i!==last){
    bass(6,ch[1],.099,2.38)
    if(drive){
      bass(3,ch[0]+12,.071,1.7)
      bass(9.05,ch[0]+12,.081,1.94)
    }
  }
  pluck(.08,2,.058)
  for(const t of [3,9]){
    if(i===last&&t>4)break
    for(let j=2;j<=4;j++)n(t+(j-2)*.075,'guitar',ch[j],1.47,.054,-.35)
    if(!quiet){
      drum(t,'brush',.09,-.19);drum(t+.05,'tap',.067,.14)
    }
  }
  if(!quiet){
    for(let t of [0,6])drum(t,'thud',.14)
    if(i!==last)for(let t of [2,5,8,11])drum(t,'shake',.041,.31)
  }
  if(drive&&i!==last){
    pluck(2,4,.058,'marimba',.43);pluck(5,3,.05,'marimba',.32)
    pluck(6.1,2,.071,'guitar');pluck(8,5,.056,'marimba',.35)
    pluck(11,4,.044,'marimba',.29)
  }
  if(i<4||i>=8){sustain(.142,3,.043,5.78);sustain(6,2,.042,4.93)}
  if(i===7||i===15)for(const t of [9,10,11])drum(t,'tap',.075,.29)
  if(i===11)shimmer(8,[59,62,67],.069)
  if(i===14)for(const [t,p,d] of air[2])n(t,'guitar',p+12,d,.105,-.28)
  if(i===19){bass(6,ch[0],.101,3);shimmer(6,[55,59,62,67],.079)}
}

// King Kiln's Reel. The opening six notes come back in the other hand,
// then the rhythm drops to half time for four bars of tuned glass and pots.
// The last bar leaves a B7 pickup into the first downbeat.
const coalCall=[[0,64,1.6],[2,59,.92],[3,62,1.64],[5,64,.87],[6,67,2.45],[9,66,1.67],[11,62,.82,.74]]
const coalAnswer=[[0,64,3.15],[5,60,.8],[6,59,1.39],[8,57,.8],[9,55,1.86]]
const reel=[
  coalCall,coalAnswer,
  [[0,57,1.42],[2,60,.86],[3,64,1.56],[5,67,.91],[6,69,2.67],[10,67,1.44]],
  [[0,66,2.36],[3,63,1.55],[5,59,1.82],[9,59,1.44],[11,63,.81]],
  coalCall,
  [[0,64,2.23],[3,67,1.64],[5,69,.91],[6,71,3.78]],
  [[0,72,2.44],[3,71,1.52],[5,69,.85],[6,67,1.62],[8,64,.9],[9,60,2.38]],
  [[0,63,2.41],[3,66,2.46],[6,59,2.98]],
  [[0,67,4.17],[5,66,.8],[6,64,1.8],[8,62,2.32]],
  [[0,66,2.42],[3,69,2.43],[6,62,3.72],[11,59,.84]],
  [[0,60,1.59],[2,64,.88],[3,67,1.53],[5,69,.86],[6,71,2.58],[9,67,2.11]],
  [[0,66,2.44],[3,63,2.71],[6,59,4.3]],
  [[0,64,2.13],[3,59,1.5],[5,62,1.42],[8,64,2.76]],
  [[0,66,2.2],[3,62,2.27],[6,59,2.37],[9,57,1.18],[11,59,.77]],
  [[0,60,3.5],[5,64,1.1],[8,67,2.72]],
  [[0,66,2.35],[3,63,1.29],[5,59,1.52],[9,54,1.55],[11,59,.84]],
  coalCall,coalAnswer,
  [[0,57,1.6],[2,60,.8],[3,64,1.76],[5,67,.9],[6,69,2.39],[9,72,2.38]],
  [[0,71,1.72],[2,69,.88],[3,66,2.45],[6,63,2.42],[9,59,1.32],[11,63,.83]]
]
function kiln(i,ch,n) {
  const bridge=i>=12&&i<16, turn=i%4===3
  const voice=bridge?'glass':i<4||i>=16?'ocarina':i<8?'marimba':'reed'
  for(const [t,p,d,v=1] of reel[i]){
    n(t,voice,p,d,(voice==='marimba'?.164:.12)*v,.057)
    if(i>=16&&d>1.5)n(t+.024,'marimba',p-12,2.1,.076,-.27)
    if(!bridge&&t===0)n(.024,'glass',p+12,2.44,.042,.38)
  }
  const kit=(t,id,v,pan=0,pitch=0)=>n(t,id,pitch,1.75,v,pan)
  const root=ch[0], bass=(t,key,len,gain)=>n(t,'bass',key,len,gain,-.04)
  bass(0,root,bridge?4:2.8,.143)
  kit(0,'thud',.149)
  if(bridge){
    // A hollow echo on the far wall of the cavern.
    n(2,'vibe',ch[4]+12,3.32,.046,-.49)
    n(6,'bow',ch[2],5.38,.052,.25)
    bass(6,ch[1],3.42,.1)
    kit(6,'brush',.112)
    for(const t of (turn?[7,8,9,10,11]:[5,8,11]))kit(t,'clay',.077,t%2?.31:-.28,11-t)
    return
  }
  if(!turn)bass(5,root+12,.97,.085)
  bass(6,ch[1],2.66,.113)
  if(i!==19)bass(turn?9:10,root+12,1.58,.092)
  kit(6,'thud',.134)
  for(const t of [3,9]){
    kit(t,'brush',.089,-.17)
    kit(t,'tap',.063,.1)
    for(let j=0;j<3;j++)n(t+j*.04,'guitar',ch[j+2],1.24,.044,-.33)
  }
  for(const t of [2,5,8,11])kit(t,'shake',.042,.33)
  for(const t of (turn?[8,9,10,11]:[2,5,8]))kit(t,'clay',t===5?.058:.081,t%2?.29:-.28,turn?10-t:t===2?6:-2)
  if(i>=8&&i<=11)n(.03,'bow',ch[3],8.7,.046,.29)
  if(!turn){
    n(2,'rose',ch[2],2.36,.053,-.31)
    n(5,'rose',ch[4],1.93,.068,-.31)
    n(8,'rose',ch[3],2.04,.062,-.31)
  }
  if(i%4===1||turn)for(let j=0;j<3;j++)n(9+j,'glass',ch[2+j]+12,2.6,.052,.44-.08*j)
}

function arrange(name) {
  const [bpm,shift,groove,lead,alt,harmony,form,level] = listing[name]
  const rhythm=form.split(' '), step=20/bpm, notes=[], chart=[]
  let random=9137
  const rnd=()=>((random=(random*1664525+1013904223)>>>0)/4294967296)
  rhythm.forEach((token,i)=>{
    const ch=chords[token[0]], phrase=token.charCodeAt(1)-97
    const soft=['moon','porch','ripple'].includes(groove), mine=groove==='hollow'
    const fast=groove==='chase'||groove==='bop', island=groove==='island'
    function n(t,voice,key,length,vol,pan=0) {
      const when=step*(i*12+t)
      notes.push([Math.max(0,when+(rnd()-.44)*.012),voice,voice==='clay'?key:key&&key+shift,length*step,vol*level*(.9+.15*rnd()),pan])
    }
    if(groove==='lantern'||groove==='rise')return festival(i,ch,n,groove==='rise')
    if(groove==='kiln')return kiln(i,ch,n)
    let solo=(i%8>=4 || i===2 || i===10)?alt:lead
    if(i>=8 && i<12)solo=lead
    if(phrase===2)solo=mine?'log':fast?'banjo':'guitar'
    for(const [t,key,len,v=1] of air[phrase]){
      const pitch=key+(phrase===2?12:0)
      if(name==='live' && (!chart.length || (12*i+t)*step-chart.at(-1).at >= step*2.46)) {
        chart.push({at:(12*i+t)*step,pitch:pitch+shift,length:len*step})
      }
      n(t,solo,pitch,len,(name==='live' ? .61:1)*v*(solo==='pipe'||solo==='reed' ? .126:.156),.102)
      if((i===9||i===13)&&len>1.6&&key<=67)n(t+.053,'vibe',key+12,len,.044,.24)
    }
    const bass=(t,key,vol=.11,length=2.12)=>n(t,'bass',key,length,vol,-.028)
    const arp=(t,j,vol=.058,kind=harmony,pan=-.29)=>n(t,kind,ch[j],2.96,vol,pan)
    const strum=(t,vol=.048,length=1.7)=>[2,3,4].forEach((j,k)=>n(t+.061*k,harmony,ch[j],length,vol,-.29+.084*k))
    const kit=(t,kind,vol,pan=0)=>n(t,kind,0,2.1,vol,pan)
    const rest=phrase===19
    bass(0,ch[0],soft ? .084:.11,soft||mine?4:2.79)
    if(mine){
      if(i%2===0)bass(6,ch[1],.085,3.7)
      for(const [t,j] of [[0,2],[3,4],[5,3],[8,5]])if(!rest||t<4)arp(t,j,.046)
      kit(0,'thud',.105)
      if(i%4!==3){kit(4.5,'tap',.071,-.3);kit(9,'tap',.058,.36)}
      if(i%2===1)n(10,'log',ch[1]+12,1,.06,.41)
    }else if(soft){
      if(i%4!==3 || !rest)bass(6,ch[1],.068,3.66)
      if(groove==='porch'){
        strum(2,.044);arp(5,4);arp(6,2);strum(8,.04);if(!rest)arp(11,3)
        kit(3,'brush',.03,-.15);kit(9,'brush',.04,-.15)
      } else {
        let ar=i%2?[3,2,3,5,4,2]:[2,3,4,3,5,4]
        ar.forEach((j,k)=>{if(!rest||k<3)arp(k*2,j,.058,harmony,k%2 ? .24:-.32)})
      }
      if(rest){arp(7,5,.047,'vibe',.34);arp(10,4,.042,'vibe',.25)}
    }else {
      bass(6,ch[1],.096,2.61)
      if(fast){bass(3,ch[0]+12,.079,1.6);bass(9,ch[0]+12,.085,2.03)}
      else if(!rest&&i%4!==3)bass(10.5,ch[1],.068,1.3)
      if(island) {
        strum(2,.059,1.19);strum(5,.052,1.21);strum(8,.058,1.25)
        arp(10,3,.071,'log',.35)
      }else{
        arp(0,2,.046);strum(3,.049,1.47);arp(5,4,.052)
        if(!rest){arp(6,3,.041);strum(9,.053,1.83);arp(11,4,.039)}
      }
      if(fast&&i%4!==3){
        for(const t of [1,4,7,10])arp(t,3+(t%2),.047,'banjo',.4)
      }
      for(const t of [0,6])kit(t,'thud',fast ? .144:.105)
      for(const t of [3,9]){
        kit(t,'brush',fast ? .097:.06,.13)
        kit(t,'tap',fast ? .071:.054,-.21)
      }
      for(const t of (fast?[0,2,3,5,6,8,9,11]:[2,5,8,11]))kit(t,'shake',fast ? .048:.032,.29)
      if(i%4===3 && i!==15)for(const t of [10,11])kit(t,'tap',.057,.34)
      if(rest&&i!==15)for(const [t,j] of [[1,59],[2,58],[3,55],[5,52],[6,50]])n(t,'banjo',j+12,1.6,.094,.31)
    }
  })
  return {chart,beat:step*3,notes:notes.sort((a,b)=>a[0]-b[0]),duration:step*rhythm.length*12}
}

export function liveScore(){
  const {chart,beat,duration}=arrange('live')
  return {chart,beat,duration}
}

// A handful of synthesized monosamples keeps the village quiet on the CPU.
// Harmonic weights, string decay, breath and transient are independent.
const voices={
  glass:[66,2.1,.005,.014,[1,.24,.095,.138,.069,.034]],
  clay:[0,.34],rush:[0,.23],
  ocarina:[62,3.21,.028,.056,[1,.082,.024,.012]],
  marimba:[60,1.91,.003,.009,[1,.031,.012,.268,.009,.092]],
  bow:[55,3.47,.135,.071,[1,.48,.25,.17,.117,.064,.036,.014]],
  // fundamental MIDI, duration, attack, vibrato depth in radians, harmonic mix 
  bass:[40,1.88,.008,0,[1,.41,.126,.059,.045,.02]],
  guitar:[57,1.36,.003,.026,[1,.58,.24,.08,.22,.064,.045]],
  banjo:[64,1.03,.0019,.02,[1,.73,.32,.49,.21,.12,.091,.054]],
  log:[57,1.25,.004,0,[1,.18,.08,.33]],
  vibe:[64,2.36,.005,.014,[1,.087,.02,.064]],
  rose:[58,2.08,.007,.025,[1,.24,.066,.087,.067]],
  reed:[59,2.74,.027,.043,[1,.084,.24,.063,.043,.009]],
  pipe:[60,2.74,.041,.038,[1,.172,.044,.015]],
  sing:[59,1.22,.032,.111,[1,.422,.691,.29,.076,.109,.07,.03,.065,.018,.022]],
  pip:[62,2.04,.016,.019,[1,.015,.22,0,.12,0,.041]],
  thud:[0,.34],tap:[0,.17],brush:[0,.19],shake:[0,.12]
}
let table
function sample(ac,id) {
  const [base,len,attack,bend,harm]=voices[id]
  const rate=24000, length=Math.floor(rate*len)
  const b=ac?ac.createBuffer(1,length,rate):new AudioBuffer({length,sampleRate:rate,numberOfChannels:1})
  const v=b.getChannelData(0)
  const wind=id==='bow'||id==='ocarina'||id==='sing'||id==='reed'||id==='pipe'||id==='pip', pluck=id==='guitar'||id==='banjo'
  const root=T*hz(base)
  let low=0,body=0,seed=90436
  if(base) {
    // Table oscillators and recursive partial decay keep synthesis off the hot path.
    const N=32768,S=N/T
    if(!table)table=Float32Array.from({length:N},(_,i)=>Math.sin(i/S))
    const wav=table, amp=harm.slice(), count=amp.length, mask=N-1
    const partial=id==='glass'?[1,2.005,2.68,4.117,5.411,6.27]:
      amp.map((_,j)=>id==='marimba'?[1,2.01,3,4.006,6,9.988][j]:j===3&&(id==='log'||id==='vibe')?4.038:j+1+.00013*j*j)
    const decay=amp.map((_,j)=>Math.exp(-j*(wind ? .088:4.67)/rate))
    const fall=Math.exp(-(wind ? .15:id==='marimba'?3.08:id==='vibe'||id==='glass'?1.45:id==='log'?4.68:3.65)/rate)
    const dPitch=Math.exp(-39/rate),dClick=Math.exp(-94/rate),dBreath=Math.exp(-40/rate)
    let pitch=1,env=.73,fret=1,breath=1
    for(let i=0;i<v.length;i++){
      const t=i/rate
      const phase=(root*t+(wind?-.37:.095)*(1-pitch))*S + bend*S*wav[(t*5.04*N)&mask]*Math.min(1,4*t)
      let value=0
      for(let j=0;j<count;j++){
        value+=amp[j]*wav[(phase*partial[j]+.48*S*j)&mask]
        amp[j]*=decay[j]
      }
      if(wind||pluck) {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        const noise=seed/2147483648-1
        low+=.46*(noise-low);body+=.16*(low-body)
        if(wind)value=value*(.91+.033*wav[(t*5.1*N)&mask])+(.039+.071*breath)*(low-body)
        else value+=.33*(low-body)*fret+.17*wav[(phase*1.006)&mask]
        if(id==='bow')value+=.29*wav[(phase*.996+.091*S)&mask]+.21*wav[(phase*1.004+.6*S)&mask]
      }else if(id==='rose')value+=.184*wav[(phase*1.004+.47*S)&mask]
      v[i]=value*Math.min(1,t/attack,(len-t)*14)*env
      pitch*=dPitch;env*=fall;fret*=dClick;breath*=dBreath
    }
  }else for(let i=0;i<v.length;i++){
    const t=i/rate
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const noise=seed/2147483648-1
    low+=(id==='rush'?.12+t*.87:.46)*(noise-low)
    body+=(id==='rush'?.035+t*.36:.16)*(low-body)
    let value=0
    if(id==='thud'){
      value=Math.sin(T*(53*t+1.45*(1-Math.exp(-t*64))))*Math.exp(-t*18)
    }else if(id==='clay'){
      const phase=T*(149*t+.48*(1-Math.exp(-t*95)))
      value=(Math.sin(phase)+.48*Math.sin(phase*1.72))*Math.exp(-t*23)+body*Math.exp(-t*54)
    }else if(id==='rush'){
      value=2.32*(low-body)*Math.sin(Math.PI*t/len)**2
    }else if(id==='tap'){
      value=(Math.sin(T*627*t)+.36*Math.sin(T*861*t))*Math.exp(-53*t)+.33*body*Math.exp(-31*t)
    }else if(id==='shake'){
      value=(noise-low)*Math.exp(-t*42)*Math.min(t*200,1)
    }else {
      value=(low-body)*Math.exp(-t*18)*Math.min(1,t*240)+Math.sin(T*196*t)*.19*Math.exp(-45*t)
    }
    v[i]=.73*value
  }
  return b
}
// Signal Ridge records. The charts and the exported MIDI use the same quarter
// notes, lengths, velocities and pitches. Only instrumentation changes here.
// Each row is melody, answer, bass, backing and picked accompaniment.
const ensembles={
  folk:   ['whistle','tines','cedar','air','nylon'],
  night:  ['satin','glassbar','sub','air','tines'],
  soul:   ['cornet','nylon','cedar','tines','glassbar'],
  coast:  ['glassbar','whistle','cedar','air','nylon'],
  arcade: ['reedbox','glassbar','sub','satin','tines'],
  hollow: ['tines','cornet','sub','air','nylon'],
  prism:  ['prism','nylon','sub','satin','glassbar'],
  pick:   ['mouthHarp','tines','cedar','air','flatpick']
}
// Root, attack, natural decay time, sustain fraction, release time, level.
// A short acoustic body becomes a phase-matched loop at the end of the attack.
// Sustained notes are gated by the chart, even at the top of the keyboard.
const patches={
  whistle: [65,.023,.26,.84,.091,.142],
  satin:   [62,.014,.27,.69,.125,.139],
  cornet:  [61,.019,.30,.68,.083,.144],
  reedbox: [62,.012,.17,.72,.09,.137],
  tines:   [60,.005,.52,.21,.194,.158],
  glassbar:[68,.004,.29,.09,.152,.163],
  nylon:   [57,.003,.37,.085,.128,.146],
  air:     [57,.084,.45,.83,.22,.106],
  cedar:   [41,.006,.52,.34,.091,.128],
  sub:     [39,.007,.38,.58,.079,.126],
  flatpick:[59,.003,.34,.07,.103,.151],
  prism:   [68,.022,.29,.69,.165,.139],
  mouthHarp:[57,.022,.29,.83,.08,.13],
  upperHarp:[65,.019,.29,.83,.081,.128]
}
const percussion={
  kick: [.47,.166],snare:[.29,.119],clap:[.24,.131],rim:[.195,.119],
  closed:[.115,.064],open:[.39,.066],crash:[1.05,.079],tom:[.365,.119],
  sand:[.13,.073],block:[.18,.108]
}
function drum(p){
  switch(p){
    case 35:case 36:return ['kick',p===35?-2:0,0]
    case 37:case 75:return ['rim',0,.12]
    case 38:case 40:return ['snare',p===40?2:0,.042]
    case 39:return ['clap',0,.08]
    case 42:case 44:return ['closed',p===44?-1:0,.31]
    case 46:case 51:case 59:return ['open',p===46?0:-3,.28]
    case 49:case 52:case 55:case 57:return ['crash',p===49?0:2,-.28]
    case 41:case 43:case 45:case 47:case 48:case 50:return ['tom',p-45,(p-45)*.073]
    case 54:case 69:case 70:case 82:return ['sand',p===70?2:0,-.31]
    default:return ['block',((p-56)%12)-3,-.22]
  }
}
function recordScore(record,ordinal){
  const beat=60/record.bpm, duration=record.beats*beat
  const styles=Object.keys(ensembles)
  const style=styles.includes(record.style) ? record.style : styles[ordinal%styles.length]
  const program=ensembles[style]
  const phrase=/7\/8/.test(record.title)?28:32
  const detune={folk:2,soul:-1,arcade:2,coast:1,hollow:-2,night:-3,prism:-1,pick:2}[style]
  const notes=[],swell=new Float32Array(Math.ceil(duration*4))
  let i=0
  const levels=[.97,.53,.96,.57,.689],pans=[.055,-.29,0,.173,-.34]
  for(const row of record.notes){
    if(!Array.isArray(row)||row.length<5)continue
    let [start,pitch,gate,velocity,part]=row
    if(!row.slice(0,5).every(Number.isFinite)||start<0||start>=record.beats||
       pitch<0||pitch>127||gate<=0||velocity<=0||!Number.isInteger(part))continue
    const at=start*beat,force=Math.min(1,velocity/127)
    // Leave the original timing intact. Very soft grace notes stay audible on
    // phone speakers and simultaneous chord tones spread across the room.
    let voice,level,side,length=Math.min(gate*beat,duration)
    if(part===9){
      ;[voice,pitch,side]=drum(Math.round(pitch))
      length=percussion[voice][0]
      level=percussion[voice][1]*(force**.86)
      pitch+=Math.sin(++i*19.47)*.19+detune*(voice==='kick' ? .33 : 1)
      if(style==='pick')level*=voice==='clap' ? .55 : voice==='tom' ? .76 : 1
    }else{
      if(!program[part])continue
      // Keep the pitches intact. One answer per four phrases changes the
      // soloist and moves it slightly left, like the house band in town.
      const response=part===0&&style!=='pick'&&Math.floor(start/phrase)%4===2
      voice=response?program[1]:program[part]
      if(voice==='mouthHarp'&&pitch>=62)voice='upperHarp'
      level=levels[part]*patches[voice][5]*(force**.81)
      if(style==='pick'&&part===4)level*=1.14
      side=(response ? -.142 : pans[part])+(part===3 ? .305*Math.sin(pitch*.985) : part===2 ? 0 : .03*Math.sin(start*5.44))
      // The same velocity sounds louder in a soprano register.
      if(pitch>73)level*=Math.max(.65,1-.014*(pitch-73))
    }
    notes.push([at,voice,pitch,length,level,side])
    // Estimate per-window power for the loudest phrases, so sparse pickups
    // and quieter verses retain their dynamics on densely scored records.
    const first=Math.floor(at*4),end=Math.ceil((at+Math.min(length,1.2))*4)
    for(let j=first;j<end&&j<swell.length;j++)swell[j]+=level*level
  }
  if(!notes.length)return null
  notes.sort((a,b)=>a[0]-b[0])
  let nextHat=Infinity
  for(let i=notes.length-1;i>=0;i--){
    const n=notes[i]
    if(n[1]==='open')n[3]=Math.min(n[3],nextHat-n[0])
    if(n[1]==='closed'||n[1]==='open')nextHat=n[0]
  }
  swell.sort()
  const ref=Math.sqrt(swell[Math.floor(.91*swell.length)])
  const trim=Math.max(.53,Math.min(1.55,.224/(ref||1)))
  for(const n of notes)n[4]*=trim
  return {beat,notes,duration,record:true}
}
function recordSample(ac,name){
  const spec=patches[name],rate=24000
  const period=spec?Math.round(rate/hz(spec[0])):0
  // Wrap over a whole number of cycles, including each unison detuning and
  // vibrato. pitchRate compensates the rounded sample period on playback.
  const cycles=spec?Math.round(rate/period*1.08):0
  const intro=spec?period*Math.round(.295*rate/period):0
  const length=spec?intro+period*cycles:Math.ceil(rate*percussion[name][0])
  const buffer=ac?ac.createBuffer(1,length,rate):new AudioBuffer({length,sampleRate:rate,numberOfChannels:1})
  const v=buffer.getChannelData(0),sin=Math.sin,exp=Math.exp
  let seed=19754,hp=0,lp=0
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1)
  if(spec){
    // Smooth, continuous periodic sample. The attack and release envelopes
    // below happen in real seconds, not pitched sample time.
    for(let j=0;j<length;j++){
      const u=T*(j-intro)/(period*cycles),a=cycles*u
      const l=a+.113*sin(5*u)+.025*sin(7*u),st=sin(a+u),nd=sin(a-u)
      let x=0
      switch(name){
        case 'whistle':x=.89*sin(l)+.278*sin(2*l)+.082*sin(3*l)+.057*sin(5*l)+.066*nd;break
        case 'mouthHarp':
          x=.654*sin(l)+.148*sin(2*l+.2)+.289*sin(3*l+.9)+.195*sin(4*l+1.1)+
            .468*sin(5*l+.15)+.111*sin(6*l)+.069*sin(7*l)+.078*sin(8*l)
          break
        case 'upperHarp':
          x=.52*sin(l)+.237*sin(2*l+.6)+.678*sin(3*l-.34)+.084*sin(4*l)+.089*sin(5*l+.6)+.061*sin(7*l)
          break
        case 'flatpick':x=.73*sin(a)+.39*sin(2*a+.36)+.185*sin(3*a)+.068*sin(5*a)+.049*st;break
        case 'prism':x=.74*sin(l)+.296*sin(2*a+u)+.105*sin(3*l-.24)+.18*st+.084*sin(4*a-u);break
        case 'cornet':x=.78*sin(l)+.38*sin(2*l+.3)+.24*sin(3*l+.64)+.092*sin(4*l+.1)+.049*sin(6*l)+.097*st;break
        case 'reedbox':x=.78*sin(l)+.131*sin(2*a-u)+.267*sin(3*l)+.109*sin(5*l)+.072*sin(7*l)+.115*st;break
        case 'satin':x=.77*sin(l+.29*sin(2*l))+.24*sin(2*l+.3)+.155*st+.037*sin(4*l);break
        case 'air':x=.65*sin(a)+.121*st+.146*nd+.199*sin(2*a+.24)+.068*sin(3*a-u)+.059*sin(4*a+u);break
        case 'tines':x=.94*sin(a+.25*sin(2*a))+.114*sin(2*a)+.152*st+.059*sin(4*a+u);break
        case 'glassbar':x=.891*sin(a)+.136*sin(2*a)+.23*sin(4*a+u)+.066*sin(7*a);break
        case 'nylon':x=.81*sin(a)+.327*sin(2*a+.54)+.13*sin(3*a+.23)+.065*sin(4*a)+.064*sin(5*a);break
        case 'cedar':x=.81*sin(a)+.411*sin(2*a+.43)+.216*sin(3*a+.92)+.089*sin(4*a+.5)+.033*sin(6*a);break
        case 'sub':x=.91*sin(a)+.34*sin(2*a+.21)+.116*sin(3*a+.47)+.071*sin(4*a+.54);break
      }
      // The one-shot head of the sample gives each instrument its own
      // transient. It fades before the first loop point, so no pick or air
      // noise retriggers during a held note.
      if(j<intro){
        const t=j/rate
        hp+=.57*(random()-hp);lp+=.18*(hp-lp)
        const breath=hp-lp
        let strike=0
        switch(name){
          case 'flatpick':case 'nylon':{
            const bright=name==='flatpick'?1.45:1
            const click=.36*breath*exp(-87*t)
            const pick=.20*sin(3.004*a)+.151*sin(5.008*a+.3)+.144*sin(6.012*a)+.075*sin(10.038*a)
            strike=bright*(click+pick*exp(-18*t)+.102*sin(2*a)*exp(-8*t))
            break
          }
          case 'tines':strike=(.29*sin(a*2.003)+.233*sin(a*4.007)+.134*sin(a*5.009))*exp(-19*t)+.124*sin(a*3.5)*exp(-37*t);break
          case 'glassbar':strike=(.32*sin(a*3.978)+.194*sin(a*8.841)+.186*breath)*exp(-28*t);break
          case 'prism':strike=(.17*sin(a*5.003)+.095*sin(a*8.003))*exp(-16*t);break
          case 'mouthHarp':case 'upperHarp':strike=(.315*breath+.137*sin(3*a))*exp(-17*t);break
          case 'cornet':case 'whistle':case 'reedbox':strike=(.148*breath+.106*sin(4.002*a))*exp(-14*t);break
          case 'cedar':case 'sub':strike=(.19*sin(2*a)+.17*sin(5*a)+.089*sin(7*a)+.205*lp)*exp(-29*t);break
        }
        x+=strike*Math.min(1,(intro-j)/(rate*.044))
      }
      v[j]=.735*x
    }
  }else{
    // Damp the transients at both ends, including open hats cut by the next
    // closed stroke. All percussion is synthesized locally.
    for(let j=0;j<length;j++){
      const t=j/rate,n=random()
      hp+=.71*(n-hp);lp+=.16*(hp-lp)
      let x=0
      switch(name){
        case 'kick':
          x=(.93*sin(T*(54*t+1.17*(1-exp(-54*t))))+.16*sin(T*107*t))*exp(-11*t)+.145*(hp-lp)*exp(-160*t);break
        case 'snare':
          x=(.55*sin(T*(192*t+.36*(1-exp(-140*t))))+.24*sin(T*338*t))*exp(-29*t)+.731*(hp-lp)*exp(-19*t);break
        case 'rim':x=(.51*sin(T*391*t)+.42*sin(T*764*t)+.38*lp)*exp(-34*t);break
        case 'clap':
          x=(hp-lp)*(.73*exp(-14*t)+1.2*exp(-200*(t%.011))*exp(-t*58));break
        case 'closed':case 'open':case 'crash':
          x=((n-lp)*.46+(n-hp)*.53+.103*(sin(T*6773*t)+sin(T*5271*t)+sin(T*8089*t)))*
            exp(-(name==='closed'?55:name==='open'?14:5.4)*t);break
        case 'sand':x=(n-hp)*1.51*Math.min(1,t*105)*exp(-26*t);break
        case 'tom':x=(sin(T*(137*t+.64*(1-exp(-44*t))))+.26*sin(T*286*t))*exp(-12*t);break
        default:x=(sin(T*669*t)+.36*sin(T*1294*t)+.22*(hp-lp))*exp(-36*t)
      }
      v[j]=x*.9*Math.min(1,t*2240,(length-j)*.004)
    }
  }
  return {buffer,base:period?rate/period:1,loopStart:intro/rate}
}
function recordNote(ac,bank,out,note,when){
  const [,name,pitch,length,level,side]=note
  if(!bank.has(name))bank.set(name,recordSample(ac,name))
  const voice=patches[name],{buffer,base,loopStart}=bank.get(name)
  const src=ac.createBufferSource(),amp=ac.createGain(),panner=ac.createStereoPanner()
  const rate=voice?hz(pitch)/base:2**(pitch/12)
  src.buffer=buffer;src.playbackRate.value=rate
  if(voice){src.loop=true;src.loopStart=loopStart;src.loopEnd=buffer.duration}
  panner.pan.value=side
  const a=amp.gain
  let end=when+buffer.duration/rate
  if(voice){
    const [,attack,decay,sustain,release]=voice
    const peak=when+Math.min(length*.4,attack),gate=when+Math.max(.022,length)
    a.setValueAtTime(0,when)
    a.linearRampToValueAtTime(level,peak)
    a.setTargetAtTime(level*sustain,peak,decay)
    a.setTargetAtTime(0,gate,release/5.8)
    // A tiny upward scoop on wind attacks or a picked-string snap.
    const cents=name==='cornet'?-23:name==='whistle'?-14:name==='nylon'?12:name==='cedar'?21:0
    if(name==='mouthHarp'||name==='upperHarp'){
      // A reed bends up on the attack. Let a held call droop a little as
      // the player runs out of breath, with a different shape each phrase.
      const bias=Math.sin(note[0]*7.42),span=Math.min(length,.33)
      src.detune.setValueAtTime(-58+bias*31,when)
      src.detune.linearRampToValueAtTime(5,when+span*.26)
      src.detune.linearRampToValueAtTime(0,when+span*.47)
      if(length>.22){
        src.detune.setValueAtTime(0,gate-.105)
        src.detune.linearRampToValueAtTime(-29+bias*31,gate)
      }
    }else if(cents){
      src.detune.setValueAtTime(cents,when)
      src.detune.setTargetAtTime(0,when,.018)
    }
    end=gate+release
  }else{
    a.value=level
    if(name==='open'&&length<buffer.duration/rate){
      a.setTargetAtTime(0,when+length,.006)
      end=when+length+.045
    }
  }
  src.connect(amp).connect(panner).connect(out)
  src.start(when);src.stop(end)
  return [src,end]
}

export function createMusic(records=[]){
  let ac,bus,fx,amb,mix,level=1,muted=false,paused=false,wanted='town',stream=null
  const library=new Map(),bank=new Map()
  for(const [i,r] of records.entries()){
    if(!r||typeof r.id!=='string'||!r.id||r.id==='silent'||r.id in listing||
       !(r.bpm>0&&r.beats>0)||!Number.isFinite(r.bpm+r.beats)||
       r.beats*60/r.bpm<.1||r.beats*60/r.bpm>3600||!Array.isArray(r.notes))continue
    library.set(r.id,[r,i])
  }
  const samples=new Map(), scores=new Map(), context=()=>window.AudioContext||window.webkitAudioContext
  // Bake one short instrument per idle frame as the player looks around.
  // A click before warmup simply synthesizes the missing voices on demand.
  if(typeof window!=='undefined' && window.requestIdleCallback && window.AudioBuffer){
    const queue=['bass','ocarina','guitar','bow','vibe','marimba','reed','thud','shake','tap','brush','rose','banjo','log','pipe','pip','sing','glass','clay','rush']
    const extra=library.size?[...Object.keys(patches),...Object.keys(percussion)]:[]
    function warm(deadline){
      if(deadline.timeRemaining()>=4) {
        const id=queue.shift()
        if(id&&!samples.has(id)){
          try{samples.set(id,sample(ac,id))}catch{return}
        }else if(!id&&extra.length){
          const name=extra.shift()
          try{if(!bank.has(name))bank.set(name,recordSample(ac,name))}catch{return}
        }
      }
      if(queue.length||extra.length)window.requestIdleCallback(warm)
    }
    window.requestIdleCallback(warm)
  }
  function volume(){
    if(!ac)return
    bus.gain.setTargetAtTime(muted||paused?0:1,ac.currentTime,.013)
  }
  function setup(){
    const C=context()
    if(!C)return
    ac=new C()
    bus=ac.createGain()
    mix=ac.createGain();mix.gain.value=level;mix.connect(bus)
    fx=ac.createGain();fx.connect(bus)
    const comp=ac.createDynamicsCompressor()
    comp.threshold.value=-11;comp.knee.value=12;comp.ratio.value=4
    comp.attack.value=.008;comp.release.value=.175
    bus.connect(comp).connect(ac.destination)
    // Short asymmetrical echo in the tunnel, softened like a timber room.
    amb=ac.createGain()
    for(const side of [-1,1]){
      const d=ac.createDelay(1),filter=ac.createBiquadFilter(),feed=ac.createGain(),pan=ac.createStereoPanner()
      d.delayTime.value=side<0 ? .164:.231
      filter.frequency.value=2700
      pan.pan.value=side*.53
      feed.gain.value=.197
      amb.connect(d).connect(filter).connect(feed)
      feed.connect(d);feed.connect(pan).connect(mix)
    }
    volume()
  }
  function play(s,a,when){
    if(s.score?.record){
      const [src,end]=recordNote(ac,bank,s.out,a,when)
      // Keep a long pad from rendering silently after a rapid station switch.
      s.playing.set(src,end)
      src.onended=()=>s.playing.delete(src)
      return
    }
    const [,kind,key,length,vol,side]=a
    if(!samples.has(kind))samples.set(kind,sample(ac,kind))
    const src=ac.createBufferSource(),g=ac.createGain(),pan=ac.createStereoPanner()
    src.buffer=samples.get(kind)
    const rate=2**((key-voices[kind][0])/12)
    src.playbackRate.value=rate
    const wind=kind==='bow'||kind==='ocarina'||kind==='sing'||kind==='reed'||kind==='pipe'||kind==='pip'
    const gate=Math.min(length*(wind ? .93:1),src.buffer.duration/rate-.005)
    const end=when+gate,tail=wind ? .102:kind==='bass' ? .109:.199
    const gain=vol*(wind ? .94:1)
    g.gain.setValueAtTime(gain,when)
    g.gain.setTargetAtTime(.00001,end,tail*.17)
    pan.pan.value=side
    src.connect(g).connect(pan).connect(s.out)
    src.start(when)
    src.stop(end+tail)
  }
  function advance(){
    if(!stream||paused||!ac||ac.state!=='running')return
    const s=stream, now=ac.currentTime
    if(now-s.start>s.score.duration){
      s.start+=s.score.duration*Math.floor((now-s.start)/s.score.duration)
      s.index=0
    }
    while(true){
      const note=s.score.notes[s.index],t=s.start+note[0]
      if(t>now+.42)return
      if(t>=now-.05&&!muted)play(s,note,Math.max(now+.002,t))
      s.index++
      if(s.index===s.score.notes.length){s.start+=s.score.duration;s.index=0}
    }
  }
  function mixLevel(){
    if(ac)mix.gain.setTargetAtTime(wanted==='silent' ? 0 : level,ac.currentTime,wanted==='silent' ? .027 : .056)
  }
  function position(){
    const score=stream?.score
    const dur=score?.duration||0,step=score?.beat||0
    const elapsed=stream?Math.max(0,ac.currentTime-stream.origin-Math.min(.14,ac.outputLatency||.03)):0
    const rec=library.get(wanted)?.[0]
    return {
      id:wanted,
      playing:!!stream&&!muted&&!paused&&ac.state==='running'&&level>0,
      beat:step?(elapsed%dur)/step:0,
      beats:rec?.beats||(step?dur/step:0),
      bpm:rec?.bpm||(step?60/step:0)
    }
  }
  function change(){
    if(!ac||(stream?.name||'silent')===wanted)return
    mixLevel()
    let time=ac.currentTime
    if(stream){
      let old=stream
      old.out.gain.cancelScheduledValues(time)
      const fade=old.score.record||library.has(wanted) ? .084 : .175
      old.out.gain.setTargetAtTime(0,time,fade)
      clearInterval(old.id)
      if(old.playing)for(const [src,end] of old.playing){
        if(end>time+fade*6)src.stop(time+fade*6)
      }
      setTimeout(()=>old.out.disconnect(),1300)
      stream=null
    }
    if(wanted==='silent')return
    if(!scores.has(wanted)){
      const record=library.get(wanted)
      const score=record?recordScore(...record):arrange(wanted)
      if(!score){wanted='silent';mixLevel();return}
      scores.set(wanted,score)
    }
    const score=scores.get(wanted)
    const out=ac.createGain()
    out.connect(mix);out.connect(amb)
    out.gain.value=0
    out.gain.setTargetAtTime(1,time,score.record ? .042 : .198)
    stream={name:wanted,out,score,playing:score.record?new Map():null,start:time+.065,origin:time+.065,index:0,id:setInterval(advance,100)}
    advance()
  }
  function unlock(){
    if(!ac){
      try{setup()}catch{ac=null;return}
    }
    if(!ac||paused)return
    if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().then(advance).catch(()=>{})
    change()
  }
  function tone(freq,duration=.1,type='sine',volume=.08,endFreq=freq,delay=0){
    if(!ac||paused||muted||!Number.isFinite(freq+endFreq+duration+delay+volume))return
    const o=ac.createOscillator(),g=ac.createGain(),start=ac.currentTime+Math.max(0,delay),end=start+Math.max(.014,duration)
    o.type=['triangle','square','sawtooth','sine'].includes(type)?type:'sine'
    o.frequency.setValueAtTime(Math.max(15,freq),start)
    o.frequency.exponentialRampToValueAtTime(Math.max(15,endFreq),end)
    g.gain.setValueAtTime(.00001,start)
    g.gain.exponentialRampToValueAtTime(Math.max(.00001,Math.min(.35,volume)),start+.006)
    g.gain.exponentialRampToValueAtTime(.00001,end)
    o.connect(g).connect(fx);o.start(start);o.stop(end+.002)
  }
  // A group of sootlings can land on the same frame. Keep a single clear
  // signal for each event and leave the short gameplay cues out of the reverb.
  const nextCue=new Map()
  function vale(id,position=0){
    if(!ac||paused||muted)return
    const now=ac.currentTime+.003, side=Number.isFinite(position)?Math.max(-1,Math.min(1,position))*.51:0
    if(now<(nextCue.get(id)||0))return
    nextCue.set(id,now+(id==='warning'?.235:id==='win'||id==='boss'?1:.063))
    const note=(t,voice,p,g,d=.25,pan=side)=>play({out:fx},[0,voice,p,d,g,pan],now+t)
    if(id==='pulse'){
      note(0,'clay',-4,.073)
      note(.015,'rush',6,.024)
      note(.025,'vibe',62,.042,.147)
      tone(245,.36,'sine',.07,52)
    }else if(id==='hit'){
      note(.014,'tap',-3,.092,.102)
      note(.027,'marimba',67,.078,.112)
    }else if(id==='surge'){
      note(0,'thud',-1,.137,.32)
      note(.013,'rush',-1,.058,.25)
      for(const [j,k] of [55,58,62,67].entries())note(.036*j,'marimba',k,.082,.26)
    }else if(id==='dodge'){
      note(0,'rush',2,.094,.24,-side)
      note(.037,'rush',9,.061,.18,side)
      tone(221,.29,'sine',.046,456)
    }else if(id==='perfect'){
      note(0,'glass',77,.135)
      note(.06,'glass',82,.121)
      note(.12,'vibe',86,.095,.38)
    }else if(id==='hurt'){
      note(0,'brush',-3,.124)
      note(.029,'clay',-7,.106)
      tone(320,.53,'triangle',.112,68)
      tone(195,.49,'triangle',.106,61,.066)
    }else if(id==='pop'){
      tone(352,.19,'sine',.078,913)
      note(.037,'marimba',74,.092)
      note(.061,'rush',10,.082)
    }else if(id==='warning'){
      note(0,'marimba',69,.153,.105)
      note(.094,'marimba',72,.149,.16)
    }else if(id==='clear'){
      for(const [j,k] of [67,74,79,86].entries())note(.092*j,'glass',k,.111-.013*j,.53,-.33+j*.22)
    }else if(id==='boss'){
      note(0,'thud',-3,.165,.37)
      note(.022,'glass',43,.105,.92)
      note(.08,'bow',50,.088,.83)
      note(.13,'bow',55,.071,.75)
      for(let j=0;j<3;j++)note(.31+j*.102,'clay',7-j*5,.102)
    }else if(id==='win'){
      if(stream?.name==='vale'){
        const gain=stream.out.gain
        gain.setTargetAtTime(.38,now,.067)
        gain.setTargetAtTime(1,now+1.16,.34)
      }
      note(0,'bass',43,.135,.83)
      for(const [j,k] of [55,58,62,67,74,79].entries()){
        note(.085*j,'glass',k,.113,.84,-.38+j*.13)
        if(j>1)note(.085*j,'ocarina',k-12,.076,.88)
      }
    }
  }
  function suspend(v){
    paused=!!v
    if(!ac)return
    volume()
    if(paused)ac.suspend().catch(()=>{})
    else {ac.resume().then(advance).catch(()=>{});change()}
  }
  return {
    tone,unlock,suspend,
    vale,position,
    // A scene can play its own instruments on the existing effects bus.
    effectVoice(render){
      if(ac&&fx&&!paused&&!muted)render(ac,fx)
    },
    duck(v=1){
      level=Number.isFinite(v)?Math.min(1,Math.max(0,v)):1
      mixLevel()
    },
    // Each performance has one clock. Follow the audible beat across slow frames.
    liveTime(name='live'){
      if(stream?.name!==name||ac.state!=='running')return null
      return ac.currentTime-stream.origin-Math.min(.14,ac.outputLatency||.03)
    },
    sing(key,length){
      if(stream?.name!=='live'||paused||muted)return
      play(stream,[0,'sing',key,Math.max(.19,Math.min(.41,length)),.18,0],ac.currentTime+.002)
    },
    tune(name){wanted=library.has(name)||Object.prototype.hasOwnProperty.call(listing,name)?name:'silent';change()},
    mute(v){muted=!!v;volume()}
  }
}
