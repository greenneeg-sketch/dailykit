"""Replace the retired spell checker with a local, bilingual weekday fortune tool.
Run after page/catalog builders; re-running is safe. Game pencil sprites are retained.
"""
from pathlib import Path
import json,re,html,shutil
from PIL import Image,ImageDraw
R=Path(__file__).parent;D=R/'dist'
KO=['fortune','별자리·띠별 요일 운세','선택·추첨','','별자리와 띠로 월~일 운세와 오늘의 작은 조언을 확인해요.','별자리 또는 띠를 고르고 날짜와 요일을 선택하세요. 띠별 운세는 출생연도를 함께 선택하며 같은 띠라도 연도별 결과가 다릅니다. 종합·금전·관계·일·공부·휴식 조언과 행운의 색·숫자·소품을 볼 수 있습니다.','재미로 보는 창작 운세입니다. 실제 미래를 예측하지 않으며 천문·명리 계산이나 투자·건강 판단의 근거로 사용하지 않습니다. 같은 날짜·종류·선택·출생연도에는 같은 결과를 표시합니다.']
EN=['fortune','Zodiac & weekday fortunes','Random picks','','Choose a star sign or zodiac animal for a little inspiration, Monday to Sunday.','Choose a star sign or zodiac animal, then a date or weekday. For zodiac animals, select a birth year for a year-specific reading. Read an overall note, money, connections, work, rest and lucky colours, numbers and items.','Creative fortunes for entertainment. These do not predict the future, calculate astronomical or traditional charts, or guide financial or health decisions. The same date, mode, sign and birth year give the same result.']
# Code-native pixel mascot, matching the existing integer-cell SVG system.
rects=[]
def box(x,y,w,h,c):rects.append((x,y,w,h,c))
ink='#3d425c';mint='#62b9ad';light='#b7eee1';gold='#f2c865'
for x,y,w,h in [(28,20,40,4),(20,24,56,8),(16,32,64,36),(20,68,56,8),(28,76,40,4)]:box(x,y,w,h,ink)
box(24,32,48,36,mint);box(28,28,40,4,light);box(20,36,4,28,light);box(28,36,12,8,light);box(24,68,48,4,'#448f91');box(36,48,8,8,ink);box(56,48,8,8,ink);box(36,48,4,4,'#fffdf2');box(56,48,4,4,'#fffdf2');box(44,60,12,4,ink)
for x,y in [(68,8),(10,20)]:
 box(x+4,y,4,4,ink);box(x,y+4,12,4,ink);box(x+4,y+8,4,4,ink);box(x+4,y+4,4,4,gold)
box(32,80,32,4,ink);box(24,84,48,8,ink);box(28,84,40,4,'#7e76ae');box(34,88,28,4,'#b4acd1')
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" shape-rendering="crispEdges">'+''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>' for x,y,w,h,c in rects)+'</svg>'
for folder in ['pixel-mascots/v2-ui','pixel-mascots/v2']:(D/folder/'fortune.svg').write_text(svg)
icon='<img class="mascot-icon" src="/pixel-mascots/v2-ui/fortune.svg" width="64" height="64" alt="" loading="lazy" decoding="async">'
KO[3]=EN[3]=icon
out=D/'tool-icons';out.mkdir(exist_ok=True)
im=Image.new('RGB',(96,96),'#fff9ed');draw=ImageDraw.Draw(im)
for x,y,w,h,c in rects:draw.rectangle((x,y,x+w-1,y+h-1),fill=c)
for size in [180,192,512]:im.resize((size,size),Image.Resampling.NEAREST).save(out/f'fortune-{size}.png')
for name,row in [('tools.json',KO),('en/tools.json',EN)]:
 p=D/name;rows=json.loads(p.read_text());rows=[row if t[0] in ['spelling','fortune'] else t for t in rows];p.write_text(json.dumps(rows,ensure_ascii=False))
for name,row in [('i18n/new-tools-ko.json',KO),('i18n/en-tools.json',EN)]:
 p=R/name;rows=json.loads(p.read_text());rows=[row if t[0] in ['spelling','fortune'] else t for t in rows];p.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
p=R/'i18n/tool-guides.json';rows=json.loads(p.read_text());rows.pop('spelling',None);rows['fortune']={'ko':[KO[5],KO[6]],'en':[EN[5],EN[6]]};p.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
p=R/'mobile/src/tools.json';rows=json.loads(p.read_text());rows=[{'id':'fortune','ko':KO[1],'en':EN[1],'categoryKo':KO[2],'categoryEn':EN[2],'descriptionKo':KO[4],'descriptionEn':EN[4]} if t['id'] in ['spelling','fortune'] else t for t in rows];p.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
for name in ['app.js','en/app.js']:
 p=D/name;p.write_text(p.read_text().replace("'spelling'","'fortune'"))
