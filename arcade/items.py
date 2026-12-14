from sprites import *
import random
def rock():
 rng=random.Random(739)
 for j in range(12):
  a=j*tau/12
  gem(T(.415*cos(a),.228,.291*sin(a))*X(rng.random()*2)*Y(.4+j),(0,0,0),(.242,.204,.24),['22203a','393954','434565','29233e'][j%4])
 m=T(0,.528,0)*Z(.33)*Y(.16)
 gem(m,(0,0,0),(.631,.581,.55),'32354e')
 gem(m,(-.134,.243,.309),(.269,.203,.124),'65779a')
 gem(m,(-.088,.313,.375),(.159,.075,.138),'b3cadb')
 gem(m,(.292,.281,.119),(.201,.121,.174),'515378')
 gem(m,(.071,.09,.477),(.152,.078,.043),'404869')
def sign(m,cc='edefef'):
 for i in [-1,1]:
  a=m*Z(.76*i)
  box(a,(0,0,.036),(.183,.81,.076),cc)
def ore():
 for i in [-1,1]:
  m=T(i*.279,.28,0)*Z(.19*i)
  gem(m,(0,0,0),(.315,.316,.431),'cb6214')
  rod(m,(0,.018,0),(0,.427,0),.336,'ffad12',.27,5)
  rod(m,(0,.428,0),(0,.568,0),.271,'ffde3b',.027,5)
 a=T(0,.375,0)
 rod(a,(0,-.25,0),(0,.53,0),.398,'f9aa08',.318,6)
 rod(a,(0,.53,0),(0,.775,0),.32,'ffe04a',.022,6)
 rod(a,(-.126,.001,.326),(-.113,.54,.269),.056,'!fffd9d',.03,5)
def crate():
 m=I
 box(m,(0,.581,0),(1.06,1.048,1.036),'c12540')
 for i in [-1,1]:
  for j in [-1,1]:
   box(m,(i*.516,.575,j*.521),(.135,1.123,.127),'ec3d42')
   box(m,(0,.575+i*.508,j*.529),(1.16,.144,.144),'ff5337')
   box(m,(j*.506,.575+i*.513,0),(.142,.153,1.166),'ef3833')
   bead(m,(i*.502,.575+j*.516,.61),(.05,.05,.02),'ffbc4f')
 for j in [0,pi/2,-pi/2]:
  q=Y(j)*T(0,.567,.532)
  sign(q*T(0,-.033,-.036)*S(1.105,1.105,.8),'790f2f');sign(q,'!fff1bb')
 for j in [-1,1]:
  for k in range(4):
   box(m*T(-.309+k*.21,1.109,.387*j)*Y(.47),(0,0,0),(.114,.045,.211),'f6ba31')
def seam():
 for i in range(-1,2):
  q=T(i*.286,.104,-.07)*Z(-.287*i)
  rod(q,(0,0,0),(0,.852-.25*abs(i),0),.267,'069acb',.263,5)
  rod(q,(0,.851-.25*abs(i),0),(0,1.172-.25*abs(i),0),.264,'5af9ec',.018,5)
  rod(q,(-.134,.05,.188),(-.139,.864-.25*abs(i),.187),.048,'76fff2',.021,4)
 rod(I,(0,.008,0),(0,.113,0),.69,'184e97',.622,8)
 rod(I,(0,.115,0),(0,.164,0),.605,'!38e9ff',.546,8)
 rod(I,(0,.592,.245),(0,.592,.332),.41,'134e8a',.408,11)
 rod(I,(0,.592,.33),(0,.592,.365),.36,'10709b',.321,11)
 for i in [-1,1]:
  box(T(.109*i,.529,.397)*Z(.758*i),(0,0,0),(.357,.119,.063),'!fffff5')
 box(I,(0,.656,.397),(.14,.379,.066),'!ffffff')
def penny():
 for r,z,c in [(.553,0,'d67011'),(.541,.068,'e99513'),(.493,.094,'ffda34'),(.399,.124,'ed8b11')]:
  rod(I,(0,.564,z-.114),(0,.564,z+.03),r,c,r,15)
 for i in range(5):
  rod(T(0,.564,.17)*Z(i*tau/5),(0,-.025,0),(0,.34,0),.159,'!ffec6a',.015,5)
def generate():
 mine._un.seed(7)
 for name,fn in [('coal',rock),('rock',crate),('seam',seam),('fries',lambda:props.fries(S(1.44),1.23)),('gold',ore),('coin',penny),('bank',lambda:mine.cart(S(.8),True)),('fiesta',lambda:props.mouse(S(1.088),1,.6)),('hat',lambda:hat(T(0,-.215,0)*S(.92)))]:
  fn()
  single(name,shoot((200,200),(.742,1.59,3.1),(0,.581,0),26.31,True,2))
 for j,k in enumerate(['cat','pup','bear','coon']):
  person(k,.854,.0,0,-.19,pose='yell' if j<3 else 'hips',sing=.89,mood='glee' if j==2 else 'smile')
  single(k,shoot((188,255),(0,1.466,4.2),(0,1.256,0),35.408,True,1.6))
def players():
 for p in [0,1,2]:
  im=[]
  for i in range(12):
   w=tau*i/12
   person('theo',.61,yaw=pi+.104*sin(w),pose='idle',phase=1.99*i/12-beat(.61),walk=.948,dip=.064+.039*sin(w*2),jig=1.052,sway=.173*cos(w),tilt=.066*cos(w),butt=p*.182,lean=.174)
   im.append(shoot((252,268),(0,1.98,4.146),(0,1.211,0),38.375,True,1.51))
  atlas('run'+str(p),im,4,87)
 im=[]
 for i in range(10):
  a=.4+i*.076
  person('theo',.672,yaw=pi-a*3.75,face=0,pose='jump',wave=.6+.175*cos(a),mood='glee' if i%3 else 'smile',sing=.92,phase=.25)
  im.append(shoot((284,302),(0,2.19,4.416),(0,1.406,0),39.58,True,1.4))
 atlas('spin',im,5,89)
def scenics():
 # receding 3D arch cutouts. use camera centered at eye y=2.78. shift image on game canvas to put eye at horizon
 mine._un.seed(72)
 mine._arch(0,0)
 single('arch',shoot((1592,1128),(0,2.38,7.58),(0,2.38,0),42.05,True,1.2))
 for i in range(4):
  R=random.Random(i+101)
  for j in range(10):
   m=T(R.uniform(-.83,.76),.154,R.uniform(-.363,.59))*Y(R.uniform(0,6))*X(R.uniform(.03,.3))
   gem(m,(0,0,0),(R.uniform(.25,.46),R.uniform(.205,.416),R.uniform(.215,.45)),R.choice(mine.coal))
  if i==0:mine._barrel(T(.132,.16,0)*Y(-.342)*S(1.49))
  if i==1:
   mine._gems(T(.03,.22,.224)*Y(.292)*S(2.3));mine._gems(T(.42,.118,.548)*Y(-.28)*S(1.116))
  if i==2:
   mine._mushroom(T(.265,.278,.268),2.412);mine._mushroom(T(-.403,.285,.514),1.44)
  if i==3:
   mine.cart(T(0,.193,.037)*Y(-.218)*S(1.084))
  single('deco'+str(i),shoot((342,283),(0,2.41,5.77),(0,.69,0),19.42,True,1.71))
if __name__=='__main__':
 generate();scenics();players()
