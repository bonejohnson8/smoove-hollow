"""Mix the recorded game cues over the two district arrangements."""
from pathlib import Path
import subprocess,os,json,math
import numpy as np
from scipy.io import wavfile
os.chdir(Path(__file__).parent)
clips=sorted(Path('picture-frames').glob('*.jpg'))
assert len(clips)==751
length=len(clips)/20
sr=24000
size=round(sr*length)
t=np.arange(size)/sr
def track(name):
 rate,stereo=wavfile.read('music-'+name+'.wav')
 assert rate==sr
 return stereo.astype(np.float64)/32768
a,b=track('sunset'),track('matinee')
# Bring up the overture at the premiere, then play the actual film's sound.
start=round(22.65*sr)
cut=round(28.90*sr)
home=round(35.2*sr)
mix=a[:size]*np.clip(1-(t-22.3)/.66,0,1)[:,None]
mix[start:cut]+=b[:cut-start]*np.clip((t[start:cut]-22.65)/.22,0,1)[:,None]*np.clip((28.9-t[start:cut])/.22,0,1)[:,None]
pcm=subprocess.check_output(['ffmpeg','-v','error','-ss','12','-i','../assets/matinee.webm','-vn','-ac','2','-ar',str(sr),'-t','6.3','-f','f32le','-'])
music=np.frombuffer(pcm,dtype='<f4').reshape(-1,2)[:home-cut]
mix[cut:home]+=music*.68*np.clip((t[cut:home]-28.9)/.055,0,1)[:,None]*np.clip((35.2-t[cut:home])/.19,0,1)[:,None]
mix[home:]+=b[6*sr:6*sr+size-home]*np.clip((t[home:]-35.2)/.16,0,1)[:,None]
def cue(at,f,d=.1,kind='sine',gain=.08,end=None,delay=0):
 end=end or f
 i=round((at+(delay or 0))*sr)
 d=max(.02,d)
 u=np.arange(min(size-i,round(d*sr)))/sr
 if len(u)<10:return
 r=math.log(max(end,1)/max(f,1))/d
 phase=2*math.pi*f*(u if abs(r)<1e-5 else np.expm1(u*r)/r)
 v=np.sin(phase)
 if kind=='triangle':v=2*np.arcsin(v)/np.pi
 if kind=='square':v=np.tanh(3*v)
 if kind=='sawtooth':v=phase/np.pi%2-1
 env=np.minimum(1,u/.004)*np.exp(-5.25*u/d)*np.clip((d-u)*140,0,1)
 mix[i:i+len(v)]+=(v*env*gain*.92)[:,None]
for args in json.load(open('picture-effects.json')):cue(*args)
mix*=np.minimum(1,np.clip((length-t)/.63,0,1)*np.clip(t/.09,0,1))[:,None]
mix=np.tanh(mix*2.32)*.957
print('Length',length,'Peak',np.max(np.abs(mix)),'RMS',np.sqrt(np.mean(mix**2)))
wavfile.write('picture-mix.wav',sr,np.int16(mix*32767))
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-framerate','20','-i','picture-frames/%04d.jpg','-i','picture-mix.wav','-vf','scale=1280:720:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=t=out:st=37.04:d=0.46','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','17','-threads','5','-preset','fast','-t',str(length),'-c:a','aac','-ar','48000','-b:a','176k','-movflags','+faststart','../../Picture-Show-Gameplay.mp4'],check=True)
