"""Render the arrangements in Chromium, then exercise live browser playback.
Requires Python playwright. Set SECONDS_PER_TRACK=67 to include all
loop boundaries or SAVE_WAV=1 to keep local test recordings (requires numpy and scipy).
Run with "vale-fx" for a separate cue test. To mix a gameplay capture over
the score, pass "vale" and set VALE_CUES to a JSON file containing a list
of [time in seconds, cue name, optional horizontal position] events.
The mixed file is named music-vale-mix.wav.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,base64,sys,json
if os.getenv('SAVE_WAV'):
 import numpy as np
 from scipy.io.wavfile import write
D=Path(__file__).resolve().parent
seconds=float(os.getenv('SECONDS_PER_TRACK','16'))
src=(D.parent/'src/music.js').read_text().replace('export function ', 'function ')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('BROWSER','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 g=b.new_page()
 errors=[]
 g.on('pageerror',lambda e:errors.append(str(e)))
 g.on('console',lambda m:print(m.text[:320]))
 g.evaluate("()=>{"+src.replace('ac=new C()','ac=window.__mock').replace('    tone,unlock,suspend,','    tone,unlock,suspend, snapshot(){return stream}, play,')+"""
window.__test=async (name,seconds,save,events)=>{
 const fxOnly=name==='vale-fx'
 const cues=['pulse','hit','surge','dodge','perfect','hurt','pop','warning','boss','clear','win']
 const burstAt=1.1+cues.length*1.4, muteAt=burstAt+.8
 if(fxOnly){
  seconds=muteAt+.9
  events=cues.map((id,j)=>[.85+j*1.4,id,j/4-.9])
 }
 let rate=24000,ac=window.__mock=new OfflineAudioContext(2,Math.floor(seconds*rate),rate)
 let m=createMusic();m.tune(fxOnly?'vale':name);m.unlock()
 let stream=m.snapshot();clearInterval(stream.id)
 let {duration,notes}=stream.score
 const t=performance.now()
 let count=0
 for(let launch=0;!fxOnly&&launch<seconds;launch+=duration){
  for(let note of notes){if(note[0]+launch>=seconds)break;
    m.play(stream,note,launch+note[0]);count++
  }
 }
 const wall=performance.now()-t
 // OfflineAudioContext suspends once per render quantum. Collect simultaneous
 // events before resuming, just as a frame in the game can affect several foes.
 const batches=new Map()
 const schedule=(at,id,x=0)=>{
   if(!Number.isFinite(at)||!cues.includes(id))throw Error('Invalid cue '+id+' at '+at)
   if(at<0||at>=seconds)return
   const quantum=Math.floor(at*rate/128)
   if(!batches.has(quantum))batches.set(quantum,[])
   batches.get(quantum).push([id,x])
 }
 for(const event of events)schedule(...event)
 if(fxOnly){
   for(let i=0;i<32;i++)schedule(burstAt,'pulse',-.9)
   for(const id of cues)schedule(muteAt,id)
 }
 const pending=[...batches].map(async ([q,hits])=>{
   await ac.suspend((q*128+.001)/rate)
   if(fxOnly&&ac.currentTime>muteAt-.1)m.mute(true)
   for(const [id,x] of hits)m.vale(id,x)
   await ac.resume()
 })
 const buf=await ac.startRendering()
 await Promise.all(pending)
 if(fxOnly){
   const peak=t=>{
     const start=Math.floor(t*rate)
     return Math.max(...buf.getChannelData(0).subarray(start,start+Math.floor(.48*rate)).map(Math.abs))
   }
   const levels=events.map(([at])=>peak(at))
   if(levels.some(v=>!(v>.015&&v<.5)))throw Error('Cue levels '+levels)
   if(Math.abs(peak(burstAt)-levels[0])>.001)throw Error('Duplicate cues stacked, first '+levels[0]+' vs burst '+peak(burstAt))
   if(peak(muteAt)>.00001)throw Error('Muted cues produced sound')
 }
 let arr = new Int16Array(save?2*buf.length:0),sq=0,peak=0
 for(let c=0;c<2;c++){
  let v=buf.getChannelData(c)
  for(let i=0;i<v.length;i++){
   if(save)arr[2*i+c]=Math.round(v[i]*32767)
   sq+=v[i]*v[i]
   peak=Math.max(peak,Math.abs(v[i]))
  }
 }
 const data=new Uint8Array(arr.buffer)
 let bytes=''
 for(let i=0;i<data.length;i+=16384)bytes+=String.fromCharCode(...data.subarray(i,i+16384))
 return {count,notes:notes.length,duration,wall,peak:20*Math.log10(peak),rms:10*Math.log10(sq/(2*buf.length)),data:btoa(bytes)}
}
}""")
 for nm in sys.argv[1:] or ['town','lake','mine','race','home','arcade','coast','night','live','vale','vale-fx']:
  mix=nm=='vale' and os.getenv('VALE_CUES')
  events=json.loads(Path(mix).read_text()) if mix else []
  q=g.evaluate("args=>__test(...args)",[nm,seconds,bool(os.getenv('SAVE_WAV')),events])
  data=q.pop('data')
  print(nm,q,flush=True)
  assert q['notes']>120 and 25<q['duration']<64,nm
  assert (-43 if nm=='vale-fx' else -38)<q['rms']<-19 and -22<q['peak']<-1,nm
  if os.getenv('SAVE_WAV'):
   pcm=np.frombuffer(base64.b64decode(data),dtype='<i2').reshape((-1,2))
   write(D/f'music-{nm}{"-mix" if mix else ""}.wav',24000,pcm)
 assert not errors,errors
 if not sys.argv[1:]:
  g.evaluate("()=>{"+src.replace("if(!samples.has(kind))samples.set(kind,sample(ac,kind))","if(!samples.has(kind)){let st=performance.now();samples.set(kind,sample(ac,kind));console.log([kind,performance.now()-st].join(':'))}").replace("ac=new C()", "ac=window.__ac=new C()")+"""
   window.__music=createMusic()
   }""")
  g.wait_for_timeout(450)
  g.evaluate("()=>{window.s=[performance.now()];__music.tune('town');__music.unlock();window.s.push(performance.now())}")
  for song in ['town','lake','coast','mine','race','arcade','night','home','vale','silent','town']:
   g.evaluate("n=>{__music.tune(n);__music.tone(440,.075,'triangle',.06,622,.01)}",song)
   if song=='vale':g.evaluate("()=>{__music.vale('pulse');__music.vale('warning');__music.vale('perfect')}")
   g.wait_for_timeout(210)
  g.evaluate('()=>{__music.mute(true);__music.suspend(true)}')
  g.wait_for_timeout(160); assert g.evaluate('__ac.state')=='suspended'
  g.evaluate('()=>{__music.suspend(false);__music.mute(false)}')
  g.wait_for_timeout(160); assert g.evaluate('__ac.state')=='running'
  print('unlock ms',g.evaluate('window.s[1]-window.s[0]'))
  assert not errors,errors
 b.close()
