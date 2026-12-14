from boot import *
import base64,subprocess,tempfile
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e:print('error',e))
 p.add_script_tag(content=subprocess.check_output(['node_modules/.bin/esbuild','qa/field-gallery.js','--bundle']).decode())
 data=p.evaluate('sheet')
 path=Path(tempfile.gettempdir())/'field-gallery.jpg'
 path.write_bytes(base64.b64decode(data.split(',')[1]))
 print(path)
 b.close()
