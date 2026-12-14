from pathlib import Path
import numpy as np,sys
from scipy.ndimage import gaussian_filter1d as smooth
from scipy.signal import find_peaks
rate=22050/256
tempos={1:81.08,2:77.88,3:84.92,4:139.53,5:133.,6:140.,22:80.55}
def grid(data,bpm):
 note,flux=data['note'],data['flux']
 x=flux/(np.mean(flux,1,keepdims=True)+1e-5)
 x=np.clip(x,0,6)
 w=np.average(x,0,weights=[1,.81,1,1.3])
 div=4 if bpm<100 else 2
 t=np.arange(len(w))/rate
 angular=t*bpm/60*div
 grid=np.arange(0,t[-1]+2,.7)
 phase=np.zeros_like(grid)
 for i,u in enumerate(grid):
  a,b=max(0,int((u-6)*rate)),int((u+6)*rate)
  phase[i]=np.angle(np.dot(np.exp(2j*np.pi*angular[a:b]),w[a:b]*np.exp(-.5*((t[a:b]-u)/2.24)**2)))
 q=angular-np.interp(t,grid,smooth(np.unwrap(phase)/(2*np.pi),.76))
 # Resolve the phase of the stronger beats from bass, treble flux and note attacks.
 hit=x[0]*.49+x[1]*.15+x[2]*.05+x[3]*.31
 score=(hit*np.exp(-((q-q.round())/.25)**2))
 orig=np.arange(4*div)
 mass=np.bincount(np.round(q).astype(int)%(4*div),weights=score)
 off=np.argmax([mass[i::div].sum() for i in range(div)])
 db=off+div*np.argmax([mass[off+div*i]+.46*mass[(off+div*(i+2))%(4*div)] for i in range(4)])
 return (q-db)/div,mass,db
def metrics(data):
 v=data['note']
 pitch=np.sum(np.maximum(0,v-.29)**1.3,axis=0)
 pc='C C# D Eb E F F# G Ab A Bb B'.split()
 return ' '.join(pc[(n+21)%12]+str((n+21)//12-1) for n in np.argsort(-pitch)[:12])
if __name__=='__main__':
 for idx,bpm in tempos.items():
  v=np.load(Path(sys.argv[1])/('t%d.npz'%idx));q,m,db=grid(v,bpm)
  print(idx,round(q[0],2),round(q[-1],2),'phase',db,'peaks',(m/m.mean()*100).round().astype(int),metrics(v))
  print('trend',np.round((q-np.arange(len(q))*bpm/60/rate)[::860],2))
