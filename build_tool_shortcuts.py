"""Tool-specific install names, launch URLs and safe-area character icons."""
from pathlib import Path
import json,subprocess,tempfile
from PIL import Image
R=Path(__file__).parent;D=R/'dist'
def build_shortcuts():
 ko=json.loads((D/'tools.json').read_text());en=json.loads((D/'en/tools.json').read_text());out=D/'tool-icons';out.mkdir(exist_ok=True)
 import re
 for a,b in zip(ko,en):
  slug=a[0];source=D/re.search(r'src="([^"]+)"',a[3]).group(1).lstrip('/')
  if not (out/f'{slug}-512.png').exists() or source.stat().st_mtime>(out/f'{slug}-512.png').stat().st_mtime:
   if source.suffix=='.svg' and source.parent.name in ['v2','v2-ui']:
    # Render the integer-cell SVG directly, preserving the authored palette.
    import xml.etree.ElementTree as ET
    from PIL import ImageDraw
    root=ET.fromstring(source.read_text());im=Image.new('RGBA',(96,96));draw=ImageDraw.Draw(im)
    for r in root.findall('{http://www.w3.org/2000/svg}rect'):
     x,y,w,h=[int(r.attrib[k]) for k in ['x','y','width','height']];draw.rectangle((x,y,x+w-1,y+h-1),fill=r.attrib['fill'])
    im=im.resize((358,358),Image.Resampling.NEAREST)
   elif source.suffix=='.svg':
    with tempfile.TemporaryDirectory() as td:
     raster=Path(td)/'icon.png';subprocess.run(['inkscape',str(source),'--export-type=png',f'--export-filename={raster}','--export-width=512'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);im=Image.open(raster).convert('RGBA')
   else:im=Image.open(source).convert('RGBA')
   im.thumbnail((358,358),Image.Resampling.NEAREST)
   # Character art is inset to survive home-screen masks; opaque background.
   canvas=Image.new('RGB',(512,512),'#fff9ed');canvas.paste(im,((512-im.width)//2,(512-im.height)//2),im)
   for size in [180,192,512]:canvas.resize((size,size),Image.Resampling.NEAREST).save(out/f'{slug}-{size}.png',optimize=True)
  for prefix,t in [('',a),('en/',b)]:
   value={'id':'/'+slug+'/','name':t[1]+' · '+('Daily Kit' if prefix else '하루도구'),'short_name':t[1],'description':t[4],'lang':'en' if prefix else 'ko','start_url':'/'+prefix+slug+'/','scope':'/','display':'standalone','background_color':'#fff9ed','theme_color':'#2854e8','icons':[{'src':f'/tool-icons/{slug}-{size}.png','sizes':f'{size}x{size}','type':'image/png','purpose':'any maskable'} for size in [192,512]]}
   (D/prefix/slug/'manifest.webmanifest').write_text(json.dumps(value,ensure_ascii=False))
 print(f'Built {len(ko)} tool icon sets and {len(ko)*2} localized direct-launch manifests.')
if __name__=='__main__':build_shortcuts()
