"""Run with python qa/valeProjection.py. Only the Vale scenery is bundled."""
import os
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    root = Path(__file__).resolve().parents[1]
    default = '/tmp/chromium' if Path('/tmp/chromium').is_file() else None
    chrome = os.environ.get('CHROME_BIN') or default
    with tempfile.TemporaryDirectory(prefix='vale-projection-') as tmp:
        bundle = Path(tmp) / 'valeProjection.js'
        subprocess.run([
            str(root / 'node_modules/.bin/esbuild'), 'qa/valeProjection.js',
            '--bundle', '--log-level=warning', f'--outfile={bundle}'
        ], cwd=root, check=True)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
            try:
                page = browser.new_page()
                failures = []
                page.on('pageerror', lambda e: failures.append(str(e)))
                page.add_script_tag(path=str(bundle))
                result = page.evaluate('window.projectionResult')
                if failures or not result:
                    raise RuntimeError(f'Projection test did not complete. {failures}')
            finally:
                browser.close()
        if not result['count'] or result['errors']:
            raise AssertionError(result)
        print(f"Vale camera PASS  {result['count']:,} triangle samples across "
              f"{result['frames']} frames, 0 scenery intrusions.")


if __name__ == '__main__':
    main()
