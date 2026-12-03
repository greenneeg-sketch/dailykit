"""Build 49 lightweight, standalone character icons alongside the original six."""
import json
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / 'dist' / 'mascots'
OUT.mkdir(exist_ok=True)
ORIGINAL = {'timer':'clock','compound':'coin','pdf-jpg':'paper','spelling':'pencil','lunar':'calendar','morse':'robot'}
# Each tool has its own object silhouette and recognizable functional prop.
DESIGNS = {
 'market-dashboard':('screen','mint','digital'),
 'capital-gains':('clipboard','gold','percent'),
 'stopwatch':('watch','blue','lap'), 'clock':('screen','blue','digital'),
 'dday':('calendar','pink','heart'), 'date':('calendar','blue','arrows'),
 'age':('cake','pink','candle'), 'world':('globe','mint','orbit'),
 'discount':('tag','orange','percent'), 'unit':('scale','mint','weights'),
 'bundle':('gift','pink','plus'), 'split':('receipt','blue','divide'),
 'compress':('photo','mint','in'), 'resize':('photo','blue','out'),
 'crop':('photo','purple','crop'), 'convert':('photo','orange','arrows'),
 'redact':('photo','pink','mask'), 'wheel':('wheel','purple','pointer'),
 'draw':('ticket','orange','star'), 'teams':('friends','mint','team'),
 'food':('bowl','orange','fork'), 'count':('book','blue','count'),
 'clean':('broom','mint','spark'), 'dedupe':('sheets','purple','minus'),
 'exchange':('coins','blue','arrows'), 'gold':('bar','gold','spark'),
 'crypto':('coin','orange','bitcoin'), 'units':('ruler','mint','ruler'),
 'qr':('robot','purple','qr'), 'percent':('calculator','blue','percent'),
 'savings':('pig','pink','coin'), 'loan':('house','mint','divide'),
 'photo-pdf':('sheets','pink','picture'), 'color':('drop','purple','palette'),
 'password':('lock','blue','key'), 'interval':('watch','orange','pause'),
 'checklist':('clipboard','mint','check'), 'pdf-merge':('sheets','blue','plus'),
 'pdf-split':('sheets','purple','scissors'), 'pdf-delete':('sheets','pink','trash'),
 'batch-images':('photos','mint','arrows'), 'id-photo':('frame','blue','person'),
 'signature':('pen','purple','ink'), 'vat':('receipt','orange','percent'),
 'pay':('wallet','mint','coin'), 'business-days':('calendar','mint','briefcase'),
 'text-diff':('book','purple','diff'), 'replace':('pencil','orange','arrows'),
 'metadata':('photo','purple','info'), 'stock-average':('bucket','blue','coins'),
 'saju-lottery':('ticket','purple','constellation'),
}
PALETTE = {
 'blue':('#b9e2ff','#609eea'), 'mint':('#c2f2df','#61bdac'),
 'pink':('#ffd2e1','#f18bab'), 'orange':('#ffddb7','#f6a35e'),
 'purple':('#e4d4ff','#ad8ce6'), 'gold':('#fff0aa','#edbe4e'),
}
NAVY='#233052'

def path(d, **attrs):
 return '<path d="'+d+'" '+ ' '.join(f'{k.replace("_","-")}="{v}"' for k,v in attrs.items())+'/>'
def rect(x,y,w,h,r=8,fill='url(#body)',**attrs):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" '+ ' '.join(f'{k.replace("_","-")}="{v}"' for k,v in attrs.items())+'/>'
def circle(x,y,r,fill='url(#body)'):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'

