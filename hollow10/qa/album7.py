"""Chaptered stereo copy of Hollow Radio. Make inputs from the game with
python qa/radioSound.py --full --save --rate 44100 --out qa/tracks
then python qa/album7.py qa/tracks. Requires NumPy and FFmpeg.
"""
import sys,json,tempfile,subprocess,wave
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[1]
folder=Path(sys.argv[1])
release=root.parent/'Hollow-Radio-Soundtrack.mp3'
info=json.loads((root/'src/records.json').read_text())
rate=44100
at=0
with tempfile.TemporaryDirectory() as tmp:
 t=Path(tmp)
 meta=t/'album.txt'
 raw=t/'album.raw'
 with raw.open('wb') as f,meta.open('w',encoding='utf8') as m:
  m.write(';FFMETADATA1\ntitle=Hollow Radio\nartist=Smoove Hollow\nalbum=Hollow Radio • Instrumental game score\ngenre=Game soundtrack\ndate=2026\n')
  for j,record in enumerate(info):
   with wave.open(str(folder/('music-'+record['id']+'.wav'))) as w:
    assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(rate,2,2)
    n=w.getnframes()
    assert abs(n/rate-record['beats']*60/record['bpm'])<.01
    audio=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,2).astype('f')
   # Short release ramps at the loop edges and a small pause between records.
   fade=int(rate*.23)
   audio[-fade:]*=np.linspace(1,0,fade)[:,None]
   audio[:120]*=np.linspace(0,1,120)[:,None]
   n+=round(.45*rate) if j<len(info)-1 else 0
   title=record['title']+'   •   '+record['artist']
   print('%02d:%02d'%(at//rate//60,at//rate%60),title)
   m.write(f'[CHAPTER]\nTIMEBASE=1/{rate}\nSTART={at}\nEND={at+n}\ntitle={title}\n')
   audio*=10**(6/20);assert np.max(np.abs(audio))<32000
   f.write(np.rint(audio).astype('<i2').tobytes());f.write(bytes(4*(n-len(audio))))
   at+=n
 subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(rate),'-ac','2','-i',str(raw),'-f','ffmetadata','-i',str(meta),'-i',str(root/'pwa/icon-512.png'),'-map','0:a','-map','2:v','-map_metadata','1','-map_chapters','1','-c:a','libmp3lame','-q:a','1','-c:v','copy','-id3v2_version','3','-metadata:s:v','title=Hollow Radio','-metadata:s:v','comment=Cover (front)',str(release)],check=True)
 data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_chapters','-show_format','-of','json',str(release)]))
 assert abs(float(data['format']['duration'])-at/rate)<.2
 assert len(data['chapters'])==len(info)
 for d,r in zip(data['chapters'],info):assert d['tags']['title'].startswith(r['title'])
 subprocess.run(['ffmpeg','-v','error','-i',str(release),'-map','0:a','-f','null','-'],check=True)
 print('All chapters and full decode passed.',data['format']['duration'],'seconds')
