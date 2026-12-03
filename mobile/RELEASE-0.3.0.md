# 하루도구 앱 0.3.0 — 빌드 및 출시 준비

웹 회원 기능은 이미 서버와 연결됩니다. 앱에는 계정·사진·GP·출석·하트·프로필 꾸미기·회원 게임·순위표 진입과 로그인 세션 연결 코드를 반영했습니다. 이 파일은 APK/IPA나 스토어 출시 완료를 의미하지 않습니다.

## 이번 버전
- Expo Router: 도구 홈, 게임 목록, 회원/게임 포털, 인증 콜백, 도구 딥링크.
- iOS/Android 온라인 회원 화면과 게임. 구글 로그인은 시스템 인증 브라우저와 PKCE, iOS Apple 로그인 코드는 native Apple Authentication과 nonce 검증을 사용합니다.
- 로그인 토큰은 SecureStore에 나누어 보관합니다. 인증된 웹 포털은 세션을 메모리에만 유지하고 네이티브 세션과 연결합니다. 토큰을 URL, 일반 AsyncStorage, 로컬 HTTP 도구 서버에 전달하지 않습니다.
- 내장 오프라인 도구 54개 + 온라인 시세 도구 4개. 회원 기능과 회원 게임/순위는 인터넷이 필요합니다.
- 앱 즐겨찾기는 계정 화면의 ‘앱 즐겨찾기 가져오기’로 합칠 수 있습니다. 계정 기록을 가져오면 네이티브 즐겨찾기에도 적용합니다.
- 회원 사진은 private 저장소에 보관하고 순위표에는 캐릭터만 공개합니다. 회원 순위 참여는 별도 동의입니다.

## 소유자가 해야 하는 설정
1. Supabase → Authentication → URL Configuration → Redirect URLs에 아래 주소를 **추가**합니다. 기존 웹 URL은 유지합니다.
   ```text
   dailykit://auth/callback
   ```
2. Apple Developer에 `site.dailykit.app` App ID와 Sign in with Apple 권한을 등록합니다. Supabase → Authentication → Providers → Apple에 해당 native App ID를 허용하고 제공자를 활성화합니다. Apple 서명/Team 설정은 본인 개발자 계정이 필요합니다.
3. Expo 계정 `nangge`의 기존 `dailykit` 프로젝트 연결 및 Android 테스트 APK 빌드에 성공했습니다.
   - EAS project ID: `21ac58c7-05c3-46f6-8838-c2d5e2376a94`
   - Android 설치 페이지: https://expo.dev/accounts/nangge/projects/dailykit/builds/86329bc6-1b55-40f8-96a9-a684d2ee0db4
   - 2026-10-28 Expo 화면에서 `Succeeded` 및 APK `Install` 버튼 확인.
   - 기존 Expo 원격 Android 서명 키를 사용했습니다. 서명 비밀키와 로그인 세션은 소스에 포함하지 않습니다.
   - 다른 컴퓨터에서는 `npx eas-cli@latest login`으로 로그인하면 됩니다. 기존 프로젝트 연결 정보를 유지하세요.
4. 개발자 계정과 서명을 연결한 후 빌드합니다.
   ```bash
   npm ci
   npm run lint
   npm run typecheck
   npx eas-cli@latest build --platform android --profile preview
   npx eas-cli@latest build --platform ios --profile preview
   ```
   iOS 내부 배포는 Apple 개발자 계정과 테스트 기기 등록이 필요합니다. 일반 iPhone의 Expo Go는 내장 정적 서버 모듈을 포함하지 않으므로 전용 빌드에서 확인해야 합니다.

## 실제 기기에서 확인할 항목
- 첫 실행부터 비행기 모드로 타이머/계산/문서 도구 실행; 결과 파일 저장·공유.
- 구글 로그인 → 앱 복귀, Apple 로그인(이메일 숨기기 포함), 로그아웃 후 재로그인, 앱 재실행 세션 유지.
- 이메일 가입은 메일 확인 후 앱에서 비밀번호로 로그인. 비밀번호 재설정 메일은 웹에서 처리할 수 있습니다.
- 프로필 사진 선택/변경/삭제, 카메라롤 접근 거부 시 정상 안내.
- 출석 중복 방지·7일 보너스·하트 구매·회원 게임 성공·주간 및 전체 순위.
- 다른 기기의 같은 계정으로 기록 연결; 같은 단계 중복 합산 없음; 계정 저장과 앱 즐겨찾기 가져오기.
- 회원 탈퇴 후 사진·프로필·GP·계정 기록 제거, 순위표에서 사라짐.
- 아이폰 작은 화면·아이패드·안드로이드 화면 크기별 터치/공유/뒤로 가기.

## 검증 결과와 남은 범위
- ESLint, TypeScript, Expo SDK 패키지 로컬 호환 검사 통과.
- iOS/Android Hermes 번들 export 통과. `mobile/dist-release`에 로컬 검증 산출물이 생성됐으며 이는 서명 설치파일이 아닙니다.
- 오프라인 패키지 484개 파일 / 약 5.7MB, 의존 파일 검사 통과.
- 네이티브 실제 OAuth/Apple 제공자 활성화·iOS 서명 빌드·실제 기기 실행·스토어 제출은 미완료입니다. Android 테스트 APK 빌드는 성공했으며 실제 휴대폰에서 기능을 확인해야 합니다.
- 구글 로그인과 함께 iOS를 출시할 때 Apple의 로그인 서비스 심사 요건을 확인해야 합니다. Apple 로그인 코드는 포함했지만 제공자/개발자 설정과 실기기 성공 검증 전에는 출시 완료로 볼 수 없습니다.

## 스토어 제출
실기기 검증 후 production 빌드와 제출을 진행합니다. 개인정보 URL은 https://dailykit.site/privacy/ , 문의는 https://dailykit.site/contact/ 입니다. 계정 기능과 사진·공개 순위 정보에 맞춰 App Privacy/Data Safety, 연령 등급, 스크린샷, 심사용 계정 또는 체험 경로를 작성하세요. 현재는 현금 결제/IAP·AdMob이 구현되지 않았습니다. 기존 설치 앱은 자동 업데이트되지 않으며 새 빌드 설치가 필요합니다.

공식 참고:
- https://docs.expo.dev/router/installation/
- https://docs.expo.dev/eas/
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/auth/social-sign-in/auth-apple
- https://developer.apple.com/app-store/review/guidelines/#login-services
