"""Offline Web Audio regression. Execute from hollow9, with Playwright Chromium installed."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
music=Path('src/music.js').read_text().replace('export function ', 'function ').replace('ac=new C()', 'ac=window.mock')
porch=Path('src/porchTune.js').read_text().replace('export function ','function ')
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    p=br.new_page()
    result=p.evaluate("async()=>{"+music+";{"+porch+"""
      const rate=24000
      const ac=window.mock=new OfflineAudioContext(2,rate*62,rate)
      const m=createMusic([]);m.tune('silent')
      const state={porch:{replies:0}}
      const band=porchTune({music:m,state})
      band.tick(.05,0,false);m.unlock()
      let count=0
      const create=ac.createOscillator.bind(ac)
      ac.createOscillator=()=>{count++;return create()}
      for(let j=1;j<1240;j++){
       ac.suspend(.05*j).then(()=>{
        if([96,192,288].includes(j))band.join(j/96-1)
        if(j===720){
         state.porch.replies=7
         for(let i=0;i<3;i++)band.join(i)
       }
       if(j===1080)band.finish()
        if(j===1120)m.mute(true)
        if(j===1150)m.mute(false)
        if(j===1190){band.leave();band.leave();band.join(0)}
        band.tick(.05,j<96?0:j<192?1:j<288?3:7,j>=336&&j<1081)
        ac.resume()
       })
      }
      const audio=await ac.startRendering()
      const left=audio.getChannelData(0),right=audio.getChannelData(1)
      const levels=[]
      for(const [start,end] of [[0,4.8],[4.8,9.6],[9.6,14.4],[14.4,16.8],[16.8,36],[36,54],[54,55.8],[56.4,57.4],[57.6,59.5],[60,62]]){
        let hi=0,power=0,diff=0
        for(let i=start*rate;i<end*rate;i++){
          hi=Math.max(hi,Math.abs(left[i]),Math.abs(right[i]))
          power+=left[i]**2+right[i]**2
          diff+=Math.abs(left[i]-right[i])
        }
        const rms=Math.sqrt(power/(2*(end-start)*rate))
        levels.push([start,end,rms,hi,diff])
      }
      return [levels,count]
    }}""")
    variants=p.evaluate("async()=>{"+porch+"""
      const mixes=[]
      for(let replies=0;replies<8;replies++){
        const ac=new OfflineAudioContext(2,24000*3,24000)
        const music={effectVoice:f=>f(ac,ac.destination)}
        const band=porchTune({music,state:{porch:{replies}}})
        for(let j=1;j<60;j++){
          ac.suspend(.05*j).then(()=>{band.tick(.05,7,true);ac.resume()})
        }
        const a=await ac.startRendering()
        let sum=0
        for(const sample of a.getChannelData(0))sum+=sample*sample
        mixes.push(sum)
      }
      return mixes
    }""")
    assert len(set(variants))==8,variants
    print('PASS all eight combinations have distinct first bars')
    br.close()
levels,count=result
for start,end,rms,peak,diff in levels:
    print(f'{start:.1f}–{end:.1f} s   RMS {rms:.4f}   peak {peak:.4f}')
    if start in [56.4,60]:
        assert peak<.0001
    else:
        assert .002<rms and peak<.8 and diff>0
assert levels[0][2]<levels[2][2]<levels[4][2]
assert levels[4][2]!=levels[5][2]
assert 300<count<1700
print('PASS guest layers, dance, ending, mute, unmute and exit.',count,'sources over 62 seconds')
