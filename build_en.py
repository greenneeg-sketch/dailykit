import json,re,html
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import quote
P=Path(__file__).parent/'dist';E=P/'en';E.mkdir(exist_ok=True)
ko=json.loads((P/'tools.json').read_text());en=json.loads(Path('i18n/en-tools.json').read_text())
ui=dict(line.split('\t',1) for line in Path('i18n/en-ui.tsv').read_text().splitlines() if '\t' in line)
pg=dict(line.split('\t',1) for line in Path('i18n/en-pages.tsv').read_text().splitlines() if '\t' in line)
from seo_content import PAIRS, CATEGORIES
from market_content import PAIRS as MARKET_PAIRS
PAIRS.update(MARKET_PAIRS)
from tax_content import TAX_PAIRS
PAIRS.update(TAX_PAIRS)
from editorial_content import EP, EXTRA_ROUTES
PAIRS.update(EP)
from ux_content import UX_PAIRS
PAIRS.update(UX_PAIRS)
trans={**ui,**pg,**PAIRS}
for entry in json.loads(Path('i18n/tool-guides.json').read_text()).values():
 for a,b in zip(entry['ko'],entry['en']):trans[a]=b
for a,b in zip(ko,en):
 assert a[0]==b[0]
 b[3]=a[3]
 for i in [1,2,4,5,6]:trans[a[i]]=b[i]
 trans[a[1]+' 사용법']='How to use '+b[1].lower()
 trans[a[1]+' | 하루도구']=b[1]+' | Haru Tools'
regex=re.compile('|'.join(re.escape(k) for k in sorted(trans,key=len,reverse=True)))
def tr(s):return regex.sub(lambda m:trans[m.group()],s).replace('Haru Tools','Daily Kit').replace('haru tools','Daily Kit')
# Add country behavior and disclose the external request on both language versions.
privacy_ko='기본 언어 선택을 위해 country.is에 접속 국가를 조회합니다. 이 요청에서 제공자가 접속 IP를 받으며 정밀 위치나 GPS 권한은 사용하지 않습니다. 국가 코드만 6시간 저장하고 IP 주소는 하루도구에 저장하지 않습니다. 직접 선택한 언어는 이 기기에 저장되어 국가 감지보다 우선합니다. VPN 사용 시 국가가 다르게 감지될 수 있습니다. 조회 실패 시 브라우저 언어를 사용합니다.'
privacy_en='To choose a default language, the site queries country.is for your country. The provider receives your connection IP; precise location and GPS permissions are not used. Only the country code is cached for six hours, and Haru Tools does not store the IP address. Your chosen language is saved on this device and overrides country detection. A VPN may affect the detected country. If lookup fails, the browser language is used.'
trans[privacy_ko]=privacy_en;trans['국가 감지와 언어 설정']='Country detection and language preferences'
regex=re.compile('|'.join(re.escape(k) for k in sorted(trans,key=len,reverse=True)))
origin='https://dailykit.site'
for path in [p for p in P.rglob('index.html') if 'en' not in p.relative_to(P).parts and 'app-tools' not in p.relative_to(P).parts]:
 s=path.read_text();slug=path.parent.relative_to(P).as_posix();slug='' if slug=='.' else slug;route='/'+(slug+'/' if slug else '')
 # Idempotently replace only localization-owned markup.
 s=re.sub(r'<link rel="alternate" hreflang="(?:ko|en|x-default)"[^>]*>','',s)
 alts=''.join(f'<link rel="alternate" hreflang="{lang}" href="{origin}{r}">' for lang,r in [('ko',route),('en','/en'+route),('x-default','/en'+route)])
 s=s.replace('</head>',alts+'</head>')
 if 'src="/locale.js"' not in s:s=s.replace('<script src="/finance-core.js"','<script src="/locale.js" defer></script><script src="/finance-core.js"')
 s=re.sub(r'<div class="language-switch".*?</div>','',s)
 switch=f'<div class="language-switch" role="group" aria-label="Language"><a href="{route}" data-language="ko" lang="ko" aria-current="true">한국어</a><a href="/en{route}" data-language="en" lang="en">EN</a></div>'
 s=s.replace('</nav>',switch+'</nav>',1)
 if slug=='privacy' and privacy_ko not in s:s=s.replace('<h2>기기에 저장되는 정보</h2>','<h2>국가 감지와 언어 설정</h2><p>'+privacy_ko+'</p><h2>기기에 저장되는 정보</h2>')
 path.write_text(s)
 class English(HTMLParser):
  def __init__(self):super().__init__(convert_charrefs=True);self.out=[];self.script=False;self.jsonld=False
  def handle_decl(self,d):self.out.append('<!'+d+'>')
  def handle_starttag(self,t,attrs):
   attrs=dict(attrs);self.script=t=='script';self.jsonld=t=='script' and attrs.get('type')=='application/ld+json'
   if t=='html':attrs['lang']='en'
   if t=='link' and attrs.get('rel')=='canonical':attrs['href']=origin+'/en'+route
   if t=='link' and attrs.get('rel')=='manifest':attrs['href']='/en/'+(slug+'/' if slug in {x[0] for x in ko} else '')+'manifest.webmanifest'
   if t=='meta':
    if attrs.get('property')=='og:url':attrs['content']=origin+'/en'+route
    elif attrs.get('property')=='og:locale':attrs['content']='en_US'
    elif 'content' in attrs:attrs['content']=tr(attrs['content'])
   if t=='a' and attrs.get('href','').startswith('/') and not attrs.get('href','').startswith('/vendor/') and 'data-language' not in attrs:
    attrs['href']='/en'+attrs['href']
    # Category values are translated with their matching English tool data.
    if '?category=' in attrs['href']:
     base,catval=attrs['href'].split('?category=',1);attrs['href']=base+'?category='+quote(tr(catval),safe='')
   if t=='a' and 'data-language' in attrs:
    attrs.pop('aria-current',None)
    if attrs['data-language']=='en':attrs['aria-current']='true'
   if t=='script' and attrs.get('src') in ['/finance-core.js','/app.js','/extras.js']:attrs['src']='/en'+attrs['src']
   for a in ['placeholder','aria-label','data-cat']:
    if a in attrs:attrs[a]=tr(attrs[a])
   self.out.append('<'+t+''.join(' '+k+('="'+html.escape(v,quote=True)+'"' if v is not None else '') for k,v in attrs.items())+'>')
  def handle_endtag(self,t):self.out.append('</'+t+'>');self.script=False;self.jsonld=False
  def handle_data(self,d):
   if self.jsonld:
    obj=json.loads(d)
    def translate_obj(v):
     if isinstance(v,dict):return {k:translate_obj(x) for k,x in v.items()}
     if isinstance(v,list):return [translate_obj(x) for x in v]
     if isinstance(v,str):
      if v.startswith(origin+'/'):return origin+'/en'+v[len(origin):]
      return tr(v)
     return v
    obj=translate_obj(obj);obj['inLanguage']='en';self.out.append(json.dumps(obj,ensure_ascii=False))
   elif self.script:self.out.append(d)
   else:self.out.append(html.escape(tr(d),quote=False))
  def handle_comment(self,d):self.out.append('<!--'+d+'-->')
 parser=English();parser.feed(s);out=E/slug;out.mkdir(parents=True,exist_ok=True);(out/'index.html').write_text(''.join(parser.out).replace('>한국어</a>','>한국어</a>'))
 # Keep the Korean language switch recognizable in both versions.
 txt=(out/'index.html').read_text();txt=re.sub(r'(<a[^>]*data-language="ko"[^>]*>).*?(</a>)',r'\1한국어\2',txt);(out/'index.html').write_text(txt)
