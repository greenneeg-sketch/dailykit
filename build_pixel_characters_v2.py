"""96px authored pixel characters. Integer cells, hard palette ramps, no filters or gradients.
Run explicitly; never changes original branding or furniture.
"""
from pathlib import Path
from math import sin,cos,pi
from build_mascots import DESIGNS
import json,hashlib
OUT=Path('dist/pixel-mascots/v2');OUT.mkdir(parents=True,exist_ok=True)
INK='#354341';CREAM='#fff4d7';BLUSH='#dca097'
RAMPS={
'blue':['#edf5de','#c5e0dc','#8dbabb','#628f9a','#446675'],
'mint':['#edf4d7','#cfdfb2','#a2bf97','#719b85','#4a7469'],
'pink':['#fff0d8','#ebc5b3','#c99794','#a16c7c','#765368'],
'orange':['#ffebbd','#e7c390','#cb9e6e','#aa7955','#795a49'],
'purple':['#f1e9db','#cfc7d6','#aba0bf','#827b9b','#5b5f7c'],
'gold':['#fff2be','#eed69a','#d8b774','#b38c56','#826645'],
'paper':['#fffae4','#eee6cb','#d4d3b5','#aaaF99','#7f9385'],
'metal':['#eff2dd','#d0d9ca','#a5b9af','#788f8b','#536d71']}
class Pixel:
 def __init__(self,slug,color):self.slug=slug;self.p=RAMPS[color];self.g={};self.seed=sum(map(ord,slug))
 def rect(self,x,y,w,h,c):
  for yy in range(int(y),int(y+h)):
   for xx in range(int(x),int(x+w)):
    if 0<=xx<96 and 0<=yy<96:self.g[xx,yy]=c
 def line(self,x,y,x2,y2,c,w=1):
  n=max(abs(x2-x),abs(y2-y),1)
  for i in range(n+1):self.rect(round(x+(x2-x)*i/n),round(y+(y2-y)*i/n),w,w,c)
 def shape(self,pts,p=None,texture=False):
  p=p or self.p;cells=set(pts)
  for x,y in cells:
   for dx,dy in [(-2,0),(2,0),(0,-2),(0,2),(-1,-1),(1,1),(-1,1),(1,-1)]:
    if 0<=x+dx<96 and 0<=y+dy<96:self.g[x+dx,y+dy]=INK
  for x,y in cells:
   # Discrete inset highlights and lower-right material shadows.
   if (x-1,y) not in cells or (x,y-1) not in cells:c=p[0]
   elif (x+2,y) not in cells or (x,y+2) not in cells:c=p[4]
   elif (x-3,y-3) not in cells:c=p[1]
   elif (x+5,y+4) not in cells:c=p[3]
   else:c=p[2]
   if texture and c==p[2] and ((x*17+y*13+self.seed)%67<3):c=p[1]
   self.g[x,y]=c
 def box(self,x,y,w,h,p=None,cut=3,texture=False):
  self.shape([(a,b) for b in range(y,y+h) for a in range(x,x+w) if not ((a<x+cut or a>=x+w-cut) and (b<y+cut or b>=y+h-cut))],p,texture)
 def oval(self,cx,cy,rx,ry,p=None,texture=False):self.shape([(x,y) for y in range(cy-ry,cy+ry+1) for x in range(cx-rx,cx+rx+1) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1],p,texture)
 def poly(self,points,p=None,texture=False):
  pts=[]
  for y in range(max(0,min(v[1] for v in points)),min(96,max(v[1] for v in points)+1)):
   for x in range(max(0,min(v[0] for v in points)),min(96,max(v[0] for v in points)+1)):
    inside=False;j=len(points)-1
    for i,(xi,yi) in enumerate(points):
     xj,yj=points[j]
     if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi:inside=not inside
     j=i
    if inside:pts.append((x,y))
  self.shape(pts,p,texture)
 def feet(self,x=29,y=79):
  self.box(x,y,13,8,RAMPS['metal'],2);self.box(x+24,y,13,8,RAMPS['metal'],2)
 def arms(self,y=50):
  self.line(21,y,12,y+8,INK,4);self.line(73,y,81,y-4,INK,4);self.box(8,y+6,8,7,RAMPS['paper'],2);self.box(79,y-8,8,7,RAMPS['paper'],2)
 def face(self,cx=48,cy=49,wide=13,mood=0):
  for x in [cx-wide,cx+wide-3]:
   self.rect(x,cy,4,6,INK);self.rect(x,cy,1,2,CREAM)
  self.rect(cx-wide-4,cy+8,5,2,BLUSH);self.rect(cx+wide,cy+8,5,2,BLUSH)
  if mood==1:self.line(cx-3,cy+8,cx,cy+10,INK);self.line(cx,cy+10,cx+3,cy+7,INK)
  else:self.rect(cx-3,cy+9,2,2,INK);self.rect(cx-1,cy+11,4,1,INK);self.rect(cx+3,cy+9,2,2,INK)
 def rivet(self,x,y):self.rect(x,y,3,3,INK);self.rect(x,y,1,1,CREAM)
 def glyph(self,mark,x=62,y=67):
  glyph={'percent':['10001','00010','00100','01000','10001'],'plus':['00100','00100','11111','00100','00100'],'minus':['00000','00000','11111','00000','00000'],'divide':['00100','00000','11111','00000','00100'],'check':['00001','00010','10100','01000','00000'],'pause':['11011']*5,'info':['00100','00000','00100','00100','00100'],'star':['00100','11111','01110','11011','10001'],'arrows':['00100','11110','00000','01111','00100'],'in':['10001','01010','00100','01010','10001'],'out':['11011','10001','00000','10001','11011'],'crop':['01000','01111','01010','11110','00010'],'bitcoin':['11110','10001','11110','10001','11110'],'count':['10101','11111','10101','11111','10101'],'digital':['11111','10001','10101','10001','11111'],'qr':['11011','11001','00100','10111','11001'],'key':['11000','11000','01111','00101','00000'],'palette':['01110','10101','11011','10101','01110'],'team':['10001','00100','11011','01110','10001'],'heart':['01010','11111','11111','01110','00100'],'trash':['01110','11111','01010','01010','01110'],'coins':['01110','11111','10001','11111','01110'],'person':['01110','01110','00100','01110','11111'],'briefcase':['01110','11111','10101','11111','11111'],'scissors':['10001','01010','00100','01010','10001'],'picture':['11111','10101','10001','10111','11111'],'mask':['11111','10101','11111','01110','00000'],'ruler':['11000','11110','11000','11110','11000'],'diff':['10001','11011','10001','11011','10001'],'spark':['00100','10101','01110','10101','00100'],'constellation':['10101','01010','00100','01010','10001']}.get(mark,['00100','10101','01110','10101','00100'])
  self.box(x-2,y-2,10,10,RAMPS['paper'],1)
  for yy,row in enumerate(glyph):
   for xx,v in enumerate(row):
    if v=='1':self.rect(x+xx,y+yy,1,1,INK)
 def svg(self):
  runs=[]
  for y in range(96):
   x=0
   while x<96:
    c=self.g.get((x,y));start=x
    while x<96 and self.g.get((x,y))==c:x+=1
    if c:runs.append(f'<rect x="{start}" y="{y}" width="{x-start}" height="1" fill="{c}"/>')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" shape-rendering="crispEdges" role="img"><title>'+self.slug+' · Daily Kit pixel character</title>'+''.join(runs)+'</svg>'

