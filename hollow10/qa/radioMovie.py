"""Offline stereo score for the Hollow Radio gameplay film.

    python qa/radioSound.py disc0 disc4 disc5 disc6 disc7 --seconds 36 --rate 48000 --save --out /tmp/rtakes
    python qa/radioMovie.py [--takes /tmp/rtakes] [--out /tmp/hollow-demo.wav]

The source cues are the actual game's Web Audio instruments. Everything else,
including wind and fireworks, is synthesized here. There are no network calls.
"""
import argparse, json, re
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = Path(__file__).resolve().parent
RATE, FPS = 48000, 20
rng = np.random.default_rng(7519)
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--takes', type=Path, default=Path('/tmp/rtakes'))
args.add_argument('--out', type=Path, default=Path('/tmp/hollow-demo.wav'))
options = args.parse_args()
route = (HERE/'airRoute.js').read_text()
cuts = re.findall(r"\[\s*'([a-zA-Z]+)'\s*,\s*(\d+)\s*,\s*\(", route.split('const clips=')[1].split('window.list=')[0])
starts, frames = {}, 0
for name, length in cuts:
    starts[name] = frames/FPS
    frames += int(length)
duration = frames/FPS
n = frames*RATE//FPS
music = np.zeros((n,2),np.float32)
effects = np.zeros_like(music)
songs = json.loads((HERE.parent/'src/records.json').read_text())
beat = 60/songs[5]['bpm']
s = starts
def ix(t): return round(t*RATE)
def clock(t): return np.arange(ix(t))/RATE
def band(x,lo,hi):
    return sosfilt(butter(2,[lo,hi],'bandpass',fs=RATE,output='sos'),x,axis=0)
def noise(t,lo,hi):
    x=band(rng.standard_normal(len(t)),lo,hi)
    return x/np.sqrt(np.mean(x*x))
def fade(t,lo,hi):
    return .5-.5*np.cos(np.pi*np.clip((t-lo)/(hi-lo),0,1))
def play(when,src,pan=0):
    a=ix(when)
    length=min(len(src),n-a)
    if length<=0:return
    x=src[:length]
    if x.ndim==1:
        x=x[:,None]*np.sqrt(np.array([1-pan,1+pan]))
    effects[a:a+length]+=x

def record(disc,when,until,level,attack=.14,release=.24,offset=0,receiver=None):
    rate,x=wavfile.read(options.takes/f'music-disc{disc}.wav')
    assert rate==RATE and x.dtype==np.int16 and x.shape[1]==2
    i,j,k=ix(when),ix(until),ix(offset)
    assert k+j-i<=len(x),'Render longer source WAVs with qa/radioSound.py'
    x=x[k:k+j-i].astype(np.float32)/32768
    t=np.arange(j-i)/RATE
    env=np.sqrt(fade(t,0,attack)*(1-fade(t,t[-1]-release,t[-1])))
    if receiver:
        # Narrow, papery speaker sound during the dial close-up. Restore
        # the stereo field as the same tune opens out over the landscape.
        a,b=receiver
        mono=band(x.mean(axis=1),310,4900)
        blend=.82*fade(t+when,a-.08,a+.14)*(1-fade(t+when,b-.37,b+.04))
        x+=(mono[:,None]*1.26-x)*blend[:,None]
    music[i:j]+=x*(level*env[:,None])

