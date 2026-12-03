from pathlib import Path
import json,re
p=Path(__file__).parent/'dist'
for prefix in ['','en/']:
 for t in json.loads((p/'tools.json').read_text()):
  s=(p/prefix/t[0]/'index.html').read_text()
  s=s.replace('<script src="/locale.js" defer></script>','')
  s=re.sub(r'<script[^>]+src="/member[^"]*"[^>]*></script>','',s)
  s=s.replace('<link rel="stylesheet" href="/member.css">','')
  s=re.sub(r'<script async src="https://pagead2.googlesyndication.com/[^>]*></script>','',s)
  s=s.replace('content="index,follow,max-image-preview:large"','content="noindex,follow"')
  s=s.replace('</head>','<style>header,footer,.sidebar,.breadcrumbs,.ad-placement,main>section:has(#related){display:none!important}.layout{display:block;padding:22px 18px 44px!important;max-width:950px}h1{font-size:25px}.work{margin-top:18px}</style></head>')
  out=p/'app-tools'/prefix/t[0];out.mkdir(parents=True,exist_ok=True);(out/'index.html').write_text(s)
