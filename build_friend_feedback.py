"""Post-build: fixed tool numbers and local Korean keyboard converter.
Run after existing page builders. tool-numbers.json is append-only: never renumber.
"""
from pathlib import Path
import json,re,html,subprocess
R=Path(__file__).parent;D=R/'dist'
slug='keyboard'
KO=[slug,'한영타 변환기','글자 도구','','한영키를 잘못 누른 글을 한글·영문으로 되돌려요.','변환 방향을 선택하고 잘못 입력한 문장을 붙여넣으세요. 영문 → 한글은 dkssud를 안녕으로, 한글 → 영문은 안녕을 dkssud로 바꿉니다. 결과는 복사하거나 반대 방향으로 다시 변환할 수 있습니다.','PC 표준 두벌식 한글 자판 기준입니다. 맞춤법·번역·문맥 교정 기능은 아니며 천지인·나랏글 등 휴대폰 자판은 지원하지 않습니다. 영문 → 한글에서는 영문 단어도 자판대로 바뀌므로 필요한 부분만 입력하세요. 숫자·공백·문장부호는 유지하고 입력은 서버에 전송하거나 저장하지 않습니다.']
EN=[slug,'Korean keyboard converter','Text tools','','Fix text typed with the wrong Korean or English keyboard mode.','Choose a direction and paste your text. English keys → Korean converts dkssud to 안녕; Korean → English keys converts 안녕 to dkssud. Copy the result or swap it back.','Uses the standard two-set Korean keyboard, not mobile layouts, translation or spell checking. In English-to-Korean mode all Latin letters are treated as key presses; paste only the section you want to fix. Numbers, spacing and punctuation are preserved. Text stays on your device and is not stored.']
svg='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" shape-rendering="crispEdges"><path fill="#33445c" d="M40 8h16v4H44v12h8v8H16v4H8v44h8v8h64v-8h8V36h-8v-4H56V20H48v-4h8V8z"/><path fill="#a4e0dd" d="M16 40h64v36H16z"/><path fill="#d9f5ec" d="M16 36h64v8H16z"/><path fill="#5caaa8" d="M16 76h64v4H16z"/><path fill="#fff9ed" d="M20 48h8v8h-8zm12 0h8v8h-8zm12 0h8v8h-8zm12 0h8v8h-8zm12 0h8v8h-8zM20 60h8v8h-8zm12 0h32v8H32zm36 0h8v8h-8z"/><path fill="#33445c" d="M24 44h4v8h-4zm44 0h4v8h-4zM40 52h4v4h8v-4h4v8H40zM20 84h12v8H20zm44 0h12v8H64z"/><path fill="#efab9a" d="M16 52h8v4h-8zm56 0h8v4h-8z"/></svg>'''
(D/'pixel-mascots/v2-ui/keyboard.svg').write_text(svg)
# Rasterize our grid-aligned SVG paths without an external SVG renderer.
from PIL import Image,ImageDraw
im=Image.new('RGBA',(96,96));draw=ImageDraw.Draw(im)
for color,path in re.findall(r'<path fill="([^"]+)" d="([^"]+)"',svg):
 tokens=re.findall(r'[A-Za-z]|-?\d+',path);i=0;x=y=0;points=[]
 while i<len(tokens):
  cmd=tokens[i];i+=1
  if cmd in ['M','m']:
   if points:draw.polygon(points,fill=color)
   x0=int(tokens[i]);y0=int(tokens[i+1]);i+=2
   x=x+x0 if cmd=='m' else x0;y=y+y0 if cmd=='m' else y0;points=[(x,y)]
  elif cmd in ['h','v','H','V']:
   n=int(tokens[i]);i+=1
   if cmd=='h':x+=n
   elif cmd=='v':y+=n
   elif cmd=='H':x=n
   else:y=n
   points.append((x,y))
  elif cmd in ['z','Z']:
   draw.polygon(points,fill=color);x,y=points[0];points=[]
  else:raise ValueError(cmd)
 if points:draw.polygon(points,fill=color)
for n in [180,192,512]:im.resize((n,n),Image.Resampling.NEAREST).save(D/f'tool-icons/keyboard-{n}.png')
icon='<img class="mascot-icon" src="/pixel-mascots/v2-ui/keyboard.svg" width="64" height="64" alt="" loading="lazy" decoding="async">'
KO[3]=EN[3]=icon
for name,row in [('tools.json',KO),('en/tools.json',EN)]:
 p=D/name;rows=json.loads(p.read_text());rows=[t for t in rows if t[0]!=slug]+[row];p.write_text(json.dumps(rows,ensure_ascii=False))
