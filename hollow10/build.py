from pathlib import Path
import base64,json,subprocess,os,re
os.chdir(Path(__file__).parent)
bin=Path('node_modules/.bin')/('esbuild.cmd' if os.name=='nt' else 'esbuild')
subprocess.run([str(bin),'src/main.js','--bundle','--minify','--format=iife','--outfile=game.js'],check=True)
fonts=''
for font,file in [('Fat','lilita-one'),('Body','fredoka'),('Title','luckiest-guy')]:
 fonts+='@font-face{font-family:'+font+';src:url(data:font/woff2;base64,'+base64.b64encode(Path(f'assets/{file}.woff2').read_bytes()).decode()+')}\n'
game=re.sub('</script',r'<\\/script',Path('game.js').read_text(encoding='utf-8'),flags=re.I)
cabinet=json.dumps(Path('assets/Bootyhole-First.html').read_text(encoding='utf-8')).replace('<',r'\u003c')
film=base64.b64encode(Path('assets/matinee.webm').read_bytes()).decode('ascii')
html=Path('template.html').read_text(encoding='utf-8').replace('%FONTS%',fonts).replace('%FILM%',film).replace('%CODE%',game).replace('%CABINET%',cabinet)
output=Path('../Smoove-Hollow-10.html')
temp=output.with_suffix('.tmp')
temp.write_text(html,encoding='utf-8')
temp.replace(output)
