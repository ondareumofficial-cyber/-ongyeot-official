# 온곁그룹 ONGYEOT GROUP

현장의 곁을 지키는 기술과 비즈니스를 만듭니다.

로컬 클리닉·병원, 소상공인, 1인 스튜디오의 현장 문제를 AI와 자동화로 푸는 컴퍼니 빌더의 공식 홈페이지입니다.

## 기술 스택

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- 글꼴: Pretendard (저장소에 포함한 woff2, SIL Open Font License), Cormorant Garamond

환경 변수 없이도 동작합니다. 접수 주소를 바꾸려면 `APPS_SCRIPT_URL`만 넣으면 되고, 없으면 코드에 있는 본사 주소를 사용합니다.

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다. `/#meet` 처럼 해시를 열면 해당 탭이 열립니다.

## 빌드와 검사

```bash
npm run lint
npm test
npm run build
```

## 화면

한 페이지이며, Home / Work / Skill / Meet 탭이 섹션을 바꿉니다. 주소 해시와 맞춰 두었습니다.

## 미팅 접수

신청은 `POST /api/inquiries`로 보냅니다. 서버가 Google Apps Script 웹 앱에 `Content-Type: text/plain;charset=utf-8` JSON을 전달하고, 리다이렉트를 따라 `{"status":"saved"}`일 때만 성공으로 처리합니다.

스크립트가 기록하는 키는 `type`, `storeName`, `ownerName`, `phone`, `category`, `meetDate`, `submittedAt`입니다. 문의내용 전용 키는 없으므로 `category`에 `온곁그룹 미팅·제휴 | 문의내용` 형식으로 붙이고, 앞의 구분 문구를 유지한 채 300자로 자릅니다. `storeName`은 `[온곁 미팅] ` + 소속이며 같은 한도로 자릅니다. `meetDate`는 `YYYY-MM-DD HH:00`입니다.

입력은 태그를 제거하고 300자를 넘기면 거절합니다. 같은 브라우저에서는 10초 안에 다시 보내지 못하며, 서버도 같은 창으로 한 번 더 막습니다. 숨은 필드에 값이 있으면 보내지 않습니다.

## 글꼴 라이선스

Pretendard 라이선스는 `app/fonts/OFL-1.1.txt`에 있습니다.
