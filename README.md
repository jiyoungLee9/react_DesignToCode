# React Design to Code

Figma 디자인을 React 코드로 옮기는 **AI 작업방식(Design to Code)** 을 Skill·규칙 문서·Agent로 정립하는 프로젝트입니다.
가상 은행 "데모은행"의 인터넷뱅킹 화면을 대상으로, 디자인 시스템이 갖춰진 Figma에서 접근성과 반응형을 지킨 React 코드까지 이어지는 과정을 기록합니다.

> **가상 은행입니다.** "데모은행"은 실제 금융 서비스가 아니며, 은행명·로고·고객명·계좌번호·금액은 모두 가상 데이터입니다.

| 바로 보기 | 주소 | 내용 |
| --- | --- | --- |
| [데모은행 화면](https://jylee9-demobank-d2c.netlify.app/) | <https://jylee9-demobank-d2c.netlify.app/> | 업무 화면 5개와 통합검색 |
| [UI 가이드](https://jylee9-demobank-d2c.netlify.app/guide) | <https://jylee9-demobank-d2c.netlify.app/guide> | 컴포넌트 예제, 사용 코드, props, 디자인 값 |
| [Figma 디자인](https://www.figma.com/design/7p2vidoeEYnWVp7t9ZNubU/DEMO-design-public-?node-id=0-1) | <https://www.figma.com/design/7p2vidoeEYnWVp7t9ZNubU/DEMO-design-public-?node-id=0-1> | 디자인 변수, 컴포넌트, PC·모바일 화면 (보기 전용) |

- 담당자(퍼블리셔)가 설계·승인·결과 확인을 맡고, AI(Claude Code)가 제안·구현·검증·기록을 맡았습니다.
- 업무 화면 5개와 통합검색, 인쇄용 스타일, 컴포넌트 가이드 화면(`/guide`)을 만들었습니다.

## 화면

| 화면 | PC (1280) | 모바일 (360) |
| --- | --- | --- |
| **내 계좌**<br>총 잔액, 계좌 목록 정렬과 접기 | <img src="01.doc/images/my-accounts-pc.png" alt="내 계좌 PC 화면" width="480"> | <img src="01.doc/images/my-accounts-mobile.png" alt="내 계좌 모바일 화면" width="180"> |
| **거래내역**<br>기간·구분 조회, 합계, 정렬. 모바일은 조회 조건을 아래에서 열리는 창으로 제공 | <img src="01.doc/images/transactions-pc.png" alt="거래내역 PC 화면" width="480"> | <img src="01.doc/images/transactions-mobile.png" alt="거래내역 모바일 화면" width="180"> |
| **상품 찾기**<br>분류·검색·정렬. 카드가 PC 3열, 모바일 1열(넓은 폭 2열) | <img src="01.doc/images/products-pc.png" alt="상품 찾기 PC 화면" width="480"> | <img src="01.doc/images/products-mobile.png" alt="상품 찾기 모바일 화면" width="180"> |
| **이체**<br>입력 오류 안내, 확인 창, 완료 화면 | <img src="01.doc/images/transfer-pc.png" alt="이체 PC 화면" width="480"> | <img src="01.doc/images/transfer-mobile.png" alt="이체 모바일 화면" width="180"> |
| **고객지원**<br>자주 묻는 질문의 분류·검색·펼치기 | <img src="01.doc/images/support-pc.png" alt="고객지원 PC 화면" width="480"> | <img src="01.doc/images/support-mobile.png" alt="고객지원 모바일 화면" width="180"> |

**통합검색**: 어느 업무 화면에서나 위쪽 검색 버튼으로 엽니다. 상품·혜택·메뉴·자주 묻는 질문을 한 번에 찾아 결과 화면에 보여 줍니다.

<img src="01.doc/images/search-pc.png" alt="통합검색 창을 연 PC 화면. 입력창 아래에 추천 검색어 5개가 있음" width="640">

## 결과

2026-12-31 기준이며, 모두 이 저장소의 기록에 있는 값입니다.

| 항목 | 결과 |
| --- | --- |
| 자동 테스트 (Playwright + axe) | 474건 통과, 실패 0. Chromium 기준, 점검 폭 7개 포함 |
| 정적 검사 (ESLint·Stylelint·html-validate·Prettier) | 통과 |
| 빌드 결과 확인 | 주소 28개를 360과 1280에서 열어 콘솔 오류 0, 가로 넘침 0 |
| 화면·컴포넌트 리뷰 16회 | 치명 0, 중요 5, 경미 52, 제안 100. 중요 5건은 4건 수정, 1건은 예외로 결정(PC 입력창 높이 40px) |
| Figma 변경 반영 1건 | 색 변수 1개 변경에 고친 코드 파일 1개, 한 줄 |

남겨 둔 경미·제안 항목과 이유는 [마지막 검사 리포트](01.doc/reviews/review-report-20261231-8.md)에 모았습니다.

## Design to Code 작업방식

```text
Figma ────MCP────▶ 생성 ──────────────▶ 검수 ─────────────────▶ 문서 ──────────────▶ 변경 반영
(디자인 시스템)     (Skill + 코드 규칙)    (자동 검사·리뷰어·사람)  (명세·전달 가이드)    (Figma 변경)
```

| 단계 | 하는 일 | 이 프로젝트의 방식 |
| --- | --- | --- |
| 입력 | 변수화·컴포넌트화된 디자인 시스템이 갖춰진 Figma | 디자인 원본은 Figma 하나입니다. Figma 작업 규칙은 `figma-design-rules` Skill과 디자인 명세에 둡니다 |
| 1 추출 | 디자인 정보를 AI가 읽을 수 있게 꺼냄 | Figma MCP로 직접 읽습니다. 변수에 code syntax(`var(--…)`)를 지정해 MCP 결과에 색 값 대신 변수 이름이 나오게 합니다 |
| 2 생성 | 코드 작성 | MCP 결과는 참고 코드로만 쓰고 [코드 규칙](01.doc/코드규칙.md)(JSX·컴포넌트 SCSS·BEM·CSS 변수·PC 기준 768 전환·접근성 패턴)에 맞게 고칩니다 |
| 3 검수 | 결과 확인 | [검사 기준](01.doc/검사기준.md)(KWCAG 2.2 33개 항목·반응형·웹 표준)을 리뷰어 Agent와 사람이 함께 씁니다. lint·axe·Playwright 시나리오·접근성 트리·사람 확인의 **증거 수준(L1~L5)** 으로 무엇으로 확인했는지 남깁니다 |
| 4 문서 | 명세·인수인계 | 디자인 명세, 컴포넌트 문서, 개발자 전달 가이드 |
| 5 변경 반영 | Figma가 바뀌면 코드에 다시 반영 | 다시 만들지 않고 바뀐 부분만 고칩니다. 값은 CSS 변수 파일 한 곳에 두고, Figma 변수·variant 이름은 코드와의 계약으로 봅니다 |

원칙

- **Claude Code 중심**으로 작업하고, 반응형·웹접근성·시맨틱은 필요할 때 다른 모델로 읽기 전용 교차검증합니다. 기준은 특정 도구에 묶이지 않은 md에 둡니다.
- 규칙은 실제 작업에 먼저 써 보고, 효과가 확인된 것만 Skill·Agent로 정리합니다. 효과는 측정한 값만 기록합니다.
- 범용 Skill에는 프로젝트 값을 넣지 않습니다. 프로젝트 값은 [CLAUDE.md](CLAUDE.md)의 문서 위치 표가 가리키는 문서에서 읽으므로, 다른 프로젝트로 옮길 때는 그 표만 바꿉니다.

### 역할

| 역할 | 하는 일 |
| --- | --- |
| 담당자 (퍼블리셔) | UI 목적·사용 맥락·정보 구조·상태·동작 설계, AI 제안 검토 후 승인·수정 요청·보류 결정, 결과 확인 |
| AI | 설계의 빈 곳과 구현 영향 확인, 소스 제안, 승인된 범위 구현·검증, 결정 기록 |

```text
UI 설계 → 소스 제안 → 담당자 검토 → 구현 → 결과 확인 → 업무방식 정리
(담당자)   (AI)        (승인·수정·보류)  (AI)   (담당자)    (작업로그·WBS)
```

AI의 제안만으로 승인된 것으로 보지 않으며, 담당자가 결과를 확인해야 작업이 완료됩니다. Git 변경 작업(commit·push)은 담당자가 직접 수행합니다.

<details>
<summary>화면·컴포넌트 작업 한 건의 흐름</summary>

담당자와 AI가 주고받는 순서와, 단계마다 쓰는 Skill·Agent·기준 문서입니다. `★`은 담당자가 결정하는 지점이며, 여기서 답을 받아야 다음으로 넘어갑니다.

```text
[업무 시작]  담당자  작업 시작 요청
     │      AI     /start-day: 오늘 작업·대기 중인 확인·미결정 사항 안내
     ▼
① 제안       담당자  작업 요청
     │      AI     Figma를 읽고(figma-design-to-code) 사용 모습·추천안·결정할 항목 제시
     │             /log-decision: 제안을 '검토 대기'로 기록
     ▼
★ 승인       담당자  승인 · 수정 요청 · 보류
     ▼
② 구현       AI     코드 규칙·디자인 명세에 따라 작성
     │             (Figma도 고칠 때만 figma-design-rules)
     ▼
③ 자체 검사  AI     lint · 빌드 · Playwright + axe
     ▼
④ 리뷰       AI     /ui-review
     │             1. 스크린샷·접근성 트리·측정값을 한 번 수집
     │             2. 리뷰어 Agent 3종이 동시에 검사 (읽기 전용)
     │                ├─ standards-reviewer   마크업·컴포넌트·BEM·CSS 변수
     │                ├─ a11y-reviewer        KWCAG 2.2 33개 항목
     │                └─ responsive-reviewer  점검 폭별 넘침·겹침·잘림
     │             3. 발견 사항을 다시 확인해 수정하고 리포트 저장
     │             4. 치명·중요가 있었으면 해당 리뷰어로 재검사 (최대 2회)
     ▼
⑤ 기록       AI     결과·미검증 항목을 작업로그·WBS·디자인 명세에 기록
     ▼
★ 결과 확인  담당자  화면 확인 → 완료 또는 추가 수정 요청
     ▼
[반영]       AI     커밋 메시지·PR 초안 작성 (종료할 때는 /end-day)
             담당자  commit · push · PR · 병합
```

- **md는 기준, Skill은 순서, Agent는 검사**를 맡습니다. 리뷰어 Agent는 보고만 하고, 코드는 작업을 맡은 AI만 고칩니다.
- 다른 모델 교차검증은 ④ 뒤에 필요할 때 담당자가 진행합니다. 지금은 [검사 기준](01.doc/검사기준.md) 6절에 자료 목록과 요청문만 마련했고, 아직 실행하지 않았습니다.

</details>

<details>
<summary>실제 진행 예: 데이터 컴포넌트 7종 (WBS 2.5, 2026-12-29)</summary>

| 단계 | 담당자 | AI |
| --- | --- | --- |
| 제안 | "2.5 data 제안 시작해 주세요" | 표·목록·카드의 구현 방식과 결정할 항목 6개를 추천안과 함께 제시 |
| 승인 | "모두 추천안대로 구현하고 /ui-review까지 진행해 주세요" | 승인 내용과 범위 기록 |
| 구현·검사 | | 컴포넌트 7종, 가이드 화면, 테스트 작성. 테스트 130개 통과 |
| 리뷰 | | 중요 1건, 경미 1건, 제안 10건 발견 |
| 수정·재검사 | | 모두 수정하거나 문서에 반영. 중요 1건(긴 이름이 화면을 넘침)은 재검사로 해결 확인. 테스트 132개 통과 |
| 결과 확인 | "2.5 완료로 기록하고 2.6 layout 제안 시작해 주세요" | 완료 기록 후 다음 작업 제안 |

자세한 기록은 [작업로그](01.doc/작업로그/2026-12-29.md)와 [리뷰 리포트](01.doc/reviews/review-report-20261229-2.md)에 있습니다.

</details>

## 변경 반영 사례

Figma의 회색 변수 `gray/500`을 `#6f6b7a`에서 `#656170`으로 바꾸고 코드에 반영했습니다. 상품 카드의 최저 금리 글자가 명도 대비 기준(4.5:1)에 가까운 4.53:1이어서 5.26:1로 높인 변경입니다.

1. AI가 Figma에서 이 색을 쓰는 곳이 모두 변수에 연결됐는지 확인하고 값을 바꿨습니다.
2. 담당자가 Figma 결과를 확인했습니다.
3. AI가 CSS 변수 파일(`_figma.scss`)의 한 줄을 고쳤습니다. 컴포넌트와 화면 코드는 고치지 않았습니다.
4. 당시 업무 화면 3개를 1280과 360에서 수정 전후로 비교했습니다. 옛 색 83곳이 모두 새 색으로 바뀌었고, 요소의 위치와 크기는 그대로였습니다.

값 변경만 시연했습니다. 컴포넌트 모양이나 variant 변경은 시연하지 않았습니다.

## 한계

- **브라우저**: 자동 검사는 Chromium으로만 했습니다. 담당자가 Chrome에서 직접 확인한 기록은 내 계좌, 거래내역, 상품 찾기에 있습니다. Firefox와 Safari는 검사하지 않았습니다.
- **접근성**: KWCAG 2.2 기준으로 자동 검사와 AI 리뷰어 검사를 했습니다. 스크린리더로 직접 확인하지 않았고, 공식 접근성 인증이 아닙니다.
- **기기와 출력**: 실제 모바일 기기, Windows 고대비, 실제 프린터에서 확인하지 않았습니다. 인쇄는 A4 PDF로만 확인했습니다.
- **교차검증**: 다른 모델로 다시 검사하는 기준과 요청문만 마련했고 실행하지 않았습니다.
- **효과**: AI를 쓰지 않은 작업과 비교하지 않아, 줄어든 시간 같은 수치는 없습니다.
- **범위**: 실제 API와 인증은 다루지 않습니다. 이체해도 잔액은 바뀌지 않고, 상품과 혜택의 상세 화면은 준비 중 화면입니다.

## 기술 기준

- React + Vite, JavaScript(JSX)
- 컴포넌트별 SCSS + BEM 명명 규칙 (JSX에서 import, Vite + Sass로 빌드)
- 표·모달·알림 등은 직접 구현
- 반응형: PC 기준(데스크톱 퍼스트), 768px 하나로 PC·모바일 전환. 점검 폭 360·767·768·1024·1280·1920·1920 초과
- 접근성: KWCAG 2.2 (33개 검사항목). 건너뛰기 링크·키보드 조작·시맨틱 마크업을 처음 구현부터 적용
- 폰트 Pretendard. 화면 데이터는 mock으로 시연 (실제 API·인증은 범위 밖)

## 실행

`02.publishing/`에서 실행합니다. Node 24.15.0 이상이 필요하며, 설치·문제 해결은 [환경구성가이드](01.doc/환경구성가이드.md)에 있습니다.

```bash
npm ci                          # 설치
npx playwright install chromium # 검사용 브라우저 (처음 한 번)
npm run dev                     # 개발 서버 http://localhost:5173/ (UI 가이드는 /guide)
npm run build                   # 빌드
npm run check                   # ESLint·Stylelint·html-validate·Prettier
npm run test:a11y               # Playwright + axe, 업무 화면 (Chromium)
npm run test:full               # 가이드와 점검 폭 7개까지 전체 검사
```

## 문서 구성

| 문서 | 내용 |
| --- | --- |
| [작업규칙](01.doc/PJT작업규칙.md) | 역할, 작업 흐름, 승인 범위, 결정 기록 양식, GitHub 운영 절차, Figma 변경 반영 |
| [코드 규칙](01.doc/코드규칙.md) | 시맨틱·컴포넌트·SCSS·BEM·반응형·접근성 패턴, Figma MCP 결과 보정 목록 (구현·리뷰 공용) |
| [검사 기준](01.doc/검사기준.md) | KWCAG 2.2 33개 항목·반응형·웹 표준 검사, 증거 수준, 심각도, 리포트 형식 (리뷰·교차검증 공용) |
| [개발자 전달 가이드](01.doc/개발자전달가이드.md) | 구성, 꼭 지킬 규칙, 실제 서비스에 연결할 때 바꿀 곳, 제약. 컴포넌트별 props는 [UI 가이드](https://jylee9-demobank-d2c.netlify.app/guide) |
| [환경구성가이드](01.doc/환경구성가이드.md) | 실행 환경(OS·Node·패키지·MCP)과 재현 절차 |
| [CLAUDE.md](CLAUDE.md) | AI 도구 안내판: 문서 위치, Skill·Agent 목록, 금지 사항 |
| [프로젝트 정보](01.doc/프로젝트정보.md) | 목적, 범위, 기술·반응형·접근성 기준, 완료 판단 항목, 결정 표 |
| [디자인 명세](01.doc/디자인명세.md) | Figma 파일·변수·컴포넌트·공통값, Figma 이름과 코드 이름의 대응 규칙 |
| [WBS](01.doc/WBS.md) | 단계·작업 순서·선행 관계·상태 |
| [작업로그](01.doc/작업로그/) | 날짜별 결정·반영·검증 기록 |
| [리뷰 리포트](01.doc/reviews/) | 화면·컴포넌트별 발견 사항과 처리 결과 |

## 폴더 구조

```text
react_DesignToCode/
├─ CLAUDE.md        AI 도구 안내판
├─ .claude/         Skill·리뷰어 Agent·권한 설정 (settings.local.json 제외)
├─ .mcp.json        Playwright·Chrome DevTools MCP (project 범위)
├─ netlify.toml     화면 시연용 배포 설정
├─ 01.doc/          기준 문서·WBS·전달 가이드
│  ├─ images/       README 화면 이미지
│  ├─ reviews/      리뷰 리포트
│  └─ 작업로그/      날짜별 기록
└─ 02.publishing/   React 퍼블리싱 소스 (Vite·React·Sass, 검사 도구, 테스트)
```

## 라이선스

- 코드와 문서: [MIT License](LICENSE)
- 글꼴 Pretendard: [SIL Open Font License 1.1](02.publishing/src/assets/fonts/LICENSE.txt)
- 아이콘: 이 프로젝트를 위해 직접 그렸습니다.
