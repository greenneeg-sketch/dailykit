"""Keep the home-screen install action visible above the homepage content."""
from pathlib import Path
import re
P = Path(__file__).resolve().parent / 'dist'
icon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/></svg>'
for file, label in [('index.html', '앱 추가'), ('en/index.html', 'Install app')]:
    p = P / file
    s = p.read_text()
    s = re.sub(r'<div class="home-install-bar">.*?</div>', '', s, count=1)
    s = re.sub(r'<button[^>]*class="[^"]*(?:nav-install|home-install-button)[^"]*"[^>]*>.*?</button>', '', s, count=1)
    button = '<button type="button" class="install-trigger home-install-button" aria-haspopup="dialog">' + icon + '<span>' + label + '</span></button>'
    s = s.replace('</nav></header>', '</nav>' + button + '</header>', 1)
    p.write_text(s)
controller = (P.parent / 'install-controller.js').read_text()
for file in ['app.js', 'en/app.js']:
    p = P / file
    s = p.read_text()
    if '/* install-controller:start */' in s:
        s = re.sub(r'/\* install-controller:start \*/.*?/\* install-controller:end \*/', lambda m: controller.rstrip(), s, flags=re.S)
    else:
        start = s.index("window.addEventListener('beforeinstallprompt'")
        end = s.index("if($('#clearData'))", start)
        s = s[:start] + controller + s[end:]
    p.write_text(s)
css = '''/* Home install action: integrated into the header. */
body[data-tool=""] header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:20px}
body[data-tool=""] header nav{justify-content:flex-end;min-width:0}
body[data-tool=""] header .home-install-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:9px 13px;border:1px solid #6b80a7;border-radius:10px;background:#253b60;color:#fff;font-size:14px;font-weight:700;line-height:1.4;white-space:nowrap}
.home-install-button svg{flex:none}.home-install-button:hover{background:#334e7c}.home-install-button:active{transform:translateY(1px)}
@media(max-width:1100px){body[data-tool=""] header{grid-template-columns:minmax(0,1fr) auto;gap:10px 14px}body[data-tool=""] header>.brand{grid-column:1;grid-row:1;width:auto}body[data-tool=""] header>.home-install-button{grid-column:2;grid-row:1}body[data-tool=""] header>nav{grid-column:1/-1;grid-row:2;width:100%}}
@media(max-width:520px){body[data-tool=""] header .home-install-button{font-size:13px;padding:9px 11px}}
'''
p = P / 'style.css'
s = p.read_text()
marker = '/* Home install action:'
if marker in s: s = s[:s.index(marker)]
p.write_text(s.rstrip() + '\n' + css)
p = P / 'sw.js'
p.write_text(re.sub(r'haru-v\d+', 'haru-v102', p.read_text()))
print('Visible homepage install action added (KO/EN).')
