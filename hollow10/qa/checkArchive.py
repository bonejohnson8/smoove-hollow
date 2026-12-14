"""Compare arrangements, movies, fonts, audio assets and scores against Hollow Radio 7."""
from pathlib import Path
import zipfile,hashlib
base=Path(__file__).resolve().parents[1]
reference={'assets/Bootyhole-First.html': '36572ca7297136144bc956116ff26a7d384fb0cbac943365159215e064157a60',
 'assets/fredoka-LICENSE.txt': '9bbd4f5f107895d5a213579b73821fadd05105241cf4360e86050199fcfd6034',
 'assets/fredoka.woff2': 'b62f2898de150f019961f4884a49f83dcd2ce74375be5e0992c594ebb8f30294',
 'assets/lilita-one-LICENSE.txt': '2db08f46f614cf63e96dc99390112b2a1d2c4171370443f510e2163fd4ad40eb',
 'assets/lilita-one.woff2': 'd2575d4fa3632580aafcbcdf6978b3b57e144b90cf5bd9c2c98194f28b869704',
 'assets/luckiest-guy-LICENSE.txt': '537aa64935057b48bf55502bb5662230aa2914fc8fd1d5955a786a3bb2056894',
 'assets/luckiest-guy.woff2': '3877b522181765adf66ba89bd68d288ecb9f2483b441baab3424646b0c7aaa0a',
 'assets/matinee.webm': '3065c3f19ac05537d0bc8ee3e0cf37b40d51de3ef2420de5313906c82229bc80',
 'assets/three-LICENSE.txt': 'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601',
 'score/arrange.py': '7fd208831dc98e44280b14f7345b4dca75521a4ee50d41a97f7b3415b0b815bd',
 'score/credits.txt': 'b99a1f844450e9a228c74358f4e8d51810f9e5f5787afae30d31fe0cf24eca5f',
 'score/groove.py': '54eaf16418d3b03219e52ac97fe8fdc2a4cfd175d8a8ae8991569efe353c3809',
 'score/midi/01-Smoov-Ride.mid': '2971e08293df04bc89b6b727347dd80f8cd4ea48d90329c260ee3005c60a17b1',
 'score/midi/02-Its-Over-in-7-8.mid': '9e83b012df30a9cdaa95cb40bcc2c20b90fc6c3f958da18b432e2a13705758df',
 'score/midi/03-I-Serve-Fries.mid': '7ab1b4b0e04a08f7d8a47583938d408b11072a94f6474b0de3e35270c2edc2bf',
 'score/midi/04-Smoov-Off.mid': '36ccd4a2e3b577b85a5f3226f15e0cdd8222e361e4944ed9ce82d70834986921',
 'score/midi/05-Nightdrive.mid': '92eaecc07480293100168005a5f116c37cb9f277c101d78189183e13d7a38cef',
 'score/midi/06-Agartha-Is-Calling.mid': '78fb982559a78745e5e3bda734dcc24dbbc21b08f5ee609c1208b1bd1e1e6baa',
 'score/midi/07-Still-Attached.mid': 'ea42bf2d0d072469ce732c8ed9308a83c891a6ff08ce556f32a869973e4ecdc6',
 'score/midi/08-Its-Over.mid': 'b0fddbb266acc789b7eddfeffd91098811c62ecf89ab107909cf56bf6613f64b',
 'score/transcribe.py': 'aae8cdca61930aa1423242a2a6c8962c269fa349259d1c9fee0a1912a33ddbd6',
 'src/records.json': 'b42d8273043fbe7b44597255e1d055d7d3ca9870d56defcea4998e3578df2d4c'}
original=base.parent/'Hollow-Radio-Source.zip'
for name,digest in reference.items():
 data=(base/name).read_bytes()
 assert hashlib.sha256(data).hexdigest()==digest,name
if original.is_file():
 with zipfile.ZipFile(original) as z:
  for name in reference:
   assert (base/name).read_bytes()==z.read('hollow7/'+name),name
print('Original score, radio charts, MIDI, arcade and assets identical to Hollow Radio.',len(reference),'files')
print('Release hashes')
for name in ['Smoove-Hollow-10.html','Grand-Tour-Host.zip']:
 p=base.parent/name
 print(name,hashlib.sha256(p.read_bytes()).hexdigest())
