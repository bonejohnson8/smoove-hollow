"""Render the game's MIDI arrangements with its own Web Audio instruments.
Run from hollow7 with Python Playwright and Chromium.

    python qa/radioSound.py                     # song timing/mix + station changes
    python qa/radioSound.py disc0 --seconds 40 --save
    python qa/radioSound.py --full --save --out /tmp/takes

The WAV is stereo 16-bit PCM. The live check uses a real AudioContext and a
short, deliberately uneven fixture to exercise scheduling across wraps.
"""
from pathlib import Path
import argparse, base64, json, os, re, wave
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / 'src'

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('songs', nargs='*')
    parser.add_argument('--data', type=Path, default=SRC / 'records.json')
    parser.add_argument('--out', type=Path, default=HERE)
    parser.add_argument('--seconds', type=float, default=25)
    parser.add_argument('--offset', type=float, default=0)
    parser.add_argument('--rate', type=int, default=24000)
    parser.add_argument('--full', action='store_true')
    parser.add_argument('--save', action='store_true')
    parser.add_argument('--live', action='store_true', help='also exercise user controls on a specified song run')
    args = parser.parse_args()
    records = json.loads(args.data.read_text(encoding='utf8'))
    index = {row['id']:row for row in records}
    assert index and len(index)==len(records), 'Missing or duplicate record IDs'
    music = (SRC/'music.js').read_text(encoding='utf8').replace('export function ', 'function ')
    # Use the same implementation as the game, except expose the active stream
    # and substitute Chromium’s offline audio context for WAV export.
    music = music.replace('    tone,unlock,suspend,','    snapshot:()=>stream, play, tone,unlock,suspend,')
    assert 'snapshot:()=>stream' in music and 'ac=new C()' in music
    with sync_playwright() as pw:
        exe = os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').exists() else None)
        browser = pw.chromium.launch(executable_path=exe,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        page = browser.new_page()
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.evaluate('data=>{window.records=data}',records)
        page.evaluate('()=>{'+music.replace('ac=new C()', 'ac=window.mock')+RENDER+'}')
        if args.save: args.out.mkdir(parents=True,exist_ok=True)
        for key in args.songs or index:
            row=index[key]
            total=row['beats']*60/row['bpm']
            seconds=total if args.full else args.seconds
            settings=dict(key=key,seconds=seconds,rate=args.rate,offset=args.offset,save=args.save)
            info=page.evaluate('o=>render(o)',settings)
            print(key, row.get('title','')[:45],info,flush=True)
            assert abs(total-info['duration']) < 1e-6
            assert len(row['notes'])==info['notes'], (key, 'invalid notes skipped')
            if args.full and not args.offset:
                assert info['attacks']==info['notes'], (key,'skipped or repeated note')
            if info['attacks']:
                assert info['rms'] < -12 and info['rms'] > -70
                assert info['peak'] < 0, (key,'clipping')
            if args.save:
                assert re.fullmatch('[a-zA-Z0-9_.-]+',key)
                path=args.out/('music-'+key+'.wav')
                with wave.open(str(path),'wb') as output:
                    output.setnchannels(2)
                    output.setsampwidth(2)
                    output.setframerate(args.rate)
                    for i in range(0,info['bytes'],192000):
                        output.writeframesraw(base64.b64decode(page.evaluate('n=>getPcm(n)',i)))
                print('  saved',path,flush=True)
        if args.live or not args.songs:
            print(page.evaluate('()=>levels()'),flush=True)
            page.evaluate('()=>{'+music.replace('ac=new C()', 'ac=window.sound=new C()')+LIVE+'}')
            print(page.evaluate('()=>live()'),flush=True)
        browser.close()
        assert not errors, errors

RENDER = """
  window.render=async ({key,seconds,rate,offset,save})=>{
    const row=records.find(r=>r.id===key)
    const duration=row.beats*60/row.bpm
    const start=(offset%duration+duration)%duration
    const pre=Math.min(start,6)
    const lead=Math.floor(rate*pre)
    const frames=Math.round(rate*seconds)
    const ac=window.mock=new OfflineAudioContext(2,frames+lead,rate)
    const m=createMusic(records)
    m.tune(key);m.unlock()
    const s=m.snapshot()
    if(!s?.score.record)throw Error('Missing record '+key)
    clearInterval(s.id)
    const {score}=s
    let count=0
    let setup=0
    // A rolling look-ahead also keeps long bounces lightweight. Scheduling
    // every voice at frame zero would keep thousands of silent nodes alive.
    const span=Math.min(ac.length/rate,pre+seconds)
    let index=0,origin=pre-start
    const schedule=until=>{
      const before=performance.now()
      while(true){
        const note=score.notes[index],when=origin+note[0]
        if(when>=until-1e-9)break
        if(when>=0){m.play(s,note,when);count++}
        if(++index===score.notes.length){index=0;origin+=duration}
      }
      setup+=performance.now()-before
    }
    const windowLength=2
    schedule(Math.min(windowLength,span))
    const pending=[]
    for(let t=windowLength;t<span;t+=windowLength){
      pending.push(ac.suspend(t-.19).then(async()=>{
        schedule(Math.min(t+windowLength,span))
        await ac.resume()
      }))
    }
    const output=await ac.startRendering()
    await Promise.all(pending)
    let max=0,energy=0,stereo=0
    const L=output.getChannelData(0),R=output.getChannelData(1)
    const pcm=save?new Int16Array(2*frames):null
    for(let n=0;n<frames;n++){
      const l=L[lead+n],r=R[lead+n]
      if(!Number.isFinite(l+r))throw Error('Non-finite sample at '+n)
      max=Math.max(max,Math.abs(l),Math.abs(r))
      energy+=l*l+r*r;stereo+=(l-r)*(l-r)
      if(pcm){
        pcm[n*2]=Math.round(l*32767)
        pcm[n*2+1]=Math.round(r*32767)
      }
    }
    window.bytes=pcm?new Uint8Array(pcm.buffer):new Uint8Array()
    const db=x=>+((10*Math.log10(x+1e-16)).toFixed(2))
    return {
      notes:score.notes.length,attacks:count,duration:score.duration,bytes:bytes.length,
      peak:db(max*max),rms:db(energy/(frames*2)),side:db(stereo/(frames*4)),
      setupMs:+setup.toFixed(1)
    }
  }
  window.getPcm=start=>{
    let s=''
    const end=Math.min(bytes.length,start+192000)
    for(let i=start;i<end;i+=10000)s+=String.fromCharCode(...bytes.subarray(i,Math.min(i+10000,end)))
    return btoa(s)
  }
  // Sample the actual gain graph as a held note plays. Confirm that muting
  // the cinema score also fades its delay tail and leaves effects available.
  window.levels=async()=>{
    const drone={id:'mixcheck',style:'folk',bpm:120,beats:8,notes:[[0,69,7,100,0]]}
    const rate=24000,ac=window.mock=new OfflineAudioContext(2,rate*3.5,rate)
    const m=createMusic([drone])
    m.tune(drone.id);m.unlock()
    const s=m.snapshot()
    clearInterval(s.id)
    m.play(s,s.score.notes[0],0)
    const events=[
      [.6,()=>m.duck(.25)],[1.05,()=>m.duck(1)],
      [1.5,()=>m.mute(true)],[1.95,()=>m.mute(false)],
      [2.4,()=>m.tune('silent')],[2.96,()=>m.tone(440,.25)]
    ]
    const pending=events.map(([t,fn])=>ac.suspend(t).then(()=>{fn();return ac.resume()}))
    const output=await ac.startRendering()
    await Promise.all(pending)
    const left=output.getChannelData(0)
    const db=(start,end)=>{
      let energy=0
      const points=left.subarray(Math.round(start*rate),Math.round(end*rate))
      for(const v of points)energy+=v*v
      return +(10*Math.log10(energy/points.length+1e-16)).toFixed(2)
    }
    const normal=db(.37,.59),duck=db(.88,1.04),restored=db(1.32,1.49)
    const mute=db(1.72,1.9),unmute=db(2.24,2.38),cinema=db(2.78,2.91),fx=db(2.96,3.1)
    const values={normal,duck,restored,mute,unmute,cinema,fx}
    if(!(normal>-50&&duck<normal-8&&duck>normal-18&&restored>normal-6&&mute<-90&&
         unmute>normal-6&&cinema<-90&&fx>-55))throw Error('Gain test failed: '+JSON.stringify(values))
    return 'PASS measured mix (dBFS) '+JSON.stringify(values)
  }
"""

LIVE = """
  window.live=async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms))
    const check=(x,what)=>{if(!x)throw Error('Station check failed: '+what)}
    const test={id:'clock',bpm:123,beats:1.75,notes:[[0,60,.4,99,0],[.25,37,.1,92,9],[1.25,55,.31,92,4]]}
    const m=createMusic([...records,test])
    for(const r of records){
      m.tune(r.id)
      const q=m.position()
      check(q.id===r.id&&!q.playing&&q.beat===0,'before unlock')
    }
    m.tune('clock');m.unlock()
    await wait(215)
    let q=m.position()
    check(q.playing&&q.beat>0&&q.beats===1.75&&q.bpm===123,'live transport')
    const s=m.snapshot()
    m.tune('clock')
    check(s===m.snapshot(),'same tune must not rewind')
    await wait(1950)
    q=m.position()
    const t=sound.currentTime-s.origin-Math.min(.14,sound.outputLatency||.03)
    check(t>s.score.duration*2&&Math.abs((t%s.score.duration)/s.score.beat-q.beat)<.05,'loop phase')
    const ac=sound
    m.mute(true);check(!m.position().playing,'mute')
    m.mute(false);m.duck(0);check(!m.position().playing,'duck')
    m.duck(1);check(m.position().playing,'restore')
    m.suspend(true);await wait(120)
    check(ac.state==='suspended'&&!m.position().playing,'suspend')
    const paused=m.position().beat
    await wait(120);check(paused===m.position().beat,'no drift')
    m.suspend(false);await wait(130);check(m.position().playing,'resume')
    for(let i=0;i<3;i++)for(const row of records){
      m.tune(row.id)
      check(m.position().id===row.id&&m.position().playing,'tune '+row.id)
      await wait(38)
    }
    m.tune('town')
    check(m.position().id==='town'&&m.position().bpm===87,'legacy')
    m.tune('silent');check(!m.position().playing&&m.snapshot()===null,'cinema')
    m.tune('live');check(m.liveTime('live')!==null,'karaoke clock')
    m.tune('invalid');check(!m.position().playing,'unknown record')
    await wait(900);check(s.playing.size===0,'no stray original notes')
    await ac.close()
    return 'PASS loop position, repeated selection, pause, mute, ducking, switching, cinema, old songs and playback cleanup.'
  }
"""

if __name__=='__main__': main()
