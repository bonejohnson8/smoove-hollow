"""Restore optional save-migration fixtures without overwriting local files."""
from pathlib import Path
import tarfile
root=Path(__file__).resolve().parent
dest=root/'fixtures'
dest.mkdir(exist_ok=True)
with tarfile.open(root/'history.tar.xz','r|xz') as archive:
 for member in archive:
  assert member.isfile() and Path(member.name).name==member.name and member.name.startswith('Smoove-Hollow') and member.name.endswith('.html')
  content=archive.extractfile(member).read()
  target=dest/member.name
  if target.exists():
   if target.read_bytes()!=content:raise FileExistsError(target)
  else:
   with target.open('xb') as f:f.write(content)
  print(target.name,len(content))
