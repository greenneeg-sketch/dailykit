"""Puzzle-only high-contrast pixel palettes, derived from the authored silhouettes.
Moving sprite backgrounds belong to .tile-art, never stationary grid sockets.
"""
from pathlib import Path
import copy,json,hashlib,re
import build_pixel_characters_v2 as art
OUT=Path('dist/puzzle-pals');OUT.mkdir(exist_ok=True)
PALETTES={
 'timer':('red',['#fff0ee','#ffc1bd','#f56a6a','#d94050','#9e263d']),
 'compound':('yellow',['#fffbd5','#fff099','#ffda3e','#e6a51b','#a86a13']),
 'spelling':('green',['#efffde','#bce99b','#66c65b','#319346','#1d663a']),
 'lunar':('blue',['#eff8ff','#b7dcff','#59a5f0','#3376cc','#234c91']),
 'pdf-jpg':('orange',['#fff3df','#ffd499','#ffa34e','#e5712c','#a04420']),
 'morse':('violet',['#f3f1ff','#d1c7ff','#9986f1','#7151ce','#493080']),
}
def build():
 saved=(art.INK,art.CREAM,art.BLUSH,copy.deepcopy(art.RAMPS));records={}
 try:
  art.INK='#283446';art.CREAM='#fffef9';art.BLUSH='#ef9ca4'
  for slug,(family,ramp) in PALETTES.items():
   art.RAMPS.clear();art.RAMPS.update(copy.deepcopy(saved[3]));art.RAMPS['puzzle']=ramp
   # Large faces/paper surfaces carry their type color too, so color survives at 32px.
   art.RAMPS['paper']=[ramp[0],ramp[1],ramp[2],ramp[3],ramp[4]]
   art.RAMPS['metal']=['#f8fbff','#dce6ee','#afc1cf','#8096ad','#52667e']
   art.RAMPS['gold']=ramp if slug=='compound' else ['#fffbd5','#fff099','#ffda3e','#e6a51b','#a86a13']
   kind,_,mark=art.PRIMARY[slug];sprite=art.render(slug,kind,'puzzle',mark);svg=sprite.svg()
   svg=svg.replace('<title>'+slug+' · Daily Kit pixel character</title>','<title>'+family+' '+slug+' · Daily Kit puzzle pal</title>')
   (OUT/(slug+'.svg')).write_text(svg)
   records[slug]={'family':family,'ramp':ramp,'grid':96,'sha256':hashlib.sha256(svg.encode()).hexdigest()}
 finally:
  art.INK,art.CREAM,art.BLUSH=saved[:3];art.RAMPS.clear();art.RAMPS.update(saved[3])
 (OUT/'manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
 # Home/other games keep their existing character editions; puzzle surfaces use one palette.
 for prefix in ['', 'en/']:
  p=Path('dist')/prefix/'puzzle/index.html'
  if p.exists():p.write_text(p.read_text().replace('/pixel-mascots/v2/','/puzzle-pals/'))
 p=Path('dist/sw.js');s=p.read_text();s=re.sub(r"const CACHE='haru-v\d+'", "const CACHE='haru-v68'",s)
 for slug in PALETTES:
  route='/puzzle-pals/'+slug+'.svg'
  if json.dumps(route) not in s:s=s.replace('const CORE=[','const CORE=['+json.dumps(route)+',',1)
 p.write_text(s)
if __name__=='__main__':build()