def silhouette(kind):
 if kind=='watch':return rect(88,21,24,20,7)+rect(80,12,40,13,6)+path('M54 51l-10-10 13-10 12 12',fill='url(#body)')+circle(100,105,61)+circle(100,105,48,'#fff8ee')
 if kind=='screen':return rect(38,45,124,110,24)+rect(49,58,102,84,16,'#e9f7ff')+path('M82 155v14h36v-14',fill='url(#body)')
 if kind=='calendar':return rect(43,43,114,117,20,'#fff8ed')+path('M43 71V61q0-18 18-18h78q18 0 18 18v10z',fill='url(#body)')+path('M66 34v19M100 34v19M134 34v19',stroke_width=8,fill='none')
 if kind=='cake':return rect(44,77,112,83,17)+path('M44 81q13 13 25 0 16 13 31 0 16 13 31 0 12 13 25 0V82q0-11-13-11H57q-13 0-13 11z',fill='#fff8ec')+rect(91,43,18,29,4,'#8ed9cf')+path('M100 19q-19 22 0 24 19-2 0-24',fill='#ffcc68')
 if kind=='globe':return circle(100,99,62)+path('M50 62q20-15 33 4l-10 21-21-4zM121 109l22-8 11 25-25 22-15-20z',fill='#a0d9a8',stroke_width=3)+path('M59 150q-24-51 9-103M144 47q41 64-3 102M100 160v13M74 176h52',fill='none',stroke_width=5)
 if kind=='tag':return path('M48 64l36-34h65q14 0 14 15v102q0 16-16 16H54q-15 0-15-16V82q0-10 9-18z',fill='url(#body)')+circle(68,66,8,'#fff9ef')
 if kind=='scale':return rect(46,60,108,101,24)+path('M100 31v25M58 40h84M65 40L48 63h34L65 40M135 40l-17 23h34l-17-23',fill='url(#body)',stroke_width=5)
 if kind=='gift':return rect(42,71,116,92,15)+rect(36,52,128,25,8)+path('M99 50q-44-2-39-25 26-8 40 25 15-33 40-25 6 23-40 25',fill='url(#body)')+rect(92,74,16,89,0,'#fff0da',stroke='none')
 if kind=='receipt':return path('M44 44q0-12 13-12h86q13 0 13 12v121l-14-8-14 8-14-8-14 8-14-8-14 8-14-8-14 8z',fill='#fff9ed')+path('M60 52h80M61 65h47',stroke='#dfb97f',stroke_width=5,fill='none')
 if kind in ['photo','photos','frame']:
  s=rect(43,43,116,120,18,'#fff9f2')
  if kind=='photos':s=rect(31,31,116,120,18)+s
  return s+rect(53,54,96,98,12)+path('M53 128l23-20 19 15 21-26 33 38v17H53z',fill='#fff8ee',stroke='none')+circle(130,72,8,'#fff8ee')
 if kind=='wheel':return circle(100,102,63)+path('M100 39v126M37 102h126M55 57l90 90M55 147l90-90',stroke='#fff3f6',stroke_width=5,fill='none')+circle(100,102,42,'#fff8ee')+path('M88 27h24l-12 19z',fill='#ffca73')
 if kind=='ticket':return path('M40 48h120v35q-22 12 0 24v47H40v-47q22-12 0-24z',fill='url(#body)')+path('M144 58v86',stroke='#fff5e8',stroke_width=4,stroke_dasharray='4 8',fill='none')
 if kind=='friends':return rect(40,58,120,103,32)+circle(52,58,22,'#fff7e9')+circle(147,57,22,'url(#body)')+path('M44 55q8 8 16 0M139 55q8 8 16 0',fill='none',stroke_width=3)
 if kind=='bowl':return path('M38 80h124l-13 58q-7 25-49 25-42 0-49-25z',fill='url(#body)')+path('M41 81q7-30 26-7 20-37 33-5 29-36 38 7 15-17 21 5z',fill='#fff7ed')+path('M80 33q-9 12 0 22M112 26q-9 12 0 22',fill='none',stroke_width=5,stroke='#deaa75')
 if kind=='book':return path('M100 48q-25-15-62-4v111q36-10 62 3 26-13 62-3V44q-37-11-62 4z',fill='#fff8ed')+path('M38 49v105M162 49v105M100 132v24',stroke='#ab93cf',stroke_width=6,fill='none')
 if kind=='broom':return rect(87,22,24,67,12)+path('M63 76h75l17 88H43z',fill='url(#body)')+path('M66 133l-6 27M88 133l-2 27M111 133l2 27M132 133l6 27',stroke='#f5dfad',stroke_width=4,fill='none')
 if kind=='sheets':return rect(30,35,116,125,16)+path('M50 43h71l39 38v70q0 15-15 15H63q-15 0-15-15V58q0-15 15-15z',fill='#fff8ee')+path('M121 43v25q0 13 13 13h26',fill='url(#body)')
 if kind=='coins':return circle(68,93,47)+circle(113,112,55)+path('M39 71q11-23 32-21M83 87q12-20 32-20',stroke='#fff5d8',stroke_width=6,fill='none')
 if kind=='bar':return path('M49 57h101l24 94H26z',fill='url(#body)')+path('M49 57l9 94M150 57l-9 94M41 66h117',fill='none',stroke='#fff5ca',stroke_width=5)
 if kind=='coin':return circle(100,101,63)+circle(100,101,52,'#fff0b2')
 if kind=='ruler':return rect(47,30,106,137,18)+path('M57 41h15M57 59h24M57 77h15M57 95h24M57 113h15M57 131h24M57 149h15',stroke='#fff8ec',stroke_width=4,fill='none')
 if kind=='robot':return rect(43,53,114,67,25)+rect(59,121,82,47,17)+path('M100 32v21',stroke_width=6,fill='none')+circle(100,25,11)+rect(32,75,11,28,5)+rect(157,75,11,28,5)
 if kind=='calculator':return rect(44,32,112,136,20)+rect(57,45,86,25,8,'#fff8ef')+path('M62 55h14M91 55h14M120 55h14',stroke='#c1d0e5',stroke_width=3,fill='none')
 if kind=='pig':return path('M43 72q12-47 57-30 45-15 57 30 19 53-18 84H61Q22 125 43 72z',fill='url(#body)')+path('M47 69l-5-31q24-5 33 17M153 69l5-31q-24-5-33 17',fill='url(#body)')+path('M84 47h32',fill='none',stroke_width=6)
 if kind=='house':return path('M41 76h118v90H41z',fill='#fff6ed')+path('M30 76l70-49 70 49z',fill='url(#body)')
 if kind=='drop':return path('M100 27Q40 85 40 116q0 49 60 49t60-49Q160 85 100 27z',fill='url(#body)')+path('M57 94q-9 12-8 23',fill='none',stroke='#fff4ef',stroke_width=7)
 if kind=='lock':return path('M67 68V53q0-33 33-33t33 33v15',fill='none',stroke_width=12,stroke='#8d9caf')+rect(44,65,112,100,22)
 if kind=='clipboard':return rect(43,36,114,132,19,'#fff8ed')+rect(70,28,60,24,9)+path('M61 60h76',stroke='#eee0c7',stroke_width=4,fill='none')
 if kind in ['pen','pencil']:return path('M68 63l32-37 32 37v84l-32 27-32-27z',fill='url(#body)')+path('M68 63l32-37 32 37z',fill='#f6d6b0')+path('M87 41l13-15 13 15z',fill=NAVY)+path('M68 147h64l-32 27z',fill='#fff4e7')
 if kind=='wallet':return rect(38,52,124,113,22)+path('M53 52V39l95-8v21',fill='#fff5d9')+rect(134,102,38,32,12,'#fff3d8')+circle(150,118,4,NAVY)
 if kind=='bucket':return path('M41 58h118l-14 105H55z',fill='url(#body)')+path('M45 59q0-35 55-35t55 35',fill='none',stroke_width=7)+path('M40 62h120',fill='none',stroke_width=8)
 raise ValueError(kind)

