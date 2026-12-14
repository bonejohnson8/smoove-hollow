"""Hand-painted toy mine, +Y up, down the tunnel is -Z."""
from toy import *
import random
from math import sin, cos, pi, hypot, atan2
_un = random.Random(89)
_u = _un.uniform
_pick = _un.choice

# Brushed copper and deep blue iron for all the industrial details.
iron = '47506a'
iron_edge = '768394'
iron_dark = '2c3043'
brass = 'faba5c'
wood = ('ad623c','b86e3d','9d5032','ab5734','a85734')
stone = ('443e58','4d4762','625470','544958','594d70','433D59','57465a','625268')
coal = ('233047','282943','24263c','343950','42445d','464966')
rim = 'dc8c4c'
lantern_positions=[(sign*2.86,2.78,0.67-3.8*i) for i in range(6) for sign in (-1,1)]

def _lamp(m,full):
    # Tapered glass and chunky cast iron, with a tiny enamel star on top.
    rod(m,(0,.19,0),(0,.73,0),.029,iron_dark,n=5)
    rod(m,(0,-.185,0),(0,.148,0),.142,'!ffde70',.157,10)
    if full:
        ball(m,(0,-.023,.088),(.101,.14,.093),'!fffbd1')
        ball(m,(.083,.09,.137),(.022,.042,.018),'!ffffff')
        for j in (-1,1):
            rod(m,(j*.139,-.196,.04),(j*.16,.177,.027),.0235,iron_dark,n=5)
    rod(m,(0,.148,0),(0,.2,0),.207,iron_dark,.191,10)
    rod(m,(0,.197,0),(0,.302,0),.189,'af5132',.072,10)
    rod(m,(0,.29,0),(0,.343,0),.073,brass,n=8)
    rod(m,(0,-.26,0),(0,-.167,0),.138,iron_dark,.193,10)
    rod(m,(0,-.231,0),(0,-.197,0),.179,'bd783e',.18,10)
    if full:
        rod(m,(0,-.171,0),(0,-.155,0),.173,'!ff9e36',.166,10)
        gem(m,(0,.233,.156),(.042,.042,.026),brass)

def _timber(z, a,b, w=.31,detail=1):
    x,y=a
    x1,y1=b
    h=hypot(x1-x,y1-y)
    M=T((x+x1)*.5,(y+y1)*.5,z)*Z(atan2(x-x1,y1-y))
    box(M,(0,0,0),(w,h+.12,.39),_pick(wood))
    # bevel, knots, and old screw heads.
    if detail:
        box(M,(-w*.42,0,.198),(.029,h+.065,.012),rim)
        box(M,(w*.41,0,.197),(.031,h+.08,.014),'7c3e2c')
    if detail>1:
        for j in range(2+int(h>1.98)):
            d=_u(.03,.196)*h
            box(M,(_u(-.24,.24)*w,_u(-.34,.34)*h,.202),(.016,d,.012),_pick(('87472c','844632','ce7640')))
        if h>1.3:
            gem(M,(_u(-.22,.22)*w,_u(-.29,.29)*h,.2),(.05,.096,.014),'80432e')
    if detail:
        for s in (-1,1):
            gem(M,(0,s*(h*.5-.15),.211),(.041,.041,.027),brass)

def _arch(z,k):
    detail = 2 if k < 2 else int(k<5)
    for sign in (-1,1):
        x=3.70*sign
        _timber(z,(x,-.08),(x,3.24),.34,detail)
        _timber(z,(x+sign*.1,3.14),(sign*1.58,4.47),.34,detail)
        _timber(z-.026,(x,2.07),(sign*2.66,3.86),.226,detail)
        for y in (.355,2.67):
            box(I,(x,y,z),(.416,.182,.443),iron_dark)
            if detail:
                box(I,(x,y+.069,z+.002),(.423,.026,.449),iron_edge)
                gem(I,(x,y,z+.226),(.04,.04,.026),brass)
        _lamp(T(sign*2.86,2.78,z+.12),k<3)
    _timber(z,(-1.78,4.45),(1.78,4.45),.35,detail)

def _barrel(m):
    # Short stout oaken cask.
    rod(m,(0,.03,0),(0,.46,0),.343,'985135',.398,12)
    rod(m,(0,.46,0),(0,.89,0),.398,'985135',.343,12)
    rod(m,(0,.881,0),(0,.911,0),.315,'c98043',n=12)
    for j in range(12):
        a=m*Y(j*pi/6)
        c=_pick(wood)
        for i in (-1,1):
            box(a*T(0,.46+.203*i,.366)*X(-i*.124),(0,0,0),(.184,.413,.041),c)
    for y,r in ((.095,.406),(.46,.439),(.814,.406)):
        rod(m*Y(pi/12),(0,y-.043,0),(0,y+.046,0),r,iron_dark,n=12)
        rod(m*Y(pi/12),(0,y+.029,0),(0,y+.046,0),r+.004,iron_edge,n=12)
        for j in (-1,0,1):
            gem(m*Y(j*pi/3),(0,y,.965*r),(.022,.022,.022),brass)

