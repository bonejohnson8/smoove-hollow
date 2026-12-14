"""Cut the real 20 Hz game captures on the 54-second music bed."""
from pathlib import Path
import subprocess,tempfile,sys,json,os
from PIL import Image
base=Path(__file__).resolve().parent
arch='--archives' in sys.argv
dest=base.parent.parent/'Grand-Tour-Gameplay.mp4'
frames=[]
def clip(series,start,count):
 folder={'frames7':7,'bellframes':8,'porchFrames':9}.get(series)
 if folder:
  path=(base.parent.parent/('hollow'+str(folder))/'qa' if arch else base)/series
 else:path=base/'shots10'/series
 print('%05.2f'%(len(frames)/20),series,start,count,flush=True)
 for n in range(start,start+count):
  frame=path/('%04d.jpg'%n)
  with Image.open(frame) as im:assert im.size==(1280,720),frame
  frames.append(frame)
clip('title',0,55)
clip('walk',0,55)
clip('frames7',117,50)
clip('fish',0,60)
clip('race',0,70)
clip('pin',0,70)
clip('frames7',619,90)
clip('frames7',350,55)
clip('frames7',895,70)
clip('frames7',980,20)
clip('frames7',1084,80)
clip('bellframes',129,125)
clip('porchFrames',333,143)
clip('flight',8,97)
clip('title',55,40)
assert len(frames)==1080
with tempfile.TemporaryDirectory() as d:
 for j,f in enumerate(frames):os.symlink(f,Path(d)/('%04d.jpg'%j))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','20','-i',d+'/%04d.jpg','-i',str(base/'tourMix.wav'),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=t=out:st=53.55:d=0.45','-c:v','libx264','-crf','17','-threads','4','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',str(dest)],check=True)
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,nb_frames,duration,r_frame_rate,sample_rate,channels',str(dest)]))
print(info)
v,a=info['streams']
assert v['nb_frames']=='1080' and a['channels']==2
assert float(v['duration'])==54 and abs(float(a['duration'])-54)<.025
subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(dest),'-f','null','-'],check=True)
print('PASS full decode')