# Use the exact station selections. Keep Agartha rolling through the brief
# travel shots so the player hears one uninterrupted trip across the ridge.
dial=s['radio']
second,selected=dial+112/60,dial+187/60
concert=s['premiere']-17/60
record(6,0,s['village']+.045,.88,.042,.24)
record(0,s['village']-.16,s['mine']+.06,.94,.19,.22)
record(7,s['mine']-.02,second+.043,1.28,.054,.10,receiver=(dial,selected+.4))
record(6,second,selected+.03,.92,.032,.082,receiver=(dial,selected+.4))
record(5,selected,s['night']+.035,1.05,.045,.40,receiver=(dial,s['air']+.1))
record(4,s['night']-.055,concert+.122,.91,.16,.51)
record(5,concert,duration-.36,1.08,.18,.59,offset=16*beat)
# Leave the reveal a moment of space before the final chorus.
t=np.arange(n)/RATE
live=concert+2.49
music*=np.interp(t,[0,dial-.1,dial,selected,s['air'],s['bluff'],s['launch']+1,
                    s['gold'],s['night'],s['tower'],s['ready'],concert,live-.13,live+.12,duration],
                 [1,1,.91,.92,1.03,.94,1.03,1,1,.96,.87,.77,.70,1.09,1])[:,None]

def bell(at,midi,g=.044,pan=0,decay=.13,slide=0):
    u=clock(decay*6)
    freq=440*2**((midi-69)/12)
    theta=2*np.pi*freq*(u+slide*(u-.035*(1-np.exp(-u/.035))))
    x=np.sin(theta)+.19*np.sin(2.002*theta)*np.exp(-u*18)+.12*np.sin(.5*theta)
    x*=g*(1-np.exp(-u*410))*np.exp(-u/decay)*(1-fade(u,u[-1]-.03,u[-1]))
    play(at,x,pan)
    play(at+.119,x*.19,-pan)
def breath(at,d,lo,hi,g,pan=0):
    u=clock(d)
    x=noise(u,lo,hi)*np.sin(np.pi*u/d)**2
    play(at,g*x,pan)
def bloom(at,notes,g,spacing=.077,decay=.14):
    for j,note in enumerate(notes):bell(at+j*spacing,note,g,.2*(j%3-1),decay)

# Move-in chime, butterfly net and stone strikes. The first tile is already
# in motion at the cut. Each subsequent strike takes 38 simulation steps.
bloom(s['village']-.10,[72,76,79],.032)
breath(s['village']+.085,.25,1080,4900,.007,-.32)
bell(s['village']+.26,86,.026,.28,.085)
for j in range(5):
    at=s['mine']+.012+max(0,j*38-4)/60
    u=clock(.34)
    thud=np.sin(2*np.pi*(57*u+(1.8+j%2*.9)*(1-np.exp(-u*65))))
    x=.087*thud*np.exp(-u*25)+.064*noise(u,390,3900)*np.exp(-u*65)
    x+=.026*np.sin(2*np.pi*(741+j*36)*u)*np.exp(-u*21)
    x*=fade(u,0,.0015)
    play(at,x,-.13)
    play(at+.09,.23*x,.51)
    breath(at+.024,.18,1200,6700,.005,.26)
    if j in (1,3,4):bell(at+.061,[0,71,0,76,79][j],.057,.22,.112,.014)

# Station detents and a brief wash of static at the audible retunes.
for k in (37,112,187):
    at=dial+k/60
    bell(at-.081,81,.022,-.17,.027,-.15)
    breath(at-.068,.126,480,6800,.021)
    bell(at,68 if k==187 else 72,.03,.15,.056)
breath(s['vinyl']-.18,.30,650,8000,.009)
# Compute drop times from the same angular speed and 60 Hz input window.
hits=0
omega=2*np.pi*songs[5]['bpm']/300
delta=2.04+((5*3)%7)*.39-omega*(.001+16/60)
for i in range(round((s['ridge']-s['vinyl'])*60)):
    if abs(delta)<.04:
        at=s['vinyl']+i/60
        bell(at,[68,72,80][hits],.068,hits*.38-.38,.14,.012)
        breath(at-.024,.068,750,6000,.012)
        hits+=1
        if hits==3:
            bloom(at+.064,[75,80,84],.032)
            break
        delta=2.04+((5*3+hits*5)%7)*.39
    delta-=min(3.15,omega+.18*hits)/60
assert hits==3