p=D/'search-core.js';s=p.read_text();s=re.sub(r"  spelling:\[[^\n]+", "  fortune:['운세','별자리','띠','요일','오늘운세','이번주운세','행운','쥐띠','소띠','호랑이띠','토끼띠','용띠','뱀띠','말띠','양띠','원숭이띠','닭띠','개띠','돼지띠','양자리','황소자리','쌍둥이자리','게자리','사자자리','처녀자리','천칭자리','전갈자리','사수자리','염소자리','물병자리','물고기자리','horoscope','zodiac','fortune','weekday','star sign','aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'],",s);p.write_text(s)
def card(row,pre):return f'<div class="card" data-cat="{row[2]}"><a href="/{pre}fortune/"><span class="tool-icon" aria-hidden="true">{icon}</span><div class="card-content"><span class="card-category">{row[2]}</span><h3>{row[1]}</h3><p>{row[4]}</p></div></a></div>'
# Remove obsolete navigation; replace the home entry, move the category card.
for p in D.rglob('*.html'):
 if p.parent.name in ['spelling','fortune']:continue
 s=p.read_text();en='/en/' in '/'+str(p.relative_to(D));row=EN if en else KO;pre='en/' if en else ''
 pattern=r'<div class="card"[^>]*><a href="/(?:en/)?spelling/">.*?</a></div>'
 s=re.sub(pattern,card(row,pre) if p==D/pre/'index.html' else '',s,flags=re.S)
 s=re.sub(r'<a[^>]*href="/(?:en/)?spelling/"[^>]*>.*?</a>','',s,flags=re.S)
 if p==D/pre/'category/random/index.html' and 'href="/'+pre+'fortune/"' not in s:s=s.replace('<div class="cards category-tools">','<div class="cards category-tools">'+card(row,pre),1)
 p.write_text(s)
