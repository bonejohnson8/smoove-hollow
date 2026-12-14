from pathlib import Path
import os,sys,inspect,json
os.chdir(Path(__file__).resolve().parent.parent)
sys.path.insert(0,os.getcwd())
import toy,props,cast
from toy import *
js={}
def emit(k,m,c):
 if k=='shadow':return
 group='body';s=inspect.currentframe()
 while s:
  if s.f_code.co_name=='person':
   ln=s.f_lineno
   if 215<=ln<=227:group='leg'+str(s.f_locals['i'])
   if 231<=ln<=238:group='cheek'+str(s.f_locals['i'])
   if 268<=ln<=270:group='head'
   if 305<=ln<=323:group='arm'+str(s.f_locals['i'])
   break
  if s.f_code.co_name=='mouse':
   if 83<=s.f_lineno<=111:group='head'
   break
  s=s.f_back
 if type(k)==tuple:k=list(k)
 col=int(c.lstrip('#!'),16)
 data.setdefault(group,[]).append([k,col,[round(float(v),5) for i in range(4) for v in list(m[i])[:3]]])
toy._emit=emit
for k in ['theo','bear','cat','pup','coon','boss','rat']:
 data={}
 if k=='rat':props.mouse(I,0,-1)
 else:cast.person(k,.43,phase=-cast.beat(.43),jig=0)
 js[k]=data
print([(k,len(v.get('head',[]))) for k,v in js.items()])
Path('hollow5/src/shapes.json').write_text(json.dumps(js,separators=(',',':')))