registry=R/'tool-numbers.json'
numbers=json.loads(registry.read_text()) if registry.exists() else {}
for row in json.loads((D/'tools.json').read_text()):
 if row[0] not in numbers:numbers[row[0]]=max(numbers.values(),default=0)+1
assert len(set(numbers.values()))==len(numbers)
registry.write_text(json.dumps(numbers,ensure_ascii=False,indent=2)+'\n')
(D/'tool-numbers.js').write_text('(function(r){const n=Object.freeze('+json.dumps(numbers)+');if(typeof module==="object"&&module.exports)module.exports=n;else r.DailyToolNumbers=n;})(globalThis);\n')
for en,row in [(False,KO),(True,EN)]:
 pre='en/' if en else '';t=lambda a,b:b if en else a;title=row[1];url='https://dailykit.site/'+pre+slug+'/'
 old=(D/pre/'count/index.html').read_text();body='<body'+old.split('<body',1)[1];body=body.replace('data-tool="count"','data-tool="keyboard"').replace('/count/','/keyboard/')
 content=f'''<main><nav class="breadcrumbs" aria-label="{t('탐색 경로','Breadcrumbs')}"><a href="/{pre}">{t('전체 도구','All tools')}</a><span> / </span><span aria-current="page">{title}</span></nav><div class="eyebrow">{row[2]}</div><h1>{title}</h1><p class="intro">{row[4]}</p><div class="tool-quick-actions"><button class="secondary" id="pinTool" aria-pressed="false">{t('내 도구에 저장','Save to My tools')}</button><button class="secondary install-trigger">{t('이 도구 바로가기 추가','Add tool shortcut')}</button></div><section id="workspace" class="work keyboard-work"><div class="keyboard-modes" role="group" aria-label="{t('변환 방향','Conversion direction')}"><button type="button" class="secondary" id="keyboard-ko" aria-pressed="true">{t('영문 → 한글','English keys → Korean')}</button><button type="button" class="secondary" id="keyboard-en" aria-pressed="false">{t('한글 → 영문','Korean → English keys')}</button></div><div class="keyboard-panes"><label for="keyboardInput">{t('잘못 입력한 글','Text to fix')}<textarea id="keyboardInput" rows="6" maxlength="50000" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="keyboardCount keyboardLimit"></textarea></label><label for="keyboardOutput">{t('변환 결과','Converted text')}<textarea id="keyboardOutput" rows="6" readonly spellcheck="false"></textarea></label></div><div class="keyboard-actions"><button type="button" class="secondary" id="keyboardPaste">{t('붙여넣기','Paste')}</button><button type="button" class="secondary" id="keyboardExample">{t('예시','Example')}</button><button type="button" class="secondary" id="keyboardClear">{t('비우기','Clear')}</button><button type="button" class="secondary" id="keyboardSwap">{t('반대로 변환','Swap direction')}</button><button type="button" class="primary" id="keyboardCopy">{t('결과 복사','Copy result')}</button></div><p id="keyboardCount" class="keyboard-note"></p><p id="keyboardLimit" class="keyboard-note">{t('두벌식 자판 · 기기 안에서 처리 · 입력 내용 저장 안 함','Two-set Korean layout · On-device processing · Text is not saved')}</p><p id="keyboardStatus" role="status"></p><noscript>{t('변환하려면 자바스크립트를 켜 주세요.','Enable JavaScript to convert text.')}</noscript></section><details class="tool-help"><summary>{t('사용법·예시·지원 범위','Help · Examples · Supported layout')}</summary><article class="guide"><h2>{t('한영키 실수를 되돌리는 방법','Recover text typed in the wrong keyboard mode')}</h2><p>{row[5]}</p><h3>{t('입력 예시','Examples')}</h3><p>dkssud → 안녕 · gksrmf → 한글 · rkqt → 값</p><h3>{t('지원 범위와 개인정보','Scope and privacy')}</h3><p>{row[6]}</p><h3>{t('영문 단어가 섞여 있다면?','What about mixed English text?')}</h3><p>{t('문맥을 추측하지 않으므로 정상적인 영문 단어까지 변환될 수 있습니다. 잘못 입력한 부분만 복사해서 변환해 주세요. 쌍자음과 ㅒ·ㅖ는 Shift를 누른 영문 대소문자를 구분합니다.','The tool does not guess intent, so valid English words will also be converted. Paste only the mistyped part. Shifted keys are distinguished for tense consonants and ㅒ/ㅖ.')}</p></article></details><details class="related-help"><summary>{t('다른 글자 도구','More text tools')}</summary><div id="related" class="cards related"></div></details></main>'''
 body=re.sub(r'<main>.*?</main>',lambda m:content,body,flags=re.S)
 meta={'@context':'https://schema.org','@type':'WebApplication','name':title,'description':row[4],'url':url,'inLanguage':'en' if en else 'ko','applicationCategory':'UtilitiesApplication','operatingSystem':'Any','offers':{'@type':'Offer','price':'0','priceCurrency':'USD'}}
 head=f'''<!doctype html><html lang="{t('ko','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="naver-site-verification" content="411e29d1adf4cd6ac66497b155764e43a78ac3e9"><title>{title} | {t('하루도구','Daily Kit')}</title><meta name="description" content="{row[4]}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{url}"><link rel="alternate" hreflang="ko" href="https://dailykit.site/keyboard/"><link rel="alternate" hreflang="en" href="https://dailykit.site/en/keyboard/"><link rel="alternate" hreflang="x-default" href="https://dailykit.site/en/keyboard/"><meta property="og:title" content="{title}"><meta property="og:description" content="{row[4]}"><meta property="og:url" content="{url}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"><meta name="theme-color" content="#2854e8"><meta name="color-scheme" content="light dark"><link rel="manifest" href="/{pre}keyboard/manifest.webmanifest"><link rel="icon" href="/favicon-toolbox-32.png"><link rel="apple-touch-icon" href="/tool-icons/keyboard-180.png"><script src="/theme.js"></script><script src="/locale.js" defer></script><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/keyboard.css"><script src="/tool-numbers.js" defer></script><script src="/search-core.js" defer></script><script src="/{pre}app.js" defer></script><script src="/keyboard-core.js" defer></script><script src="/keyboard.js" defer></script><script src="/focus-ux.js" defer></script><link rel="stylesheet" href="/interaction-feedback.css"><script src="/interaction-feedback.js" defer></script><script type="application/ld+json">{json.dumps(meta,ensure_ascii=False)}</script></head>'''
 p=D/pre/slug;p.mkdir(exist_ok=True);page=head+body;(p/'index.html').write_text(page)
 manifest={'id':'/keyboard/','name':title+' · '+t('하루도구','Daily Kit'),'short_name':t('한영타 변환','Keyboard fix'),'start_url':'/'+pre+'keyboard/','scope':'/','lang':t('ko','en'),'display':'standalone','background_color':'#fff9ed','theme_color':'#2854e8','icons':[{'src':f'/tool-icons/keyboard-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in [192,512]]}
 (p/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False))
 p=D/'app-tools'/pre/slug;p.mkdir(parents=True,exist_ok=True);(p/'index.html').write_text(page.replace('<script src="/locale.js" defer></script>','').replace('content="index,follow,max-image-preview:large"','content="noindex,follow"').replace('</head>','<style>header,footer,.sidebar,.breadcrumbs{display:none!important}.layout{display:block;padding:16px!important}</style></head>'))
 # Static fallback discovery on home + category page.
 for target in [D/pre/'index.html',D/pre/'category/text/index.html']:
  s=target.read_text()
  if f'href="/{pre}keyboard/"' not in s:
   card=f'<div class="card" data-cat="{row[2]}"><a href="/{pre}keyboard/"><span class="tool-icon">{icon}</span><div class="card-content"><span class="card-category">{row[2]}</span><h3>{title}</h3><p>{row[4]}</p></div></a></div>'
   s=s.replace('<div id="moreToolCards" class="cards">','<div id="moreToolCards" class="cards">'+card,1) if target==D/pre/'index.html' else s.replace('<div class="cards category-tools">','<div class="cards category-tools">'+card,1)
  target.write_text(s)
 p=D/'sitemap.xml';s=p.read_text()
 if url+'</loc>' not in s:s=s.replace('</urlset>',f'<url><loc>{url}</loc><xhtml:link rel="alternate" hreflang="ko" href="https://dailykit.site/keyboard/"/><xhtml:link rel="alternate" hreflang="en" href="https://dailykit.site/en/keyboard/"/></url></urlset>')
 p.write_text(s)
# Persistent number badges, including static/no-JS cards and tool headings.
for p in D.rglob('*.html'):
 s=p.read_text().replace('전체 도구 <small>56</small>','전체 도구 <small>58</small>').replace('All tools <small>56</small>','All tools <small>58</small>').replace('57개','58개').replace('57 tools','58 tools').replace('57 free','58 free').replace('57 handy','58 handy')
 if '<script src="/search-core.js"' in s and '<script src="/tool-numbers.js"' not in s:s=s.replace('<script src="/search-core.js"','<script src="/tool-numbers.js" defer></script><script src="/search-core.js"',1)
 def numbered(m):
  start,id,inside,end=m.groups();n=numbers.get(id)
  if not n:return m[0]
  inside=re.sub(r'<span class="tool-number"[^>]*>.*?</span>','',inside)
  return start+inside.replace('<h3>',f'<h3><span class="tool-number" aria-label="{n:03d}">#{n:03d}</span> ',1)+end
 s=re.sub(r'(<a\b[^>]*href="/(?:en/)?([a-z0-9-]+)/"[^>]*>)(.*?)(</a>)',numbered,s,flags=re.S)
 tool=re.search(r'data-tool="([a-z0-9-]+)"',s)
 if tool and tool[1] in numbers:
  n=numbers[tool[1]]
  s=re.sub(r'(<h1>)(?!<span class="tool-number")',rf'\1<span class="tool-number">#{n:03d}</span> ',s,count=1)
 if 'id="search"' in s:
  s=re.sub(r'(<input id="search"[^>]*placeholder=")[^"]*',lambda m:m[1]+('Search a tool, need or number (#058)' if 'lang="en"' in s else '도구 이름, 필요한 일, 번호(#058)로 검색'),s)
 if p in [D/'index.html',D/'en/index.html']:
  def collection(m):
   data=json.loads(m[1])
   def visit(v):
    if isinstance(v,dict):
     if v.get('@type')=='ItemList' and isinstance(v.get('itemListElement'),list):
      items=v['itemListElement'];en='/en/' in str(p);row=EN if en else KO;url='https://dailykit.site/'+('en/' if en else '')+'keyboard/'
      if not any(url in json.dumps(x) for x in items):items.append({'@type':'ListItem','position':len(items)+1,'name':row[1],'url':url})
      v['numberOfItems']=len(items)
     else:
      for x in v.values():visit(x)
    elif isinstance(v,list):
     for x in v:visit(x)
   visit(data);return '<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False)+'</script>'
  s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',collection,s,flags=re.S)
 p.write_text(s)
# Shared JS renders cards after catalog fetch.
for p in [D/'app.js',D/'en/app.js']:
 s=p.read_text();s=s.replace('<h3>${t[1]}</h3>','<h3><span class="tool-number">#${String(DailyToolNumbers[t[0]]).padStart(3,\'0\')}</span> ${t[1]}</h3>')
 s=s.replace("'capital-gains'];","'capital-gains','keyboard'];",1)
 p.write_text(s)
p=D/'style.css';s=p.read_text();marker='/* Fixed tool numbers */'
if marker not in s:s+='\n'+marker+'\n.tool-number{display:inline-block;vertical-align:middle;font-size:.68em;font-weight:650;color:var(--muted,#667085);font-variant-numeric:tabular-nums;letter-spacing:.025em;margin-right:.2em;white-space:nowrap}.card h3 .tool-number{font-size:12px}html[data-theme=dark] .tool-number{color:#afbbd1}\n'
p.write_text(s)
for p in [D/'sw.js',R/'build_fortune.py',R/'build_puzzle.py',R/'build_sudoku.py',R/'build_apple_duel.py']:
 s=p.read_text();s=re.sub(r'haru-v\d+', 'haru-v91',s)
 if p.name=='sw.js':
  routes=['/tool-numbers.js','/keyboard/','/en/keyboard/','/keyboard-core.js','/keyboard.js','/keyboard.css','/pixel-mascots/v2-ui/keyboard.svg','/keyboard/manifest.webmanifest','/en/keyboard/manifest.webmanifest']+[f'/tool-icons/keyboard-{n}.png' for n in [180,192,512]]
  for route in routes:
   if json.dumps(route) not in s:s=s.replace('const CORE=[','const CORE=['+json.dumps(route)+',',1)
 p.write_text(s)
print('Friend feedback applied: fortune sync, keyboard converter, permanent tool numbers.')
