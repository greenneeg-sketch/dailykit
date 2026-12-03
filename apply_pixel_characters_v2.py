"""Apply the authored character set without modifying original logo/banner assets."""
from pathlib import Path
import re
from build_mascots import DESIGNS
from build_pixel_characters_v2 import PRIMARY
D=Path('dist');aliases={'clock-original.png':'timer.svg','coin.png':'compound.svg','pencil.png':'spelling.svg','paper.png':'pdf-jpg.svg','calendar.png':'lunar.svg','robot.png':'morse.svg'}
names={k+'.svg':k+'.svg' for k in DESIGNS|PRIMARY};names.update(aliases)
changed=0
for p in D.rglob('*'):
 if p.suffix not in ['.html','.js','.json','.css','.webmanifest']:continue
 if 'pixel-mascots' in p.parts:continue
 s=p.read_text();before=s
 for old,new in names.items():s=s.replace('/pixel-mascots/'+old,'/pixel-mascots/v2/'+new)
 if p.name=='game.js':
  s=re.sub(r'/pixel-mascots/(?!v2/)', '/pixel-mascots/v2/',s)
  for old,new in aliases.items():s=s.replace("'"+old+"'","'"+new+"'")
 if s!=before:p.write_text(s);changed+=1
for file in ['build.py','build_en.py','game/build_game.py']:
 p=Path(file);s=p.read_text()
 # Source generators only: paths are still the old generation at this point.
 s=re.sub(r'/pixel-mascots/(?!v2/)', '/pixel-mascots/v2/',s)
 for old,new in aliases.items():s=s.replace(old,new)
 if file=='build.py':
  s=re.sub(r'def mascot_asset\(t\):\n [^\n]+', 'def mascot_asset(t):\n return t[0]+".svg"',s)
 p.write_text(s)
print('Updated',changed,'generated files and retained source generators')