# Moving air. Independent gusts on either side of the glider, with a narrow
# whistle that grows while the wing is banked. Times are from glideRun.mjs.
takeoff=s['launch']+1
finish=s['landing']+269/60
u=clock(finish-takeoff+1.3)
for side in (-1,1):
    gust=.58+.24*np.sin(1.2*u+side)+.13*np.cos(2.6*u+side*2)
    x=.007*noise(u,110,830)+.0039*noise(u,440,4700)
    x+=.0027*np.sin(2*np.pi*337*u+7*np.sin(3*u+side))
    play(takeoff-.42,x*gust*fade(u,0,1.3)*(1-fade(u,u[-1]-1.26,u[-1])),side*.85)
breath(takeoff-.15,.73,95,2700,.012)
bell(takeoff,68,.046,-.21,.085,.5)
bell(takeoff+.14,80,.03,.27,.13,.14)
for a,note,pan in [(s['valley']+32/60,75,-.35),(s['valley']+174/60,77,.27),
                   (s['landing']+33/60,80,-.42),(s['landing']+166/60,82,.29)]:
    breath(a-.19,.36,164,1770,.012,pan)
    bell(a,note,.051,pan,.108)
    bell(a+.071,note+7,.028,-pan,.123)
bloom(finish,[68,72,75,80,84],.04,.095)
breath(s['night']-.54,.71,640,4900,.008,-.2)
# Dewey's Kite. Keep each star in tune with Nightdrive's accompaniment.
for j,dt in enumerate([.94,1.22,1.52,1.83,2.11,2.35]):
    bell(s['stars']+dt,[64,65,67,71,72,76][j],.056,(-.36,.32,.04)[j%3],.17)
bloom(s['stars']+2.55,[69,72,76,81],.041,.132,.236)
bell(s['ready'],79,.034,0,.1,.04)

# The first ignition and subsequent button presses on the live stage.
def firework(at,pan,g):
    u=clock(1.03)
    boom=np.sin(2*np.pi*(51*u+.96*(1-np.exp(-u*93))))
    x=(.047*boom+.026*noise(u,62,280))*np.exp(-u*6)
    x+=.021*noise(u,450,4800)*np.exp(-u*16)
    play(at,g*x*fade(u,0,.005),pan)
    for _ in range(19):
        v=clock(.09)
        x=noise(v,1800,7900)*np.exp(-v*rng.uniform(65,155))*fade(v,0,.0007)
        play(at+rng.uniform(.073,.59),rng.uniform(.004,.014)*g*x,rng.uniform(-.85,.85))
breath(live-.8,.84,280,5700,.012)
firework(live,-.28,1.32)
firework(live+.096,.41,.95)
for j,f in enumerate(range(170,round((duration-s['premiere'])*60),34)):
    if j%2==0:firework(s['premiere']+f/60,(-1)**(j//2)*.45,.69)
    else:bell(s['premiere']+f/60,80,.022,.24,.099,.36)
bloom(concert+18*beat,[49,56,61,65,68,75,80],.069,.041,.245)
# Linked stereo peak control preserves the image. Leave room for AAC overs.
x=music+effects
x*=fade(t,0,.015)[:,None]*(1-fade(t,duration-.36,duration))[:,None]
x*=10**(-18.1/20)/np.sqrt(np.mean(x*x))
peaks=maximum_filter1d(np.max(abs(x),axis=1),ix(.026))
gain=uniform_filter1d(np.minimum(1,.82/np.maximum(.001,peaks)),ix(.02))
x*=gain[:,None]
true_peak=np.max(abs(resample_poly(x,2,1,axis=0)))
if true_peak>.864:x*=.864/true_peak
options.out.parent.mkdir(exist_ok=True,parents=True)
wavfile.write(options.out,RATE,np.round(x*32767).astype('<i2'))
print(options.out,frames,'frames',n,'samples',duration,'seconds')
print('Stereo RMS %.2f dBFS, sample peak %.2f dBFS'%(10*np.log10(np.mean(x*x)),20*np.log10(abs(x).max())))
