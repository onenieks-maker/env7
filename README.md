# JuGu 업무 포털 전체본 (env7)

수비올㈜ 환경·안전 실무용 포털 **전체본** — https://onenieks-maker.github.io/env7/

> 시연용 3종(`E-ENGINE · IWAP · IRP`, 비번 없음)은 `onenieks-maker/env` 저장소에 있습니다.
> 이 `env7` 저장소는 기존 `env` 전체를 그대로 보존한 관리자용(로그인 필요) 버전입니다.

## 로그인

- 대문(`/env7/`)은 **관리자 계정 로그인**이 필요합니다. 계정과 비밀번호는 운영 관리자만 관리하며, 저장소 문서에는 적지 않습니다.
- 대문은 Supabase 실운영 인증(`suviol-env`)입니다. 로그인하지 않으면 하위 페이지(`/env7/iwap/` 등)는
  `assets/env-auth-guard.js` 가 즉시 `/env7/` 대문으로 되돌립니다(fail-closed).
- 각 모듈의 기존 PIN 잠금(E-ENGINE · E-SUPERVISION · AI RULES)은 기존과 동일하게 유지됩니다. 잠금 번호는 각 모듈 안내를 따릅니다.

## 구성

| 경로 | 내용 |
| --- | --- |
| `/` | 업무 포털 대문 (로그인 후 원클릭 입장 · JUGU 실무 4종 · BRIEFING · SUVIOL 2종) |
| `iwap/` | IWAP — Intelligent Wastewater AI Prediction (딥 포레스트 & 틸 · 16:9 HMI · 방류수 TOC 예측 · 3D 트윈) |
| `irp/` | IRP — Intelligent Risk Platform (지능형 AI 위험성평가) |
| `e-engine/` | E-ENGINE — 마곡 DP2 토탈 엔진 (0001 잠금 · 중립 브랜드) |
| `suviol-e-engine/` | SUVIOL E-SUPERVISION — 전국 통합 관제 (0011 잠금) |
| `suviol-ai-rules/` | SUVIOL AI RULES — 사내 규정 검색 시스템 (0001 잠금) |
| `eco-calc/` | ECO-CALC PRO — 환경엔지니어 실무 계산기 41종 |
| `eis/` | EIS — Environmental Intelligence System (법령·Q&A·입찰·뉴스) |
| `briefing/` | 공식 프레젠테이션·매뉴얼·시연 (웹 슬라이드 + PPTX) |
| `assets/`, `tools/` | 공통 에셋 · 정적 품질 게이트(`tools/ci/verify_site.py`) |

## 운영 규칙

- 이 저장소(`env7`)는 전체본입니다. 시연용 `env`(E-ENGINE · IWAP · IRP 3종 전용)와 별도로 관리합니다.
- `E-ENGINE · IWAP · IRP` 는 `env` 와 같은 최신본을 유지합니다(공통 앱 수정 시 양쪽 동기화).
- push 시 GitHub Actions(`.github/workflows/ci.yml`)가 `tools/ci/verify_site.py`로 링크·JS 문법·회귀 마커를 검사합니다.
