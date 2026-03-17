# AI News Card v2.0 - 카드뉴스 자동 생성 에이전트

AI 최신 트렌드를 카드뉴스로 자동 생성하는 **Claude Code 멀티 에이전트 파이프라인**입니다.
10개 서브에이전트가 뉴스 수집 → 팩트체크 → 기획 → 디자인 → 렌더링 → QA → 배포까지 자동 처리합니다.

## Setup

### 1. 사전 요구사항

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) 설치 및 인증
- Playwright MCP 서버 설정 (카드 렌더링용)

### 2. 설치

```bash
# 레포 클론
git clone https://github.com/lionell0901/ai-news-card-agent.git

# Claude Code 에이전트 디렉토리로 복사
cp -r ai-news-card-agent ~/.claude/agents/ai-news-card
```

### 3. 브랜드 커스터마이징

`config/brand-guide.yaml`에서 브랜드 정보를 수정하세요:

```yaml
brand:
  name: "내 브랜드명"
  tagline: "내 태그라인"
```

### 4. 실행

```bash
# Claude Code에서 자연어로 호출
카드뉴스 만들어줘: GPT-5 발표

# 자동 모드 (체크포인트 생략)
카드뉴스 만들어줘 --auto: GPT-5 발표
```

---

## v2.0 주요 변경사항

