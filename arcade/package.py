from pathlib import Path
import base64, json,sys
D=Path(__file__).resolve().parent
def data(f,m):return 'data:'+m+';base64,'+base64.b64encode(f.read_bytes()).decode()
s=(D/'index.in').read_text()
licenses=''
for name,weight in [('luckiest-guy',400),('lilita-one',400),('fredoka',600)]:
 root=D/'node_modules/@fontsource'/name
 s=s.replace('@@'+name+'@@',data(root/f'files/{name}-latin-{weight}-normal.woff2','font/woff2'))
 licenses+=name+'\n'+(root/'LICENSE').read_text()+'\n'
s=s.replace('@@licenses@@',licenses.replace('--','- -'))
sprites={p.stem:data(p,'image/webp') for p in sorted((D/'art').glob('*.webp'))}
s=s.replace('@@sprites@@',json.dumps(sprites)).replace('@@song@@',data(D.parent/'Its-Over-Preview.mp3','audio/mpeg'))
for name in ['interface','game','engine']:
 p=D/(name+'.js')
 s=s.replace('@@'+name+'@@',p.read_text() if p.exists() else '')
s=s.replace("@@track@@",(D/"track.js").read_text())
(D.parent/'Bootyhole-First.html').write_text(s)