def badge(mark):
 # Draw at a normalized 24px scale, then place in the character's belly.
 paths={
 'lap':'M6 4v16M6 5h12l-3 4 3 4H6',
 'digital':'M4 7h6v10H4zM14 7h6v10h-6z',
 'heart':'M12 20Q0 12 4 6q4-4 8 1 4-5 8-1 4 6-8 14z',
 'arrows':'M3 8h17l-4-4M21 16H4l4 4',
 'candle':'M8 18h8M10 18v-6h4v6M12 9q-5-4 0-7 5 3 0 7',
 'orbit':'M3 17q8-8 18-10M5 17l-3 1 1-4M19 7l3-1-1 4',
 'percent':'M5 19L19 5M8 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M20 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 'weights':'M4 19h6V9H4zM14 19h6V4h-6z',
 'plus':'M12 5v14M5 12h14', 'divide':'M5 12h14M12 5h.1M12 19h.1',
 'in':'M2 5l6 6M3 11h5V6M22 19l-6-6M21 13h-5v5',
 'out':'M9 9L3 3M3 8V3h5M15 15l6 6M16 21h5v-5',
 'crop':'M7 2v15h15M2 7h15v15',
 'mask':'M3 9h18v7H3zM8 11v3M16 11v3',
 'pointer':'M6 4l12 8-6 2-2 6z',
 'star':'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 'team':'M3 20v-4q4-6 8 0v4M13 20v-4q4-6 8 0v4M7 6a3 3 0 1 0 .1 0M17 6a3 3 0 1 0 .1 0',
 'fork':'M5 3v6q3 4 6 0V3M8 3v18M18 3v18M18 3q-7 8 0 9',
 'count':'M6 4L4 20M15 4l-2 16M2 9h18M1 15h18',
 'spark':'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
 'minus':'M5 12h14', 'bitcoin':'M9 3v18M13 3v18M6 6h10q7 4 0 6H6M7 12h10q7 4 0 6H6',
 'ruler':'M3 6h18v12H3zM7 6v5M12 6v3M17 6v5',
 'qr':'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h3v3h3v3h-6v-6',
 'coin':'M20 12a8 8 0 1 0-16 0 8 8 0 1 0 16 0M12 7v10M9 9h5M10 15h5',
 'picture':'M3 3h18v18H3zM3 18l6-7 4 4 4-5 4 8M16 7h.1',
 'palette':'M4 17q-3-8 4-13 10-5 13 5 3 9-8 11l-3-4zM8 8h.1M14 6h.1M18 11h.1M6 13h.1',
 'key':'M12 10a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 10h10M18 10v4M21 10v3',
 'pause':'M7 5v14M17 5v14', 'check':'M4 12l5 5L20 6',
 'scissors':'M4 4l16 16M4 20L20 4M9 16a4 4 0 1 0-8 0 4 4 0 1 0 8 0M9 8a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 'trash':'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 'person':'M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21v-3q8-10 16 0v3',
 'ink':'M3 17q5-12 7-7 2 8-5 8-4-2 4-7 4-3 4 3 2-6 5-3M4 21h16',
 'briefcase':'M3 7h18v14H3zM8 7V3h8v4M3 12h18M10 12v3h4v-3',
 'diff':'M2 4h8v16H2zM14 4h8v16h-8zM4 9h4M4 14h4M16 8h4M16 11h4M16 15h4',
 'info':'M12 10v8M12 6h.1M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0',
 'coins':'M3 7q8-7 16 0-8 7-16 0M3 7v5q8 6 16 0V7M3 12v5q8 6 16 0v-5',
 'constellation':'M3 15l6-10 6 12 6-10M3 15h.1M9 5h.1M15 17h.1M21 7h.1',
 }
 return f'<g transform="translate(78 118) scale(1.85)" fill="none" stroke="{NAVY}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{path(paths[mark])}</g>'

