"""Native 64px vector sprites, preserving each tool's silhouette and function badge."""
from pathlib import Path
from build_mascots import DESIGNS
from math import sin,cos,pi
import json
OUT=Path('dist/pixel-mascots');OUT.mkdir(exist_ok=True)
NAVY='#172743';CREAM='#fff7df';WHITE='#fffdf5'
PAL={'blue':('#b7e7ff','#61b8f0','#3477bf'),'mint':('#c4f1d1','#67c6ac','#32887d'),'pink':('#ffcfdf','#ec96b0','#b85d87'),'orange':('#ffe0a2','#f4a24f','#d56936'),'purple':('#e7d6ff','#b293e6','#7962b5'),'gold':('#fff2a0','#efc64b','#cb9131')}
class Sprite:
 def __init__(self,p):self.g={};self.p=p
 def rect(self,x,y,w,h,c):
  for yy in range(y,y+h):
   for xx in range(x,x+w):
    if 0<=xx<64 and 0<=yy<64:self.g[xx,yy]=c
 def shape(self,cells,p=None):
  p=p or self.p
  for x,y in cells:
   for dx,dy in [(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(1,1)]:
    if 0<=x+dx<64 and 0<=y+dy<64:self.g[x+dx,y+dy]=NAVY
  for x,y in cells:
   if 0<=x<64 and 0<=y<64:self.g[x,y]=p[0] if x+y<47 else p[2] if x+y>87 else p[1]
 def box(self,x,y,w,h,p=None):self.shape([(xx,yy) for xx in range(x,x+w) for yy in range(y,y+h)],p)
 def ellipse(self,cx,cy,rx,ry,p=None):self.shape([(x,y) for x in range(cx-rx,cx+rx+1) for y in range(cy-ry,cy+ry+1) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1],p)
 def poly(self,points,p=None):
  cells=[]
  for y in range(max(0,min(a[1] for a in points)),min(64,max(a[1] for a in points)+1)):
   for x in range(max(0,min(a[0] for a in points)),min(64,max(a[0] for a in points)+1)):
    inside=False;j=len(points)-1
    for i in range(len(points)):
     xi,yi=points[i];xj,yj=points[j]
     if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi:inside=not inside
     j=i
    if inside:cells.append((x,y))
  self.shape(cells,p)
 def line(self,x,y,x2,y2,c=NAVY,w=1):
  n=max(abs(x2-x),abs(y2-y));n=max(n,1)
  for i in range(n+1):self.rect(round(x+(x2-x)*i/n),round(y+(y2-y)*i/n),w,w,c)
 def face(self):
  for x in (24,39):self.rect(x,28,3,4,NAVY);self.rect(x,28,1,1,WHITE)
  self.rect(20,35,4,2,'#ef9eab');self.rect(41,35,4,2,'#ef9eab');self.rect(29,34,2,2,NAVY);self.rect(31,36,5,1,NAVY);self.rect(35,34,2,2,NAVY)
 def svg(self):
  runs=[]
  for y in range(64):
   x=0
   while x<64:
    c=self.g.get((x,y));start=x
    while x<64 and self.g.get((x,y))==c:x+=1
    if c:runs.append(f'<rect x="{start}" y="{y}" width="{x-start}" height="1" fill="{c}"/>')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" shape-rendering="crispEdges">'+''.join(runs)+'</svg>'
def badge(s,mark):
 # Distinct pixel glyphs communicate the actual function at icon size.
 glyphs={'percent':['10001','00010','00100','01000','10001'],'plus':['00100','00100','11111','00100','00100'],'minus':['00000','00000','11111','00000','00000'],'divide':['00100','00000','11111','00000','00100'],'check':['00001','00010','10100','01000','00000'],'pause':['11011']*5,'info':['00100','00000','00100','00100','00100'],'star':['00100','11111','01110','11011','10001'],'arrows':['00100','11110','00000','01111','00100'],'in':['10001','01010','00100','01010','10001'],'out':['11011','10001','00000','10001','11011'],'crop':['01000','01111','01010','11110','00010'],'constellation':['10101','01010','00100','01010','10001'],'bitcoin':['11110','10001','11110','10001','11110'],'count':['10101','11111','10101','11111','10101'],'digital':['11111','10001','10101','10001','11111'],'qr':['11011','11001','00100','10111','11001'],'key':['11000','11000','01111','00101','00000'],'palette':['01110','10101','11011','10101','01110'],'team':['10001','00100','11011','01110','10001'],'heart':['01010','11111','11111','01110','00100'],'trash':['01110','11111','01010','01010','01110'],'coins':['01110','11111','10001','11111','01110'],'person':['01110','01110','00100','01110','11111'],'briefcase':['01110','11111','10101','11111','11111'],'scissors':['10001','01010','00100','01010','10001'],'picture':['11111','10101','10001','10111','11111'],'mask':['11111','10101','11111','01110','00000'],'ruler':['11000','11110','11000','11110','11000'],'diff':['10001','11011','10001','11011','10001'],'spark':['00100','10101','01110','10101','00100']}
 g=glyphs.get(mark,glyphs['star']);s.box(25,42,16,11,(CREAM,CREAM,'#ead9b2'))
 for y,row in enumerate(g):
  for x,c in enumerate(row):
   if c=='1':s.rect(28+x*2,43+y*2,2,2,NAVY)
def make(kind,color,mark):
 s=Sprite(PAL[color]);p=s.p;paper=(WHITE,CREAM,'#e4d8bb')
 s.box(6,29,8,5);s.box(51,34,7,5);s.box(19,53,10,5);s.box(36,53,10,5)
 if kind in ['watch','coin','coins','wheel','globe']:
  if kind=='coins':s.ellipse(23,28,17,18)
  s.ellipse(32,31,20,21)
  if kind=='watch':s.box(28,5,8,5);s.box(25,3,14,3);s.ellipse(32,31,16,17,paper)
  if kind=='coin':s.ellipse(32,31,16,17,('#fff1a6','#f2c44e','#dfa236'))
  if kind=='wheel':
   for i in range(8):s.line(32,31,round(32+19*cos(i*pi/4)),round(31+19*sin(i*pi/4)),CREAM)
   s.ellipse(32,30,14,13,paper);s.poly([(28,7),(37,7),(32,14)])
  if kind=='globe':s.poly([(18,17),(30,15),(26,25),(17,27)],('#c7ecae','#7dc58b','#56a476'));s.poly([(39,35),(49,34),(45,47),(36,43)],('#c7ecae','#7dc58b','#56a476'))
 elif kind in ['photo','photos','frame','sheets','clipboard','receipt','book','calendar','screen','calculator','wallet','ticket','bucket']:
  if kind in ['photos','sheets']:s.box(9,10,40,42)
  s.box(13,12,38,41,paper if kind in ['photo','photos','frame','sheets','receipt','book','calendar','clipboard'] else p)
  if kind in ['photo','photos','frame']:
   s.box(17,16,30,32);s.poly([(17,41),(25,33),(31,37),(40,28),(47,41)],(CREAM,CREAM,CREAM));s.rect(39,20,4,4,CREAM)
  if kind=='calendar':s.box(13,12,38,10);[s.box(x,7,3,9) for x in [20,30,40]]
  if kind=='clipboard':s.box(23,8,19,7)
  if kind=='receipt':
   for x in range(14,50,8):s.poly([(x,51),(x+4,57),(x+8,51)],paper)
  if kind=='book':s.line(32,13,32,52,'#b68fba',2)
  if kind=='screen':s.box(17,17,30,27,paper)
  if kind=='calculator':s.box(18,16,28,8,paper)
  if kind=='wallet':s.box(43,31,12,10,paper);s.rect(46,34,3,3,NAVY)
  if kind=='ticket':s.rect(45,16,2,5,CREAM);s.rect(45,24,2,5,CREAM)
 elif kind in ['pencil','pen']:
  s.poly([(22,18),(32,4),(43,18),(43,48),(32,56),(22,48)]);s.poly([(22,18),(32,4),(43,18)],('#ffe2ad','#edc592','#cb9a70'));s.poly([(28,9),(32,4),(36,9)],(NAVY,NAVY,NAVY))
 elif kind=='house':s.box(15,25,34,28,paper);s.poly([(9,26),(32,7),(56,26)])
 elif kind=='pig':s.ellipse(32,32,21,21);s.poly([(14,21),(13,9),(25,15)]);s.poly([(39,15),(51,9),(50,22)])
 elif kind=='lock':s.ellipse(32,18,12,13,('#dde4e5','#9babb6','#6d8396'));s.ellipse(32,18,7,8,(CREAM,CREAM,CREAM));s.box(14,22,37,31)
 elif kind=='drop':s.poly([(32,5),(49,26),(52,39),(47,50),(32,55),(17,50),(12,39),(16,26)])
 elif kind=='bar':s.poly([(16,16),(48,16),(56,51),(8,51)]);s.line(19,18,22,49,CREAM,2)
 elif kind=='ruler':s.box(17,7,30,47);[s.rect(18,y,5 if y%8 else 8,2,CREAM) for y in range(12,49,5)]
 elif kind=='broom':s.box(28,5,7,25);s.poly([(19,25),(45,25),(51,53),(12,53)],('#ffeac0','#e4bf76','#bf8f4f'))
 elif kind=='tag':s.poly([(13,23),(27,9),(50,9),(50,53),(13,53)]);s.ellipse(25,19,3,3,paper)
 elif kind=='gift':s.box(14,24,37,29);s.box(11,17,43,8);s.box(29,25,6,28,paper);s.poly([(31,16),(19,6),(15,14)],paper);s.poly([(33,16),(45,6),(49,14)],paper)
 elif kind=='bowl':s.poly([(9,23),(55,23),(48,48),(41,53),(23,53),(16,48)]);s.ellipse(32,23,22,5,paper)
 elif kind=='cake':s.box(14,25,37,28);s.box(14,24,37,7,paper);s.box(29,12,5,12);s.poly([(32,4),(35,10),(28,10)],('#ffeb8b','#ffbc49','#de7631'))
 elif kind=='robot':s.box(12,16,40,25);s.box(20,43,24,11);s.box(30,8,4,7);s.ellipse(32,7,4,4)
 elif kind=='scale':s.box(15,21,35,32);s.line(32,6,32,20,NAVY,2);s.line(18,10,46,10,NAVY,2);s.poly([(18,10),(10,21),(26,21)]);s.poly([(46,10),(38,21),(54,21)])
 elif kind=='friends':s.box(12,19,40,34);s.ellipse(18,18,8,8,paper);s.ellipse(46,18,8,8)
 else:s.box(13,14,38,39)
 s.face();badge(s,mark)
 return s.svg()
for slug,(kind,color,mark) in DESIGNS.items():(OUT/(slug+'.svg')).write_text(make(kind,color,mark))
# Native pixel branding: a toolbox with six residents peeking out.
s=Sprite(PAL['blue']);s.box(9,25,47,29,('#d4e9e7','#79aead','#3f777c'));s.box(23,11,20,6,('#ffe8aa','#d1a259','#85613b'));s.box(20,15,6,10);s.box(40,15,6,10);s.box(5,23,55,8);s.box(27,34,12,10,('#ffe8aa','#d1a259','#85613b'));s.rect(31,37,4,4,NAVY)
for x,col in [(15,PAL['blue']),(29,PAL['gold']),(44,PAL['purple'])]:
 s.ellipse(x,20,6,7,col);s.rect(x-2,19,1,2,NAVY);s.rect(x+2,19,1,2,NAVY)
(OUT/'brand-toolbox.svg').write_text(s.svg())
print('Built',len(DESIGNS),'native pixel mascots + pixel toolbox logo')
