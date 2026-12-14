from toy import *
import bisect
PUL=[float(i) for i in open('rhythm/pulses.txt')]
PUL += [PUL[-1]+.862,PUL[-1]+1.724,PUL[-1]+2.586]
NOTES=[tuple(map(float,s.split()[:4])) for s in open('lead') if not s.startswith('#') and s.strip()]
ST=[n[0] for n in NOTES]
def voice(t):
 i=bisect.bisect_right(ST,t+.024)-1
 if i<0:return 0.
 s,e,n,v=NOTES[i]
 if not s-.025<=t<=e+.035:return 0.
 x=sat((t-s+.025)/(e-s+.06))
 return (.5+.42*min(1,v/90)+.076*sin(t*29))*(.24+.76*sin(x*pi)**.6)
def beat(t):
 i=max(0,bisect.bisect_right(PUL,t)-1)
 return i+(t-PUL[i])/(PUL[i+1]-PUL[i])
def stroke(M,pts,r,c):
 for a,b in zip(pts,pts[1:]):rod(M,a,b,r,c,n=8)
 for a in pts:bead(M,a,(r,r,r),c)
def oval(M,x,y,z,w,h,d,c,ang=0):
 ball(M*T(x,y,z)*Z(ang),(0,0,0),(w,h,d),c)
def split(M,x,y,z,w,h,d,c,ang=0):
 for i in (-1,1):oval(M,x*i,y,z,w,h,d,c,i*ang)
ink='241821';ivory='fff1c7';pink='fd8076';tan='f6aa78';hair='69371e'
fur={'theo':tan,'bear':'84513b','cat':'f4a037','pup':'d39963','boss':'29304a','coon':'a47766'}
shirt={'theo':'f8e9c7','bear':'6aa391','cat':'ef7452','pup':'8bbdd4','boss':'b8845c','coon':'f4bd50'}
jeans={'theo':'507cb1','bear':'3d5057','cat':'47506a','pup':'744e4c','boss':'47425b','coon':'425262'}
def hat(M):
 # brim, crown, crest, lamp
 ball(M,(0,.305,0),(.682,.36,.603),'ee8c17')
 ball(M,(0,.287,.055),(.713,.064,.665),'ffad1d')
 ball(M,(0,.39,0),(.14,.293,.612),'ffbf31')
 for z,w,c in ((.53,.18,'543546'),(.592,.153,'725563'),(.627,.117,'ffcd50'),(.642,.089,'!fff7c7')):
  rod(M,(0,.45,z-.05),(0,.45,z),w,c,n=14)
 for j in [-1,1]:
  for x in [.3,.44,.58]:
   bead(M,(j*x,.397,.59*sqrt(max(0,1-(x/.664)**2))),(.033,.034,.03),'b36524')