def _heap(m,w,d,h,n):
    # Loose coal, a few bright grey seams.
    for j in range(n):
        x=_u(-1,1); z=_u(-1,1)
        r=_u(.092,.185)
        y=max(.05,(1-.55*x*x-.65*z*z))*h
        p=m*T(w*x,y,d*z)*Y(_u(-pi,pi))*X(_u(-.6,.6))
        gem(p,(0,0,0),(r*1.04,r,r*1.16),_pick(coal))
        if j%7==0:
            gem(p,(.016,.8*r,.32*r),(.067,.013,.024),'838bb3')

def cart(m,fill=True):
    box(m,(0,.247,0),(1.37,.148,1.0),iron_dark)
    for x in (-.472,.472):
        for z in (-.468,.468):
            a=m*T(x,.175,z)*X(pi/2)
            rod(a,(0,-.106,0),(0,.106,0),.181,iron_dark,n=12)
            rod(a,(0,-.114,0),(0,.114,0),.117,iron,n=12)
            rod(a,(0,-.129,0),(0,.129,0),.062,'be7443',n=8)
    for s in (-1,1):
        for j in range(4):
            w=.394+.028*j
            x=.573+.03*j
            y=.376+.181*j
            box(m*T(0,y,w*s)*X(s*.13),(0,0,0),(2*x,.176,.069),('9c5131','b46637','ae5838','c3733e')[j])
            box(m*T(s*x,y,0)*Z(-s*.15),(0,0,0),(.069,.176,2*w),_pick(wood))
        for j in (-1,1):
            a=m*T(.581*s,.646,j*.455)*Z(-s*.15)*X(j*.136)
            box(a,(0,0,0),(.109,.788,.111),iron)
            for y in (-.22,.22):
                gem(a,(0,y,.06*j),(.036,.036,.027),brass)
        box(m,(0,1.014,.496*s),(1.49,.096,.11),iron_dark)
        box(m,(0,1.06,.496*s),(1.49,.031,.111),iron_edge)
        box(m,(.681*s,1.014,0),(.12,.096,.97),iron_dark)
    # Painted mine emblem on the sloped front panel.
    badge=m*T(0,.647,.486)*X(.15)
    rod(badge,(0,0,-.024),(0,0,.015),.251,iron_dark,n=10)
    rod(badge,(0,0,.012),(0,0,.024),.214,'397c83',n=10)
    for s in (-1,1):
        h=badge*Z(s*.71)
        box(h,(0,-.011,.03),(.036,.328,.014),'ffd273')
        for j in (-1,1):
            box(h*T(j*.059,.13,.03)*Z(-.34*j),(0,0,0),(.13,.043,.015),'fff0b0')
    if fill:
        box(m,(0,.917,0),(1.26,.19,.923),coal[1])
        _heap(m*T(0,1,0),.567,.403,.199,28)

_cart = cart

def _gems(m):
    for angle,h,c in [(.54,.326,'24cabb'),(-.32,.462,'79e0db'),(-.77,.26,'33baa9')]:
        a=m*Z(angle)
        rod(a,(0,0,0),(0,h,0),.094,c,.075,5)
        rod(a,(0,h,0),(0,h+.11,0),.075,'!aff9e6',.002,5)

def _mushroom(m,scale):
    a=m*S(scale,scale,scale)
    rod(a,(0,0,0),(0,.19,0),.072,'ffe5af',.045,7)
    ball(a,(0,.20,0),(.156,.096,.156),'e94a3b')
    for i in range(3):
        t=a*Y((i-1)*1.58)
        ball(t,(0,.242,.113),(.034,.024,.03),'fff1b9')

