import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import numpy as np,base64
from scipy.io.wavfile import write
s=Path('src/music.js').read_text().replace('export function ', 'function ').replace('ac=new C()', 'ac=window.mock')
b=Path('src/bellSound.js').read_text().replace("export function ","function ")
with sync_playwright() as p:
 br=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 t=br.new_page()
 t.evaluate("()=>{"+s+';{'+b+"""
 window.run=async()=>{
 const ac=window.mock=new OfflineAudioContext(2,24000*24,24000)
 const m=createMusic([]);m.tune('silent');m.unlock()
 const lake=bellSound({music:m})
 const channel=[]
 let now=0
 const at=(f,a)=>{ac.suspend(f).then(()=>{a();ac.resume()})}
 lake.greet()
 const strikes={25:0,31:1,37:2,43:3,54:3,58:1,62:2,80:1,85:0,90:3,95:2,206:3}
 for(let i=1;i<236;i++){
  at(i*.1,()=>{
   if(i in strikes)lake.strike(strikes[i])
   if(i===47||i===65||i===99)lake.solved(i===47?1:i===65?2:3)
   if(i===107)lake.breach()
   if(i===161)m.mute(true)
   if(i===175)m.mute(false)
   if(i===204)lake.leave()
   lake.tick(.1,i>103?1:0)
  })
 }
 const a=await ac.startRendering()
 const x=a.getChannelData(0),y=a.getChannelData(1)
 const out=new Int16Array(x.length*2)
 for(let i=0;i<x.length;i++){out[i*2]=x[i]*32767;out[i*2+1]=y[i]*32767}
 window.block=n=>btoa(String.fromCharCode(...new Uint8Array(out.buffer).slice(n,n+24000)))
 return out.buffer.byteLength
 }
 }}""")
 a=t.evaluate("run()")
 x=np.frombuffer(b''.join(base64.b64decode(t.evaluate("block",n)) for n in range(0,a,24000)),dtype='<i2').reshape(-1,2)
 write('qa/bellwater-check.wav',24000,x)
 q=x.astype(float)/32767
 for start,end in [(0,2.5),(2.5,4.6),(4.6,6.5),(6.5,10.6),(10.7,16),(16.5,17.46),(18,20),(21,24)]:
  p=q[int(start*24000):int(end*24000)]
  peak=np.max(np.abs(p)); rms=np.sqrt(np.mean(p*p))
  print(start,end, 'RMS %.1f peak %.1f'%(20*np.log10(rms+1e-8),20*np.log10(peak+1e-8)))
  if start in [16.5,21]:assert peak<.0001
  else:assert rms>.001 and peak<.9
 for i in range(4):
  n=24000*(2.5+i*.6);x=q[int(n):int(n+12000)].mean(axis=1)
  f=np.argmax(np.abs(np.fft.rfft(x*np.hanning(12000))))*2
  print("bell",i,f)
  assert abs(f-[293.66,369.99,440,587.33][i])<3
 br.close()
