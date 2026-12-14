"""Encode rendered game frames with the original score and matching sound cues."""
from pathlib import Path
import os,sys,subprocess
os.chdir(Path(__file__).resolve().parents[1])
d=Path('qa/valeWide')
n=len(list(d.glob('*.jpg')))
assert n and all((d/('%04d.jpg'%i)).exists() for i in range(n))
length=n/20
env={**os.environ,'SAVE_WAV':'1','VALE_CUES':str((d/'cues.json').resolve()),'SECONDS_PER_TRACK':'40'}
subprocess.run([sys.executable,'qa/music-test.py','vale'],env=env,check=True)
out='../Hollow-Radio-Gameplay.mp4'
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','20','-i',str(d/'%04d.jpg'),'-i','qa/music-vale-mix.wav','-af',f'volume=4.5dB,afade=t=in:d=0.18,afade=t=out:st={length-1}:d=1','-vf','scale=1280:720:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','17','-preset','fast','-threads','5','-c:a','aac','-ar','48000','-b:a','168k','-t',str(length),'-movflags','+faststart',out],check=True)
print('Rendered',length,'seconds')
