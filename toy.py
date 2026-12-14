import os, math, struct, functools
os.environ['LP_NUM_THREADS']=os.environ.get('LP_NUM_THREADS','1')
os.environ['OPENBLAS_NUM_THREADS']='1'
import glm, moderngl as gl, numpy as np
from math import pi,sin,cos,sqrt,atan2,radians,exp
from functools import lru_cache
from PIL import Image
I=glm.mat4(1)
vx=glm.vec3(1,0,0);vy=glm.vec3(0,1,0);vz=glm.vec3(0,0,1)
def T(x,y,z):return glm.translate(I,glm.vec3(x,y,z))
def S(x,y=None,z=None):return glm.scale(I,glm.vec3(x,x if y is None else y,x if z is None else z))
def X(a):return glm.rotate(I,a,vx)
def Y(a):return glm.rotate(I,a,vy)
def Z(a):return glm.rotate(I,a,vz)
def sat(x):return min(1,max(0,x))
def smooth(a,b,x):
 f=sat((x-a)/(b-a));return f*f*(3-2*f)
def lerp(a,b,u):return a+(b-a)*u
@lru_cache(None)
def _col(c):
 unlit=c.startswith('!'); d=c.lstrip('!#')
 return bytes(glm.vec4(*[int(d[i:i+2],16)/255. for i in [0,2,4]],1. if unlit else 0.))
def _c(c):return _col(c) if type(c)==str else bytes(glm.vec4(*c,0.)) if len(c)==3 else bytes(glm.vec4(*c))
_cmd={}
def _emit(k,m,c):
 _cmd.setdefault(k,bytearray()).extend(m.to_bytes()+_c(c))
def _scale(M,center,size):
 return glm.scale(glm.translate(M,glm.vec3(center)),glm.vec3(size))
def ball(M,center,radii,color): _emit('ball',_scale(M,center,radii),color)
def bead(M,center,radii,color): _emit('bead',_scale(M,center,radii),color)
def gem(M,center,radii,color): _emit('gem',_scale(M,center,radii),color)
def box(M,center,fullsizes,color):_emit('box',_scale(M,center,fullsizes),color)
def rod(M,start,end,radius,color,r2=None,n=10):
 a,b=glm.vec3(start),glm.vec3(end)
 v=b-a; h=glm.length(v)
 if h<1e-6 or radius<1e-6:return
 d=v/h
 if abs(d.y)>.99999:
  m=T(*a) if d.y>0 else T(*a)*X(pi)
 else:m=glm.rotate(T(*a),math.acos(d.y),glm.cross(vy,d))
 _emit(('rod',n,1 if r2==None else round(r2/radius,3)),glm.scale(M*m,glm.vec3(radius,h,radius)),color)
def torus(M,center,majorRadius,tubeRadius,color):
 _emit(('ring',round(tubeRadius/majorRadius,3)),_scale(M,center,majorRadius),color)
def shadow(M,x,z,rx,rz):
 _emit('shadow',M*T(x,.005,z)*S(rx,1,rz),'321822')
def clear():_cmd.clear()
_stash={}
def static(fn,*args):
 global _cmd
 key=(fn,args)
 if key not in _stash:
  old=_cmd;_cmd={}
  fn(*args)
  _stash[key]=_cmd;_cmd=old
 for k,v in _stash[key].items():_cmd.setdefault(k,bytearray()).extend(v)
def mesh(k):
 verts=[];ids=[]
 def add(p,n):verts.append((*p,*n))
 def quad(a,b,c,d):ids.extend((a,b,c,c,d,a))
 def grid(u,v,f):
  for i in range(u+1):
   for j in range(v+1):
    add(*f(2*pi*i/u,j/v))
    a=i*(v+1)+j
    if i<u and j<v:quad(a,a+1,a+v+2,a+v+1)
 if k in ['ball','bead']:
  def sp(p,q):
   t=pi*(q-.5); v=(cos(t)*cos(p),sin(t),cos(t)*sin(p))
   return v,v
  grid(18 if k=='ball' else 10,12 if k=='ball' else 6,sp)
 elif k=='gem':
  import trimesh
  a=trimesh.creation.icosphere(subdivisions=0)
  for face,norm in zip(a.triangles,a.face_normals):
   for pt in face: ids.append(len(verts));add(pt,norm)
 elif k=='shadow':
  for i,j in ((-1,-1),(1,-1),(1,1),(-1,1)):add((i,0,j),(i,-2,j))
  quad(0,1,2,3)
 elif k=='box':
  for axis in range(3):
   for s in [-1,1]:
    a=len(verts)
    for x,y in [(-1,-1),(-1,1),(1,1),(1,-1)]:
     add(np.roll([s*.5,x*.5,y*.5],axis),np.roll([s,0,0],axis))
    quad(a,a+1,a+2,a+3)
 elif k[0]=='rod':
  _,n,r=k
  for i in range(n):
   x=i*2*pi/n;y=(i+1)*2*pi/n
   for j in range(2):
    a=len(verts)
    for t in [x,y]:
     for l in [0,1]:
      rr=1 if l==0 else r
      add((cos(t)*rr,l,sin(t)*rr),glm.normalize(glm.vec3(cos(t),1-r,sin(t))))
    quad(a,a+1,a+3,a+2)
    break
   for j in range(2):
    rr=1 if j==0 else r
    for t,w in [(x,rr),(y,rr),(x,0)]:
     ids.append(len(verts));add((cos(t)*w,j,sin(t)*w),(0,j*2-1,0))
 elif k[0]=='ring':
  r=k[1]
  def rg(p,q):
   a=q*2*pi; rad=1+cos(a)*r
   return (cos(p)*rad,sin(a)*r,sin(p)*rad),(cos(p)*cos(a),sin(a),sin(p)*cos(a))
  grid(20,6,rg)
 return np.asarray(verts,'f4').tobytes(),np.asarray(ids,'i4').tobytes()