def render(slug,kind,color,mark):
 s=Pixel(slug,color);p=s.p;paper=RAMPS['paper'];gold=RAMPS['gold'];metal=RAMPS['metal'];face=(48,46,13)
 s.feet()
 if kind!='robot':s.arms()
 if kind=='watch':
  s.box(41,8,14,10,metal,2);s.box(36,5,24,7,p,2)
  if slug=='timer':
   s.oval(26,20,13,9,p);s.oval(70,20,13,9,p);s.line(24,14,31,17,CREAM,2);s.line(64,14,71,17,CREAM,2)
  s.oval(48,49,29,30,p);s.oval(48,49,24,25,paper)
  for n in range(12):
   a=2*pi*n/12;s.rect(round(48+21*sin(a)),round(49-21*cos(a)),2,3 if n%3==0 else 2,p[3])
  s.line(48,43,38,33,INK,2);s.line(48,43,60,34,INK,2);s.rect(46,41,5,5,p[3]);face=(48,52,12)
  if slug=='interval':s.rect(72,30,5,9,gold[2]);s.rect(72,42,5,9,gold[2])
 elif kind in ['coin','coins']:
  if kind=='coins' or slug=='compound':
   s.box(12,57,27,17,gold,2)
   for y in [60,65,70]:s.line(15,y,36,y,gold[4]);s.rect(15,y+1,3,1,gold[0])
  s.oval(51,47,28,29,gold);s.oval(51,47,23,24,p)
  for n in range(16):
   a=2*pi*n/16;s.rect(round(51+25*cos(a)),round(47+26*sin(a)),1,2,gold[4])
  s.line(35,28,42,25,gold[0],2);face=(51,43,12)
  if slug=='compound':
   s.line(52,21,52,9,RAMPS['mint'][4],2);s.poly([(52,15),(39,5),(38,13),(51,19)],RAMPS['mint']);s.poly([(53,12),(64,3),(66,10),(54,17)],RAMPS['mint'])
 elif kind=='calendar':
  s.box(18,22,60,57,p,4);s.box(22,33,52,42,paper,2);s.box(18,20,60,15,p,3)
  for x in [30,47,64]:s.box(x,12,5,16,metal,2);s.rect(x+1,13,1,6,CREAM)
  for y in [62,69]:
   for x in [29,39,49,59]:s.rect(x,y,4,3,p[3])
  face=(48,42,13)
  if slug=='lunar':s.oval(68,17,10,10,gold);s.oval(73,13,8,8,RAMPS['purple'])
 elif kind in ['sheets','receipt','clipboard','book']:
  if kind=='sheets':s.box(15,17,58,59,p,2);s.box(20,21,58,59,metal,2)
  s.box(24,17,52,63,paper,2,True)
  if kind!='book':s.poly([(62,17),(76,31),(62,31)],p);s.line(30,30,54,30,p[3],2);s.line(30,35,45,35,p[2],1)
  if kind=='clipboard':s.box(35,10,28,12,p,3);s.box(41,9,15,5,gold,1)
  if kind=='book':
   s.box(17,16,59,64,p,3);s.box(23,20,49,56,paper,1);s.line(47,21,47,75,p[3],2);s.rect(20,20,3,54,p[4]);s.rect(57,15,6,14,RAMPS['pink'][2]);
  for y in [64,69,74]:s.line(31,y,57,y,paper[4]);s.rect(63,y,5,1,p[3])
  if kind=='receipt':
   for x in range(25,73,8):s.poly([(x,77),(x+4,84),(x+8,77)],paper)
  face=(49,43,12)
 elif kind in ['photo','photos','frame']:
  if kind=='photos':s.box(13,14,58,61,metal,2)
  s.box(20,20,59,61,paper,3);s.box(25,25,49,44,p,1)
  s.oval(64,34,5,5,gold);s.poly([(26,66),(39,52),(51,62),(61,48),(73,65)],RAMPS['mint']);s.line(29,76,56,76,p[3]);face=(49,37,12)
  if slug=='redact':s.rect(32,37,33,9,INK);s.rect(35,40,5,1,p[0]);s.rect(56,40,5,1,p[0]);face=(49,50,11)
  if slug=='id-photo':s.box(28,70,14,5,p,1)
 elif kind=='safe':
  s.box(20,20,57,59,p,4);s.box(27,27,43,44,metal,2);s.box(23,32,5,9,gold,1);s.box(23,56,5,9,gold,1);s.oval(49,62,8,8,gold)
  for n in range(4):
   a=pi*n/2;s.line(49,62,round(49+6*cos(a)),round(62+6*sin(a)),INK,1)
  s.box(65,38,6,16,gold,1);s.rivet(31,30);s.rivet(63,66);face=(48,36,11)
 elif kind=='calculator':
  s.box(22,15,53,65,p,4);s.box(28,22,41,21,paper,2);face=(48,28,10)
  for y in [51,60,69]:
   for x in [29,40,51]:s.box(x,y,7,6,paper,1)
  s.box(63,51,6,24,gold,1)
 elif kind=='screen':
  s.box(40,72,17,9,metal,1);s.box(29,81,39,5,metal,2);s.box(16,19,66,53,p,4);s.box(23,26,52,34,paper,1);s.line(23,62,74,62,p[4]);
  for x in [26,31,36]:s.rect(x,66,2,2,gold[1])
  if slug=='market-dashboard':
   for x,h in [(29,7),(36,12),(43,9),(50,17),(57,21),(64,25)]:s.rect(x,58-h,4,h,RAMPS['mint'][3])
   s.line(29,43,39,38,RAMPS['gold'][3],2);s.line(39,38,48,43,RAMPS['gold'][3],2);s.line(48,43,65,30,RAMPS['gold'][3],2);face=(47,31,10)
  else:face=(48,32,13)
 elif kind in ['pencil','pen']:
  s.poly([(34,28),(48,5),(63,28),(63,72),(49,81),(34,72)],p);s.poly([(34,28),(48,5),(63,28)],gold);s.poly([(43,13),(48,5),(53,13)],metal);s.rect(35,29,5,41,p[1]);s.rect(58,30,4,40,p[4]);s.box(34,72,29,8,metal,1);s.box(34,79,29,6,RAMPS['pink'],2);face=(49,43,9)
  if kind=='pen':s.rect(58,28,3,22,gold[2]);s.box(58,24,7,5,gold,1)
 elif kind=='robot':
  s.line(48,11,48,23,INK,3);s.oval(49,10,5,5,gold);s.box(18,34,7,21,metal,2);s.box(74,34,7,21,metal,2);s.box(26,23,47,40,p,4);s.box(32,30,35,23,paper,2);face=(49,36,10)
  s.box(32,65,36,14,metal,2)
  for x in [37,44,51]:s.rect(x,70,3,3,p[4])
  s.rect(57,70,7,3,p[4]);s.line(35,57,43,57,p[4]);s.line(53,57,64,57,p[4]);s.arms(64)
 elif kind=='globe':
  s.box(30,78,37,6,gold,2);s.line(48,65,48,80,INK,4);s.oval(48,45,29,29,metal);s.oval(47,44,25,26,p)
  s.poly([(27,28),(38,23),(44,28),(41,37),(29,39)],RAMPS['mint']);s.poly([(55,48),(68,44),(67,57),(58,67),(51,58)],RAMPS['mint']);s.line(25,44,69,44,p[3]);s.line(40,22,36,43,p[3]);s.line(36,43,40,65,p[3]);s.line(54,22,58,43,p[3]);s.line(58,43,54,65,p[3]);face=(47,40,11)
 elif kind=='wheel':
  s.box(42,72,13,10,metal,1);s.box(28,82,41,4,metal,1);s.oval(48,43,30,30,p)
  for n in range(8):
   a=2*pi*n/8;s.line(48,43,round(48+27*cos(a)),round(43+27*sin(a)),gold[1],2)
  s.oval(48,43,17,17,paper);s.poly([(42,9),(54,9),(48,20)],gold);face=(48,38,8)
 elif kind=='pig':
  s.oval(48,50,29,27,p);s.poly([(24,31),(22,13),(39,25)],p);s.poly([(57,25),(73,13),(73,34)],p);s.rect(40,27,18,3,INK);s.rect(42,25,14,1,p[0]);s.oval(48,62,11,6,RAMPS['pink']);s.rect(44,60,2,3,p[4]);s.rect(51,60,2,3,p[4]);face=(48,41,14);s.oval(48,17,7,8,gold)
 elif kind=='house':
  s.box(24,39,49,40,paper,1);s.poly([(15,40),(47,14),(81,40)],p,True);s.line(25,35,47,18,p[0],2);s.box(34,62,13,17,gold,1);s.box(55,61,10,11,p,1);s.line(60,62,60,71,paper[0]);face=(48,43,13)
 elif kind=='lock':
  s.oval(49,28,18,21,metal);s.oval(49,28,11,14,paper);s.box(23,37,53,43,p,4);s.oval(49,67,4,4,gold);s.rect(47,69,4,7,gold[3]);face=(49,44,13)
 elif kind=='broom':
  s.box(45,9,7,36,gold,1);s.poly([(28,43),(66,43),(76,78),(20,78)],gold,True);s.box(28,41,39,8,p,1)
  for x in [29,36,45,54,63]:s.line(x,67,x-3,77,gold[4])
  face=(47,51,12)
 elif kind=='tag':
  s.poly([(24,33),(41,14),(73,14),(73,78),(24,78)],p,True);s.oval(40,27,4,4,paper);s.line(40,22,31,9,metal[3],2);face=(49,43,12)
 elif kind=='wallet':
  s.box(25,20,44,15,paper,1);s.line(31,23,62,23,gold[3]);s.box(20,31,57,48,p,3);s.line(25,36,69,36,p[0]);s.line(25,74,70,74,p[4]);s.box(65,49,17,14,gold,2);s.rivet(72,55);face=(44,43,11)
 elif kind=='ticket':
  s.box(19,22,60,57,p,3)
  for y in range(28,74,7):s.rect(67,y,1,3,p[4])
  s.box(25,28,35,43,paper,1);s.rect(25,74,30,1,p[0]);face=(43,41,10)
 elif kind=='gift':
  s.box(23,36,51,43,p,2);s.box(18,28,61,12,p,2);s.rect(45,29,7,49,gold[1]);s.poly([(47,27),(28,12),(22,21),(36,28)],gold);s.poly([(49,27),(68,12),(76,21),(61,28)],gold);face=(48,47,13)
 elif kind=='drop':
  s.poly([(48,12),(65,31),(76,50),(72,69),(62,79),(35,79),(23,68),(21,50),(33,31)],p,True);s.line(35,35,29,48,p[0],3);face=(48,46,13)
 elif kind=='bar':
  s.poly([(28,25),(65,25),(79,76),(17,76)],gold,True);s.line(27,31,22,67,gold[0],2);s.line(70,67,76,74,gold[4],2);face=(48,42,13)
 elif kind=='ruler':
  s.box(27,10,42,70,p,2)
  for y in range(17,77,6):s.rect(30,y,9 if y%12==5 else 5,2,p[4])
  face=(50,40,8)
 elif kind=='bowl':
  s.poly([(18,42),(78,42),(72,66),(61,79),(36,79),(24,66)],p);s.oval(48,42,30,8,paper);s.oval(48,42,24,4,gold);s.line(67,17,59,43,metal[3],3);face=(48,53,13)
 elif kind=='cake':
  s.box(23,39,52,39,p,2);s.box(23,37,52,12,paper,2)
  for x in [29,43,60]:s.box(x,45,5,11,paper,1)
  s.box(45,21,6,16,gold,1);s.poly([(48,8),(53,17),(48,21),(44,17)],gold);s.line(27,71,71,71,gold[2],2);face=(48,54,13)
 elif kind=='scale':
  s.box(28,41,40,38,paper,3);s.line(48,13,48,40,INK,3);s.box(26,17,45,4,gold,1)
  for cx in [27,69]:s.line(cx,20,cx-10,35,metal[4]);s.line(cx,20,cx+10,35,metal[4]);s.poly([(cx-12,35),(cx+12,35),(cx+7,42),(cx-7,42)],p)
  face=(48,49,11)
 elif kind=='friends':
  s.oval(31,30,16,17,p);s.oval(66,35,15,16,gold);s.box(20,46,23,30,p,3);s.box(55,49,24,27,gold,3);s.face(31,29,7,1);s.face(66,34,7,1);s.line(43,58,55,58,INK,3);return s
 elif kind=='bucket':
  s.oval(48,31,23,18,metal);s.oval(48,31,18,14,paper);s.poly([(22,35),(75,35),(69,79),(29,79)],p);s.box(22,34,53,6,metal,1);s.oval(56,25,9,10,gold);face=(48,47,13)
 else:s.box(22,21,52,59,p,3)
 # Small integrated markings leave each object's actual silhouette readable.
 s.face(*face,mood=s.seed%3==0)
 if kind not in ['pencil','pen','watch','coin','coins','globe','friends','pig','robot']:s.glyph(mark)
 for x,y in [(24,25),(72,74)]:
  if s.g.get((x,y)) not in [None,INK]:s.rivet(x,y)
 return s

PRIMARY={'timer':('watch','blue','digital'),'compound':('coins','gold','coins'),'pdf-jpg':('sheets','orange','picture'),'spelling':('pencil','gold','check'),'lunar':('calendar','purple','constellation'),'morse':('robot','mint','digital')}
def build():
 records={}
 for slug,(kind,color,mark) in {**DESIGNS,**PRIMARY,'capital-gains':('safe','mint','percent')}.items():
  sprite=render(slug,kind,color,mark);svg=sprite.svg();(OUT/(slug+'.svg')).write_text(svg)
  records[slug]={'kind':kind,'palette':color,'colors':len(set(sprite.g.values())),'pixels':len(sprite.g),'sha256':hashlib.sha256(svg.encode()).hexdigest()}
 (OUT/'manifest.json').write_text(json.dumps({'version':2,'grid':96,'lighting':'upper-left','characters':records},ensure_ascii=False,indent=2))
 print('Built',len(records),'cohesive 96px pixel characters')
if __name__=='__main__':build()
