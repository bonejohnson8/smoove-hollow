from pathlib import Path
import os,sys,math,functools
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
os.chdir(str(Path(__file__).resolve().parent.parent))
import toy
from cast import *
import mine,props
from PIL import Image,ImageDraw
from math import tau
out=Path('arcade/art');out.mkdir(exist_ok=True)
# render art from the video assets with antialiasing and a transparent target
@lru_cache(None)
def display(W,H,cut):
 src=toy.fs2
 toy.fs2=src.replace('float b=clamp((abs(d-focus)-.91)*1.42,0.,4.);','float b=focus*0.0001;').replace('c*=1.045-.53*dot(f,f);','c*=1.023;').replace('flash)*fade,1.','flash)*fade,texture(dep,uv).r<.99999?1.:0.') if cut else src
 d=Display(W,H)
 if cut:d.gvao=type("Void",(),{"render":lambda *a,**kw:None})()
 toy.fs2=src
 return d
def shoot(wh,eye,aim,fov=28,cut=True,ss=1.6,roll=0):
 w,h=wh
 W,H=int(w*ss),int(h*ss)
 d=display(W,H,cut)
 if cut:toy._cmd.pop('shadow',None)
 d.draw(eye,aim,fov,roll)
 data=d.result.read(components=4,alignment=1)
 im=Image.frombytes('RGBA',(W,H),data).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
 clear()
 if W!=w:im=im.resize((w,h),Image.Resampling.LANCZOS)
 return im
def single(name,img,q=93):
 img.save(out/(name+'.webp'),quality=q,method=5)
def atlas(name,ims,cols,q=93):
 w,h=ims[0].size;rows=math.ceil(len(ims)/cols)
 r=Image.new('RGBA',(w*cols,h*rows))
 for j,img in enumerate(ims):r.paste(img,(j%cols*w,j//cols*h))
 single(name,r,q)
def bg():
 clear()
 mine.mine(False,True)
 mine._un.seed(4046)
 for s in [1,-1]:
  M=T(2.85*s,.018,1.36)
  mine._heap(M,.982,1,.329,91)
  mine._gems(M*T(-.21*s,.11,.13)*S(1.8))
  mine._mushroom(M*T(-.612*s,.08,.37),1.16)
 for i in range(5):mine._heap(T(.926*(i-2),.007,2.5),.63,.26,.17,16)
 b=shoot((1792,1008),(0,1.54,6.42),(0,1.538,0),37.68,False,1.4)
 single('mine',b)
def hero(i=0):
 w=i*tau/16
 # look over the shoulder, contrasting silhouette
 person('theo',.58,yaw=-2.571+.092*sin(w),face=2.24+.07*cos(w),nod=-.065+.063*sin(w),tilt=.098*sin(w),pose='hips',jig=1.24,butt=.061,dip=.054*cos(2*w),phase=i/16,sway=.142*sin(w),lean=.035,blink=max(0,1-abs(8-i)))
 return shoot((584,626),(0,1.255,4.062),(0,1.258,0),40.6,True,1.5,-.044)
def mascot():
 mine._un.seed(15)
 props.barrel(I)
 props.mouse(T(0,.612,.026)*Y(-.055),.7,-1)
 single('mascot',shoot((348,448),(0,1.452,3.44),(0,.858,0),30.63,True,2))
 person('boss',.38,0,0,-.21,pose='point',mood='mad',sing=.8)
 single('boss',shoot((371,514),(0,1.506,4),(0,1.181,0),35.81,True,1.75))
 person('bear',.61,0,0,.18,pose='yell',mood='glee',sing=.96)
 single('bear',shoot((366,448),(0,1.586,4.337),(0,1.22,0),34.88,True,1.5))
def title():
 bg();mascot();atlas('hero',[hero(i) for i in range(16)],4,89)
if __name__=='__main__':title()
