"""하루도구 UI 정리 (2026-12-05, ui-ux-pro-max 점검 결과 반영). 여러 번 실행해도 결과가 같다.

1. 홈: 도구 검색·분야·도구 목록을 맨 위로, 출석·미션·미니게임은 도구 목록 뒤로 이동
2. 홈: 화면 오른쪽에 떠 있던 사주 복권당 원형 배지(헤더·버튼을 가림)를 게임 링크 줄의 일반 링크로
3. 홈: 한국어 검색창 안내문을 한국어로, 영어 대문자 라벨·이모지 아이콘 제거, 활용 가이드 영역 펼침
4. 도구 페이지: 사용법·계산 기준 영역을 기본으로 펼침
5. CSS: 9~11px 글자 키우기, 모바일 푸터 링크 터치 높이 44px, 모바일 헤더 방문자 수 숨김
"""
import pathlib, re

D = pathlib.Path(__file__).parent / 'dist'
CSS_MARK = '/* ui-polish 2026-12-05 */'
CSS = CSS_MARK + '''
/* 다른 스타일시트가 나중에 로드되므로 body 접두로 우선순위를 올린다 */
body .header-visitors{font-size:11px}
body .member-eyebrow{font-size:12px;letter-spacing:.2px}
body .attendance-promo small,body .attendance-status,body .attendance-stamps span{font-size:13px}
body .arcade-extra-links{flex-wrap:wrap}
body header .attendance-nav{font-size:12px!important}
@media (max-width:640px){
 body .header-visitors{display:none}
 body footer div a{display:inline-flex;align-items:center;min-height:44px;padding:0 4px}
 body .arcade-extra-links a,body .mission-home-link a{display:inline-flex;align-items:center;min-height:44px}
}
'''

def once(s, old, new, label):
    if new in s and old not in s:
        return s
    assert s.count(old) == 1, (label, s.count(old))
    return s.replace(old, new, 1)

def polish_home(p, ko):
    s = p.read_text(encoding='utf-8')
    # 2. 떠 있는 배지 제거 → 게임 링크 줄에 일반 링크로
    orb = re.search(r'<a class="fortune-orb"[^>]*>.*?</a>', s, flags=re.S)
    if orb:
        s = s.replace(orb.group(0), '', 1)
        label = '사주 복권당' if ko else 'Fortune House'
        s = s.replace('<div id="arcadeExtraLinks" class="arcade-extra-links">',
                      f'<div id="arcadeExtraLinks" class="arcade-extra-links"><a href="{"/" if ko else "/en/"}saju-lottery/">{label} ↗</a>', 1)
    # 1. 출석·미션·게임 묶음을 도구 목록 뒤로
    start = s.find('<section id="attendance"')
    end = s.find('<h2 class="browse-heading">')
    if 0 < start < end:
        block = s[start:end]
        s = s[:start] + s[end:]
        anchor = '<details class="home-help">'
        assert s.count(anchor) == 1
        s = s.replace(anchor, block + anchor, 1)
    # 3. 문구·아이콘
    if ko:
        s = s.replace('placeholder="Search a tool, need or number (#058)"', 'placeholder="도구 이름, 하려는 일, 번호(#058)로 찾기"')
        s = s.replace('<span class="member-eyebrow">DAILY CHECK-IN</span>', '<span class="member-eyebrow">매일 출석</span>')
    s = re.sub(r'(<a href="/(?:en/)?account/#memberMissions">)⚙ ', r'\1', s)
    s = s.replace('<h2 id="gameHubTitle">🎮 ', '<h2 id="gameHubTitle">')
    s = s.replace('<details class="home-help">', '<details class="home-help" open>')
    p.write_text(s, encoding='utf-8')

def polish_tool_pages():
    n = 0
    for p in D.rglob('index.html'):
        s = p.read_text(encoding='utf-8')
        if '<details class="tool-help">' in s:
            p.write_text(s.replace('<details class="tool-help">', '<details class="tool-help" open>'), encoding='utf-8')
            n += 1
    return n

def polish_css():
    p = D / 'style.css'
    s = p.read_text(encoding='utf-8')
    if CSS_MARK in s:
        s = s[:s.index(CSS_MARK)].rstrip()
    p.write_text(s.rstrip() + '\n' + CSS, encoding='utf-8')

if __name__ == '__main__':
    polish_home(D / 'index.html', True)
    polish_home(D / 'en' / 'index.html', False)
    print('tool pages opened', polish_tool_pages())
    polish_css()