vs='''#version 330
in vec3 pos, norm;
in mat4 mat;
in vec4 tint;
uniform mat4 vp;
out vec3 point;
out vec3 normal;
out vec4 col;
void main(){
 vec4 w=mat*vec4(pos,1.);
 point=w.xyz;
 normal=norm.y < -1.1?norm:normalize(transpose(inverse(mat3(mat)))*norm);
 col=tint;
 gl_Position=vp*w;
}'''
fs='''#version 330
in vec3 point, normal;
in vec4 col;
uniform vec3 eye;
uniform float shade;
out vec4 frag;
void main(){
 vec3 N=normalize(normal);
 vec3 V=normalize(eye-point);
 vec3 C=col.rgb;
 float d=length(eye-point);
 float a=1.;
 if(shade>.5) {
    a=0.46*(1.-smoothstep(0.24,1.0,dot(normal.xz,normal.xz)));
 }else if (col.a<0.5){
    vec3 L=vec3(-0.514,0.686,0.514);
    float l=dot(N,L);
    float key=smoothstep(-0.58,0.95,l);
    float rim=pow(1.-abs(dot(N,V)),3.);
    float back=max(0.,dot(N,vec3(.53,.58,-.61)));
    float warm=max(0.,dot(N,vec3(-.59,.54,-.60)));
    float light=exp(-.28*max(0.,-point.z-1.0));
    float h=pow(max(0.,dot(N,normalize(V+L))),24.);
    float nearLamp=length(vec3(abs(point.x)-2.86,point.y-2.78,mod(point.z-0.67+1.9,3.8)-1.9));
    float lamp=0.45/(1.+4.*nearLamp*nearLamp);
    vec3 mult=vec3(.65,.605,.72)+key*vec3(.42,.416,.345)+max(0.,N.y)*vec3(.065,.082,.106);
    C=C*mult*(.705+.295*light)+vec3(.98,.70,.35)*lamp*(.4+col.r*1.25);
    C+=vec3(.06,.052,.039)*h*light;
    C+=rim*(vec3(.6,.40,.29)*warm+vec3(.31,.37,.48)*back+vec3(.012,.008,.025));
    C+=vec3(.19,.12,.066)*pow(warm,5.)+vec3(.085,.09,.14)*pow(back,5.);
    C*=min(1.,0.82+0.67*max(0.,point.y));
 }else C*=1.065;
 float fog=1.-exp(-.066*max(0.,-point.z-.5)-.019*max(0.,d-7.));
 frag=vec4(mix(C,vec3(.178,.12,.232),fog),a);
}'''
vs2='''#version 330
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*uv-1.,0.,1.);}'''
fs2='''#version 330
in vec2 uv;
uniform sampler2D tex;
uniform sampler2D dep;
uniform vec2 pix;
uniform float focus;
uniform float flash;
uniform float fade;
out vec4 frag;
float depth(vec2 u){return 0.080/(1.-.998*texture(dep,u).r);}
vec3 blur(vec2 u,float r){
 vec3 c=texture(tex,u).rgb*2.;
 for(int i=0;i<8;i++){
 float t=float(i)*2.4;
 vec2 a=vec2(cos(t),sin(t));
 c+=texture(tex,u+a*pix*r*sqrt(float(i+1)/8.)).rgb;
 }
 return c*.1;
}
void main(){
 float d=depth(uv);
 float b=clamp((abs(d-focus)-.91)*1.42,0.,4.);
 vec3 c=b<.35?texture(tex,uv).rgb:blur(uv,b);
 float occ=0.;
 for(int i=0;i<10;i++){
 float t=float(i)*2.4;
 float r=(float(i)+1.)*1.9;
 float v=d-depth(uv+pix*vec2(cos(t),sin(t))*r);
 occ+=smoothstep(.008,.045,v)*(1.-smoothstep(.075,.42,v));
 }
 c*=1.-.25*occ*.10;
 vec2 f=(uv-.5);
 c*=1.045-.53*dot(f,f);
 c=vec3(.038,.022,.053)+c*vec3(.992,.993,.951);
 c=mix(vec3(dot(c,vec3(.27,.6,.13))),c,1.10);
 frag=vec4(mix(c,vec3(1.,.98,.89),flash)*fade,1.);
}'''
vs3='''#version 330
uniform mat4 vp;
out vec2 v;
out float br;
void main(){
 int i=gl_InstanceID/2;
 vec3 lamp=vec3(2.86*(float(gl_InstanceID%2)*2.-1.),2.78,.67-3.8*float(i));
 vec4 p=vp*vec4(lamp,1.);
 v=vec2((gl_VertexID<<2)&4,(gl_VertexID<<1)&4)-1.;
 br=1./(1.+float(i)*.3);
 p.xy+=v*vec2(.9,1.6);
 p.z-=.023/max(1.,p.w);
 gl_Position=p;
}'''
fs3='''#version 330
in vec2 v;
in float br;
out vec4 frag;
void main(){
 float l=length(v);
 float r=br*(.69*exp(-l*l*13.)+.244*exp(-l*l*3.7));
 frag=vec4(1.,.57,.164,1.)*r;
}'''
class Display:
 def __init__(self,w=960,h=540):
  self.w=w;self.h=h
  ctx=self.ctx=gl.create_standalone_context(backend='egl')
  self.glow=ctx.program(vertex_shader=vs3,fragment_shader=fs3)
  self.gvao=ctx.vertex_array(self.glow,[])
  self.p=ctx.program(vertex_shader=vs,fragment_shader=fs)
  self.fx=ctx.program(vertex_shader=vs2,fragment_shader=fs2)
  self.va=ctx.vertex_array(self.fx,[])
  self.tex=ctx.texture((w,h),4)
  self.dep=ctx.depth_texture((w,h))
  self.dep.compare_func=''
  self.dep.filter=(gl.NEAREST,gl.NEAREST)
  self.tex.repeat_x=self.tex.repeat_y=self.dep.repeat_x=self.dep.repeat_y=False
  self.fb=ctx.framebuffer(self.tex,self.dep)
  self.result=ctx.simple_framebuffer((w,h))
  self.data={}
 def draw(self,eye=(0,1.43,5),target=(0,1.27,0),fov=37,roll=0.,focus=None,flash=0.,fade=1.):
  ctx=self.ctx;p=self.p
  E=glm.vec3(eye);A=glm.vec3(target)
  vp=glm.perspective(radians(fov),self.w/self.h,.08,40.)*glm.lookAt(E,A,glm.vec3(sin(roll),cos(roll),0))
  p['vp'].write(vp.to_bytes());p['eye'].value=tuple(eye);p['shade'].value=0.
  self.fb.use();self.fb.clear(.15,.1,.2);ctx.enable_only(gl.DEPTH_TEST)
  for k in sorted(_cmd,key=lambda v: v=='shadow'):
   data=_cmd[k];num=len(data)//80
   if k not in self.data:
    a,b=mesh(k)
    mb=ctx.buffer(reserve=max(4096,len(data)*2),dynamic=True)
    vao=ctx.vertex_array(p,[(ctx.buffer(a),'3f 3f','pos','norm'),(mb,'16f 4f /i','mat','tint')],ctx.buffer(b))
    self.data[k]=(mb,vao)
   mb,vao=self.data[k]
   if mb.size<len(data):mb.orphan(len(data)*2)
   mb.write(data)
   if k=='shadow':
    ctx.enable(gl.BLEND);p['shade'].value=1.;self.fb.depth_mask=False
   vao.render(instances=num)
  self.glow['vp'].write(vp.to_bytes())
  ctx.enable(gl.BLEND)
  ctx.blend_func=gl.ONE,gl.ONE
  self.gvao.render(vertices=3,instances=12)
  ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA
  self.fb.depth_mask=True
  ctx.enable_only(0)
  self.result.use()
  self.tex.use(0);self.dep.use(1)
  self.fx['tex']=0;self.fx['dep']=1
  self.fx['pix']=(1/self.w,1/self.h)
  self.fx['focus']=float(focus if focus is not None else glm.distance(E,A))
  self.fx['fade']=float(fade);self.fx['flash']=float(flash)
  self.va.render(vertices=3)
  return self.result.read(components=3,alignment=1)
 def save(self,out,*a,**kw):
  buf=self.draw(*a,**kw)
  Image.frombytes("RGB",(self.w,self.h),buf).transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(out)
