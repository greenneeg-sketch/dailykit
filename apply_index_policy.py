"""애드센스 '가치가 별로 없는 콘텐츠' 대응: 색인 대상을 내용이 충분한 페이지로 좁힌다.

- INDEXED에 있는 한국어 페이지만 index, 나머지 도구·게임 페이지와 영어판(/en/)은 noindex,follow
- sitemap.xml은 색인 대상만 남긴다 (hreflang 포함 기존 항목 형식 유지)
- 페이지 내용을 보강하면 INDEXED에 slug를 추가하고 다시 실행한다
"""
import pathlib,re
D=pathlib.Path(__file__).parent/'dist'
# 설명·예시가 충분한 도구 + 사이트 기본 페이지 + 가이드 + 대표 게임
INDEXED={'', 'split','compound','pdf-jpg','resize','stock-average','capital-gains','lunar',
 'loan','savings','pay','vat','business-days','age','dday','count','id-photo','metadata',  # 2026-12-03 tool_content_boost.py로 보강
 'about','privacy','terms','contact','quality','install',
 'category/time','category/math','category/markets','category/images','category/random','category/text',
 'guides','guides/image-submission','guides/pdf-or-jpg','guides/image-privacy','guides/compound-results','guides/split-bill','guides/text-cleanup',
 'puzzle','sudoku','apple'}
ROBOTS=re.compile(r'<meta name="robots" content="[^"]*">')
def slug(p):
  rel=p.parent.relative_to(D).as_posix();return '' if rel=='.' else rel
changed={'index':0,'noindex':0}
for p in D.rglob('index.html'):
  s=p.read_text(encoding='utf-8');sl=slug(p)
  want='index,follow,max-image-preview:large' if sl in INDEXED else 'noindex,follow'
  tag=f'<meta name="robots" content="{want}">'
  new=ROBOTS.sub(tag,s,count=1) if ROBOTS.search(s) else s.replace('<head>','<head>'+tag,1)
  if new!=s:p.write_text(new,encoding='utf-8')
  changed['index' if sl in INDEXED else 'noindex']+=1
sm=D/'sitemap.xml';x=sm.read_text(encoding='utf-8')
head,body=x.split('<url>',1)[0],x[x.index('<url>'):]
urls=re.findall(r'<url>.*?</url>',body,flags=re.S)
def keep(u):
  loc=re.search(r'<loc>https://dailykit\.site/(.*?)</loc>',u).group(1).strip('/')
  return loc in INDEXED
kept=[re.sub(r'<xhtml:link[^>]*/>','',u) for u in urls if keep(u)]  # 영어판은 noindex라 hreflang 대체 링크도 뺀다
have={re.search(r'<loc>https://dailykit\.site/(.*?)</loc>',u).group(1).strip('/') for u in kept}
for sl in sorted(INDEXED-have):  # 새로 색인 대상에 넣은 페이지는 사이트맵에 추가
  if (D/sl/'index.html').exists() or sl=='':kept.append(f'<url><loc>https://dailykit.site/{sl+"/" if sl else ""}</loc></url>')
sm.write_text(head+''.join(kept)+'</urlset>\n',encoding='utf-8')
print(changed,'sitemap',len(urls),'->',len(kept))