def render(slug,kind,color,mark,index):
 top,bottom=PALETTE[color]
 arms=path('M45 110Q20 89 25 78M155 110q24 5 20 24',fill='none',stroke_width=8)
 feet=path('M76 160v16M124 160v16',fill='none',stroke_width=8)+rect(62,172,28,12,6)+rect(110,172,28,12,6)
 face=circle(80,94,6,NAVY)+circle(120,94,6,NAVY)+circle(78,92,1.8,'white')+circle(118,92,1.8,'white')+path('M91 105q9 10 18 0',fill='none',stroke=NAVY,stroke_width=4)
 if slug=='capital-gains':face+=rect(67,84,25,19,8,'none',stroke=NAVY,stroke_width=3)+rect(108,84,25,19,8,'none',stroke=NAVY,stroke_width=3)+path('M92 91h16',stroke=NAVY,stroke_width=3,fill='none')
 cheeks=f'<ellipse cx="65" cy="106" rx="7" ry="4" fill="#f6a4ab" stroke="none"/><ellipse cx="135" cy="106" rx="7" ry="4" fill="#f6a4ab" stroke="none"/>'
 return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
 <defs><linearGradient id="body" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>
 <g stroke="{NAVY}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">{arms}{feet}{silhouette(kind)}</g>
 <g stroke="none">{face}{cheeks}</g>{badge(mark)}
 <path d="M51 75q0-10 9-13" stroke="white" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" fill="none"/>
 </svg>'''

if __name__=='__main__':
 tools=json.loads((ROOT/'dist/tools.json').read_text())
 assert set(DESIGNS)|set(ORIGINAL)=={t[0] for t in tools}
 for index,(slug,(kind,color,mark)) in enumerate(DESIGNS.items()):
  (OUT/(slug+'.svg')).write_text(render(slug,kind,color,mark,index))
 print(f'Built {len(DESIGNS)} unique vector characters; preserved six original mascots.')
