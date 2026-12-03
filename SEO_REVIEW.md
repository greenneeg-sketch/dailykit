# 하루도구 검색 최적화 점검 — 2026-10-01

완료:
- 28개 도구, 총 33개 HTML 페이지. 도구 목록과 관련 도구 링크를 초기 HTML에 포함.
- 모든 페이지에 고유 title / meta description, 한국어 lang, 단일 H1, canonical.
- 도구별 사용법, 제한사항, 신규 도구의 계산 방식 및 출처를 실제 HTML로 제공.
- WebPage / CollectionPage 및 BreadcrumbList JSON-LD. 허위 평점·리뷰·FAQ 검색결과 보장 없음.
- robots.txt의 sitemap 경로, 33개 URL sitemap.xml, 내부 링크 및 로컬 리소스 검증.
- OG URL / 사이트명 / 언어 / Twitter summary 메타정보.
- 환율은 하루 단위, 금·코인은 시점 명시. API 실패 및 오래된 데이터 구분.

남은 운영 단계:
- 현재 Sites 접근은 소유자 전용. 공개 전환에 대한 명시적 요청 후 public으로 변경해야 검색 로봇이 본문을 수집할 수 있음.
- 공개 후 실제 비로그인 HTTP 응답, robots 접근, canonical 리디렉션 등을 확인.
- Google Search Console 및 네이버 서치어드바이저 소유권 인증 후 sitemap 제출. 인증 토큰이나 계정 권한을 아직 받지 않아 등록하지 않았음.
- 도메인 변경 시 canonical, sitemap, OG URL 일괄 수정.
- 검색 순위, 색인 일정, 광고 승인·수익은 보장하지 않음.

참조:
https://developers.google.com/search/docs/fundamentals/seo-starter-guide
https://searchadvisor.naver.com/guide/markup-content
https://searchadvisor.naver.com/guide/seo-basic-robots
https://searchadvisor.naver.com/guide/request-feed

검증: node check.cjs / node verify-extras.cjs / node smoke-extras.cjs 및 정적 HTML 링크·메타·사이트맵 검사. 시세 3개 공급자의 HTTP 200 및 CORS 허용 응답 확인. 클라우드 브라우저 실기기 검증은 수행하지 않음.

## Bilingual update — 2026-10-01
- Site access was confirmed public before this update; preserved.
- 33 English pages under /en/, with independent canonical URLs and paired ko/en/x-default hreflang.
- All 66 pages included in the sitemap with language alternates.
- Country lookup selects English outside KR, with browser-language fallback, a six-hour country cache, and a persistent manual language override. Explicit English URLs remain English; known crawlers receive stable URL-specific content.
- Country provider receives the visitor IP. Haru Tools stores only a country code and timestamp, not the IP. Privacy notice updated in both languages.
- Korean and English tool scripts are generated separately; user-entered text is never automatically translated.
- Rebuild HTML using `python build.py`, then `python build_en.py`. The latter is idempotent. English UI translations live in i18n/. Keep Korean source scripts canonical.
- Validation: localization routing, Korean and English financial/Morse initialization, no untranslated Korean text in English page content except the Korean language switch, all locale links and assets, 66 unique titles and sitemap entries. Device browser visual QA not performed.