for en in [False,True]:
 pre='en/' if en else '';row=EN if en else KO;t=lambda a,b:b if en else a
 source=D/pre/'fortune/index.html'
 if not source.exists():source=D/pre/'spelling/index.html'
 old=source.read_text();body=old.split('<body',1)[1];body='<body'+body
 body=body.replace('/spelling/','/fortune/').replace('data-tool="spelling"','data-tool="fortune"').replace('href="/category/text/" class="active"','href="/category/text/"').replace('href="/en/category/text/" class="active"','href="/en/category/text/"')
 title=html.escape(row[1]);desc=html.escape(row[4],quote=True);url='https://dailykit.site/'+pre+'fortune/'
 metadata={'@context':'https://schema.org','@type':'WebPage','name':row[1],'description':row[4],'url':url,'inLanguage':'en' if en else 'ko','isPartOf':{'@type':'WebSite','name':t('하루도구','Daily Kit'),'url':'https://dailykit.site/'+pre}}
 head=f'''<!doctype html><html lang="{'en' if en else 'ko'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title} | {t('하루도구','Daily Kit')}</title><meta name="description" content="{desc}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{url}"><link rel="alternate" hreflang="ko" href="https://dailykit.site/fortune/"><link rel="alternate" hreflang="en" href="https://dailykit.site/en/fortune/"><link rel="alternate" hreflang="x-default" href="https://dailykit.site/en/fortune/"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"><meta name="theme-color" content="#5c528b"><meta name="color-scheme" content="light dark"><meta name="apple-mobile-web-app-title" content="{title}"><link rel="manifest" href="/{pre}fortune/manifest.webmanifest"><link rel="icon" href="/favicon-toolbox-32.png"><link rel="apple-touch-icon" href="/tool-icons/fortune-180.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/fortune.css"><script src="/theme.js"></script><script src="/locale.js" defer></script><script src="/search-core.js" defer></script><script src="/{pre}app.js" defer></script><script src="/fortune-core.js" defer></script><script src="/fortune.js" defer></script><script src="/focus-ux.js" defer></script><link rel="stylesheet" href="/interaction-feedback.css"><script src="/interaction-feedback.js" defer></script><script type="application/ld+json">{json.dumps(metadata,ensure_ascii=False)}</script></head>'''
 intro=t('별자리와 띠로 여는 작은 하루 이야기','A small daily story in the stars')
 content=f'''<main><nav class="breadcrumbs"><a href="/{pre}">{t('전체 도구','All tools')}</a> / {title}</nav><div class="eyebrow">{row[2]}</div><h1>{title}</h1><p class="intro">{row[4]}</p><div class="tool-quick-actions"><button class="secondary" id="pinTool" aria-pressed="false">{t('내 도구에 저장','Save to My tools')}</button><button class="secondary install-trigger">{t('이 도구 바로가기 추가','Add this tool to home screen')}</button></div><section id="workspace" class="work fortune-work"><div class="fortune-hero"><img src="/pixel-mascots/v2-ui/fortune.svg" width="72" height="72" alt=""><div><h2>{intro}</h2><p>{t('오늘의 기분을 환기하는 가벼운 운세와 조언을 만나 보세요.','A playful fortune and a little inspiration for your day.')}</p></div></div><p class="fortune-note">{t('재미로 보는 창작 운세 · 실제 미래를 예측하지 않아요.','Creative fortunes for fun · These do not predict the future.')}</p><div class="fortune-modes" role="group" aria-label="{t('운세 종류','Fortune mode')}"><button id="fortuneMode-star" type="button" aria-pressed="true">✦ {t('별자리 운세','Star signs')}</button><button id="fortuneMode-animal" type="button" aria-pressed="false">☾ {t('띠별 운세','Zodiac animals')}</button></div><div class="fortune-fields"><label for="fortuneSign"><span id="fortuneSignLabel">{t('나의 별자리','Your star sign')}</span><select id="fortuneSign" aria-describedby="fortuneSelectionHint"></select></label><label id="fortuneBirthField" for="fortuneBirthYear" hidden>{t("출생연도","Birth year")}<input id="fortuneBirthYear" type="number" inputmode="numeric" min="1900" max="2100" step="1" list="fortuneBirthSuggestions" aria-describedby="fortuneSelectionHint"><datalist id="fortuneBirthSuggestions"></datalist></label><label for="fortuneDate">{t('운세 날짜','Fortune date')}<input type="date" id="fortuneDate" min="1900-01-01" max="2100-12-31"></label></div><p id="fortuneSelectionHint" class="fortune-selection-hint"></p><div class="fortune-weekbar"><h3>{t('요일별로 보기','Explore the week')}</h3><button type="button" class="secondary" id="fortuneToday">{t('오늘로','Today')}</button></div><div id="fortuneWeek" class="fortune-week" role="group" aria-label="{t('월요일부터 일요일','Monday to Sunday')}"></div><section class="fortune-result" aria-live="polite" aria-atomic="true"><div class="fortune-result-head"><small id="fortuneResultDate"></small><strong id="fortuneResultSign"></strong><h2 id="fortuneHeadline"></h2></div><div class="fortune-reading">'''
 for key,label in [('overall',t('✦ 종합 운세','✦ Overall')),('money',t('◈ 금전 이야기','◈ Money')),('love',t('♡ 사람과 관계','♡ Connections')),('work',t('✎ 일·공부','✎ Work & study')),('rest',t('☾ 나를 위한 휴식','☾ Rest'))]:content+=f'<article><h3>{label}</h3><p id="fortune-{key}"></p></article>'
 content+=f'''<dl class="fortune-lucky"><div><dt>{t('행운의 색','Lucky colour')}</dt><dd id="fortuneColor"></dd></div><div><dt>{t('행운의 숫자','Lucky number')}</dt><dd id="fortuneNumber"></dd></div><div><dt>{t('오늘 곁에 둘 소품','An item for today')}</dt><dd id="fortuneItem"></dd></div></dl></div></section><div class="fortune-actions"><button class="primary" id="fortuneShare">{t('운세 공유','Share fortune')}</button><button class="secondary" id="fortuneCopy">{t('결과 복사','Copy result')}</button></div><p id="fortuneStatus" class="fortune-status" role="status"></p><textarea id="fortuneFallback" rows="8" readonly hidden aria-label="{t('복사용 운세','Fortune to copy')}"></textarea><noscript>{t('자바스크립트를 켜면 별자리·띠와 날짜를 선택해 운세를 볼 수 있어요.','Enable JavaScript to choose your sign and date.')}</noscript></section><details class="tool-help"><summary>{t('사용법·운세 기준','How to use · About these fortunes')}</summary><article class="guide"><h2>{t('요일 운세 이용 방법','Using weekday fortunes')}</h2><p>{row[5]}</p><h3>{t('어떻게 만들어지나요?','How are fortunes made?')}</h3><p>{row[6]}</p><p>{t('별자리나 띠를 직접 선택합니다. 생일·출생지·이름은 입력할 필요가 없습니다. 날짜는 현재 기기의 달력 기준이며 월요일부터 일요일까지 표시합니다. 날짜를 바꾸면 다른 주도 볼 수 있어요.','Choose a sign or animal directly. No birthday, birthplace or name is required. Dates follow your device’s calendar, with weeks running Monday to Sunday. Change the date to explore another week.')}</p><p>{t('마지막으로 고른 종류·별자리·띠·출생연도만 이 브라우저에 저장합니다. 공유 버튼을 누르면 선택한 날짜의 운세가 공유됩니다.','Only your last selected mode, signs and birth years are saved in this browser. Sharing includes the fortune for the selected date.')}</p><p><a href="/{pre}saju-lottery/">{t('사주 테마 복권 번호 추천도 보기','Explore Saju themed lottery picks')}</a></p></article></details><details class="related-help"><summary>{t('다른 도구 찾아보기','Explore related tools')}</summary><section><div id="related" class="cards related"></div></section></details></main>'''
 body=re.sub(r'<main>.*?</main>',lambda m:content,body,flags=re.S)
 page=head+body
 p=D/pre/'fortune';p.mkdir(exist_ok=True);(p/'index.html').write_text(page)
 manifest={'id':'/fortune/','name':row[1]+' · '+t('하루도구','Daily Kit'),'short_name':t('요일 운세','Fortunes'),'description':row[4],'lang':'en' if en else 'ko','start_url':'/'+pre+'fortune/','scope':'/','display':'standalone','background_color':'#fff9ed','theme_color':'#5c528b','icons':[{'src':f'/tool-icons/fortune-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any maskable'} for n in [192,512]]}
 (p/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False))
 app=page.replace('<script src="/locale.js" defer></script>','').replace('content="index,follow,max-image-preview:large"','content="noindex,follow"').replace('</head>','<style>header,footer,.sidebar,.breadcrumbs{display:none!important}.layout{display:block;padding:16px!important}.work{margin-top:18px}</style></head>')
 p=D/'app-tools'/pre/'fortune';p.mkdir(parents=True,exist_ok=True);(p/'index.html').write_text(app)
 # Legacy URLs keep a real, readable destination and no longer expose the retired tool.
 for prefix in [pre,'app-tools/'+pre]:
  p=D/prefix/'spelling';p.mkdir(parents=True,exist_ok=True);target='/'+prefix+'fortune/'
  (p/'index.html').write_text(f'<!doctype html><html lang="{t("ko","en")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url={target}"><link rel="canonical" href="{url}"><title>{title}</title></head><body><p>{t("맞춤법 검사기는 종료되었습니다. 새 요일 운세 도구로 이동합니다.","The spell checker has been retired. Continue to weekday fortunes.")}</p><a href="{target}">{title} →</a></body></html>')
  if (p/'manifest.webmanifest').exists():(p/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False))
