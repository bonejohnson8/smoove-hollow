"""Make the same-origin web build. Provide the TV player at /live on tv.slop.cc."""
from pathlib import Path
import os, subprocess, re, sys, zipfile, base64, hashlib, json
os.chdir(Path(__file__).resolve().parent)
subprocess.run([sys.executable,'build.py'],check=True)
with zipfile.ZipFile('../Grand-Tour-Host.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as out:
 hashes={}
 def emit(name,data):
  if isinstance(data,str):data=data.encode('utf-8')
  hashes[name]=hashlib.sha256(data).hexdigest()
  out.writestr('picture-show/'+name,data)
 for p in sorted(Path('assets').glob('*')):
  if p.suffix in ('.woff2','.txt','.webm'):emit(p.as_posix(),p.read_bytes())
 fonts=''.join('@font-face{font-family:'+font+';src:url(./assets/'+file+'.woff2)}\n' for font,file in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')])
 def externalize(html,base):
  idx=0
  def replace(m):
   nonlocal idx
   kind=m[1];body=m[2]
   if kind=='style':
    emit(base+'.css',body)
    return '<link rel="stylesheet" href="./'+base+'.css">'
   idx+=1;fn=base+'-'+str(idx)+'.js'
   emit(fn,body)
   return '<script src="./'+fn+'"></script>'
  return re.sub(r'<(style|script)>(.*?)</\1>',replace,html,flags=re.S)
 page=Path('template.html').read_text(encoding='utf-8').replace('%FONTS%',fonts)
 page=page.replace('type="application/octet-stream">%FILM%', 'type="application/octet-stream" data-src="./assets/matinee.webm">')
 page=page.replace('<script>window.CABINET=%CABINET%;</script><script>%CODE%</script>','<script src="./game.js"></script>')
 pwa=Path('pwa')
 page=page.replace('</head>','''<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="./icon-180.png">
<link rel="icon" sizes="192x192" type="image/png" href="./icon-192.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Smoove Hollow">
<script src="./install.js" defer></script></head>''')
 assert not re.search('%[A-Z]+%',page)
 emit('index.html',externalize(page,'game'))
 emit('game.js',Path('game.js').read_bytes())
 cabinet=Path('assets/Bootyhole-First.html').read_text(encoding='utf-8')
 for f in sorted(Path('assets').glob('*.woff2')):
  cabinet=cabinet.replace('data:font/woff2;base64,'+base64.b64encode(f.read_bytes()).decode(),'./'+f.as_posix())
 def soundtrack(m):
  emit('assets/runner.mp3',base64.b64decode(m[1],validate=True))
  return './assets/runner.mp3'
 cabinet=re.sub('data:audio/mpeg;base64,([0-9a-zA-Z/+=]+)',soundtrack,cabinet)
 assert not re.search('data:(font|audio)/',cabinet)
 emit('runner.html',externalize(cabinet,'runner'))

 # Keep startup small. Files in the on-demand arcade, matinee and TV run separately.
 extras=['manifest.webmanifest','install.js','icon-180.png','icon-192.png','icon-512.png']
 for name in extras:emit(name,(pwa/name).read_bytes())
 core=['index.html','game.css','game.js',*extras,*sorted(n for n in hashes if n.endswith('.woff2'))]
 shell=json.dumps({name:hashes[name] for name in core},sort_keys=True,indent=2)
 worker=(pwa/'worker.js').read_text(encoding='utf-8').replace('%SHELL%',shell)
 revision=hashlib.sha256(worker.encode('utf-8')).hexdigest()[:24]
 emit('worker.js',worker.replace('%RELEASE%',revision))
