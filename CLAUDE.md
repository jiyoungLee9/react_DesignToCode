# CLAUDE.md — React Design to Code

이 파일은 **안내판**이다. 규칙 본문은 아래 기준 문서에 있으며, 내용이 충돌하면 기준 문서를 따른다.
범용 Skill·Agent는 경로를 직접 적지 않고 이 파일의 "문서 위치" 표를 읽는다. 다른 프로젝트로 옮길 때는 이 표만 바꾼다.

## 프로젝트

- Figma 디자인을 React 코드로 옮기는 **AI 작업방식(D2C, design to code)** 을 Skill·규칙 문서·Agent로 정립하고, 그 결과를 공개 포트폴리오로 보여 주는 개인 프로젝트
- 대상 화면: 가상 은행 **"데모은행"** 의 인터넷뱅킹 5개 화면(내 계좌, 거래내역, 상품 찾기, 이체, 고객지원), 통합검색(창과 결과 화면), 공통 컴포넌트. PC와 모바일
- **가상 은행이며 실제 금융 서비스가 아니다.** 은행명·로고·고객명·계좌·금액은 모두 가상 데이터다
- AI 도구: **Claude Code 중심**. 반응형·웹접근성·시맨틱은 필요할 때 다른 모델로 교차검증한다 (모델 미특정, 읽기 전용, 작업규칙 §8). 특정 도구 전용 문서(AGENTS.md 등)는 만들지 않는다
- 역할: 담당자(퍼블리셔)가 UI를 설계·승인·결과 확인하고, AI가 제안·구현·검증·기록한다 (작업규칙 §1)
- 소통 언어: 한국어
- **공개 저장소**다. 문서·작업로그·commit에 실제 회사·사람·계정 정보, 로컬 PC 경로, 비공개 자료의 내용을 넣지 않는다

## 문서 위치

| 용도 | 위치 |
| --- | --- |
| 작업규칙 (절차·승인 범위·결정 기록 양식·GitHub·Figma 변경 반영) | `01.doc/PJT작업규칙.md` |
| 프로젝트 정보 (목적·범위·기술·디자인·반응형·접근성 기준·결정 표) | `01.doc/프로젝트정보.md` (초안, 미정 항목 없음) |
| WBS (현재) | `01.doc/WBS.md` (v0.1 초안, 담당자 검토 대기) |
| 작업로그 | `01.doc/작업로그/YYYY-MM-DD.md` |
| 디자인 명세 (Figma 파일·page·변수·컴포넌트·공통값, `figma-design-rules`의 프로젝트 값) | `01.doc/디자인명세.md` (초안, 결정 모두 반영, 담당자 검토 대기) |
| 검사 기준 (KWCAG 2.2 33항목·반응형·웹표준 검사·심각도·리포트 형식, 리뷰어·교차검증 공용) | `01.doc/검사기준.md` |
| 코드 규칙 (시맨틱·컴포넌트·SCSS·BEM·반응형·접근성 패턴·Figma MCP 보정, 구현·리뷰어 공용) | `01.doc/코드규칙.md` |
| 개발자 전달 가이드 (실행·구성·꼭 지킬 규칙·연결할 곳·제약. props는 가이드 화면 `/guide`) | `01.doc/개발자전달가이드.md` |
| README 화면 이미지 (PC 1280, 모바일 360. 화면 모양이 바뀌면 다시 찍음) | `01.doc/images/` |
| 리뷰 리포트 | `01.doc/reviews/review-report-YYYYMMDD.md` (스크린샷 `01.doc/reviews/screens/`는 git 제외) |
| 환경구성가이드 (OS·Node·패키지·MCP·재현 절차) | `01.doc/환경구성가이드.md` |
| 구현 소스 | `02.publishing/` |

## 기술 기준 (요약 — 상세는 프로젝트 정보, 코드규칙)

