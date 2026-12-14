"""Optional icon export. The pre-rendered PNGs are included in source."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else None),args=['--no-sandbox'])
 p=b.new_page()
 p.set_content('<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+(root/'lantern.svg').read_text())
 for size in (180,192,512):
  p.set_viewport_size({'width':size,'height':size})
  p.screenshot(path=str(root/f'icon-{size}.png'))
 b.close()