| 항목 | v1.0 | v2.0 |
|------|------|------|
| 캔버스 | 1080x1080 | **1080x1350 (4:5)** |
| 이모지 | 허용 | **금지** |
| 배경 | 다크 블루 | **순수 검정 (#000)** |
| 컬러 | 다양한 색상 | **3색 (검정/흰색/골드)** |
| 헤드라인 | 56px | **80px 이상** |
| 텍스트 제한 | 없음 | **125자/슬라이드** |

---

## 파이프라인 개요

```
뉴스 수집 → 팩트체크 → 콘텐츠 기획 → 🆕이미지 수집 → 디자인 기획 → 디자인 → 렌더링 → QA → 배포준비
```

## 에이전트 구성

| # | 에이전트 | 역할 | 도구 |
|---|----------|------|------|
| 0 | `orchestrator` | 전체 파이프라인 조율 | Task |
| 1 | `news-collector` | AI 뉴스 수집 & 스코어링 | WebSearch |
| 2 | `fact-checker` | 팩트체크 & 검증 | WebSearch, WebFetch |
| 3 | `content-planner` | 스토리라인 기획 (125자 제한) | Read, Write |
| **3.5** | **`image-curator`** | **웹에서 관련 이미지 수집** | **WebSearch, WebFetch, Bash** |
| 4 | `design-director` | 디자인 방향 설정 (4:5, 미니멀) | Read, Write, Glob |
| 5 | `visual-designer` | HTML/CSS 생성 + 이미지 삽입 | Read, Write, Glob |
| 6 | `card-renderer` | PNG 이미지 렌더링 (1080x1350) | Playwright |
| 7 | `qa-reviewer` | 품질 검토 (이모지 검출) | Read, Write, Glob |
| 8 | `publisher` | 배포 메타데이터 생성 | Read, Write |

---

## 디자인 가이드라인 (v2.0)

### 핵심 규칙
```yaml
canvas: 1080x1350px (4:5 세로형)
background: "#000000" (순수 검정)
colors: 3색만 (검정, 흰색, 골드)

typography:
  headline: 80px 이상, weight 800
  body: 32px 이상
  font: Pretendard

text_rules:
  per_slide: 125자 이내
  per_line: 7-10자
  max_lines: 4줄

forbidden:
  - 이모지 (절대 금지)
  - 그라데이션
  - 복잡한 장식
```

### 레이아웃
```
┌─────────────────────┐
│ YOUR_BRAND_NAME     │ ← 로고 (좌상단)
│                     │
│    [이미지 영역]    │ ← 55%
│                     │
├─────────────────────┤
│ GPT-5 발표          │
│ 새로운 시대가       │ ← 텍스트 (하단 45%)
│ 열린다              │    좌측 정렬
└─────────────────────┘
```

---

## 사용법

### 전체 워크플로우 실행
```
카드뉴스 만들어줘: GPT-5 발표
AI 뉴스 카드뉴스 생성해줘
```

### 개별 에이전트 실행
```
AI 뉴스 수집해줘
수집된 뉴스 팩트체크해줘
카드뉴스 기획해줘
디자인해줘
렌더링해줘
```

---

## 디렉토리 구조

```
ai-news-card/
├── agents/                # 10개 에이전트
│   ├── 00-orchestrator.agent.md
│   ├── 01-news-collector.agent.md
│   ├── 02-fact-checker.agent.md
│   ├── 03-content-planner.agent.md
│   ├── 03.5-image-curator.agent.md  # 🆕 이미지 수집
│   ├── 04-design-director.agent.md
│   ├── 05-visual-designer.agent.md
│   ├── 06-card-renderer.agent.md
│   ├── 07-qa-reviewer.agent.md
│   └── 08-publisher.agent.md
├── config/
│   ├── sources.yaml       # 뉴스 소스 설정
│   ├── brand-guide.yaml   # 브랜드 디자인 가이드 (v2.0)
│   └── templates.yaml     # 카드뉴스 템플릿
├── templates/             # HTML 템플릿
│   ├── breaking/          # 속보형
│   ├── explainer/         # 설명형
│   ├── comparison/        # 비교형
│   └── trend/             # 트렌드형
└── README.md
```

---

## 출력 경로

```
~/Downloads/ai-news-card_YYMMDD/
├── raw-news.json          # 수집된 뉴스
├── verified-news.json     # 검증된 뉴스
├── content-plan.json      # 콘텐츠 기획
├── images/                # 🆕 수집된 이미지
│   ├── slide_01_hero.jpg
│   ├── slide_03_screenshot.png
│   └── ...
├── image-map.json         # 🆕 이미지 매핑 정보
├── design-spec.json       # 디자인 스펙
├── slides/                # HTML 슬라이드 (이미지 포함)
│   ├── slide_01_cover.html
│   ├── slide_02.html
│   └── ...
├── cards/                 # PNG 이미지 (1080x1350)
│   ├── slide_01_cover.png
│   ├── slide_02.png
│   └── ...
├── review-report.json     # QA 리포트
└── publish/               # 배포용 파일
    ├── instagram/
    └── threads/
```

---

## 카드뉴스 유형

| 유형 | 슬라이드 수 | 용도 |
|------|-------------|------|
| 속보형 | 3-5장 | 빅테크 발표, 긴급 뉴스 |
| 설명형 | 7-10장 | 새 기술/개념 설명 |
| 비교형 | 5-7장 | A vs B, Before/After |
| 트렌드형 | 5-8장 | 주간 요약, Top N |

---

## 출력 포맷

- **이미지**: 1080x1350 PNG (4:5 세로형, Instagram/Threads 최적화)
- **캡션**: 플랫폼별 텍스트 + 해시태그
- **메타데이터**: JSON 형식 아카이브

---

## 품질 체크리스트

### Critical (즉시 수정)
- [ ] 이모지 없음
- [ ] 캔버스 1080x1350px
- [ ] 배경 #000000
- [ ] 슬라이드당 125자 이내

### Major (수정 권장)
- [ ] 헤드라인 80px 이상
- [ ] 본문 32px 이상
- [ ] 줄당 7-10자
- [ ] 로고 좌상단 배치

---

## 의존성

- Playwright MCP 서버 (렌더링용)
- WebSearch 도구 (뉴스 수집용)
- 웹폰트: Pretendard (CDN)

---

## 설정 커스터마이징

### 브랜드 변경
`config/brand-guide.yaml`에서 컬러, 폰트, 로고 설정

### 뉴스 소스 추가
`config/sources.yaml`에서 소스 추가/수정

### 템플릿 수정
`config/templates.yaml`에서 슬라이드 구조 변경

---

## 버전 히스토리

### v2.0 (2025-01)
- 4:5 세로형 (1080x1350) 적용
- 이모지 전면 금지
- 미니멀 3색 팔레트 (검정/흰색/골드)
- 텍스트 규칙 강화 (125자, 7-10자/줄)
- 타이포그래피 강화 (80px 헤드라인)

### v1.0 (2024-12)
- 초기 버전
- 1:1 정사각형