def hface(M,k,t,talk=0,mood='smile',helmet=False,look=0,blink=0):
 f=fur[k];main=k=='theo';boss=k=='boss';old=k=='bear'
 mad=mood=='mad' or (boss and mood!='shock')
 glee=mood=='glee'
 shock=mood=='shock'
 # silhouette and ears
 if main:
  ball(M,(0,0,0),(.561,.525,.502),f)
  # layered mullet, long tips that flick back
  for j in range(-3,4):
   x=j*.134
   w=1-abs(j)*.092
   m=M*T(x,-.072,-.222*w)*X(.29+sin(8*t+j)*.047)*Z(.054*j)
   ball(m,(0,-.1,-.091),(.172,.41*w+.03,.217),['693a23','804224','733e23'][j%3])
   oval(m,.006,-.349,-.243,.093,.185*w,.086,'995030',.13)
  ball(M,(0,.139,-.116),(.61,.48,.5),hair)
  for i in [-1,1]:
   oval(M,i*.539,-.022,-.014,.109,.139,.116,'e4815d')
   oval(M,i*.557,-.013,.071,.086,.116,.049,f)
   oval(M,i*.563,-.01,.118,.026,.054,.006,'dc785b')
   oval(M,i*.465,.2,.203,.082,.212,.109,hair,i*.24)
  if not helmet:
   for i in range(-3,4):
    m=M*T(i*.14,.427-.019*i*i,.265-.019*i*i)*Z(-.52-i*.109)*X(-.55)
    ball(m,(0,.025,.0),(.159,.268+.051*cos(i),.204),['804322','884526','763d23'][i%3])
    oval(m,-.021,.099,.18,.099,.109,.032,'99542b',-.3)
   oval(M,-.147,.499,.283,.34,.117,.148,'8c4b29',.237)
   oval(M,-.149,.57,.358,.239,.035,.069,'b9713c',.22)
  # chin and beard detail
  oval(M,0,-.417,.256,.108,.057,.055,'935333')
  oval(M,0,-.404,.277,.066,.062,.046,hair)
  for i in (-1,1):
   for j in range(3):
    x=.134+.052*j;y=-.36+.026*j
    z=.50*sqrt(1-(x/.561)**2-(y/.525)**2)
    bead(M,(i*x,y,z),(.009,.017,.009),'ae6441')
 elif boss:
  ball(M,(0,0,0),(.59,.546,.517),f)
  split(M,.209,-.056,.23,.293,.378,.272,'ffebc9',.15)
  oval(M,0,-.25,.222,.39,.246,.232,'ffebc9')
  # lacquered forelock, one side swept
  oval(M,-.112,.401,.176,.401,.137,.202,'252131',.06)
  oval(M,.348,.329,.188,.199,.118,.161,'252131',-.56)
  for j in range(3):oval(M,-.2+j*.079,.467,.342,.075,.016,.018,'554058',.11)
 else:
  if k=='cat':
   for i in (-1,1):
    m=M*T(i*.40,.235,-.02)*Z(-.409*i)
    rod(m,(0,0,0),(0,.472,0),.273,f,.036,6)
    rod(m,(0,.061,.072),(0,.384,.063),.189,'f88462',.024,6)
  if old or k=='coon':
   split(M,.462,.341,-.044,.192,.205,.127,f,.09)
   split(M,.467,.347,.027,.133,.144,.08,'e29a80',.09)
  if k=='pup':
   split(M,.549,.088,-.04,.186,.316,.18,'8a5234',.28)
  ball(M,(0,0,0),(.606,.525,.503),f)
  if k=='cat':
   for j in [-1,0,1]:oval(M,j*.111,.338,.354-.017*abs(j),.041,.115,.037,'c16b25',.25*j)
   split(M,.227,-.232,.255,.299,.198,.164,ivory,.24)
   for i in (-1,1):
    for j in (-1,1):rod(M,(i*.383,-.162+j*.038,.366),(i*.634,-.15+j*.104,.369),.012,'783928',.009)
  if old:
   split(M,.26,-.237,.17,.257,.211,.222,'c7bba4',.06)
   oval(M,0,-.318,.269,.323,.223,.183,'e7d9bf')
   for i in range(5):
    x=(i-2)*.109
    bead(M,(x,-.461+.86*x*x,.221),(.12,.102,.137),'ddcfb9')
  if k=='coon':split(M,.255,.025,.34,.231,.17,.139,'5b3841',.37)
 # eyes
 eyex=.221 if main else .242
 eyey=.033 if main else .048
 zeye=.454 if main else .455 if not boss else .508
 if k=='coon':zeye=.483
 if shock:blink=0
 if not blink and not shock:blink=smooth(.046,.003,abs((t*1.5+len(k)*.774)%3.91-1.45))
 for i in (-1,1):
  E=M*T(i*eyex,eyey,zeye)*Y(i*.31)
  r=.068 if main else .061
  if glee or blink>.6:
   stroke(E,[(-.082,.0,.007),(0,.04 if glee else .003,.02),(.082,0,.004)],.017,ink)
  else:
   if shock:
    ball(E,(0,0,0),(.143,.166,.067),'fff8e5')
    ball(E,(.035*look,0,.069),(.041,.054,.019),ink)
    bead(E,(.035*look-.012,.023,.088),(.011,.013,.004),'ffffff')
   else:
    q=1-.68*blink
    m=E*T(.036*look,0,.0)
    ball(m,(0,0,0),(r,(.096 if main else .1)*q,.038),ink)
    if main:ball(m,(0,-.04,.027),(.044,.041*q,.009),'5f493b')
    ball(m,(-.018,.044*q,.034),(.018,.024*q,.008),'!fff9e5')
    if main:bead(m,(.021,-.019,.038),(.009,.009,.004),'f8ce85')
  # brows
  brow='e7d9bf' if old else hair if main else ink if boss else '76442d'
  y=.196 if shock else .117 if mad else .149
  tilt=.49 if mad else -.19 if mood=='sad' else .104*i if main else -.056
  oval(E,0,y,-.026 if not boss else -.021,.119 if boss or main else .077,.032 if main or not boss else .045,.035,brow,tilt*i)
  if not boss and not old:
   m=M*T(.338*i,-.102,.356 if main else .393)*Y(.71*i)*X(.20)
   oval(m,0,0,0,.086,.045,.015,'ed7d61' if main else 'f58368')
   if main:
    for xx,yy in [(-.029,.007),(.014,.021),(.034,-.013)]:
     bead(m,(i*xx,yy,.015),(.009,.009,.006),'ad5938')
 # lips at angle
 if main:
  oval(M,0,-.062,.491,.069,.049,.055,'ed885f')
  split(M,.066,-.128,.476,.081,.024,.016,'905031',-.175)
  lips=M*T(0,-.221,.448)*X(.41)
 elif boss:
  oval(M,0,-.057,.493,.154,.069,.111,'f39423')
  split(M,.047,-.119,.525,.053,.052,.041,'221828')
  lips=M*T(0,-.214,.476)*X(.38)
 else:
  oval(M,0,-.134,.424,.251,.177,.126,'ffdfae' if not old else 'e4b98a')
  oval(M,0,-.054,.538,.091,.059,.05,'442431')
  oval(M,-.018,-.031,.581,.033,.01,.009,'976457')
  lips=M*T(0,-.198,.539)*X(.361)
 if talk>.03 or shock:
  w=.095 if shock else .115+.049*talk
  h=.097 if shock else .024+.086*talk
  oval(lips,0,-.012,0,w,h,.024,'451827')
  if not shock:
   oval(lips,0,-h*.49-.01,.017,w*.614,h*.36,.012,'f86a76')
   if main or mad:oval(lips,0,h*.46-.008,.017,w*.799,h*.31,.01,'fff4dd')
 elif main and not mad:
  oval(lips,0,0,0,.166,.058,.021,'542425')
  oval(lips,0,.008,.014,.147,.041,.011,'fff9df')
  split(lips,.156,.033,0,.029,.012,.011,'602a24',.59)
 else:
  c=.034 if mad or mood=='sad' else -.039
  stroke(lips,[(-.1,0,-.014),(-.05,c*.66,.003),(0,c,.006),(.05,c*.66,.003),(.1,0,-.014)],.014,ink)
 if helmet:hat(M)