(E/'tools.json').write_text(json.dumps(en,ensure_ascii=False))
# Compile localized scripts; originals remain unchanged.
ui.update(UX_PAIRS)
ui_re=re.compile('|'.join(re.escape(k) for k in sorted(ui,key=len,reverse=True)))
for filename in ['app.js','extras.js','finance-core.js']:
 s=(P/filename).read_text();s=ui_re.sub(lambda m:ui[m.group()],s)
 s=s.replace("'ko-KR'","'en-US'").replace("['ko']","['en']")
 if filename=='app.js':
  s=s.replace("fetch('/tools.json')","fetch('/en/tools.json')")
  categories={a[2]:b[2] for a,b in zip(ko,en)}
  s=s.replace("function renderHome(){","category=("+json.dumps(categories,ensure_ascii=False)+")[category]||category;\nfunction renderHome(){")
  s=s.replace('href="/','href="/en/').replace('href=\\"/','href=\\"/en/')
  # Root helper links and generated tool links use the English route prefix.
 if filename=='extras.js':s=s.replace(' / 온스',' / oz')
 (E/filename).write_text(s.replace('Haru Tools','Daily Kit').replace('haru tools','Daily Kit'))
manifest=json.loads((P/'manifest.webmanifest').read_text());manifest.update(name='Daily Kit — everyday utilities',short_name='Daily Kit',lang='en',start_url='/en/',scope='/');(E/'manifest.webmanifest').write_text(json.dumps(manifest))
# Sitemap explicitly pairs all language counterparts.
ns='http://www.sitemaps.org/schemas/sitemap/0.9';urls=[]
for slug in ['']+[t[0]+'/' for t in ko]+['about/','privacy/','terms/','install/','contact/']+['category/'+c+'/' for c in CATEGORIES]+EXTRA_ROUTES:
 for prefix in ['/','/en/']:
  urls.append('<url><loc>'+origin+prefix+slug+'</loc><xhtml:link rel="alternate" hreflang="ko" href="'+origin+'/'+slug+'"/><xhtml:link rel="alternate" hreflang="en" href="'+origin+'/en/'+slug+'"/></url>')
(P/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="'+ns+'" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+''.join(urls)+'</urlset>')
# Each tool installs to its own start page and character, not the collection root.
from build_tool_shortcuts import build_shortcuts
build_shortcuts()

from build_interaction_feedback import inject_feedback
inject_feedback()

# Preserve the puzzle routes and arcade entry points on future rebuilds.
import runpy
runpy.run_path('build_puzzle.py',run_name='__main__')

# Preserve the live world clock, metadata and assets.
runpy.run_path('build_world_clock.py',run_name='__main__')

# Replace the retired checker and preserve weekday fortunes.
runpy.run_path('build_fortune.py',run_name='__main__')

# Preserve optional member pages and navigation after English rebuilds.
runpy.run_path('build_membership.py',run_name='__main__')
