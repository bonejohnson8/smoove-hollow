"""Smoove Hollow • Grand Tour. 54-second mix using the release instruments.

Run python qa/tourMix.py after installing Chromium/Playwright, NumPy, SciPy
and FFmpeg. All notes are synthesized locally by the game. Inter-track air,
sub hits and noise accents are generated below. CHROME_BIN overrides Chromium.
"""
from pathlib import Path
import base64, os, json, subprocess, re
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter,sosfilt,resample_poly
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
src=here.parent/'src'
rate=48000
length=54
count=rate*length
output=here/'tourMix.wav'
rng=np.random.default_rng(57436)
def ix(t):return round(t*rate)
def fade(t,start,end):
 return .5-.5*np.cos(np.pi*np.clip((t-start)/(end-start),0,1))
def filt(x,lo,hi):
 return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=rate,output='sos'),x,axis=0)

# The game's scheduling callback is replaced with a finite offline cue sheet.
# In particular, use the same record sample bank, voice panning, buses and
# chamber delays as on the playable route. Lead-in is trimmed after rendering.
render=r"""
window.bounce=async ([name,beat,nbeats,tail])=>{
 const records=window.catalog
 const rate=48000
 const start=beat*60/(records.find(d=>d.id===name)?.bpm??87)
 const lead=Math.min(start,3.6)
 const seconds=nbeats*60/(records.find(d=>d.id===name)?.bpm??87)
 const trim=Math.round(lead*rate)
 const ac=window.offline=new OfflineAudioContext(2,trim+Math.round((seconds+tail)*rate),rate)
 const m=createMusic(records)
 m.tune(name);m.unlock()
 const s=m.snapshot()
 clearInterval(s.id)
 let played=0
 for(const q of s.score.notes){
   const time=q[0]-start
   if(time< -lead||time>=seconds-.00001)continue
   m.play(s,q,lead+time);played++
 }
 // The last radio chord resolves to A flat. Double it in the timbres that
 // opened the film so the cadence sounds like coming home.
 function accent(t,kind,pitch,gate,vol,pan=0){
  m.play({out:s.out},[0,kind,pitch,gate,vol,pan],lead+t)
 }
 if(name==='town'){
  // The alley and cutting-room chimes. The sound-effect bus remains
  // independent of the record's room echo and gain envelope.
  for(const [j,q] of [523,659,784].entries())m.tone(q,.18,'sine',.059,q,2.8+j*.078)
  for(let j=0;j<4;j++){
   let t=5.56+j*38/60
   m.tone(j==2?230:123,.137,'triangle',.145,52,t)
   m.tone(660,.134,'sine',.068,230,t+.013)
  }
  for(const [j,q] of [74,78,81,86].entries())accent(10.18+j*.096,'glass',q,.43,.079,.33-j*.19)
 }
 if(name==='disc5'){
  const b=60/140
  for(const [i,key] of [37,37,37,37,29,29,39,39,32,32,29,39,32].entries()){
   if(i<8)continue
   let at=i*b*4
   accent(at,'bass',key,1.2,.118)
   if(i<12)accent(at+2*b,'bass',key+12,.42,.053)
  }
  const end=52-29.75
  // Let the actual Bellwater lake voices answer the transposed band.
  // The watchman's phrase and call follow the record's F-minor bridge.
  const lake=bellSound({music:m})
  lake.trailer()
  for(let i=0;i<8;i++){
   const time=lead+41.7+i*.6-29.75
   accent(41.7+i*.6-29.75,'tap',0,.15,.106,.19*(-1)**i)
   const q=[75,77,80,82,80,77,80,84][i]
   m.tone(hz(q),.135,'sine',.039,hz(q),time)
  }
  for(const [j,key] of [44,51,56,60,63,68,75,80].entries()){
   accent(end+.026*j,'glass',key,1.32,j<6?.064:.04,(j%3-1)*.4)
   if(j>1&&j<6)accent(end+.012*j,'bow',key,.99,.037,(j%2-.5)*.44)
  }
  accent(end,'bass',32,1.25,.165)
  accent(end,'thud',0,.32,.153)
  accent(end+.043,'reed',68,.65,.083,-.12)
 }
 if(name==='disc7'){
  for(const [j,t] of [14.61,15.47,15.86,16.89,17.57].entries()){
   const pitch=[67,71,74,76,79][j],time=lead+t-11
   const f=hz(pitch)
   m.tone(f,.153,'triangle',.071,f*1.007,time)
   m.tone(f*2,.114,'sine',.021,f*2,time+.043)
   m.tone(218,.067,'triangle',.063,70,time-.13)
  }
  for(const [j,note] of [64,67,71,74,79].entries()){
   accent(25.62+j*.4-11,'glass',note,.39,.103,.32*(-1)**j)
  }
  const b=60/102.44
  for(let i=0;i<32;i+=2){
   const note=[43,43,40,38,40,43,40,43][Math.floor(i/4)]
   if(i<16||i>=28)accent(i*b,'bass',note,.66,.078)
  }
 }
 const a=await ac.startRendering()
 const base=a.getChannelData(0),right=a.getChannelData(1)
 const data=new Float32Array((base.length-trim)*2)
 for(let i=trim;i<base.length;i++){ data[(i-trim)*2]=base[i];data[(i-trim)*2+1]=right[i] }
 window.buf=new Uint8Array(data.buffer)
 window.pull=at=>{
  let s='',end=Math.min(at+220000,buf.length)
  for(let j=at;j<end;j+=25000)s+=String.fromCharCode(...buf.subarray(j,Math.min(end,j+25000)))
  return btoa(s)
 }
 return [buf.length,played]
}
"""
def sources():
 music=(src/'music.js').read_text().replace('export function ','function ').replace('ac=new C()','ac=window.offline')
 music=music.replace('    tone,unlock,suspend,','    snapshot:()=>stream,play,tone,unlock,suspend,')
 music=music.replace('function advance(){','function advance(){return;')
 assert 'snapshot:()=>stream' in music and 'advance(){return;' in music
 water=(src/'bellSound.js').read_text().replace('export function ', 'function ')
 water=water.replace('return {strike,greet,solved,breach,tick,leave}', '''return {trailer(){
  route(ctx.music.audio,ctx.music.output)
  const start=3.6-29.75
  for(const [j,n] of [65,72,68,72,77].entries())peal(start+33.81+j*.537,n,.068,.35*(j%2?1:-1))
  call(start+36.25,53,.091,true)
  call(start+38.29,60,.049)
 }}''')
 music+='\n{'+water+';window.bellSound=bellSound}\n'
 music=music.replace('snapshot:()=>stream','get audio(){return ac},get output(){return fx},snapshot:()=>stream')
 with sync_playwright() as pw:
  exe=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None)
  browser=pw.chromium.launch(executable_path=exe,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  page=browser.new_page()
  page.evaluate('data=>{window.catalog=data}',json.loads((src/'records.json').read_text()))
  page.evaluate('()=>{'+music+render+'}')
  for spec in [('town',0,16,.85),('disc7',48,32,.68),('disc5',192,52,2.1)]:
   n,notes=page.evaluate('bounce',spec)
   data=np.frombuffer(b''.join(base64.b64decode(page.evaluate('pull',i)) for i in range(0,n,220000)),dtype='<f4').reshape(-1,2)
   print(spec[0],notes,'notes',len(data)/rate,'s',np.max(abs(data)),flush=True)
   assert np.isfinite(data).all() and np.max(abs(data))>.01
   yield data
  browser.close()

music=np.zeros((count,2),dtype=np.float32)
fx=np.zeros_like(music)
def place(track,start,end,attack,release,level):
 n=ix(end)-ix(start)
 t=np.arange(n)/rate
 x=track[:n].copy()
 x*=level/np.sqrt(np.mean(x*x))
 env=np.sqrt(fade(t,0,attack)*(1-fade(t,t[-1]-release,t[-1])))
 music[ix(start):ix(end)]+=x*env[:,None]

one,two,three=sources()
place(one,0,11.43,.012,.67,.106)
place(two,11,29.98,.12,.69,.115)
place(three,29.75,54,.093,.50,.129)

def throw(at,x,pan=0):
 i=ix(at)
 n=min(len(x),count-i)
 fx[i:i+n]+=x[:n,None]*np.sqrt([1-pan,1+pan])
def noise(d,lo,hi):
 u=np.arange(ix(d))/rate
 x=filt(rng.standard_normal(len(u)),lo,hi)
 return u,x/np.sqrt(np.mean(x*x))
def wind(at,d,lo,hi,level,pan=0):
 u,x=noise(d,lo,hi)
 throw(at,x*level*np.sin(np.pi*u/d)**2,pan)
def boom(at,level,pan=0):
 u,x=noise(1.22,45,235)
 x=.078*x*np.exp(-u*12)+.164*np.sin(2*np.pi*(54*u+2.88*(1-np.exp(-u*33))))*np.exp(-u*7.4)
 throw(at,x*fade(u,0,.004)*level,pan)
def burst(at,pan,level):
 boom(at,level,pan)
 for j in range(23):
  u,x=noise(.13,2250,11000)
  throw(at+.8*rng.random()**1.52,x*level*.029*np.exp(-u*52)*fade(u,0,.0008),rng.uniform(-.8,.8))
def splash(at,pan):
 wind(at-.04,.34,590,5600,.027,pan);wind(at-.08,.54,220,1610,.032,-pan)
 for _ in range(18):
  u,x=noise(.09,1350,6600)
  throw(at+.4*rng.random(),x*fade(u,0,.0012)*np.exp(-u*67)*.019,rng.uniform(-.65,.65))
def lift(at,secs,level):
 # Soft riser settles into next downbeat. Vary cutoffs between channels.
 for side in (-1,1):
  u,x=noise(secs,280,4900+side*2000)
  throw(at-secs,x*(u/secs)**2*(1-fade(u,secs-.035,secs))*level,side*.91)

# Let individual picture accents take the foreground for a fraction of a bar.
wind(2.72,.25,700,4600,.013,-.38)
for i in range(4):
 at=5.56+i*38/60
 u,x=noise(.23,620,5800)
 throw(at,x*.067*np.exp(-u*43)*fade(u,0,.0006),.16*(-1)**i)
splash(8.12,.38);splash(10.08,-.36)
lift(11,.48,.022);boom(11,.65)
for side in (-1,1):
 u,x=noise(3.53,105,1280)
 throw(10.94,x*.011*(.69+.28*np.sin(u*9))*(1-fade(u,2.9,3.53))*fade(u,0,.43),side*.78)
wind(14.34,.47,380,5400,.014)
lift(18,.54,.017)
wind(17.81,.67,110,2600,.026,-.3)
for side in (-1,1):
 u,x=noise(4.7,96,1863)
 throw(17.8,x*.016*(.64+.27*np.sin(u*3+side))*fade(u,0,.56)*(1-fade(u,3.3,4.7)),side*.85)
wind(22.41,.21,720,6900,.032)
for i in range(3):
 wind(22.7+i*.87,.097,1190,7400,.013,.25*(-1)**i)
lift(29.75,1.1,.038)
burst(29.75,-.26,1.26);burst(29.87,.4,.8);burst(31.47,-.3,.79)
wind(33.54,.61,320,2150,.024,-.37)
splash(36.23,-.42);splash(36.36,.52);boom(36.3,.82)
for i in range(8):
 for delay in [0,.012,.018]:
  u,x=noise(.19,900,6100)
  throw(41.7+i*.6+delay,x*.039*np.exp(-u*39)*fade(u,0,.001),rng.uniform(-.5,.5))
burst(46.38,.1,.77)
wind(46.94,1.03,120,1600,.022)
lift(52,1.48,.031)
burst(52,-.25,1.02)
t=np.arange(count)/rate
music*=np.interp(t,[0,5.48,5.57,7.52,9,10.4,10.96,11.05,14,18,21,25,28.7,29.68,29.78,33.55,34,35.8,36.2,37.7,39.8,40.1,46.4,47.1,51,51.83,52.06,54],
                  [1,1,.93,.93,1,1,.89,1,1,1.05,1.04,1,1.03,.68,1.06,1,.89,.89,.82,.82,1,1,1.06,1.03,1,.77,.645,.75])[:,None]
# A linked-channel limiter with ahead-of-peak smoothing keeps the transients.
mix=music+fx
mix*=fade(t,0,.008)[:,None]*(1-fade(t,53.59,54))[:,None]
def measure(x):
 proc=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True)
 report=proc.stderr.decode().split('Summary:')[-1]
 return float(re.search(r'I:\s*(-?\d+\.\d+) LUFS',report).group(1)),float(re.search(r'Peak:\s*(-?\d+\.\d+) dBFS',report).group(1))

def master(x):
 loud,_=measure(x)
 y=x*10**((-15.8-loud)/20)
 peaks=maximum_filter1d(abs(y).max(axis=1),ix(.026))
 y*=uniform_filter1d(np.minimum(1,.830/np.maximum(.0001,peaks)),ix(.020))[:,None]
 peak=np.max(abs(resample_poly(y,3,1,axis=0)))
 if peak>.856:y*=.856/peak
 return y
mix=master(mix)
loud,peak=measure(mix)
print('Integrated',loud,'LUFS, true peak',peak,'dBTP')
assert mix.shape==(54*48000,2) and -17<=loud<=-15 and peak<=-1
wavfile.write(output,rate,np.round(mix*32767).astype('<i2'))
print('Saved',output.name,flush=True)