p=D/'investment-tools.js';s=p.read_text();s=s.split("if(tool==='spelling'){")[0];p.write_text(s)
(D/'spell-worker.js').unlink(missing_ok=True)
shutil.rmtree(D/'vendor/spelling',ignore_errors=True)
p=D/'sitemap.xml';s=p.read_text();s=re.sub(r'<url>\s*<loc>https://dailykit.site/(?:en/)?spelling/</loc>.*?</url>','',s,flags=re.S)
for pre in ['','en/']:
 url='https://dailykit.site/'+pre+'fortune/'
 if url+'</loc>' not in s:s=s.replace('</urlset>',f'<url><loc>{url}</loc></url></urlset>')
p.write_text(s)
p=D/'sw.js';s=p.read_text();s=re.sub(r"const CACHE='haru-v\d+'","const CACHE='haru-v91'",s)
for route in ['/fortune/','/en/fortune/','/fortune-core.js','/fortune.js','/fortune.css','/pixel-mascots/v2-ui/fortune.svg','/tool-icons/fortune-180.png','/tool-icons/fortune-192.png','/tool-icons/fortune-512.png']:
 if json.dumps(route) not in s:s=s.replace('const CORE=[','const CORE=['+json.dumps(route)+',',1)
p.write_text(s)
print('Fortune pages, catalogs, icons, search and legacy redirects updated.')
