# 삼이일심 홈페이지

## 폴더 구성

```
index.html        실제 홈페이지 (레이아웃/구조)
styles.css         디자인(색상, 여백, 폰트 등)
script.js          content.json을 읽어와 화면에 채워 넣는 코드
content.json        페이지에 들어가는 모든 텍스트·이미지 경로 (여기만 바꾸면 화면이 바뀜)
images/            사진 파일들 (지금은 자리표시용 이미지가 들어있음)
wrangler.jsonc      Cloudflare 배포 설정
_redirects          /apply 신청 주소
scripts/            사진 최적화·배포 폴더 생성
```

기존에 있던 `삼이일심 홈페이지.dc.html`, `삼이일심 홈페이지 - 페이퍼톤.dc.html`, `삼이일심 스타일 탐색.dc.html`, `support.js`는 디자인 초안(작업용) 파일이라 실제 배포되는 사이트에는 사용되지 않습니다. 삭제하지 않아도 사이트 동작에는 영향이 없습니다.

---

## 1. 배포 방법 (Cloudflare Workers + GitHub)

`main` 브랜치에 저장될 때마다 Cloudflare가 자동으로 다시 배포합니다.

1. Cloudflare 대시보드 → **Workers & Pages** → **Create** → GitHub 저장소 `321shome-homepage` 연결 (이 저장소 하나만 허용)
2. 프로젝트 이름은 `321sim-homepage` (`wrangler.jsonc`의 `name`과 같아야 함), Production branch `main`, Build command는 비움, Deploy command는 `npx wrangler deploy`
3. 발급된 `….workers.dev` 임시 주소에서 확인한 뒤, 도메인 `321sim.com`을 Cloudflare에 추가하고 가비아에서 네임서버를 Cloudflare가 알려준 값으로 변경
4. 프로젝트 → Settings → Domains & Routes 에서 `321sim.com`, `www.321sim.com` 추가

주요 파일: `wrangler.jsonc`(배포 설정), `scripts/build.mjs`(사진 최적화·배포 폴더 생성), `_redirects`(`/apply` 신청 주소), `_headers`(보안·캐시)

내 PC에서 확인: `npm install` 후 `npm run dev`

---

## 2. 내용 고치는 방법

관리자 화면(/admin)은 2026-12-24에 제거했습니다. 필요하면 Git 기록에서 되살릴 수 있습니다.

아래 파일을 고쳐 `main`에 올리면 됩니다.

- **텍스트 수정**: `content.json` 파일을 열어 원하는 값을 바꾸고 저장 → GitHub에 push 하면 자동 반영
- **사진 교체**: `images/` 폴더에 새 사진을 넣고, `content.json`에서 해당 항목의 파일 경로(`images/파일명.jpg`)를 새 파일명으로 바꿔주면 됩니다
- 레이아웃/디자인 자체를 바꾸려면 `index.html`(구조), `styles.css`(디자인)를 수정

---

## 4. 지금 채워야 할 자리표시(placeholder) 항목

아직 실제 자료가 없어 임시로 넣어둔 부분들입니다. `content.json`에서 실제 값으로 교체해 주세요.

- 모든 사진 (현재는 "[사진 준비 중]" 패턴 이미지로 대체되어 있음)
- 대표자명, 사업자등록번호, 전화번호, 실제 도메인 이메일 주소 (현재 `hello@samiilsim.kr`, `000-0000-0000` 등은 예시)

---

## 5. 향후 고도화 아이디어 (참고용, 지금 당장 필요한 것은 아님)

- 방문자가 많아지고 검색엔진(SEO) 노출이 중요해지면, 지금의 "JS가 콘텐츠를 채워 넣는 방식" 대신 Eleventy/Astro 같은 정적 사이트 생성기로 전환해 완성된 HTML을 미리 만들어두는 방식을 검토할 수 있습니다.
