"""Keep the bilingual live clock and matching search metadata on future builds."""
from pathlib import Path
import re,json,html
D=Path(__file__).parent/'dist'
for en in [False,True]:
 pre='/en' if en else ''
 p=D/('en/world/index.html' if en else 'world/index.html')
 if not p.exists():continue
 s=p.read_text()
 title='Digital World Clock & Time Zone Converter | Daily Kit' if en else '실시간 디지털 세계시계·시차 비교 | 하루도구'
 heading='Digital World Clock' if en else '실시간 디지털 세계시계'
 desc='Live digital clocks for London, Seoul, New York and more. Switch 12/24-hour formats, reorder cities and compare a chosen date with automatic daylight-saving offsets.' if en else '런던·서울·뉴욕 등 주요 도시의 현재 시간을 실시간으로 확인하세요. 12·24시간 표시, 도시 순서 저장, 날짜별 시차와 서머타임 비교를 지원합니다.'
 s=re.sub(r'<title>.*?</title>','<title>'+html.escape(title)+'</title>',s,count=1)
 s=re.sub(r'<h1[^>]*>.*?</h1>','<h1>'+heading+'</h1>',s,count=1)
 for key in ['description','og:description','twitter:description']:
  s=re.sub(r'(<meta (?:name|property)="'+re.escape(key)+r'" content=")[^"]*(")',lambda m:m[1]+html.escape(desc,quote=True)+m[2],s)
 for key in ['og:title','twitter:title']:
  s=re.sub(r'(<meta (?:name|property)="'+re.escape(key)+r'" content=")[^"]*(")',lambda m:m[1]+html.escape(title,quote=True)+m[2],s)
 def schema(m):
  v=json.loads(m[1])
  def visit(o):
   if isinstance(o,dict):
    if o.get('@type')=='WebPage':o.update(name=title,description=desc)
    for val in o.values():visit(val)
   elif isinstance(o,list):
    for val in o:visit(val)
  visit(v)
  return '<script type="application/ld+json">'+json.dumps(v,ensure_ascii=False)+'</script>'
 s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,s,flags=re.S)
 if 'href="/world-clock.css"' not in s:s=s.replace('</head>','<link rel="stylesheet" href="/world-clock.css"></head>')
 tag='<script src="'+pre+'/app.js" defer>'
 if 'src="/world-clock.js"' not in s:s=s.replace(tag,'<script src="/world-clock.js" defer></script>'+tag)
 old='Change the reference date and time to see the corresponding time in major cities.' if en else '기준 날짜와 시간을 바꾸면 주요 도시의 시간을 함께 보여줘요.'
 new='Live city clocks appear immediately. Switch 12/24-hour format or use the arrow buttons to save your city order. Open Compare another date & time to enter a time in your device time zone; Back to live restores the ticking clocks.' if en else '접속하면 주요 도시의 현재 시각이 바로 표시됩니다. 12·24시간 표시를 바꾸거나 화살표로 도시 순서를 저장하세요. 다른 날짜의 시간 비교를 열고 기기 현지 시간을 입력하면 고정된 시각을 비교하며, 실시간으로 돌아가기를 누르면 현재 시각을 다시 보여줍니다.'
 s=s.replace(old,new).replace('기준 날짜와 시간을 바꾸면 주요 도시의 현지 시간이 함께 바뀝니다.',new)
 # The intro describes the actual live experience, not only the old manual comparison.
 s=re.sub(r'<p class="intro">.*?</p>','<p class="intro">'+html.escape(desc)+'</p>',s,count=1)
 p.write_text(s)
