"""Sync the instrument voices to recorded gameplay events at 20 fps."""
from boot import *
import numpy as np,base64,json,subprocess
from scipy.io.wavfile import write
out=Path('qa/bellframes')
data=json.loads((out/'track.json').read_text())
s=Path('src/music.js').read_text().replace('export function ', 'function ').replace('ac=new C()', 'ac=window.mock')
b=Path('src/bellSound.js').read_text().replace('export function ','function ')
with sync_playwright() as p:
 br=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 t=br.new_page()
 t.evaluate("()=>{"+s+';{'+b+"""
 window.run=async({events,frames})=>{
 const ac=window.mock=new OfflineAudioContext(2,2400*frames,48000)
 const m=createMusic([]);m.tune('silent');m.unlock()
 const lake=bellSound({music:m})
 let lakeAt=events.find(e=>e[1]==='greet')[0],breach=events.find(e=>e[1]==='breach')[0]
 for(let frame=1;frame<frames;frame++){
  ac.suspend(frame/20).then(()=>{
   for(const [f,name,...args] of events){
    if(f===frame){if(name==='tone')m.tone(...args);else lake[name](...args)}
   }
   if(frame>=lakeAt)lake.tick(.05,frame>=breach?1:0)
   ac.resume()
  })
 }
 const a=await ac.startRendering()
 const x=a.getChannelData(0),y=a.getChannelData(1),out=new Float32Array(x.length*2)
 for(let i=0;i<x.length;i++){out[i*2]=x[i];out[i*2+1]=y[i]}
 window.block=n=>btoa(String.fromCharCode(...new Uint8Array(out.buffer).slice(n,n+56000)))
 return out.buffer.byteLength
 }
 }}""")
 a=t.evaluate('run',data)
 x=np.frombuffer(b''.join(base64.b64decode(t.evaluate("block",n)) for n in range(0,a,56000)),dtype='<f4').reshape(-1,2)
 br.close()
 assert np.isfinite(x).all() and np.max(abs(x))>.01
 x=x*(.82/np.max(abs(x)))
 n=48000
 x[-n:]*=np.linspace(1,0,n)[:,None]
 write(out/'echo.wav',48000,np.int16(x*32767))
print('Stereo generated from in-game voices.',data['frames'],flush=True)
if '--audio' not in sys.argv:
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','20','-i',str(out/'%04d.jpg'),'-i',str(out/'echo.wav'),'-frames:v',str(data['frames']),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','4','-crf','16','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','../Bellwater-Gameplay.mp4'],check=True)
