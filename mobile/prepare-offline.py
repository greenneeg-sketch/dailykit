"""Package dependency-complete tool runtime; exclude ads, tracking and auth."""
from pathlib import Path
import json,re,zipfile,hashlib
root=Path(__file__).resolve().parent.parent;p=root/'dist';m=root/'mobile'
tools=json.loads((p/'tools.json').read_text());files={}
for prefix in ['','en/']:
 for t in tools:
  relative='app-tools/'+prefix+t[0]+'/index.html';s=(p/relative).read_text()
  # Native shell owns theme/network, persistence, navigation, clipboard and shares.
  s=re.sub(r'<link rel="(?:canonical|alternate|manifest)"[^>]*>','',s)
  s=s.replace('<script src="/theme.js"></script>','')
  s=s.replace('<script src="/share.js" defer></script>','')
  s=re.sub(r'<script src="(/[^"]+)" defer></script>',r'<script type="application/x-dailykit-script" data-native-script="\1"></script>',s)
  s=s.replace('</head>','<script src="/export-bridge.js"></script><script src="/native-runtime.js"></script></head>')
  files[relative]=s.encode()
for f in ['style.css','icons.svg','tools.json','en/tools.json','app.js','en/app.js','finance-core.js','en/finance-core.js','extras.js','en/extras.js','new-core.js','new-tools.js','pdf-pages.js','pdf-jpg.js','upgrade-core.js','upgrade-tools.js','investment-tools.js','fortune-core.js','fortune.js','fortune.css','pixel-mascots/v2-ui/fortune.svg','lottery-core.js','lottery-tools.js','lunar-core.js','lunar-tools.js','icon.svg','icon-192.png','native-runtime.js']:
 if f=='native-runtime.js':files[f]=(m/'src/native-runtime.js').read_bytes()
 else:files[f]=(p/f).read_bytes()
for f in (p/'vendor').rglob('*'):
 if f.is_file():files[str(f.relative_to(p))]=f.read_bytes()
files['style.css']+=b'\nhtml.native-fullscreen body[data-tool=clock] .guide,html.native-fullscreen body[data-tool=clock] main>h1,html.native-fullscreen body[data-tool=clock] .eyebrow,html.native-fullscreen body[data-tool=clock] .intro{display:none}html.native-fullscreen .work{border:0;margin:0;padding:0;box-shadow:none}html.native-fullscreen .clock-screen{min-height:85vh;display:flex;flex-direction:column;justify-content:center}html.native-fullscreen #digits{font-size:clamp(50px,16vw,110px)}'
# Offline runtime should never install a service worker or replace navigation.
for path in ['app.js','en/app.js']:
 text=files[path].decode();text=re.sub(r"if\('serviceWorker'in navigator\).*?;\s*$",'',text,flags=re.S);files[path]=text.encode()
bridge=re.search(r'export const downloadBridge=`([\s\S]*?)`;', (m/'src/download.ts').read_text()).group(1).replace('${MAX_EXPORT}',str(100*1024*1024)).replace('${CHUNK_BYTES}',str(384*1024))
files['export-bridge.js']=bridge.encode()
# Collect new utility dependencies referenced by embedded pages and scripts.
for _ in range(8):
 added=False
 for _,data in list(files.items()):
  text=data.decode('utf-8',errors='ignore')
  paths=re.findall(r'''["'](/[^"'\s<>]+\.(?:js|mjs|css|json|svg|png|wasm))["']''',text)
  for target in paths:
   target=target.lstrip('/')
   if target.startswith('member') or target in files:continue
   f=p/target
   if f.is_file():files[target]=f.read_bytes();added=True
 if not added:break
# Validate static/script URLs and dynamic local dependency references against bundle.
for name,data in files.items():
 if name.endswith(('.html','.js','.mjs')):
  text=data.decode('utf-8',errors='replace')
  for match in re.findall(r'(?:src|href)="(/[^"]+)"',text):
   target=match.split('#')[0].split('?')[0].lstrip('/')
   if target.endswith('/') or target in ['', 'contact','about','privacy','terms']:continue
   if target and not target.endswith('/LICENSE') and target not in files:
    if target.startswith('en/') or target.startswith('vendor/') or target.endswith(('.js','.css','.svg','.json','.png')):raise AssertionError((name,target))
  assert 'adsbygoogle' not in text,name
for prefix in ['', 'en/']:
    label='Open-source notices' if prefix else '오픈소스 안내'
    credits='<h1>'+label+'</h1><p>DailyKit bundles the following open-source tool runtimes.</p><ul>'+''.join('<li><a href="/'+name+'">'+name+'</a></li>' for name in sorted(files) if 'LICENSE' in name or name.endswith('NOTICE.txt') or name.endswith('GPL-3.0.txt'))+'</ul><p>PDF.js: Apache-2.0 · PDF-lib: MIT · Korean lunar calendar: MIT. Additional native package licenses are included with the source distribution.</p>'
    files['app-tools/'+prefix+'licenses/index.html']=('<!doctype html><html lang="'+('en' if prefix else 'ko')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/style.css"><body style="padding:22px">'+credits+'</body></html>').encode()
for prefix in ['', 'en/']:
    source=(p/prefix/'privacy/index.html').read_text()
    article=re.search(r'<article class="guide">([\s\S]*?)</article>',source).group(1)
    article=re.sub(r'<button[\s\S]*?</button>','',article)
    article=article.replace('아래 버튼 또는 브라우저 사이트 데이터 삭제 기능으로 삭제할 수 있습니다.','앱 설정에서 최근 기록을 지우고 보관함에서 결과 파일을 삭제할 수 있습니다.').replace('Use the button below or your browser’s site-data controls to remove saved data.','Use app settings and the file vault to manage device records and outputs.')
    article+='<p>'+('Optional accounts, check-ins, GP, hearts and verified member rankings need internet. Photos remain private; ranking nickname, character and frame are public only after opting in. Account deletion removes photos and account data.' if prefix else '회원가입·출석·GP·하트·회원 순위표는 선택 온라인 기능입니다. 사진은 비공개이며, 순위표의 별명·캐릭터·테두리는 동의 후 공개됩니다. 계정 탈퇴 시 사진과 계정 데이터를 삭제합니다.')+'</p>'
    label='Privacy' if prefix else '개인정보 안내'
    files['app-tools/'+prefix+'privacy/index.html']=('<!doctype html><html lang="'+('en' if prefix else 'ko')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/style.css"><body style="padding:22px"><h1>'+label+'</h1><article class="guide">'+article+'</article></body></html>').encode()
out=m/'assets/offline_tools.zip'  
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for name,data in sorted(files.items()):
  info=zipfile.ZipInfo(name,(2026,1,1,0,0,0));info.external_attr=0o644<<16;z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
manifest={'version':'0.3.0','digest':hashlib.sha256(out.read_bytes()).hexdigest(),'archiveBytes':out.stat().st_size,'extractedBytes':sum(map(len,files.values())),'files':len(files),'offlineToolCount':sum(t[0] not in ['exchange','gold','crypto','market-dashboard'] for t in tools),'onlineTools':['exchange','gold','crypto','market-dashboard']}
(m/'src/offline-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
(m/'src/offline-files.json').write_text(json.dumps(sorted(files),indent=2)+'\n')
print(json.dumps(manifest))
