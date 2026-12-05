"""'모눈 노트' 테마를 사이트 전체에 연결한다 (2026-12-05). 여러 번 실행해도 결과가 같다.

- style.css를 쓰는 모든 페이지 <head> 끝에 글꼴(Black Han Sans, IBM Plex Sans KR)과 theme-notebook.css 연결
- 한국어 홈: 검색창 아래 '할 일 문장 버튼', 검색 영역 아래 '이번 주 메모'
- 메모 내용은 MEMO를 고쳐 다시 실행하면 바뀐다
"""
import pathlib, re

D = pathlib.Path(__file__).parent / 'dist'
MARK = '<!--nb-theme-->'
HEAD = (MARK + '<link rel="preconnect" href="https://fonts.googleapis.com">'
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&amp;family=IBM+Plex+Sans+KR:wght@400;500;700&amp;display=swap">'
        '<link rel="stylesheet" href="/theme-notebook.css">')
ASKS = [('월급이 최저임금 넘나?', '/pay/'), ('사진 500KB로 줄이기', '/compress/'), ('시험까지 며칠 남았지?', '/dday/'),
        ('자소서 글자 수', '/count/'), ('대출 매달 얼마 갚지?', '/loan/')]
MEMO = ('<h2>이번 주 메모: 2027년 최저임금</h2>'
        '<p>시급 10,700원, 주휴 포함 월 209시간이면 2,236,300원이에요. 내 월급이 기준을 넘는지 바로 계산해 보세요.</p>'
        '<a href="/pay/">시급·월급 환산 열기</a>')

def link_theme():
    n = 0
    for p in D.rglob('*.html'):
        s = p.read_text(encoding='utf-8')
        if '/style.css' not in s or '</head>' not in s:
            continue
        if MARK in s:
            s = re.sub(re.escape(MARK) + r'.*?<link rel="stylesheet" href="/theme-notebook.css">', HEAD, s, count=1, flags=re.S)
        else:
            s = s.replace('</head>', HEAD + '</head>', 1)
        p.write_text(s, encoding='utf-8')
        n += 1
    return n

def home():
    p = D / 'index.html'
    s = p.read_text(encoding='utf-8')
    s = re.sub(r'<nav class="nb-asks".*?</nav>', '', s, flags=re.S)
    s = re.sub(r'<aside class="nb-memo".*?</aside>', '', s, flags=re.S)
    asks = '<nav class="nb-asks" aria-label="하려는 일로 찾기">' + ''.join(f'<a href="{h}">{t}</a>' for t, h in ASKS) + '</nav>'
    anchor = '<kbd>/</kbd></div>'
    assert s.count(anchor) == 1
    s = s.replace(anchor, anchor + asks, 1)
    i = s.index(asks) + len(asks)
    j = s.index('</section>', i) + len('</section>')
    s = s[:j] + f'<aside class="nb-memo" aria-label="이번 주 메모">{MEMO}</aside>' + s[j:]
    p.write_text(s, encoding='utf-8')

if __name__ == '__main__':
    print('pages linked', link_theme())
    home()