- React + Vite, JavaScript(JSX). TypeScript 미사용
- 컴포넌트별 SCSS + BEM. SCSS는 JSX에서 import하고 Vite + Sass가 처리한다. UI 라이브러리는 쓰지 않는다 (표·모달·알림은 직접 작성, 날짜는 브라우저 기본 입력)
- 폰트 Pretendard. 실제 회사 명칭·로고 사용 금지, mock 데이터는 가상 값
- 반응형: **PC 기준(데스크톱 퍼스트)**. 전환 기준 768 하나(768 이상 PC, 767 이하 모바일), `max-width` 미디어쿼리. Figma Dimension 변수의 Mobile 모드 값은 767 이하에서 같은 이름의 CSS 변수 값만 바꾼다
- 점검 폭: 360 · 767 · 768 · 1024 · 1280 · 1920 · 1920 초과 (1280은 점검 폭이며 전환 기준이 아님)
- 접근성: **KWCAG 2.2** (33개 검사항목, 검사기준)
- 지원 브라우저: Chrome·Edge 최신. 자동 검사는 Chromium으로만 하고 Firefox·Safari는 검사하지 않음 (D-01). 보고에 Chromium 기준임을 표시
- 실행 (`02.publishing/`에서): `npm ci` 설치, `npm run dev` → http://localhost:5173/, `npm run build`(먼저 `clean`), `npm run preview`. 검사: `npm run check`(ESLint·Stylelint·html-validate·Prettier), 수정 중에는 고친 화면만 `npx playwright test <파일 이름>`, 작업을 마칠 때 `npm run test:a11y`(업무 화면), 단계 완료·전달 전에 `npm run test:full`(가이드와 점검 폭 7개 모두). Playwright + axe, Chromium. 리뷰 증거: `npm run review:collect -- <주소>`. Node 24.15.0 이상. 상세·문제 해결은 환경구성가이드
- 패키지: npm, 정확한 버전 고정(`.npmrc`), react-router, `sass` 1.x(2.x는 Vite 지원 범위 밖). 경로에 한글이 있을 수 있어 Vite `emptyOutDir`는 끄고 `clean` 스크립트를 쓴다. 줄바꿈은 `.gitattributes`로 LF 고정

## Figma

- 파일: DEMO-design-public- (`7p2vidoeEYnWVp7t9ZNubU`). page: `01.Design_token`, `02.Component`, `03.Page`
- 화면: PC 1440 8개(`Page/MyAccounts`·`Page/TransactionHistory`·`Page/ProductFinder`·`Page/Transfer`·`Page/Transfer_complete`·`Page/Support`·`Page/Search_open`·`Page/SearchResult`), 모바일 360 13개 + 767 확인용 1개(`Mobile/…`)
- 변수 컬렉션: Primitives, Color, Dimension(Value·Mobile 모드), Typography. 변수 code syntax는 `var(--그룹-이름)`
- 규칙은 `figma-design-rules` Skill, 프로젝트 값(page·폰트·목업·공통값·컴포넌트 이름)은 디자인 명세
- 디자인 원본은 이 Figma 파일 하나다. Figma가 바뀌면 코드 반영은 작업규칙 §10

## Skills·Agents

| 이름 | 구분 | 언제 쓰나 | 상태 |
| --- | --- | --- | --- |
| `/start-day` | 프로젝트 전용 Skill | 업무 시작 | 사용 중 |
| `/end-day` | 프로젝트 전용 Skill | 업무 종료 (작업로그·WBS·PR 초안) | 사용 중 |
| `/log-decision` | 프로젝트 전용 Skill | 제안·결정·결과를 작업로그에 기록 | 사용 중 |
| `figma-design-rules` | 범용 Skill | Figma 작성·수정 | 사용 중 |
| `figma-to-code` | 범용 Skill | Figma MCP 결과(참고 코드)를 코드규칙에 맞게 보정 (같은 보정이 반복될 때만) | 필요 판단 전 (먼저 Figma 공식 `figma-design-to-code` + 코드규칙) |
| `standards-reviewer`·`a11y-reviewer`·`responsive-reviewer`, `/ui-review` | 범용 Agent·Skill | 구현 후 1차 리뷰 (읽기 전용, 검사 기준은 공용 md). `/review`는 Claude Code 내장 코드 리뷰의 별칭이라 쓰지 않음 | 사용 중 |
| 교차검증 | 다른 모델 (특정 안 함, 읽기 전용) | `/ui-review` 후 필요할 때 반응형·웹접근성·시맨틱 | 기준만 작성(검사기준 6절), 실행한 적 없음. 다른 모델을 쓸 수 있을 때 진행 |

## 절대 금지

- git은 **읽기만** 한다 (status·diff·log·show). add·commit·push·pull·merge·switch·checkout·branch 삭제·stash·reset 등 쓰기 명령은 실행하지 않고, 담당자용 CMD 절차와 commit 메시지 초안(`git commit -m`)만 제공한다 (`.claude/settings.json` deny로도 막혀 있음)
- 배포 명령 실행 금지
- 스택·라이브러리를 추측하지 않는다. 모르면 묻는다
- 새 의존성 설치는 담당자 승인 후
- 담당자 승인·결과 확인을 받지 않은 항목을 '승인'·'완료'로 기록하지 않는다
- 프로젝트 정보의 목적을 임의로 지어내거나 바꾸지 않는다
- 공개 저장소에 실제 회사·사람·계정 정보, 로컬 PC 경로, 비공개 자료의 내용을 넣지 않는다
