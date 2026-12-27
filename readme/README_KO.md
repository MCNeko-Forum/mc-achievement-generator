# 마인크래프트 업적 이미지 생성기

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | **한국어** | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**온라인 데모**: <https://www.mcneko.com/tools/achievement/>

순수 프론트엔드 마인크래프트 업적 이미지 생성기: 브라우저에서 아이템과 몹을 검색하고, 업적 팝업을 만들고, 색상과 글꼴을 조정한 뒤, 게임 스크린샷 위에 바로 겹쳐 놓을 수 있는 투명 배경 업적 이미지를 내보냅니다. 설치할 프로그램은 없으며 서버에 아무것도 업로드하지 않습니다.

## 기능

- **1,685종 아이템과 82종 몹** — ID, 영어 이름, 중국어 이름으로 내장 아이템/몹 아이콘 검색 가능; 아이템과 몹 이미지는 jsDelivr(`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`)에서 불러오고, `static/images/`의 로컬 파일을 대체용으로 씁니다.
- **바닐라 업적 프리셋** — 127개의 바닐라 발전 과제를 스토리, 네더, 디 엔드, 모험, 목축 그룹으로 내장; 클릭 한 번으로 아이콘, 제목, 설명이 자동 입력되며 도전 과제 제목은 연보라색(`#ff55ff`)이 됩니다.
- **사용자 지정 아이콘** — 직접 이미지를 업로드할 수 있으며, 원래 해상도를 유지하고 재인코딩 없이 아이콘 슬롯에 비율에 맞게 조정됩니다.
- **텍스트 편집** — 업적 제목(최대 40자)과 본문(최대 120자)의 색상을 자유롭게 설정; 본문은 자동 줄바꿈되며 줄 수에 따라 캔버스 높이가 늘어납니다.
- **다양한 글꼴** — 13가지 내장 글꼴과 함께 외부 글꼴 URL, 기기 내 글꼴 파일을 지원하며 굵게 표시도 전환할 수 있습니다.
- **이미지 내보내기** — 1x(너비 320px) / 2x(너비 640px) / 3x(너비 960px) / 4x(너비 1280px) / 5x(너비 1600px) / 6x(너비 1920px) 투명 PNG를 지원하며, 높이는 본문 줄 수에 따라 달라집니다.
- **12가지 UI 언어** — 간체 중국어, 밈 중국어, 번체 중국어, 광둥어, 문어, 일본어, 한국어, English, Русский, Bahasa Indonesia, Deutsch 등, `?lang=` 매개변수 전환과 브라우저 언어 자동 인식 지원.
- **AI 친화적** — AI 스킬 문서와 `window.mcAchievement` 자동화 API를 내장하여 한 번의 호출로 업적 이미지를 렌더링할 수 있습니다.

## 사용 방법

1. 브라우저에서 페이지 열기(https 또는 localhost 권장).
2. 아이템이나 몹 검색 또는 사용자 지정 아이콘 업로드.
3. 필요하면 바닐라 업적 프리셋을 클릭해 아이콘·제목·설명 자동 입력.
4. 제목과 본문을 편집하고 색상과 글꼴을 고르며 필요 시 굵게 설정.
5. 내보내기 크기(1x~6x)를 선택하고 업적 이미지 내보내기.

## 로컬 개발

```powershell
node server.js              # https://localhost:58585 와 http://localhost:58584 시작 (HTTP는 호스트 이름에 따라 HTTPS로 리디렉션)
node --check server.js      # 구문 검사
node server.js --self-test  # 내장 오프라인 자체 테스트 실행
```

로컬 HTTPS에는 mkcert 인증서 `D:\mkcert\localhost.pem`과 `D:\mkcert\localhost-key.pem`을 사용합니다. 인증서가 없으면 서버가 자동으로 HTTP 전용으로 전환됩니다. 기타 스크립트:

```powershell
node scripts/download-textures.js   # 아이템 목록, CDN 매핑, 아이템 PNG, 몹 얼굴 갱신
node scripts/check-seo.js           # 정적 SEO 자체 검사
node scripts/generate-skill-docs.js # AI 스킬 문서 다시 생성
```

## 기술 스택

- [MDUI 2](https://www.mdui.org/) — Material Design 3 UI 컴포넌트
- Canvas 2D 렌더링 파이프라인 — 순수 프론트엔드, 모든 렌더링은 브라우저에서 처리
- 네이티브 HTML + CSS + JavaScript, 빌드 단계 없음, 런타임 의존성 없음; `server.js`는 Node.js 표준 라이브러리만 사용
- 아이템 데이터는 `static/data/`, 텍스처는 `static/images/`에 있습니다. 아이템과 몹 이미지는 jsDelivr(`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`)에서 불러오고 로컬 파일이 대체용입니다

## 관련 링크

- 저장소: <https://github.com/MCNeko-Forum/mc-achievement-generator>
