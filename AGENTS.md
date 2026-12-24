# PROOFB Video Kit — 작업 진입점

## 작업 시작
작업 유형과 범위를 확인하고 현재 저장소·브랜치·변경 상태를 확인한다. 영상 제작은 아래 필수 문서를 순서대로 숙지한 뒤 시작한다. 문서 누락 또는 구현과의 충돌이 있으면 해당 작업을 보류하고 보고한다.

## 필수 읽기 순서
1. [필수 규칙](docs/01-core-rules.md)
2. [컴포넌트 명세](docs/02-component-spec.md)
3. [알려진 문제](docs/11-known-issues.md)
4. [컴포넌트 활용](docs/03-component-usage.md)
5. [디자인 시스템](docs/04-design-system.md)
6. [시각 소재](docs/05-visual-assets.md)
7. [대본과 스토리보드](docs/06-script-storyboard.md)
8. [애니메이션 시간](docs/07-animation-timing.md)
9. [음성 및 자막](docs/08-audio-subtitle.md)
10. [제작 절차](docs/09-production-workflow.md)
11. [품질 검증](docs/10-quality-validation.md)
12. [제출 보고](docs/12-delivery-report.md)

[실행 안내](GUIDE.md)는 제작 절차 단계에서 읽는다. 컴포넌트별 상세 스키마는 사용할 항목만 조회한다. 라이브러리 개발 요청은 [DEVELOPMENT.md](DEVELOPMENT.md)를 별도로 적용한다. 문서 수정은 해당 담당 문서와 필수 규칙을 확인한다.

## 진행 게이트
1. 규칙 및 실제 카탈로그 확인 → 대본·장면 설계.
2. 공식 입력 및 표시 영역 확인 → 소재 제작·단독 테스트.
3. 대표 장면 검증 통과 → 마스터 타임라인 및 본편 렌더링.
4. 최종 품질 검증 통과 → 영상과 보고서 제출. 실패 시 해당 단계로 돌아간다.

## 우선순위
필수 규칙은 01, 실제 기능은 현재 공개 카탈로그·스키마·구현이 기준이다. 사용자 요청은 변경 가능한 설정에 우선한다.  규칙 충돌을 임의로 완화하지 않는다. 동일 규칙은 담당 문서 한 곳에서 관리한다.
