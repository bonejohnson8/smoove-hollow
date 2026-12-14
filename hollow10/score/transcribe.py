"""Local stereo WAV to frame-wise note, onset and rhythm features.
Convert input to 22050 Hz stereo signed 16-bit PCM before using this script.
python transcribe.py t1.wav t2.wav ...
"""
from pathlib import Path
import sys,os,numpy as np,onnxruntime as ort,importlib.util
from scipy.io.wavfile import read
from scipy import signal as sig
from scipy import ndimage
root=Path(importlib.util.find_spec('basic_pitch').origin).parent
o=ort.SessionOptions();o.intra_op_num_threads=2
o.inter_op_num_threads=1
net=ort.InferenceSession(str(next((root/'saved_models').glob('*/nmp.onnx'))),sess_options=o,providers=['CPUExecutionProvider'])
def analyze(file):
 sr,y=read(file)
 assert y.dtype==np.int16 and sr==22050
 y=y.astype('f')/32768
 center=y.mean(1)
 win=np.zeros((1,43844,1),np.float32)
 pred=[]
 for i in range(0,len(center),256*128):
  a=i-22*256;b=a+43844
  win[:]=0;win[0,max(-a,0):min(43844,len(center)-a),0]=center[max(0,a):b]
  z=net.run(['StatefulPartitionedCall:%d'%p for p in (1,2)],{'serving_default_input_2:0':win})
  pred.append([v[0,22:150] for v in z])
 n=(len(center)+255)//256
 note,on=[np.concatenate(v)[:n] for v in zip(*pred)]
 # Three-band spectral flux. The mid-high split keeps vocal onsets out of kick detection.
 env=[]
 for i in range(0,len(center),256*1024):
  src=np.pad(center[max(0,i-1024):i+256*1024+1024],(max(0,1024-i),1024))
  spec=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(src,2048)[::256][:1024]*np.hanning(2048))).astype('f')
  env.append(spec)
 s=np.concatenate(env)[:n];f=np.log1p(4*s)
 flux=np.maximum(0,np.diff(f,axis=0,prepend=f[0:1]))
 feat=np.array([flux[:,a:b].mean(1) for a,b in [(2,13),(14,45),(48,230),(360,909)]])
 np.savez(str(Path(file).with_suffix('.npz')),note=note,on=on,flux=feat,pow=(s**2).sum(1))
 print('done',file,round(len(center)/sr,2),note.shape,np.percentile(note.max(1),[20,50,90]),flush=True)
if __name__=='__main__':
 for f in sys.argv[1:]: analyze(f)
