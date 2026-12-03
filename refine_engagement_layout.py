from pathlib import Path
import re
P=Path(__file__).parent/'dist'
for p in P.rglob('index.html'):
 s=p.read_text()
 if '/daily-engagement.js' not in s:continue
 en='<html lang="en"' in s
 T=lambda a,b:b if en else a
 pre='/en' if en else ''
 home=p in [P/'index.html',P/'en/index.html']
 if home:s=re.sub(r'<section id="dailyReturn".*?</section>','',s,flags=re.S)
 if 'id="headerVisitors"' not in s:
  counts=f'''<span id="headerVisitors" class="header-visitors"><span>{T('오늘','Today')} <b id="visitorToday">—</b></span><span>{T('전체','Total')} <b id="visitorTotal">—</b></span></span>'''
  s=re.sub(r'(<header>.*?<a class="brand".*?)(</a>)',lambda m:m.group(1)+counts+m.group(2),s,count=1,flags=re.S)
 if p in [P/'guides/index.html',P/'en/guides/index.html'] and 'id="guideGP"' not in s:
  card=f'''<section id="guideGP" class="daily-return"><h2>{T('도구 쓰고 GP 모으기','Earn GP with everyday tools')}</h2><p>{T('로그인하고 도구를 사용하면 이용 보상이 나타납니다. 15초 이상 이용한 뒤 ‘사용 완료’ 버튼으로 도구별 하루 3 GP를 받으세요.','Sign in and use a tool to reveal its reward. After 15 seconds, tap Complete use to collect 3 GP per tool per day.')}</p><p>{T('서로 다른 도구 5개까지 적립할 수 있고, 3개 이용 시 보너스 5 GP를 더해 하루 최대 20 GP를 모을 수 있어요. 한국 시간 자정에 새로 시작합니다.','Earn from up to 5 different tools. Your third tool adds a 5 GP bonus, for up to 20 GP daily. Resets at midnight in Korea.')}</p><p>{T('GP는 추가 하트, 무제한 하트 이용권, 프로필 테두리에 사용할 수 있어요.','Spend GP on extra hearts, unlimited-heart passes and profile frames.')}</p><a href="{pre}/account/#memberPasses">{T('내 GP와 보상 확인','My GP and rewards')} →</a></section>'''
  s=s.replace('</main>',card+'</main>',1)
 # Keep reward controls out of the way until the tool is used.
 m=re.search(r'<section class="tool-reward-strip".*?</section>',s,flags=re.S)
 if m:
  strip=m.group(0).replace('<section class="tool-reward-strip"','<section id="toolRewardPanel" hidden class="tool-reward-strip"',1)
  strip=strip.replace('id="toolRewardPanel" hidden id="toolRewardPanel" hidden','id="toolRewardPanel" hidden')
  s=s[:m.start()]+s[m.end():]
  # workspace has nested divs; anchor at the next sibling toolbar/details instead of matching nested HTML.
  start=s.find('id="workspace"')
  if start>=0:
   tags=list(re.finditer(r'</?([a-zA-Z][\w-]*)\b[^>]*>',s))
   at=next(i for i,t in enumerate(tags) if t.start()<=start<t.end())
   depth=0;end=None
   for t in tags[at:]:
    raw=t.group(0);tag=t.group(1).lower()
    if tag in ['input','img','br','hr','meta','link','source','wbr']:continue
    depth+=-1 if raw.startswith('</') else 1
    if depth==0:end=t.end();break
   assert end is not None,p
   s=s[:end]+strip+s[end:]
 s=re.sub(r'haru-v103','haru-v104',s)
 p.write_text(s)
p=P/'sw.js';p.write_text(p.read_text().replace('haru-v103','haru-v104'))