def _ground(rails):
    box(I,(0,-.212,-8),(12,.424,32),'ae7050')
    # Dirt patches and scattered chips. Lower than character shadows.
    for j in range(87):
        x=_u(-3.57,3.57)
        z=_u(-7.68,4.45)
        r=_u(.09,.61)
        m=T(x,_u(.00015,.0018),z)*Y(_u(-.72,.72))
        gem(m,(0,0,0),(r,.0011,r*_u(.21,.82)),_pick(('a46a4e','a6674c','bd815d','b87954','a3654c')))
    for j in range(89):
        x=_u(-3.1,3.1)
        z=_u(-5.42,3.63)
        r=_u(.022,.067)
        gem(I,(x,.006,z),(r,.011,r*.76),_pick(('e1a568','774638','c48b65','824734','d49761')))
    for s in (-1,1):
        for j in range(45):
            x=_u(2.2,4.03)
            z=_u(-8.12,2.11)
            r=_u(.032,.197)*(x/3.4)
            if s>0 and -2.89<z<-1.16:x+=1.47
            gem(I,(x*s,r*.27,z),(1.19*r,r*.68,r),_pick(coal))
    if rails:
        for j in range(28):
            z=-2.27-.709*j
            box(I,(0,.033,z),(1.82,.093,.236),_pick(('673427','81422e','733a28')))
            if j<12:
                for sign in (-1,1):
                    gem(I,(sign*.758,.082,z),(.047,.033,.052),'47455a')
        for x in (-.632,.632):
            box(I,(x,.11,-12.168),(.104,.089,20.118),iron_dark)
            box(I,(x,.159,-12.17),(.134,.027,20.122),'979098')

def mine(cart=True,rails=True):
    _un.seed(129)
    _ground(rails)
    # Cross section with exaggerated timbers and a high vaulted ceiling.
    path=[(4.43,-.51),(4.43,2.78),(3.52,4.1),(1.54,4.99),(0,4.99)]
    for sign in (-1,1):
        for (a,b),(c,d) in zip(path,path[1:]):
            x=sign*(a+c)*.5; y=(b+d)*.5
            m=T(x,y,-10.45)*Z(atan2(sign*(a-c),d-b))
            box(m,(0,0,0),(.33,hypot(a-c,b-d)+.55,23.86),'3d354e')
        for x,y in ((sign*3.82,2.88),(sign*2.31,4.17)):
            box(I,(x,y,-10.4),(.18,.18,22.02),'703831')
    box(I,(0,2.31,-21.83),(9.05,5.83,.22),'3c3046')
    for k in range(6):
        z=.55-3.8*k
        _arch(z,k)
        for s in (-1,1):
            n=5 if k<3 else 3
            for j,(x,y,w,h) in enumerate([(4.12,.36,.55,.91),(4.29,1.47,.48,.83),(4.35,2.46,.55,.86),
                                           (3.99,3.36,.73,.72),(3.11,4.05,.72,.71),(2.01,4.58,.87,.53),(.72,4.99,1.18,.43)]):
                for i in range(n):
                    m=T(s*(x+_u(-.06,.13)),y+_u(-.18,.18),z-_u(-.29,.14)-(i-.17)*3.8/n)*X(_u(-.31,.31))*Z(_u(-.29,.29))
                    gem(m,(0,0,0),(w,h,3.13/n),_pick(stone))
            # Coal deposits near floor.
            for j in range(23 if k<3 else 8):
                x=_u(3.29,4.05)
                d=_u(z-3.7,z+.19)
                r=_u(.15,.43)
                if k==0 and s>0 and d<-.68: x+=.5
                gem(T(x*s,max(.04,(x-3.15)*_u(.13,.76)),d)*Y(_u(0,3.14)),(0,0,0),(1.1*r,r,r*1.28),_pick(coal))
            if k<3:
                _gems(T(3.35*s,.21,z-.55)*Y(s*.21))
                zc=z-(2.84 if k==0 and s==1 else 2.32-.36*k)
                yc=(1.74 if k==0 and s==1 else 1.42+.4*k*(1 if s>0 else -.62))
                _gems(T(3.89*s,yc,zc)*Z(s*(1.21+.12*k))*Y(s*.12))
                # Small piles and ore stones break up the seam between wall and ground.
                for j in range(6):
                    d=z-3.1+.13*j
                    x=3.33-.13*cos((j-3)*.9)
                    if k==0 and s>0: x+=.52
                    gem(T(x*s,.12,d)*Y(1.45*j),(0,0,0),(.31,_u(.14,.39),.24),_pick(coal))
    # A couple of resting piles beside the long vanishing point.
    for s in (-1,1):
        for j in range(14):
            x=_u(1.25,3.25)
            gem(T(x*s,.12,_u(-19,-16))*Y(j),(0,0,0),(.81,.88*x-.76,.85),_pick(stone))
    if cart:
        shadow(I,2.88,-1.97,.945,.795)
        _cart(T(2.85,0,-1.96)*Y(-.243))
    for x,z,size in ((-2.93,-1.77,1.13),(-2.29,-1.41,.82),(3.04,-6.13,1.19)):
        shadow(I,x,z,.49*size,.49*size)
        _barrel(T(x,0,z)*S(size,size,size))
    for x,z,sz in ((-2.98,-.73,1.01),(-2.73,-.61,.62),(2.93,.26,.8),(3.12,.17,1.31)):
        _mushroom(T(x,0,z),sz)