def pick(M):
 # handle on y axis through pivot, head arched in YZ
 rod(M,(0,-.47,0),(0,.90,0),.044,'bd7435',.056,10)
 rod(M,(0,-.48,0),(0,-.39,0),.061,'7b4131')
 for j in range(3):
  rod(M,(0,-.35+.093*j,0),(0,-.3+.093*j,0),.047,'804734')
 rod(M,(0,.69,0),(0,.8,0),.076,'dd9444')
 box(M,(0,.856,0),(.205,.189,.232),'485270')
 box(M,(0,.944,0),(.15,.032,.18),'aebcd2')
 for j in [-1,1]:
  rod(M,(0,.86,.08*j),(0,.806,.32*j),.092,'939db4',.061,6)
  rod(M,(0,.806,.32*j),(0,.68,.56*j),.062,'cad4dc',.006,6)
  bead(M,(.101*j,.856,0),(.013,.046,.046),'ffbc31')
def person(k,t,x=0,z=0,yaw=0,y=0,sz=1,face=0,nod=0,tilt=0,pose='idle',mood='smile',sing=0,look=0,blink=0,phase=0,lean=0,dip=0,sway=0,walk=0,hard=None,butt=0,jig=1,balloon=None,arms=None,wave=0,extra=None):
 # body transforms. action beats have a snappy windup and a long hold
 main=k=='theo';boss=k=='boss';f=fur[k];g=shirt[k];p=jeans[k]
 R=T(x,0,z)*Y(yaw)*S(sz)
 b=beat(t)+phase;u=b%1;w=2*pi*b
 bounce=.029*sin(w-.84)+.016*sin(w*2-.4)
 if pose=='mine':
  hit=smooth(.27,.575,u)-smooth(.678,1.,u)+1.-smooth(.0,.19,u) if False else smooth(.27,.557,u)-smooth(.69,1.076,u)
  if u<.076:hit=1.-smooth(.69,1.076,1+u)
  lean+=.5*hit-.117
  dip+=.113*hit;nod-=.22*hit
 if pose=='dance':
  dip+=.18*(.5+.5*cos(w));sway+=.119*sin(.5*w);tilt+=.139*sin(.5*w+.43)
 if pose=='jump':
  y+=.33*max(0,sin(w));dip+=.15*max(0,-sin(w))
 if pose=='stomp':
  walk=1;dip+=.086*(1+cos(w));lean+=.12
 if walk: bounce+=.059*abs(sin(w*.5))
 sway+=.028*sin(w*.5+.34)
 shadow(R,.0,-.095,.92 if main else .655,.64 if main else .41)
 P=R*T(sway*.46,.746+y/sz+bounce-dip,0)
 F=P*Z(-.45*sway)*X(lean)
 # shorts and exaggerated denim rear
 ball(P,(0,.004,-.012),(.46 if main else .355,.227,.28),p)
 for i in [-1,1]:
  lift=walk*max(0,sin(w*.5)*i)
  fx=i*(.294 if main else .18)+.06*i*max(0,dip)
  fk=i*.283*walk*cos(w*.5)
  ft=(fx,.13+lift*.214+y/sz,fk)
  knee=(fx-i*.013,.392+.11*lift+y/sz-dip*.64,fk*.55+.08+.54*dip)
  hip=(sway*.46+i*(.26 if main else .164),.762+y/sz+bounce-dip,-.024)
  leg=tan if main else p
  rod(R,ft,knee,.114 if main else .123,leg,.15 if main else .129)
  rod(R,knee,hip,.144 if main else .126,leg,.231 if main else .149)
  ball(R,knee,(.151,.147,.149) if main else (.127,.124,.131),leg)
  shoe=R*T(*ft)*Y(i*.15)*X(-.15*lift)
  rod(shoe,(0,-.03,0),(0,.124,0),.156,'783f2a',.139)
  rod(shoe,(0,.071,0),(0,.139,0),.177,'b75b26',.16)
  ball(shoe,(0,-.021,.06),(.174,.108,.228),'995438')
  ball(shoe,(0,-.084,.06),(.174,.049,.228),'462d34')
  box(shoe,(0,.052,.17),(.16,.024,.045),'fdd192')
  if main:
   A=P*T(i*.264,-.061,.009)*X(-dip)
   ball(A,(0,-.013,0),(.268,.211,.306),p)
   rod(A,(0,-.119,0),(0,-.183,.016),.264,'99c1de',.232,16)
  # v-stitched jeans pockets
  scale=(1 if main else 0)+butt
  if scale>0:
   B=P*T(i*(.373+.032*jig*sin(w+i*.41))*scale,.018+jig*(.073*sin(w*2+i*.74)+.031*cos(w+i*1.56)),-.309*scale)*S(scale,scale*(1+.052*cos(w*2+i)),scale)
   ball(B,(0,0,0),(.487,.494,.563),p)
   ball(B,(0,-.238,0),(.445,.234,.495),'7da3cc' if main else p)
   C=B*Y(-i*.19)*T(0,.039,-.574)*X(.13)
   box(C,(0,-.006,0),(.229,.186,.013),'416292' if main else '414557')
   box(C,(0,.088,-.007),(.24,.02,.018),'b0c6df')
   stroke(C,[(-.107,.065,-.015),(-.09,-.046,-.015),(0,-.085,-.016),(.09,-.046,-.015),(.107,.065,-.015)],.008,'ffcc73')
   bead(C,(.087,.056,-.018),(.014,.014,.012),'ffb441')
 # body
 rod(F,(0,.008,0),(0,.153,0),.341,'533439',.352,16)
 box(F,(0,.089,.351),(.154,.101,.041),'ffc754')
 box(F,(0,.089,.374),(.097,.054,.019),'7b4431')
 if main:
  rod(F,(0,.124,0),(0,.511,0),.322,g,.412,20)
  ball(F,(0,.508,0),(.497,.233,.395),g)
  for i in [-1,1]:
   oval(F,i*.194,.494,.284,.24,.159,.142,g,-.11*i)
   oval(F,i*.327,.584,.171,.082,.173,.116,g,.08*i)
  oval(F,0,.677,.219,.225,.115,.097,tan)
  for i in range(8):
   a=sin(i*22.1)*1.65;h=.35+.127*cos(i*6.97);s=.022+.021*(i%2)
   bead(F*Y(a),(0,h,.33+h*.183),(s,s*.73,.015),'ad8b70')
 else:
  ball(F,(0,.373,0),(.39,.428,.326),g)
  # bib overalls, seams and straps
  rod(F,(0,.034,0),(0,.263,0),.353,p,.398,16)
  box(F,(0,.321,.318),(.449,.202,.037),p)
  for i in [-1,1]:
   box(F*T(i*.204,.473,.309)*Z(-.23*i)*X(-.21),(0,0,0),(.084,.293,.037),p)
   ball(F,(i*.181,.39,.344),(.032,.03,.014),'ffc441')
   rod(F,(i*.17,.22,-.294),(i*.256,.677,-.195),.046,p)
  box(F,(0,.296,.344),(.194,.086,.012),'6a7378')
  if boss or k=='bear':
   ball(F,(0,.648,0),(.398,.088,.345),'cb3443' if boss else 'de6b32')
   ball(F,(.067,.6,.325),(.081,.086,.068),'c43829')
   rod(F,(.053,.61,.318),(-.035,.467,.397),.07,'cc3023',.021)
 # head
 H=F*T(0,1.145 if main else 1.097,.005)*Y(face)*X(nod+.044*sin(w-.6))*Z(tilt+.026*sin(w*.5))
 if balloon is None:
  hface(H,k,t,sing,mood,hard if hard is not None else k=='pup',look,blink)
 elif balloon:
  c,s=balloon
  if s>.015:
   C=H*S(s)
   ball(C,(0,0,0),(.55,.615,.545),c)
   rod(C,(0,-.566,0),(0,-.7,0),.019,c,.072,7)
   oval(C,-.25,.264,.427,.052,.108,.026,'!fff9f0',-.57)
   oval(C,-.15,.348,.41,.029,.026,.023,'!fff2ee')
 # arm endpoints in upper body frame
 palm=[(-.511,.037,.11),(.511,.037,.11)]
 if pose in ('carry','hero'):
  A=F*T(-.71,.585,.259)*Y(.544)*Z(-1.35+.031*cos(w))*Y(1.64)*S(1.45,2.18,1)
  pick(A)
  palm=[(-.71,.585,.259),(.453,.148,.27)]
 if pose=='mine':
  # arc around shoulder across front
  a=-.285+1.882*hit
  A=F*T(-.123,.479,.597)*X(a)*Z(.64)*Y(-.126)
  pick(A)
  palm=[tuple((A0*glm.vec4(0,q,0,1)).xyz) for A0 in [T(-.123,.479,.597)*X(a)*Z(.64)*Y(-.126)] for q in (-.262,.182)]
 if pose in ['hips','dance']:
  palm=[(i*.395,.158,.289) for i in [-1,1]]
 if pose in ('stomp','jump'):
  palm=[(i*(.636-.352*wave),.28+1.034*wave,.26) for i in [-1,1]]
 if pose=='point':
  palm=[(-.387,.046,.212),(.671,.58+.13*sin(w),.59)]
 if pose=='cross':
  palm=[(.31,.328,.38),(-.314,.477,.365)]
 if pose=='hold':
  palm=[(-.392,.32,.659),(.392,.32,.659)]
 if pose=='yell':
  palm=[(i*.553,.906+.136*sin(w),.4) for i in [-1,1]]
 if walk and pose=='idle':palm=[(i*.503,.027+.141*abs(cos(.5*w)),-i*.387*walk*cos(w*.5)) for i in (-1,1)]
 if arms is not None:palm=arms
 for j,i in enumerate([-1,1]):
  a=glm.vec3(i*(.447 if main else .365),.532,.02)
  c=glm.vec3(palm[j]);d=glm.length(a-c)
  back=pose in ['mine','stomp','carry','jump']
  q=glm.vec3(i*(.108 if back else .206),-.104 if c.y>.18 else -.044,-.077)
  if pose=='cross':q=glm.vec3(i*.355,-.065,.216)
  elbow=(a+c)*.5+q*min(1.,max(.1,(1.-d)*2.75))
  muscle=main
  color=f if main else g
  rad=.164 if main else .108
  ball(F,a,(rad+.02,rad+.019,rad+.047),color)
  rod(F,a,elbow,rad,color,rad*.81,12)
  ball(F,(a+elbow)*.5,(rad*1.096,rad*1.095,rad*1.122),color)
  if not main:rod(F,a*.34+elbow*.66,elbow,.136,'ffdfa3',.126)
  ball(F,elbow,(rad*.83,)*3,f)
  rod(F,elbow,c,rad*.842,f,rad*.561)
  ball(F,c,(.139,.129,.139) if main else (.123,.119,.127),f)
  if main:ball(F,c+glm.vec3(-i*.087,.05,.049),(.066,.063,.075),tan)
 if extra:extra(F,H)
 return F,H
