# 공개 갤러리 42종 파라미터·커스터마이징

기준: 현재 `proofb-video-kit/src/registry/catalog.json` 표시 순서, `src/registry/api.json`, 실제 `src/` 런타임 스키마·렌더링, 회사 `DesignKitPreview.tsx`/`DesignKitFields.tsx`/`DesignKitTableEditor.tsx`의 우측 패널. 42개만 공개 선택 대상이다. 아래 `실행 ID`는 `createComponent` 호출 값이며 `C` 원본 ID와 다를 수 있다.

## 읽는 법과 공통 계약

- 표의 **런타임 기본**은 `definitions[id].defaults`, **갤러리 값**은 회사 예제와 미리보기 보정값을 합친 값이다. `—`는 해당 기본값이 없다는 뜻이다. 필수 데이터가 없으면 예제 JSON처럼 직접 제공한다. 길이 제한은 유니코드 글자 단위이며 한글·이모지 결합 문자를 보존한다. API JSON은 검증 함수 `check`를 직렬화하지 못하므로 최종 허용 여부는 런타임 검사로 확인한다.
- 단위가 **명시 없음**이면 스키마·렌더 코드에 통일된 단위가 없다는 뜻이다. 숫자 `0`·`false`·빈 문자열은 생략과 다르다. 중첩 경로의 `[]`는 배열 항목을 뜻한다. 표에 기록된 필수/범위/열거값은 런타임 스키마 기준이며, 패널은 일부 값을 더 좁게 제한한다.
- 공통 시간 API: `renderAt(timeMs)`는 절대 밀리초를 적용한다. `play()`는 현재 커서부터, `pause()`는 커서를 유지, `reset()`은 0ms, `update({props,theme,viewport})`는 재구성, `destroy()`는 정리한다. 공통 시간 입력이 스키마에 있는 경우 `durationMs≥0`, `delayMs≥0`, `holdDurationMs≥0`, `repeat≥0` 정수, `speed≥0.01`, `easing ∈ {linear,easeIn,easeOut,easeInOut}`이다. 생략 시 테마 길이 900ms·easeOut, 지연/홀드/반복 0, 속도 1이다. `progress`는 절대 시각을 사용한다.
- `createComponent({id,props,theme,animations,viewport})`: `viewport.width/height`는 양의 픽셀 크기다. `theme`은 `modern`, `editorial`, `minimal`, `educational` 또는 `{preset,tokens,components}`이며 `tokens`로 색·폰트·배경 등 테마 변수를 바꾼다. `animations`는 외부 래퍼의 `slide/fade/scale/zoom/rotation/maskReveal` 배열이다. 이 설정은 컴포넌트별 `props`와 별개다.
- **배치/중첩:** 여러 인스턴스를 같은 프레임의 별도 DOM 레이어에 배치할 수 있다. 자연스러운 투명 표면은 C021·C023(`transparentSurface`)이다. 나머지는 기본 `.vdk` 배경을 그리므로 중첩 시 레이어·테마 배경을 조정한다. 컴포넌트 자체의 x/y/width/height가 없는 경우, 장면 내 위치·크기는 부모 CSS와 `viewport`로 제어한다. 16:9·9:16 등은 부모 크기와 `viewport`를 함께 설정하고 텍스트 오버플로를 확인한다.
- **홈페이지 전용:** 우측 패널의 배경색은 미리보기 보드에 적용되며 런타임 `props.background`가 아니다. 배경 이미지 업로드는 `theme.tokens.backgroundImage` 데이터 URL, 이미지 업로드·SVG 아이콘 업로드는 FileReader가 만든 데이터 URL을 전달한다. 홈페이지 재생/정지/루프·0.25–3배 속도·시간 슬라이더는 편집기 제어다. 런타임은 `renderAt` 및 인스턴스 API로 제어한다. 패널은 예제/기본값에 없는 선택 속성을 처음에 노출하지 않을 수 있으며, 숨김·조건부 항목도 API 스키마에 있으면 직접 입력할 수 있다.
- **홈페이지 추가 제한:** `durationMs` 입력창은 1–60000ms 정수(런타임은 0ms도 허용), C034 그룹은 패널 최대 10개, C030 표 편집기는 행·열 각 8개까지다. C034/C035/C042의 패널 인덱스는 1부터 보이지만 런타임 JSON은 0부터 시작한다. 이미지 선택 목록은 다섯 공통 SVG이고 런타임 문자열은 다른 허가된 URL/data URL도 받을 수 있다.
- **C029 공개 대기:** 갤러리 예제 `waitSeconds=1.5`, 공개 모션 900ms, 홈페이지/공개용 미리보기 완료 유지 450ms다. 런타임 기본 `waitSeconds=3`은 별개이며 사용자가 입력한 값을 보존한다. 실제 영상의 정답 공개는 `AGENTS.md`의 내레이션 신호로 절대 시간 탐색을 제어해야 한다. 미리보기의 숫자 대기만으로 발화 전 자동 공개를 보장하지 않는다.

## 01 · C001 · Vertical Slide Transition

실행 ID: `verticalSlide` · 유형: transition · 설명: 수직 슬라이드와 공통 수평 변형 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fromText` | string; 길이 0…60 | `""` | `"FIELD NOTES"` | 선택 | 명시 없음 | 시작 문구 설정 | — | 패널 편집 |
| `toText` | string; 길이 0…60 | `""` | `"TERRAIN ATLAS"` | 선택 | 명시 없음 | 종료 문구 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |
| `fromScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as outgoing scene; not JSON serializable | — | 런타임 전용 |
| `toScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as incoming scene; not JSON serializable | — | 런타임 전용 |
| `fromBackgroundColor` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | 시작 화면 배경색 설정 | — | 패널 편집 |
| `toBackgroundColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 종료 화면 배경색 설정 | — | 패널 편집 |
| `direction` | string; 선택: `down`, `up` | `"down"` | `"down"` | 선택 | 명시 없음 | Direction selected from the listed enum | verticalSlide accepts up/down; horizontal slide is a separate internal execution ID | 패널 편집 |
| `distance` | number; 0…+∞ | `100` | `100` | 선택 | % 이동 거리 | 거리 설정 | — | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "verticalSlide",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "fromBackgroundColor": "var(--vdk-background)",
    "toBackgroundColor": "var(--vdk-primary)",
    "direction": "down",
    "distance": 100,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 02 · C002 · Zoom-Out Overlay Transition

실행 ID: `zoomOverlay` · 유형: transition · 설명: 기존 장면 중앙 축소와 양쪽 신규 레이어 합류 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fromText` | string; 길이 0…60 | `""` | `"FIELD NOTES"` | 선택 | 명시 없음 | 시작 문구 설정 | — | 패널 편집 |
| `toText` | string; 길이 0…60 | `""` | `"TERRAIN ATLAS"` | 선택 | 명시 없음 | 종료 문구 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |
| `fromScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as outgoing scene; not JSON serializable | — | 런타임 전용 |
| `toScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as incoming scene; not JSON serializable | — | 런타임 전용 |
| `fromBackgroundColor` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | 시작 화면 배경색 설정 | — | 패널 편집 |
| `toBackgroundColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 종료 화면 배경색 설정 | — | 패널 편집 |
| `scale` | number; 0.01…1 | `0.55` | `0.55` | 선택 | 비율 | 배율 설정 | — | 패널 편집 |
| `distance` | number; 0…+∞ | `100` | `100` | 선택 | % 이동 거리 | 거리 설정 | — | 패널 편집 |
| `origin` | string; — | `"center"` | `"center"` | 선택 | 명시 없음 | 기준점 설정 | — | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "zoomOverlay",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "fromBackgroundColor": "var(--vdk-background)",
    "toBackgroundColor": "var(--vdk-primary)",
    "scale": 0.55,
    "distance": 100,
    "origin": "center",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 03 · C003 · Diagonal Wipe Transition

실행 ID: `diagonalWipe` · 유형: transition · 설명: 각도와 경계 폭을 조절하는 대각 마스크 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fromText` | string; 길이 0…60 | `""` | `"FIELD NOTES"` | 선택 | 명시 없음 | 시작 문구 설정 | — | 패널 편집 |
| `toText` | string; 길이 0…60 | `""` | `"TERRAIN ATLAS"` | 선택 | 명시 없음 | 종료 문구 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |
| `fromScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as outgoing scene; not JSON serializable | — | 런타임 전용 |
| `toScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as incoming scene; not JSON serializable | — | 런타임 전용 |
| `fromBackgroundColor` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | 시작 화면 배경색 설정 | — | 패널 편집 |
| `toBackgroundColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 종료 화면 배경색 설정 | — | 패널 편집 |
| `angleDeg` | number; -89…89 | `28` | `28` | 선택 | ° | Angle in degrees | — | 패널 편집 |
| `direction` | string; 선택: `left`, `right` | `"right"` | `"right"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `softness` | number; 0…30 | `0` | `0` | 선택 | % 또는 효과 좌표 | 경계 흐림 설정 | — | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "diagonalWipe",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "fromBackgroundColor": "var(--vdk-background)",
    "toBackgroundColor": "var(--vdk-primary)",
    "angleDeg": 28,
    "direction": "right",
    "softness": 0,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 04 · C004 · Fade Through Color Transition

실행 ID: `fadeThroughColor` · 유형: transition · 설명: 색상 레이어가 최대 불투명도에 도달할 때 장면 교체 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fromText` | string; 길이 0…60 | `""` | `"FIELD NOTES"` | 선택 | 명시 없음 | 시작 문구 설정 | — | 패널 편집 |
| `toText` | string; 길이 0…60 | `""` | `"TERRAIN ATLAS"` | 선택 | 명시 없음 | 종료 문구 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |
| `fromScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as outgoing scene; not JSON serializable | — | 런타임 전용 |
| `toScene` | object; — | — | — | 선택 | 명시 없음 | DOM Element cloned as incoming scene; not JSON serializable | — | 런타임 전용 |
| `fromBackgroundColor` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | 시작 화면 배경색 설정 | — | 패널 편집 |
| `toBackgroundColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 종료 화면 배경색 설정 | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `maxOpacity` | number; 0…1 | `1` | `1` | 선택 | 0–1 (패널 %) | 최대 불투명도 설정 | — | 패널 편집 |
| `switchAt` | number; 0.01…0.99 | `0.5` | `0.5` | 선택 | 명시 없음 | 전환 시점 설정 | — | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "fadeThroughColor",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "fromBackgroundColor": "var(--vdk-background)",
    "toBackgroundColor": "var(--vdk-primary)",
    "color": "var(--vdk-accent)",
    "maxOpacity": 1,
    "switchAt": 0.5,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 05 · C005 · Animated Bar Chart

실행 ID: `barChart` · 유형: tissue · 설명: 0 기준선과 양·음수 막대 성장 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `data` | object[]; — | — | 예제 JSON 참조 (4개) | 필수 | 명시 없음 | Data records used by chart | label and value drive bar count and heights | 패널 편집 |
| `data[].label` | string; 길이 0…32 | — | `"North"` | 필수 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `data[].value` | number; — | — | `32` | 필수 | 데이터 단위 | 레코드 숫자 값 | — | 패널 편집의 하위 입력 |
| `data[].color` | string; — | — | — | 선택 | 명시 없음 | 스키마에서 허용하지만 이 차트의 막대/선 렌더링에는 사용하지 않음 | — | 패널 편집의 하위 입력 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `accent` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | 강조색 설정 | — | 패널 편집 |
| `unit` | string; 길이 0…10 | `""` | `" km"` | 선택 | 명시 없음 | 단위 설정 | appended to each numeric label | 패널 편집 |
| `source` | string; 길이 0…90 | `""` | `""` | 선택 | 명시 없음 | Attribution or source caption | bottom source caption, empty in current gallery | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |
| `highlightIndex` | number; 0…+∞; 정수 | — | `2` | 선택 | 명시 없음 | 강조 대상 설정 | index into data; zero based | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "barChart",
  "props": {
    "color": "var(--vdk-primary)",
    "accent": "var(--vdk-accent)",
    "unit": " km",
    "source": "",
    "data": [
      {
        "label": "North",
        "value": 32
      },
      {
        "label": "East",
        "value": 57
      },
      {
        "label": "South",
        "value": 84
      },
      {
        "label": "West",
        "value": 66
      }
    ],
    "highlightIndex": 2,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 06 · C006 · Spotlight Highlight

실행 ID: `spotlight` · 유형: animation · 설명: 지정 위치 주변을 흐린 경계로 어둡게 처리 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `src` | string; — | — | `"/assets/terrain-mono.svg"` | 필수 | 명시 없음 | Image source URL or data URL | — | 패널 편집 |
| `alt` | string; 길이 0…120 | `""` | `"Illustrated terrain"` | 선택 | 명시 없음 | Image alternative text | — | 패널 편집 |
| `x` | number; 0…1 | `0.5` | `0.38` | 선택 | 뷰포트 비율 | Horizontal normalized coordinate | — | 패널 편집 |
| `y` | number; 0…1 | `0.5` | `0.42` | 선택 | 뷰포트 비율 | Vertical normalized coordinate | — | 패널 편집 |
| `radius` | number; 0…100 | `19` | `19` | 선택 | % 또는 효과 좌표 | 반경 설정 | — | 패널 편집 |
| `softness` | number; 0…100 | `12` | `12` | 선택 | % 또는 효과 좌표 | 경계 흐림 설정 | — | 패널 편집 |
| `opacity` | number; 0…1 | `0.85` | `0.85` | 선택 | 0–1 (패널 %) | Opacity fraction | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "spotlight",
  "props": {
    "alt": "Illustrated terrain",
    "x": 0.38,
    "y": 0.42,
    "radius": 19,
    "softness": 12,
    "opacity": 0.85,
    "color": "var(--vdk-background)",
    "src": "/assets/terrain-mono.svg",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 07 · C007 · Sequential Text Reveal

실행 ID: `textReveal` · 유형: animation · 설명: 문자·단어·줄 단위 순차 노출 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text` | string; 길이 0…180 | — | `"Terrain changes over time."` | 필수 | 명시 없음 | Plain text content | — | 패널 편집 |
| `granularity` | string; 선택: `grapheme`, `word`, `line` | `"word"` | `"word"` | 선택 | 명시 없음 | 분절 단위 설정 | — | 패널 편집 |
| `direction` | string; 선택: `left`, `right` | `"right"` | `"right"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `stagger` | number; 0…0.99 | `0.55` | `0.55` | 선택 | 명시 없음 | 등장 간격 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "textReveal",
  "props": {
    "granularity": "word",
    "direction": "right",
    "stagger": 0.55,
    "text": "Terrain changes over time.",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 08 · C008 · Animated Underline

실행 ID: `underline` · 유형: cell · 설명: 텍스트 너비에 맞춰 직선 밑줄이 한쪽 끝에서 다른 쪽 끝까지 그려집니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text` | string; 길이 0…64 | — | `"Along the ridge"` | 필수 | 명시 없음 | Plain text content | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `direction` | string; 선택: `left`, `right` | `"right"` | `"right"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "underline",
  "props": {
    "color": "var(--vdk-accent)",
    "direction": "right",
    "text": "Along the ridge",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 09 · C010 · Animated Comparison Card Layout

실행 ID: `comparisonCard` · 유형: tissue · 설명: 이미지와 비교 카드의 이동 및 페이드 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `items` | object[]; — | — | 예제 JSON 참조 (2개) | 필수 | 명시 없음 | Ordered record list | — | 패널 편집 |
| `items[].src` | string; 길이 1…제한 없음 | — | `"/assets/terrain-mono.svg"` | 필수 | 명시 없음 | Image source URL or data URL | — | 패널 편집의 하위 입력 |
| `items[].alt` | string; 길이 0…120 | — | `""` | 선택 | 명시 없음 | Image alternative text | — | 패널 편집의 하위 입력 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "comparisonCard",
  "props": {
    "items": [
      {
        "src": "/assets/terrain-mono.svg",
        "alt": ""
      },
      {
        "src": "/assets/terrain-mono.svg",
        "alt": ""
      }
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 10 · C011 · Animated Map Marker Reveal

실행 ID: `mapMarker` · 유형: tissue · 설명: 지도 위 좌표에서 점, 선, 라벨과 선택 아이콘 등장 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `src` | string; — | — | `"/assets/terrain-mono.svg"` | 필수 | 명시 없음 | Image source URL or data URL | — | 패널 편집 |
| `alt` | string; 길이 0…120 | `""` | `"Illustrated terrain"` | 선택 | 명시 없음 | Image alternative text | — | 패널 편집 |
| `point` | [x,y] 또는 좌표 배열; — | `[0.4,0.63]` | `[0.4,0.42]` | 선택 | [0,1] 좌표 | Normalized [x,y] anchor | [x,y] normalized over map image | 패널 편집 |
| `text` | string; 길이 0…40 | — | `"Ridge station"` | 필수 | 명시 없음 | Plain text content | — | 패널 편집 |
| `icon` | string; — | `""` | `"◆"` | 선택 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "mapMarker",
  "props": {
    "point": [
      0.4,
      0.42
    ],
    "alt": "Illustrated terrain",
    "icon": "◆",
    "src": "/assets/terrain-mono.svg",
    "text": "Ridge station",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 11 · C012 · Animated Arrow

실행 ID: `arrow` · 유형: cell · 설명: 기본값은 왼쪽에서 오른쪽으로 그려지는 단방향 화살표입니다. 직선·곡선·꺾은선을 선택하고 화살촉을 끝에만 표시하거나 양쪽에 표시하거나 숨길 수 있습니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `from` | [x,y] 또는 좌표 배열; — | — | `[0.15,0.5]` | 선택 | [0,1] 좌표 | Start value or point, depending on component | orientation supplies fallback if omitted | 패널 편집 |
| `to` | [x,y] 또는 좌표 배열; — | — | `[0.85,0.5]` | 선택 | [0,1] 좌표 | End value or point, depending on component | orientation supplies fallback if omitted | 패널 편집 |
| `waypoints` | array[]; — | `[]` | `[]` | 선택 | [0,1] 좌표 | 경유지 설정 | path runs through points in order | 패널 편집 |
| `orientation` | string; 선택: `horizontal`, `vertical` | `"horizontal"` | `"horizontal"` | 선택 | 명시 없음 | 방향 설정 | changing this in the website resets from/to and waypoints | 패널 편집 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `weight` | number; 0…+∞ | `4` | `4` | 선택 | 명시 없음 | 두께 설정 | — | 패널 편집 |
| `route` | string; 선택: `straight`, `curve`, `elbow` | `"straight"` | `"straight"` | 선택 | 명시 없음 | 경로 설정 | — | 패널 편집 |
| `heads` | string; 선택: `both`, `end`, `none` | `"end"` | `"end"` | 선택 | 명시 없음 | 화살촉 설정 | changes arrowheads | 패널 편집 |
| `drawMode` | string; 선택: `center`, `forward`, `reverse` | `"forward"` | `"forward"` | 선택 | 명시 없음 | 그리기 방식 설정 | changes path drawing order | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 방향 변경 시 홈페이지가 좌표와 경유점을 초기화한다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "arrow",
  "props": {
    "waypoints": [],
    "orientation": "horizontal",
    "color": "var(--vdk-primary)",
    "weight": 4,
    "route": "straight",
    "heads": "end",
    "drawMode": "forward",
    "from": [
      0.15,
      0.5
    ],
    "to": [
      0.85,
      0.5
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 12 · C013 · Number Counter Animation

실행 ID: `number` · 유형: cell · 설명: 정밀도 및 접두·접미사를 적용한 숫자 보간 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `from` | number; — | `0` | `24` | 선택 | 명시 없음 | Start value or point, depending on component | — | 패널 편집 |
| `to` | number; — | — | `96` | 필수 | 명시 없음 | End value or point, depending on component | — | 패널 편집 |
| `precision` | number; 0…10; 정수 | `0` | `0` | 선택 | 명시 없음 | 소수 자릿수 설정 | — | 패널 편집 |
| `prefix` | string; 길이 0…10 | `""` | `""` | 선택 | 명시 없음 | 접두사 설정 | — | 패널 편집 |
| `suffix` | string; 길이 0…10 | `""` | `" km"` | 선택 | 명시 없음 | 접미사 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "number",
  "props": {
    "from": 24,
    "precision": 0,
    "prefix": "",
    "suffix": " km",
    "to": 96,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 13 · C014 · Animated Line Chart

실행 ID: `lineChart` · 유형: tissue · 설명: 기준선과 데이터 경로, 마커 및 수치 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `data` | object[]; — | — | 예제 JSON 참조 (4개) | 필수 | 명시 없음 | Data records used by chart | — | 패널 편집 |
| `data[].label` | string; 길이 0…32 | — | `"North"` | 필수 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `data[].value` | number; — | — | `32` | 필수 | 데이터 단위 | 레코드 숫자 값 | — | 패널 편집의 하위 입력 |
| `data[].color` | string; — | — | — | 선택 | 명시 없음 | 스키마에서 허용하지만 이 차트의 막대/선 렌더링에는 사용하지 않음 | — | 패널 편집의 하위 입력 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `accent` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | 강조색 설정 | — | 패널 편집 |
| `unit` | string; 길이 0…10 | `""` | `" m"` | 선택 | 명시 없음 | 단위 설정 | — | 패널 편집 |
| `source` | string; 길이 0…90 | `""` | `""` | 선택 | 명시 없음 | Attribution or source caption | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |
| `strokeWidth` | number; 0…20 | `4` | `4` | 선택 | px | `strokeWidth` 입력 | — | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "lineChart",
  "props": {
    "color": "var(--vdk-primary)",
    "accent": "var(--vdk-accent)",
    "unit": " m",
    "source": "",
    "strokeWidth": 4,
    "data": [
      {
        "label": "North",
        "value": 32
      },
      {
        "label": "East",
        "value": 57
      },
      {
        "label": "South",
        "value": 84
      },
      {
        "label": "West",
        "value": 66
      }
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 14 · C015 · Animated Donut Chart

실행 ID: `donutChart` · 유형: tissue · 설명: 강조할 항목을 선택하면 도넛 차트의 해당 구간과 중앙의 백분율이 함께 움직입니다. 항목별로 색상을 지정할 수 있습니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `data` | object[]; — | — | `[{"label":"Covered","value":72},{"label":"Remaining","value":28}]` | 필수 | 명시 없음 | Data records used by chart | nonnegative values; zero sum shows empty state | 패널 편집 |
| `data[].label` | string; 길이 0…32 | — | `"Covered"` | 필수 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `data[].value` | number; — | — | `72` | 필수 | 데이터 단위 | 레코드 숫자 값 | — | 패널 편집의 하위 입력 |
| `data[].color` | string; — | — | — | 선택 | 명시 없음 | 해당 도넛 구간 색; 선택 구간에도 우선 적용 | selected ring unless row color is set | 패널 편집의 하위 입력 |
| `highlightIndex` | number; 0…+∞; 정수 | `0` | `0` | 선택 | 명시 없음 | 강조 대상 설정 | selected data index; central number uses its share | 패널 편집 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | selected ring unless row color is set | 패널 편집 |
| `track` | string; — | `"var(--vdk-secondary)"` | `"var(--vdk-secondary)"` | 선택 | 명시 없음 | 바탕 고리 설정 | unselected track color | 패널 편집 |
| `startAngleDeg` | number; — | `-90` | `-90` | 선택 | ° | 시작각(°) 설정 | — | 패널 편집 |
| `direction` | string; 선택: `left`, `right` | `"right"` | `"right"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 홈페이지는 도넛 항목 순서 변경 시 강조 인덱스를 같이 이동한다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "donutChart",
  "props": {
    "highlightIndex": 0,
    "color": "var(--vdk-primary)",
    "track": "var(--vdk-secondary)",
    "startAngleDeg": -90,
    "direction": "right",
    "data": [
      {
        "label": "Covered",
        "value": 72
      },
      {
        "label": "Remaining",
        "value": 28
      }
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 15 · C016 · Animated Pictogram Chart

실행 ID: `pictogramChart` · 유형: tissue · 설명: 아이콘 그리드와 지정 수량 강조 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `total` | number; 0…400; 정수 | — | `24` | 필수 | 명시 없음 | 전체 수 설정 | — | 패널 편집 |
| `highlighted` | number; 0…400; 정수 | — | `15` | 필수 | 명시 없음 | 강조 수 설정 | — | 패널 편집 |
| `columns` | number; 1…30; 정수 | `8` | `8` | 선택 | 명시 없음 | 열 수 설정 | — | 패널 편집 |
| `icon` | string; — | `"◆"` | `"◆"` | 선택 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "pictogramChart",
  "props": {
    "columns": 8,
    "icon": "◆",
    "color": "var(--vdk-primary)",
    "total": 24,
    "highlighted": 15,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 16 · C017 · Animated Timeline

실행 ID: `timeline` · 유형: tissue · 설명: 기준선과 사건 순차 등장 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 1600ms (카탈로그 기본 모션 1600ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `items` | object[]; — | — | 예제 JSON 참조 (2개) | 필수 | 명시 없음 | Ordered record list | events render in array order | 패널 편집 |
| `items[].title` | string; 길이 0…56 | — | `"2024 / Survey"` | 필수 | 명시 없음 | 제목 설정 | — | 패널 편집의 하위 입력 |
| `items[].text` | string; 길이 0…160 | — | `"Record the terrain"` | 필수 | 명시 없음 | Plain text content | — | 패널 편집의 하위 입력 |
| `items[].src` | string; — | — | — | 선택 | 명시 없음 | Image source URL or data URL | — | 패널 편집의 하위 입력 |
| `direction` | string; 선택: `vertical`, `horizontal` | `"vertical"` | `"vertical"` | 선택 | 명시 없음 | Direction selected from the listed enum | vertical or horizontal layout | 패널 편집 |
| `startLabel` | string; — | `"START"` | `"시작"` | 선택 | 명시 없음 | `startLabel` 입력 | runtime input; website supplies localized text and hides editor | 패널 숨김 |
| `endLabel` | string; — | `"END"` | `"끝"` | 선택 | 명시 없음 | `endLabel` 입력 | runtime input; website supplies localized text and hides editor | 패널 숨김 |
| `railWidth` | number; 1…12 | `2` | `2` | 선택 | px | 기준선 굵기 설정 | — | 패널 편집 |
| `dotSize` | number; 4…30 | `10` | `10` | 선택 | px | 점 크기 설정 | — | 패널 편집 |
| `connectorWidth` | number; 1…12 | `2` | `2` | 선택 | px | 연결선 굵기 설정 | — | 패널 편집 |
| `eventGap` | number; 4…56 | `16` | `16` | 선택 | px | 사건 간격 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `1600` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** 레일→점→연결선→이벤트 순서의 내부 시퀀스를 `durationMs`에 맞춰 압축/확장. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 시작/끝 글자는 홈페이지에서 한국어로 주입하고 편집 입력은 숨긴다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "timeline",
  "props": {
    "direction": "vertical",
    "startLabel": "시작",
    "endLabel": "끝",
    "railWidth": 2,
    "dotSize": 10,
    "connectorWidth": 2,
    "eventGap": 16,
    "items": [
      {
        "title": "2024 / Survey",
        "text": "Record the terrain"
      },
      {
        "title": "2026 / Compare",
        "text": "Identify the changes"
      }
    ],
    "durationMs": 1600,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 17 · C019 · Animated Callout Label

실행 ID: `callout` · 유형: tissue · 설명: C012 연결선 재사용과 끝점 라벨 · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `from` | [x,y] 또는 좌표 배열; — | `[0.24,0.68]` | `[0.24,0.68]` | 선택 | [0,1] 좌표 | Start value or point, depending on component | — | 패널 편집 |
| `to` | [x,y] 또는 좌표 배열; — | `[0.65,0.28]` | `[0.65,0.28]` | 선택 | [0,1] 좌표 | End value or point, depending on component | — | 패널 편집 |
| `text` | string; 길이 0…48 | — | `"Sample location"` | 필수 | 명시 없음 | Plain text content | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `route` | string; 선택: `straight`, `curve`, `elbow` | `"elbow"` | `"elbow"` | 선택 | 명시 없음 | 경로 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "callout",
  "props": {
    "from": [
      0.24,
      0.68
    ],
    "to": [
      0.65,
      0.28
    ],
    "color": "var(--vdk-primary)",
    "route": "elbow",
    "text": "Sample location",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 18 · C020 · Magnifier Zoom Effect

실행 ID: `magnifier` · 유형: tissue · 설명: 선택한 지점을 원형 또는 사각형 렌즈로 확대합니다. 연결선을 켜면 해당 지점에서 선이 뻗어나가고, 렌즈가 선 끝을 따라 이동하며 점차 커집니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `src` | string; — | — | `"/assets/terrain-mono.svg"` | 필수 | 명시 없음 | Image source URL or data URL | — | 패널 편집 |
| `point` | [x,y] 또는 좌표 배열; — | `[0.4,0.42]` | `[0.4,0.42]` | 선택 | [0,1] 좌표 | Normalized [x,y] anchor | — | 패널 편집 |
| `position` | [x,y] 또는 좌표 배열; — | `[0.7,0.64]` | `[0.7,0.64]` | 선택 | [0,1] 좌표 | Normalized [x,y] position | — | 패널 편집 |
| `scale` | number; 1…12 | `2.8` | `2.8` | 선택 | 비율 | 배율 설정 | — | 패널 편집 |
| `shape` | string; 선택: `circle`, `square` | `"circle"` | `"circle"` | 선택 | 명시 없음 | 모양 설정 | — | 패널 편집 |
| `size` | number; 10…60 | `36` | `36` | 선택 | 명시 없음 | 크기 설정 | — | 패널 편집 |
| `connectorColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 연결선 색상 설정 | — | 패널 편집 |
| `connectorWidth` | number; 1…20 | `5` | `5` | 선택 | px | 연결선 굵기 설정 | — | 패널 편집 |
| `connector` | boolean; — | `true` | `true` | 선택 | 명시 없음 | 연결선 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "magnifier",
  "props": {
    "point": [
      0.4,
      0.42
    ],
    "position": [
      0.7,
      0.64
    ],
    "scale": 2.8,
    "shape": "circle",
    "size": 36,
    "connector": true,
    "connectorColor": "var(--vdk-primary)",
    "connectorWidth": 5,
    "src": "/assets/terrain-mono.svg",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 19 · C021 · Speech Bubble

실행 ID: `C021` · 유형: cell · 설명: 선택적 텍스트와 조절 가능한 꼬리가 있는 독립형 말풍선. · 기본 표면: 투명 · 홈페이지 미리보기 길이: 600ms (카탈로그 기본 모션 600ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `variant` | string; 선택: `basic`, `rounded`, `messenger`, `thought`, `shout`, `handDrawn` | `"rounded"` | `"rounded"` | 선택 | 명시 없음 | 형광펜 유형 설정 | controls variant specific shape fields | 패널 편집 |
| `text` | string; 길이 0…120 | `""` | `"잠깐, 이 부분을 봐 주세요."` | 선택 | 명시 없음 | Plain text content | — | 패널 편집 |
| `fillColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 채우기색 설정 | — | 패널 편집 |
| `fillOpacity` | number; 0…1 | `1` | `1` | 선택 | 0–1 (패널 %) | 채우기 불투명도 설정 | — | 패널 숨김 |
| `showBorder` | boolean; — | `true` | `true` | 선택 | 명시 없음 | 테두리 표시 설정 | border fields relevant when true | 패널 편집 |
| `borderColor` | string; — | `"var(--vdk-text)"` | `"var(--vdk-text)"` | 선택 | 명시 없음 | 테두리 색상 설정 | — | 조건부 (showBorder=true) |
| `borderWidth` | number; 0…16 | `2` | `2` | 선택 | px | 테두리 굵기 설정 | — | 조건부 (showBorder=true) |
| `borderOpacity` | number; 0…1 | `1` | `1` | 선택 | 0–1 (패널 %) | 테두리 불투명도 설정 | — | 패널 숨김 |
| `borderRadius` | number; 0…32 | `14` | `14` | 선택 | 명시 없음 | 모서리 둥글기 설정 | — | 패널 숨김 |
| `showShadow` | boolean; — | `false` | `false` | 선택 | 명시 없음 | 그림자 표시 설정 | shadow fields relevant when true | 패널 숨김 |
| `shadowColor` | string; — | `"#000000"` | `"#000000"` | 선택 | 명시 없음 | 그림자 색상 설정 | — | 패널 숨김 |
| `shadowStrength` | number; 0…1 | `0.28` | `0.28` | 선택 | 명시 없음 | 그림자 강도 설정 | — | 패널 숨김 |
| `width` | number; 0.05…1 | `0.48` | `0.48` | 선택 | 명시 없음 | Width setting | — | 패널 편집 |
| `height` | number; 0.03…1 | `0.27` | `0.27` | 선택 | 명시 없음 | Height setting | — | 패널 편집 |
| `x` | number; 0…1 | `0.5` | `0.5` | 선택 | 뷰포트 비율 | Horizontal normalized coordinate | — | 패널 숨김 |
| `y` | number; 0…1 | `0.5` | `0.5` | 선택 | 뷰포트 비율 | Vertical normalized coordinate | — | 패널 숨김 |
| `rotation` | number; -180…180 | `0` | `0` | 선택 | ° | Rotation in degrees | — | 패널 숨김 |
| `anchor` | string; 선택: `center`, `left`, `right`, `top`, `bottom` | `"center"` | `"center"` | 선택 | 명시 없음 | 기준점 설정 | — | 패널 숨김 |
| `paddingX` | number; 0…100 | `20` | `20` | 선택 | 명시 없음 | 좌우 안쪽 여백 설정 | — | 패널 숨김 |
| `paddingY` | number; 0…100 | `14` | `14` | 선택 | 명시 없음 | 상하 안쪽 여백 설정 | — | 패널 숨김 |
| `autoSize` | boolean; — | `false` | `false` | 선택 | 명시 없음 | 자동 크기 설정 | min/maxWidth relevant when true | 패널 숨김 |
| `minWidth` | number; 0.05…1 | `0.25` | `0.25` | 선택 | 명시 없음 | 최소 너비 설정 | — | 패널 숨김 |
| `maxWidth` | number; 0.05…1 | `0.78` | `0.78` | 선택 | 명시 없음 | 최대 너비 설정 | — | 패널 숨김 |
| `tailDirection` | string; 선택: `top`, `bottom`, `left`, `right`, `none` | `"bottom"` | `"bottom"` | 선택 | 명시 없음 | 꼬리 방향 설정 | none hides tail options in website | 패널 편집 |
| `tailPosition` | number; 0…1 | `0.25` | `0.25` | 선택 | 명시 없음 | 꼬리 위치 설정 | — | 패널 숨김 |
| `tailWidth` | number; 2…48 | `18` | `18` | 선택 | 명시 없음 | 꼬리 너비 설정 | — | 패널 숨김 |
| `tailLength` | number; 1…50 | `22` | `22` | 선택 | 명시 없음 | 꼬리 길이 설정 | — | 패널 숨김 |
| `tailSkew` | number; -1…1 | `-0.25` | `-0.25` | 선택 | 명시 없음 | 꼬리 기울기 설정 | — | 패널 숨김 |
| `tailAngle` | number; -65…65 | `0` | `0` | 선택 | ° | 꼬리 끝 각도 설정 | — | 패널 숨김 |
| `tailCurvature` | number; 0…1 | `0.78` | `0.78` | 선택 | 명시 없음 | 꼬리 곡률 설정 | — | 조건부 (messenger variant) |
| `cloudBulge` | number; 2…20 | `10` | `10` | 선택 | 명시 없음 | 구름 굴곡 설정 | — | 조건부 (thought variant) |
| `thoughtDots` | number; 1…5; 정수 | `3` | `3` | 선택 | 명시 없음 | 꼬리 원 개수 설정 | — | 조건부 (thought variant) |
| `spikeCount` | number; 8…40; 정수 | `24` | `24` | 선택 | 명시 없음 | 돌기 개수 설정 | — | 조건부 (shout variant) |
| `spikeStrength` | number; 3…24 | `12` | `12` | 선택 | 명시 없음 | 돌기 강도 설정 | — | 조건부 (shout variant) |
| `roughness` | number; 0…1 | `0.65` | `0.65` | 선택 | 명시 없음 | 손그림 불규칙성 설정 | — | 조건부 (handDrawn variant) |
| `lineTexture` | number; 0…1 | `0.25` | `0.25` | 선택 | 명시 없음 | 선 질감 설정 | — | 조건부 (handDrawn variant) |
| `fontFamily` | string; — | `"var(--vdk-font-family)"` | `"var(--vdk-font-family)"` | 선택 | 명시 없음 | 글꼴 설정 | — | 패널 숨김 |
| `fontSize` | number; 8…160 | `32` | `32` | 선택 | px | 글자 크기 설정 | — | 패널 숨김 |
| `fontWeight` | number; 100…900; 정수 | `600` | `600` | 선택 | 명시 없음 | 글자 굵기 설정 | — | 패널 숨김 |
| `textColor` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | 글자색 설정 | — | 패널 편집 |
| `textOpacity` | number; 0…1 | `1` | `1` | 선택 | 0–1 (패널 %) | 글자 불투명도 설정 | — | 패널 숨김 |
| `letterSpacing` | number; -8…20 | `0` | `0` | 선택 | 명시 없음 | 자간 설정 | — | 패널 숨김 |
| `lineHeight` | number; 0.8…3 | `1.3` | `1.3` | 선택 | 명시 없음 | 행간 설정 | — | 패널 숨김 |
| `textAlign` | string; 선택: `left`, `center`, `right` | `"center"` | `"center"` | 선택 | 명시 없음 | 정렬 설정 | — | 패널 편집 |
| `verticalAlign` | string; 선택: `top`, `center`, `bottom` | `"center"` | `"center"` | 선택 | 명시 없음 | 세로 정렬 설정 | — | 패널 숨김 |
| `wrap` | boolean; — | `true` | `true` | 선택 | 명시 없음 | 자동 줄바꿈 설정 | — | 패널 편집 |
| `animation` | string; 선택: `pop`, `fade`, `typing`, `bounce`, `tailExpand`, `none` | `"pop"` | `"pop"` | 선택 | 명시 없음 | 등장 효과 설정 | typingSpeed applies to typing animation | 패널 편집 |
| `typingSpeed` | number; 1…120 | `24` | `24` | 선택 | 명시 없음 | 타이핑 속도(글자/초) 설정 | — | 조건부 (animation=typing) |
| `exit` | boolean; — | `false` | `false` | 선택 | 명시 없음 | 퇴장 효과 설정 | exitDurationMs applies only when true | 패널 편집 |
| `exitDurationMs` | number; 0…10000 | `240` | `240` | 선택 | ms (패널은 초) | 퇴장 시간(ms) 설정 | — | 조건부 (exit=true) |
| `durationMs` | number; 0…+∞ | `600` | `600` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | `0` | `0` | 선택 | ms (패널은 초) | Delay before motion begins | — | 패널 편집 |
| `holdDurationMs` | number; 0…+∞ | `0` | `0` | 선택 | ms (패널은 초) | Hold after each cycle | — | 패널 편집 |
| `repeat` | number; 0…+∞; 정수 | `0` | `0` | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 패널 편집 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | `"easeOut"` | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** 말풍선 단계·퇴장 길이를 `speechBubbleLength`로 계산. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 홈페이지는 위치·꼬리·그림자 등 다수 고급 필드를 숨기고 형태별 필드를 조건부 노출한다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C021",
  "props": {
    "variant": "rounded",
    "text": "잠깐, 이 부분을 봐 주세요.",
    "fillColor": "var(--vdk-primary)",
    "fillOpacity": 1,
    "showBorder": true,
    "borderColor": "var(--vdk-text)",
    "borderWidth": 2,
    "borderOpacity": 1,
    "borderRadius": 14,
    "showShadow": false,
    "shadowColor": "#000000",
    "shadowStrength": 0.28,
    "width": 0.48,
    "height": 0.27,
    "x": 0.5,
    "y": 0.5,
    "rotation": 0,
    "anchor": "center",
    "paddingX": 20,
    "paddingY": 14,
    "autoSize": false,
    "minWidth": 0.25,
    "maxWidth": 0.78,
    "tailDirection": "bottom",
    "tailPosition": 0.25,
    "tailWidth": 18,
    "tailLength": 22,
    "tailSkew": -0.25,
    "tailAngle": 0,
    "tailCurvature": 0.78,
    "cloudBulge": 10,
    "thoughtDots": 3,
    "spikeCount": 24,
    "spikeStrength": 12,
    "roughness": 0.65,
    "lineTexture": 0.25,
    "fontFamily": "var(--vdk-font-family)",
    "fontSize": 32,
    "fontWeight": 600,
    "textColor": "var(--vdk-background)",
    "textOpacity": 1,
    "letterSpacing": 0,
    "lineHeight": 1.3,
    "textAlign": "center",
    "verticalAlign": "center",
    "wrap": true,
    "animation": "pop",
    "typingSpeed": 24,
    "exit": false,
    "exitDurationMs": 240,
    "durationMs": 600,
    "delayMs": 0,
    "holdDurationMs": 0,
    "repeat": 0,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 20 · C022 · Circular Iris Transition

실행 ID: `C022` · 유형: transition · 설명: 지정한 지점에서 원형 마스크가 펼쳐지며 다음 장면을 드러냅니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fromText` | string; 길이 0…60 | `"CHAPTER 01"` | `"FIELD NOTES"` | 선택 | 명시 없음 | 시작 문구 설정 | — | 패널 편집 |
| `toText` | string; 길이 0…60 | `"CHAPTER 02"` | `"NEW DISCOVERY"` | 선택 | 명시 없음 | 종료 문구 설정 | — | 패널 편집 |
| `fromImage` | string; — | `""` | `""` | 선택 | 명시 없음 | 시작 이미지 설정 | — | 패널 편집 |
| `toImage` | string; — | `""` | `""` | 선택 | 명시 없음 | 종료 이미지 설정 | — | 패널 편집 |
| `center` | [x,y] 또는 좌표 배열; — | `[0.5,0.5]` | `[0.42,0.48]` | 선택 | [0,1] 좌표 | Normalized [x,y] center | — | 패널 편집 |
| `direction` | string; 선택: `expand`, `contract` | `"expand"` | `"expand"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `startRadius` | number; 0…160 | `0` | `0` | 선택 | 명시 없음 | 시작 반경 설정 | — | 패널 편집 |
| `endRadius` | number; 0…160 | `150` | `150` | 선택 | 명시 없음 | 종료 반경 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C022",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "NEW DISCOVERY",
    "fromImage": "",
    "toImage": "",
    "center": [
      0.42,
      0.48
    ],
    "direction": "expand",
    "startRadius": 0,
    "endRadius": 150,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 21 · C023 · Animated Particle Dissolution

실행 ID: `C023` · 유형: animation · 설명: 텍스트나 이미지의 픽셀이 입자로 흩어집니다. 입자가 모여 원본을 만들거나 분해 후 다시 조립하는 방식도 선택할 수 있습니다. · 기본 표면: 투명 · 홈페이지 미리보기 길이: 3080ms (카탈로그 기본 모션 1150ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sourceType` | string; 선택: `text`, `image` | `"text"` | `"text"` | 선택 | 명시 없음 | 원본 유형 설정 | text selects text/font fields; image selects image | 패널 편집 |
| `text` | string; 길이 0…100 | `"DISSOLVE"` | `"DISSOLVE"` | 선택 | 명시 없음 | Plain text content | — | 조건부 (sourceType=text) |
| `image` | string; — | `""` | `""` | 선택 | 명시 없음 | Image source URL or data URL | — | 조건부 (sourceType=image) |
| `fontFamily` | string; — | `"var(--vdk-font-family)"` | `"var(--vdk-font-family)"` | 선택 | 명시 없음 | 글꼴 설정 | — | 패널 편집 |
| `fontSize` | number; 10…180 | `112` | `112` | 선택 | px | 글자 크기 설정 | — | 조건부 (sourceType=text) |
| `fontWeight` | number; 100…900; 정수 | `800` | `800` | 선택 | 명시 없음 | 글자 굵기 설정 | — | 패널 편집 |
| `textColor` | string; — | `"var(--vdk-text)"` | `"var(--vdk-text)"` | 선택 | 명시 없음 | 글자색 설정 | — | 조건부 (sourceType=text) |
| `letterSpacing` | number; -6…24 | `1` | `1` | 선택 | 명시 없음 | 자간 설정 | — | 패널 편집 |
| `lineHeight` | number; 0.8…3 | `1.2` | `1.2` | 선택 | 명시 없음 | 행간 설정 | — | 패널 편집 |
| `x` | number; 0…1 | `0.5` | `0.5` | 선택 | 뷰포트 비율 | Horizontal normalized coordinate | — | 패널 편집 |
| `y` | number; 0…1 | `0.5` | `0.5` | 선택 | 뷰포트 비율 | Vertical normalized coordinate | — | 패널 편집 |
| `width` | number; 0.1…1 | `0.76` | `0.76` | 선택 | 명시 없음 | Width setting | — | 패널 편집 |
| `height` | number; 0.1…1 | `0.56` | `0.56` | 선택 | 명시 없음 | Height setting | — | 패널 편집 |
| `mode` | string; 선택: `dissolve`, `assemble`, `dissolveAssemble` | `"dissolve"` | `"dissolve"` | 선택 | 명시 없음 | 효과 모드 설정 | dissolve/assemble phases determine active durations | 패널 편집 |
| `particleStyle` | string; 선택: `dust`, `circle`, `square`, `sparkle`, `fragment`, `ash` | `"dust"` | `"dust"` | 선택 | 명시 없음 | 입자 모양 설정 | — | 패널 편집 |
| `particleCount` | number; 4…1200; 정수 | `640` | `640` | 선택 | 명시 없음 | 입자 수 설정 | — | 패널 편집 |
| `size` | number; 1…24 | — | — | 선택 | 명시 없음 | 크기 설정 | — | 초기 패널 미표시; API 입력 가능 |
| `minParticleSize` | number; 0.5…24 | `1` | `1` | 선택 | 명시 없음 | 최소 입자 크기 설정 | must not exceed maxParticleSize | 패널 편집 |
| `maxParticleSize` | number; 0.5…36 | `5` | `5` | 선택 | 명시 없음 | 최대 입자 크기 설정 | must be at least minParticleSize | 패널 편집 |
| `spread` | number; 0…480 | `108` | `108` | 선택 | px | 퍼짐 설정 | — | 패널 편집 |
| `particleSpeed` | number; 0.1…3 | `1` | `1` | 선택 | 명시 없음 | 입자 이동 속도 설정 | — | 패널 편집 |
| `opacity` | number; 0…1 | `1` | `1` | 선택 | 0–1 (패널 %) | Opacity fraction | — | 패널 편집 |
| `rotate` | boolean; — | `true` | `true` | 선택 | ° | 입자 회전 설정 | — | 패널 편집 |
| `rotationSpeed` | number; -720…720 | `95` | `95` | 선택 | 명시 없음 | 회전 속도(°) 설정 | — | 패널 편집 |
| `scatter` | number; 0…2 | `0.5` | `0.5` | 선택 | 명시 없음 | 무작위 분산 강도 설정 | — | 패널 편집 |
| `gravity` | number; -300…300 | `28` | `28` | 선택 | 명시 없음 | 중력 설정 | — | 패널 편집 |
| `wind` | number; -300…300 | `12` | `12` | 선택 | 명시 없음 | 바람 강도 설정 | — | 패널 편집 |
| `seed` | string; — | `"dissolve"` | `"fixture-particles"` | 선택 | 명시 없음 | Deterministic random seed | same seed gives deterministic particles | 패널 편집 |
| `dissolveDirection` | string; 선택: `left`, `right`, `up`, `down`, `outward`, `inward`, `random`, `simultaneous` | `"right"` | `"right"` | 선택 | 명시 없음 | 분해 진행 방향 설정 | — | 패널 편집 |
| `movementDirection` | string; 선택: `left`, `right`, `up`, `down`, `outward`, `inward`, `random`, `custom` | `"custom"` | `"custom"` | 선택 | 명시 없음 | 입자 이동 방향 설정 | custom enables movementAngle | 패널 편집 |
| `movementAngle` | number; -180…180 | `-30` | `-30` | 선택 | ° | 입자 이동 각도 설정 | — | 조건부 (movementDirection=custom) |
| `colorMode` | string; 선택: `original`, `single`, `palette`, `theme` | `"original"` | `"original"` | 선택 | 명시 없음 | 입자 색상 모드 설정 | single color versus palette | 패널 편집 |
| `color` | string; — | `"#F2D57C"` | `"#F2D57C"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 조건부 (colorMode=single) |
| `palette` | string[]; 길이 0…12 | `["#F2D57C","#F6A974","#F9F3DE"]` | `["#F2D57C","#F6A974","#F9F3DE"]` | 선택 | 명시 없음 | 입자 색상 목록 설정 | — | 조건부 (colorMode=palette) |
| `initialHoldMs` | number; 0…12000 | `650` | `650` | 선택 | ms (패널은 초) | 원본 대기 시간 설정 | — | 조건부 (mode≠assemble) |
| `dissolveDurationMs` | number; 0…12000 | — | — | 선택 | ms (패널은 초) | 분해 진행 시간 설정 | — | 조건부 (mode≠assemble) |
| `particleLifetimeMs` | number; 16…12000 | `780` | `780` | 선택 | ms (패널은 초) | 입자 이동·소멸 시간 설정 | — | 패널 편집 |
| `scatterHoldMs` | number; 0…12000 | `220` | `220` | 선택 | ms (패널은 초) | 분해 후 대기 시간 설정 | — | 패널 편집 |
| `assembleDurationMs` | number; 0…12000 | `1100` | `1100` | 선택 | ms (패널은 초) | 재조립 시간 설정 | — | 조건부 (mode≠dissolve) |
| `durationMs` | number; 0…+∞ | `1150` | `1150` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | `0` | `0` | 선택 | ms (패널은 초) | Delay before motion begins | — | 패널 편집 |
| `holdDurationMs` | number; 0…+∞ | `500` | `500` | 선택 | ms (패널은 초) | Hold after each cycle | — | 패널 편집 |
| `repeat` | number; 0…+∞; 정수 | `0` | `0` | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 패널 편집 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | `"easeOut"` | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** 입자 단계 길이(`initialHoldMs`, `dissolveDurationMs`, `assembleDurationMs`, `particleLifetimeMs`, `scatterHoldMs`)를 `particleLength`로 계산. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 홈페이지는 원본 유형·모드·색상 방식에 따라 필드를 조건부 노출한다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C023",
  "props": {
    "sourceType": "text",
    "text": "DISSOLVE",
    "image": "",
    "fontFamily": "var(--vdk-font-family)",
    "fontSize": 112,
    "fontWeight": 800,
    "textColor": "var(--vdk-text)",
    "letterSpacing": 1,
    "lineHeight": 1.2,
    "x": 0.5,
    "y": 0.5,
    "width": 0.76,
    "height": 0.56,
    "mode": "dissolve",
    "particleStyle": "dust",
    "particleCount": 640,
    "minParticleSize": 1,
    "maxParticleSize": 5,
    "spread": 108,
    "particleSpeed": 1,
    "opacity": 1,
    "rotate": true,
    "rotationSpeed": 95,
    "scatter": 0.5,
    "gravity": 28,
    "wind": 12,
    "seed": "fixture-particles",
    "dissolveDirection": "right",
    "movementDirection": "custom",
    "movementAngle": -30,
    "colorMode": "original",
    "color": "#F2D57C",
    "palette": [
      "#F2D57C",
      "#F6A974",
      "#F9F3DE"
    ],
    "initialHoldMs": 650,
    "particleLifetimeMs": 780,
    "scatterHoldMs": 220,
    "assembleDurationMs": 1100,
    "durationMs": 1150,
    "delayMs": 0,
    "holdDurationMs": 500,
    "repeat": 0,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 22 · C025 · Animated Character Expression V2

실행 ID: `C025` · 유형: tissue · 설명: 표정과 움직임을 조합해 캐릭터의 감정을 표현합니다. 감정의 종류와 강도도 조절할 수 있습니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `name` | string; 길이 0…32 | `"Mina"` | `"Mina"` | 선택 | 명시 없음 | 이름 설정 | — | 패널 숨김 |
| `emotion` | string; 선택: `neutral`, `happy`, `sad`, `angry`, `surprised`, `embarrassed`, `tired`, `shy` | `"happy"` | `"happy"` | 선택 | 명시 없음 | 표정 설정 | — | 패널 편집 |
| `intensity` | number; 0…100 | `82` | `88` | 선택 | 명시 없음 | 강도 설정 | — | 패널 편집 |
| `bodyMotion` | string; 선택: `none`, `bounce`, `shake`, `sway` | `"bounce"` | `"bounce"` | 선택 | 명시 없음 | 동작 설정 | — | 패널 편집 |
| `skinColor` | string; — | `"#D4D4D4"` | `"#D4D4D4"` | 선택 | 명시 없음 | 피부색 설정 | — | 패널 편집 |
| `hairColor` | string; — | `"#262626"` | `"#262626"` | 선택 | 명시 없음 | 머리색 설정 | — | 패널 편집 |
| `shirtColor` | string; — | `"var(--vdk-secondary)"` | `"var(--vdk-secondary)"` | 선택 | 명시 없음 | 옷 색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C025",
  "props": {
    "name": "Mina",
    "emotion": "happy",
    "intensity": 88,
    "bodyMotion": "bounce",
    "skinColor": "#D4D4D4",
    "hairColor": "#262626",
    "shirtColor": "var(--vdk-secondary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 23 · C026 · Animated Thermometer

실행 ID: `C026` · 유형: tissue · 설명: 온도계의 액체가 목표 온도까지 차오릅니다. 눈금 옆에 단위가 표시되고 온도계 아래에 현재 값이 나타납니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `min` | number; — | `-20` | `-10` | 선택 | 데이터 단위 | 최솟값 설정 | — | 패널 편집 |
| `max` | number; — | `50` | `60` | 선택 | 데이터 단위 | 최댓값 설정 | — | 패널 편집 |
| `value` | number; — | `34` | `42` | 선택 | 데이터 단위 | Numeric value | — | 패널 편집 |
| `unit` | string; 길이 0…10 | `"°C"` | `"°C"` | 선택 | 명시 없음 | 단위 설정 | — | 패널 편집 |
| `ticks` | number; 2…20; 정수 | `8` | `8` | 선택 | 명시 없음 | 눈금 설정 | — | 패널 편집 |
| `fillColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 채우기색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C026",
  "props": {
    "min": -10,
    "max": 60,
    "value": 42,
    "unit": "°C",
    "ticks": 8,
    "fillColor": "var(--vdk-primary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 24 · C029 · Animated Choice Reveal

실행 ID: `C029` · 유형: tissue · 설명: 선택지를 먼저 보여 주고, 지정한 시간이 지나면 정답을 강조합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 2850ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `options` | object[]; 길이 2…12 | 예제 JSON 참조 (3개) | 예제 JSON 참조 (3개) | 필수 | 명시 없음 | 선택지 설정 | 2–12 options, each with unique id for answer | 패널 편집 |
| `options[].id` | string; — | — | `"a"` | 필수 | 명시 없음 | 레코드 식별자; 선택/참조에 사용 | — | 패널 편집의 하위 입력 |
| `options[].label` | string; 길이 0…32 | — | `"A"` | 필수 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `options[].content` | string; 길이 0…300 | — | `"Noise"` | 필수 | 명시 없음 | 내용 설정 | — | 패널 편집의 하위 입력 |
| `answer` | string; — | `"b"` | `"b"` | 선택 | 명시 없음 | 정답 설정 | must match an options[].id in website selector | 패널 편집 |
| `waitSeconds` | number; 0…30 | `3` | `1.5` | 선택 | 초 | Delay before answer reveal in seconds | runtime wait in seconds; gallery example 1.5 s; narration gating is external | 패널 편집 |
| `direction` | string; 선택: `up`, `down`, `left`, `right` | `"up"` | `"up"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `coverColor` | string; — | `"var(--vdk-secondary)"` | `"var(--vdk-secondary)"` | 선택 | 명시 없음 | 덮개색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `2400` | 선택 | ms (패널은 초) | One animation cycle length | website sets waitSeconds×1000 + 900ms reveal; 450ms result hold is preview UI only | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `waitSeconds` 대기 + `durationMs-waitSeconds×1000` 공개 모션; 미리보기 완료 유지 450ms. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 홈페이지는 대기값 변경 시 durationMs=waitSeconds×1000+900으로 갱신하고 결과를 450ms 더 보여 준다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C029",
  "props": {
    "options": [
      {
        "id": "a",
        "label": "A",
        "content": "Noise"
      },
      {
        "id": "b",
        "label": "B",
        "content": "Signal"
      },
      {
        "id": "c",
        "label": "C",
        "content": "Echo"
      }
    ],
    "answer": "b",
    "waitSeconds": 1.5,
    "direction": "up",
    "coverColor": "var(--vdk-secondary)",
    "durationMs": 2400,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 25 · C030 · Animated Data Table Reveal

실행 ID: `C030` · 유형: tissue · 설명: 표의 데이터를 행·열·셀 단위로 순차 공개하고 원하는 셀을 강조합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `headers` | string[]; 길이 1…제한 없음 | `["LEVEL","ACCESS","STATUS"]` | `["LEVEL","ACCESS","STATUS"]` | 필수 | 명시 없음 | 표 제목 설정 | column order; website table editor allows up to 8 | 패널 편집 |
| `rows` | string[][]; 길이 1…제한 없음 | `[["01","Basic","Open"],["02","Plus","Review"],["03","Pro","Ready"]]` | `[["01","Basic","Open"],["02","Plus","Review"],["03","Pro","Ready"]]` | 필수 | 명시 없음 | 행 설정 | row/cell data; website table editor allows up to 8 rows | 패널 편집 |
| `revealBy` | string; 선택: `row`, `column`, `cell` | `"row"` | `"row"` | 선택 | 명시 없음 | 표시 단위 설정 | — | 패널 편집 |
| `highlightCells` | string[]; 길이 0…제한 없음 | `["2:2"]` | `["2:2"]` | 필수 | 명시 없음 | 강조 셀 설정 | row:column zero based references; website star button edits | 패널 편집 |
| `color` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 홈페이지는 별도 표 편집기에서 행/열/강조 셀을 조정한다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C030",
  "props": {
    "headers": [
      "LEVEL",
      "ACCESS",
      "STATUS"
    ],
    "rows": [
      [
        "01",
        "Basic",
        "Open"
      ],
      [
        "02",
        "Plus",
        "Review"
      ],
      [
        "03",
        "Pro",
        "Ready"
      ]
    ],
    "revealBy": "row",
    "highlightCells": [
      "2:2"
    ],
    "color": "var(--vdk-accent)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 26 · C031 · Animated Stamp Effect

실행 ID: `C031` · 유형: cell · 설명: 지정한 위치에 도장이 찍히며 문구가 나타납니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text` | string; 길이 0…24 | `"APPROVED"` | `"VERIFIED"` | 필수 | 명시 없음 | Plain text content | — | 패널 편집 |
| `shape` | string; 선택: `circle`, `rectangle`, `oval` | `"oval"` | `"oval"` | 선택 | 명시 없음 | 모양 설정 | — | 패널 편집 |
| `inkColor` | string; — | `"var(--vdk-text)"` | `"var(--vdk-text)"` | 선택 | 명시 없음 | 잉크색 설정 | — | 패널 편집 |
| `angleDeg` | number; -45…45 | `-9` | `-8` | 선택 | ° | Angle in degrees | — | 패널 편집 |
| `position` | [x,y] 또는 좌표 배열; — | `[0.5,0.5]` | `[0.5,0.5]` | 선택 | [0,1] 좌표 | Normalized [x,y] position | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C031",
  "props": {
    "text": "VERIFIED",
    "shape": "oval",
    "inkColor": "var(--vdk-text)",
    "angleDeg": -8,
    "position": [
      0.5,
      0.5
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 27 · C032 · Animated Scroll Unfold

실행 ID: `C032` · 유형: tissue · 설명: 두루마리를 가로나 세로로 펼쳐 안쪽 이미지나 문구를 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sourceType` | string; 선택: `image`, `text` | `"image"` | `"image"` | 선택 | 명시 없음 | 원본 유형 설정 | text versus image selects corresponding fields | 패널 편집 |
| `image` | string; — | `""` | `"/assets/terrain-mono.svg"` | 선택 | 명시 없음 | Image source URL or data URL | — | 조건부 (sourceType≠text) |
| `text` | string; 길이 0…160 | `"Your message here"` | `"Your message here"` | 선택 | 명시 없음 | Plain text content | — | 조건부 (sourceType=text) |
| `orientation` | string; 선택: `horizontal`, `vertical` | `"horizontal"` | `"horizontal"` | 선택 | 명시 없음 | 방향 설정 | — | 패널 편집 |
| `paperColor` | string; — | `"#F5F5F5"` | `"#F5F5F5"` | 선택 | 명시 없음 | 종이색 설정 | — | 패널 편집 |
| `inkColor` | string; — | `"#111111"` | `"#111111"` | 선택 | 명시 없음 | 잉크색 설정 | — | 조건부 (sourceType=text) |
| `rollerColor` | string; — | `"#737373"` | `"#737373"` | 선택 | 명시 없음 | 롤러색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C032",
  "props": {
    "sourceType": "image",
    "image": "/assets/terrain-mono.svg",
    "text": "Your message here",
    "orientation": "horizontal",
    "paperColor": "#F5F5F5",
    "inkColor": "#111111",
    "rollerColor": "#737373",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 28 · C033 · Animated Selective Opacity

실행 ID: `C033` · 유형: animation · 설명: 선택한 항목의 불투명도를 낮춰 나머지 항목이 더 잘 보이도록 합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `items` | object[]; 길이 1…제한 없음 | 예제 JSON 참조 (3개) | 예제 JSON 참조 (3개) | 필수 | 명시 없음 | Ordered record list | — | 패널 편집 |
| `items[].id` | string; — | — | `"a"` | 필수 | 명시 없음 | 레코드 식별자; 선택/참조에 사용 | — | 패널 편집의 하위 입력 |
| `items[].label` | string; 길이 0…32 | — | `"Primary"` | 필수 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `items[].icon` | string; — | — | `"●"` | 선택 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집의 하위 입력 |
| `items[].image` | string; — | — | — | 선택 | 명시 없음 | Image source URL or data URL | — | 패널 편집의 하위 입력 |
| `targets` | string[]; 길이 0…제한 없음 | `["b"]` | `["b"]` | 필수 | 명시 없음 | 흐리게 할 항목 설정 | IDs from items; website checkboxes follow current items | 패널 편집 |
| `saturation` | number; 0…1 | — | — | 선택 | 명시 없음 | 채도 설정 | — | 초기 패널 미표시; API 입력 가능 |
| `brightness` | number; 0…2 | — | — | 선택 | 명시 없음 | 밝기 설정 | — | 초기 패널 미표시; API 입력 가능 |
| `opacity` | number; 0…1 | `0.48` | `0.48` | 선택 | 0–1 (패널 %) | Opacity fraction | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C033",
  "props": {
    "items": [
      {
        "id": "a",
        "label": "Primary",
        "icon": "●"
      },
      {
        "id": "b",
        "label": "Excluded",
        "icon": "◆"
      },
      {
        "id": "c",
        "label": "Control",
        "icon": "▲"
      }
    ],
    "targets": [
      "b"
    ],
    "opacity": 0.48,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 29 · C034 · Animated Object Transfer

실행 ID: `C034` · 유형: animation · 설명: 항목이 한 그룹에서 다른 그룹으로 직선이나 곡선을 따라 이동합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `groups` | string[]; 길이 2…제한 없음 | `["TEAM A","TEAM B"]` | `["COLLECT","ANALYZE","PUBLISH"]` | 필수 | 명시 없음 | 그룹 설정 | fromGroup/toGroup index into groups; website displays 1 based | 패널 편집 |
| `item` | string; 길이 0…32 | `"MEMBER"` | `"SAMPLE"` | 필수 | 명시 없음 | 항목 설정 | — | 패널 편집 |
| `fromGroup` | number; 0…9; 정수 | `0` | `0` | 선택 | 명시 없음 | 시작 그룹 설정 | runtime zero based; website displays 1 based | 패널 편집 |
| `toGroup` | number; 0…9; 정수 | `1` | `2` | 선택 | 명시 없음 | 도착 그룹 설정 | runtime zero based; website displays 1 based | 패널 편집 |
| `path` | string; 선택: `line`, `arc` | `"arc"` | `"arc"` | 선택 | 명시 없음 | 경로 설정 | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C034",
  "props": {
    "groups": [
      "COLLECT",
      "ANALYZE",
      "PUBLISH"
    ],
    "item": "SAMPLE",
    "fromGroup": 0,
    "toGroup": 2,
    "path": "arc",
    "color": "var(--vdk-accent)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 30 · C035 · Animated Staircase Progression

실행 ID: `C035` · 유형: tissue · 설명: 항목을 계단으로 배치하고 현재 단계까지 이동하는 모션으로 진행 상황을 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `steps` | string[]; 길이 2…제한 없음 | `["START","LEVEL 1","LEVEL 2","MASTER"]` | `["START","LEARN","PRACTICE","MASTER"]` | 필수 | 명시 없음 | 단계 설정 | currentStep index into steps | 패널 편집 |
| `icon` | string; — | `"star"` | `"star"` | 선택 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집 |
| `direction` | string; 선택: `up`, `down` | `"up"` | `"up"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 숨김 |
| `jump` | number; 0…80 | `34` | `34` | 선택 | 명시 없음 | 점프 높이 설정 | — | 패널 숨김 |
| `currentStep` | number; 0…20; 정수 | `3` | `3` | 선택 | 명시 없음 | 현재 단계 설정 | runtime zero based; website displays 1 based | 패널 편집 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C035",
  "props": {
    "steps": [
      "START",
      "LEARN",
      "PRACTICE",
      "MASTER"
    ],
    "icon": "star",
    "direction": "up",
    "jump": 34,
    "currentStep": 3,
    "color": "var(--vdk-primary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 31 · C036 · Animated Calendar Marking

실행 ID: `C036` · 유형: tissue · 설명: 월간 달력에서 지정한 기간과 강조 날짜를 차례로 표시합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `year` | number; 1970…2200; 정수 | `2026` | `2026` | 선택 | 명시 없음 | 연도 설정 | — | 패널 편집 |
| `month` | number; 1…12; 정수 | `12` | `12` | 선택 | 명시 없음 | 월 설정 | — | 패널 편집 |
| `startDay` | number; 1…31; 정수 | `3` | `4` | 선택 | 명시 없음 | 시작일 설정 | — | 패널 편집 |
| `endDay` | number; 1…31; 정수 | `12` | `14` | 선택 | 명시 없음 | 종료일 설정 | — | 패널 편집 |
| `highlights` | number[]; — | `[7,12]` | `[7,14]` | 필수 | 명시 없음 | 강조일 설정 | — | 패널 편집 |
| `markStyle` | string; 선택: `fill`, `check`, `x` | `"check"` | `"check"` | 선택 | 명시 없음 | 표시 형식 설정 | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C036",
  "props": {
    "year": 2026,
    "month": 12,
    "startDay": 4,
    "endDay": 14,
    "highlights": [
      7,
      14
    ],
    "markStyle": "check",
    "color": "var(--vdk-accent)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 32 · C037 · Animated Segmented Indicator

실행 ID: `C037` · 유형: tissue · 설명: 값에 맞춰 게이지의 칸이 차오르고, 현재 수치가 아래에 표시됩니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `count` | number; 2…80; 정수 | `24` | `24` | 선택 | 명시 없음 | 개수 설정 | — | 패널 편집 |
| `value` | number; — | `68` | `72` | 선택 | 데이터 단위 | Numeric value | — | 패널 편집 |
| `min` | number; — | `0` | `0` | 선택 | 데이터 단위 | 최솟값 설정 | must be less than max | 패널 편집 |
| `max` | number; — | `100` | `100` | 선택 | 데이터 단위 | 최댓값 설정 | must exceed min | 패널 편집 |
| `threshold` | number; — | `60` | `60` | 선택 | 데이터 단위 | 기준값 설정 | position is (threshold-min)/(max-min), not fixed midpoint | 패널 편집 |
| `thresholdText` | string; 길이 0…24 | `"THRESHOLD"` | `"기준값"` | 선택 | 명시 없음 | 기준선 텍스트 설정 | label at threshold; website supplies localized default | 패널 편집 |
| `activeColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 활성색 설정 | — | 패널 편집 |
| `warningColor` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | 경고색 설정 | — | 패널 숨김 |
| `inactiveColor` | string; — | `"var(--vdk-secondary)"` | `"var(--vdk-secondary)"` | 선택 | 명시 없음 | 비활성색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 홈페이지는 warningColor를 숨기고 thresholdText에 한국어 기본을 주입한다. 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C037",
  "props": {
    "count": 24,
    "value": 72,
    "min": 0,
    "max": 100,
    "threshold": 60,
    "thresholdText": "기준값",
    "activeColor": "var(--vdk-primary)",
    "warningColor": "var(--vdk-accent)",
    "inactiveColor": "var(--vdk-secondary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 33 · C038 · Animated Door Reveal

실행 ID: `C038` · 유형: tissue · 설명: 두 문짝이 열리며 뒤에 놓인 텍스트나 이미지가 나타납니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `content` | string; 길이 0…300 | `"A new scene is waiting inside."` | `"The next opportunity is open."` | 선택 | 명시 없음 | 내용 설정 | — | 패널 편집 |
| `image` | string; — | `""` | `""` | 선택 | 명시 없음 | Image source URL or data URL | — | 패널 편집 |
| `panels` | number; 1…2; 정수 | — | — | 선택 | 명시 없음 | 패널 수 설정 | — | 초기 패널 미표시; API 입력 가능 |
| `direction` | string; 선택: `horizontal`, `vertical` | `"horizontal"` | `"horizontal"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `doorColor` | string; — | `"var(--vdk-secondary)"` | `"var(--vdk-secondary)"` | 선택 | 명시 없음 | 문 색 설정 | — | 패널 편집 |
| `interiorColor` | string; — | `"var(--vdk-background)"` | `"var(--vdk-background)"` | 선택 | 명시 없음 | 문 안쪽 배경색 설정 | — | 패널 편집 |
| `lightColor` | string; — | — | — | 선택 | 명시 없음 | 빛 색 설정 | — | 패널 숨김 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C038",
  "props": {
    "content": "The next opportunity is open.",
    "image": "",
    "direction": "horizontal",
    "doorColor": "var(--vdk-secondary)",
    "interiorColor": "var(--vdk-background)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 34 · C039 · Animated Benefit Checklist

실행 ID: `C039` · 유형: tissue · 설명: 목록을 순서대로 보여 주며 각 항목에 통과·실패·대기 상태를 표시합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `items` | object[]; 길이 1…제한 없음 | 예제 JSON 참조 (3개) | 예제 JSON 참조 (3개) | 필수 | 명시 없음 | Ordered record list | — | 패널 편집 |
| `items[].text` | string; 길이 0…72 | — | `"Priority access"` | 필수 | 명시 없음 | Plain text content | — | 패널 편집의 하위 입력 |
| `items[].status` | string; 선택: `pass`, `fail`, `pending` | — | `"pass"` | 선택 | 명시 없음 | 상태 설정 | — | 패널 편집의 하위 입력 |
| `items[].icon` | string; — | — | `"◆"` | 선택 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집의 하위 입력 |
| `accentColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 강조색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C039",
  "props": {
    "items": [
      {
        "text": "Priority access",
        "status": "pass",
        "icon": "◆"
      },
      {
        "text": "Flexible hours",
        "status": "pass",
        "icon": "◐"
      },
      {
        "text": "Final review",
        "status": "pending",
        "icon": "□"
      }
    ],
    "accentColor": "var(--vdk-primary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 35 · C040 · Animated Clock Movement

실행 ID: `C040` · 유형: tissue · 설명: 시곗바늘이 지정한 시작 시각에서 종료 시각까지 움직여 시간의 흐름을 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `startMinutes` | number; 0…1439 | `540` | `540` | 선택 | 명시 없음 | 시작(분) 설정 | — | 패널 편집 |
| `endMinutes` | number; 0…1439 | `1020` | `1020` | 선택 | 명시 없음 | 종료(분) 설정 | — | 패널 편집 |
| `showSeconds` | boolean; — | `true` | `true` | 선택 | 명시 없음 | 초 표시 설정 | — | 패널 편집 |
| `direction` | string; 선택: `forward`, `reverse` | `"forward"` | `"forward"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C040",
  "props": {
    "startMinutes": 540,
    "endMinutes": 1020,
    "showSeconds": true,
    "direction": "forward",
    "color": "var(--vdk-primary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 36 · C042 · Animated Badge Promotion

실행 ID: `C042` · 유형: tissue · 설명: 시작 등급에서 목표 등급으로 배지가 바뀌며 승급을 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `levels` | object[]; 길이 1…제한 없음 | 예제 JSON 참조 (4개) | 예제 JSON 참조 (4개) | 필수 | 명시 없음 | 등급 설정 | fromIndex/toIndex index into levels | 패널 편집 |
| `levels[].label` | string; 길이 0…32 | — | `"BRONZE"` | 필수 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `levels[].icon` | string; — | — | `"Ⅰ"` | 필수 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집의 하위 입력 |
| `levels[].color` | string; — | — | `"#525252"` | 필수 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집의 하위 입력 |
| `fromIndex` | number; 0…20; 정수 | `0` | `0` | 선택 | 명시 없음 | 시작 번호 설정 | runtime zero based; website displays 1 based | 패널 편집 |
| `toIndex` | number; 0…20; 정수 | `3` | `3` | 선택 | 명시 없음 | 종료 번호 설정 | runtime zero based; website displays 1 based | 패널 편집 |
| `glow` | number; 0…60 | `0` | `0` | 선택 | 명시 없음 | 빛 효과 설정 | — | 패널 숨김 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C042",
  "props": {
    "levels": [
      {
        "label": "BRONZE",
        "icon": "Ⅰ",
        "color": "#525252"
      },
      {
        "label": "SILVER",
        "icon": "Ⅱ",
        "color": "#737373"
      },
      {
        "label": "GOLD",
        "icon": "Ⅲ",
        "color": "#A3A3A3"
      },
      {
        "label": "STAR",
        "icon": "★",
        "color": "#D4D4D4"
      }
    ],
    "fromIndex": 0,
    "toIndex": 3,
    "glow": 0,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 37 · C043 · Animated Profile Card

실행 ID: `C043` · 유형: tissue · 설명: 인물 이미지와 이름, 역할, 소개를 프로필 카드로 배치해 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `image` | string; — | `""` | `"/assets/atlas-portrait.svg"` | 선택 | 명시 없음 | Image source URL or data URL | — | 패널 편집 |
| `name` | string; 길이 0…32 | `"Alex Kim"` | `"Alex Kim"` | 필수 | 명시 없음 | 이름 설정 | — | 패널 편집 |
| `role` | string; 길이 0…48 | `"Creative Director"` | `"Creative Director"` | 선택 | 명시 없음 | 역할 설정 | — | 패널 편집 |
| `description` | string; 길이 0…240 | `"Stories, systems, and motion design."` | `"Stories, systems, and motion design."` | 선택 | 명시 없음 | 설명 설정 | — | 패널 편집 |
| `layout` | string; 선택: `left`, `right`, `stack` | `"left"` | `"left"` | 선택 | 명시 없음 | 배치 설정 | — | 패널 편집 |
| `accentColor` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 강조색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C043",
  "props": {
    "image": "/assets/atlas-portrait.svg",
    "name": "Alex Kim",
    "role": "Creative Director",
    "description": "Stories, systems, and motion design.",
    "layout": "left",
    "accentColor": "var(--vdk-primary)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 38 · C044 · Animated Card Grid

실행 ID: `C044` · 유형: tissue · 설명: 여러 카드를 지정한 열 수로 배치하고 제목·본문·아이콘이 있는 카드를 순서대로 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `items` | object[]; 길이 1…제한 없음 | 예제 JSON 참조 (4개) | 예제 JSON 참조 (4개) | 필수 | 명시 없음 | Ordered record list | — | 패널 편집 |
| `items[].title` | string; 길이 0…56 | — | `"Type"` | 필수 | 명시 없음 | 제목 설정 | — | 패널 편집의 하위 입력 |
| `items[].text` | string; 길이 0…120 | — | `"Readable hierarchy"` | 선택 | 명시 없음 | Plain text content | — | 패널 편집의 하위 입력 |
| `items[].icon` | string; — | — | `"Aa"` | 선택 | 명시 없음 | Icon name, glyph, or supported SVG data URL | — | 패널 편집의 하위 입력 |
| `items[].color` | string; — | — | `"var(--vdk-primary)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집의 하위 입력 |
| `columns` | number; 1…6; 정수 | `2` | `2` | 선택 | 명시 없음 | 열 수 설정 | — | 패널 편집 |
| `gap` | number; 0…48 | `14` | `14` | 선택 | px | 간격 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C044",
  "props": {
    "items": [
      {
        "title": "Type",
        "text": "Readable hierarchy",
        "icon": "Aa",
        "color": "var(--vdk-primary)"
      },
      {
        "title": "Color",
        "text": "Clear meaning",
        "icon": "●",
        "color": "var(--vdk-primary)"
      },
      {
        "title": "Motion",
        "text": "Guided attention",
        "icon": "↗",
        "color": "var(--vdk-primary)"
      },
      {
        "title": "Data",
        "text": "Useful evidence",
        "icon": "◆",
        "color": "var(--vdk-primary)"
      }
    ],
    "columns": 2,
    "gap": 14,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 39 · C046 · Animated Quote Layout

실행 ID: `C046` · 유형: tissue · 설명: 인용문과 화자 및 출처를 함께 보여 줍니다. 인용부호 스타일과 정렬을 조절할 수 있습니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `quote` | string; 길이 0…260 | `"Good design makes a complex idea feel clear."` | `"Good design makes a complex idea feel clear."` | 필수 | 명시 없음 | 인용문 설정 | — | 패널 편집 |
| `attribution` | string; 길이 0…48 | `"Design principle"` | `"Design principle"` | 선택 | 명시 없음 | 인용자 설정 | — | 패널 편집 |
| `source` | string; 길이 0…90 | `"Video Design Kit"` | `"Video Design Kit"` | 선택 | 명시 없음 | Attribution or source caption | — | 패널 편집 |
| `markStyle` | string; 선택: `curly`, `line`, `minimal` | `"curly"` | `"curly"` | 선택 | 명시 없음 | 표시 형식 설정 | — | 패널 편집 |
| `align` | string; 선택: `left`, `center`, `right` | `"left"` | `"left"` | 선택 | 명시 없음 | 정렬 설정 | — | 패널 편집 |
| `color` | string; — | `"var(--vdk-accent)"` | `"var(--vdk-accent)"` | 선택 | 명시 없음 | Color input or theme CSS variable | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C046",
  "props": {
    "quote": "Good design makes a complex idea feel clear.",
    "attribution": "Design principle",
    "source": "Video Design Kit",
    "markStyle": "curly",
    "align": "left",
    "color": "var(--vdk-accent)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 40 · C047 · Animated Map Region Highlight

실행 ID: `C047` · 유형: animation · 설명: 지도에 정의된 지역 중 선택한 영역을 강조해 위치와 범위를 보여 줍니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `regions` | object[]; 길이 1…제한 없음 | 예제 JSON 참조 (3개) | 예제 JSON 참조 (3개) | 필수 | 명시 없음 | 지역 설정 | highlightIds references regions[].id | 패널 편집 |
| `regions[].id` | string; — | — | `"west"` | 필수 | 명시 없음 | 레코드 식별자; 선택/참조에 사용 | — | 패널 편집의 하위 입력 |
| `regions[].label` | string; 길이 0…32 | — | `"West"` | 선택 | 명시 없음 | 레코드 표시 이름 | — | 패널 편집의 하위 입력 |
| `regions[].points` | array[]; 길이 3…제한 없음 | — | 예제 JSON 참조 (16개) | 필수 | 명시 없음 | 다각형 좌표 목록 | — | 패널 편집의 하위 입력 |
| `highlightIds` | string[]; 길이 0…제한 없음 | `["central"]` | `["central"]` | 필수 | 명시 없음 | 강조 지역 설정 | website checkbox list follows regions IDs | 패널 편집 |
| `fill` | string; — | `"var(--vdk-primary)"` | `"var(--vdk-primary)"` | 선택 | 명시 없음 | 채우기 설정 | — | 패널 편집 |
| `stroke` | string; — | `"var(--vdk-text)"` | `"var(--vdk-text)"` | 선택 | 명시 없음 | 선 색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C047",
  "props": {
    "regions": [
      {
        "id": "west",
        "label": "West",
        "points": [
          [
            0.21,
            0.23
          ],
          [
            0.28,
            0.15
          ],
          [
            0.36,
            0.19
          ],
          [
            0.33,
            0.32
          ],
          [
            0.4,
            0.42
          ],
          [
            0.36,
            0.56
          ],
          [
            0.39,
            0.68
          ],
          [
            0.31,
            0.76
          ],
          [
            0.23,
            0.72
          ],
          [
            0.22,
            0.64
          ],
          [
            0.13,
            0.61
          ],
          [
            0.16,
            0.53
          ],
          [
            0.09,
            0.48
          ],
          [
            0.13,
            0.42
          ],
          [
            0.11,
            0.33
          ],
          [
            0.18,
            0.34
          ]
        ]
      },
      {
        "id": "central",
        "label": "Central",
        "points": [
          [
            0.36,
            0.19
          ],
          [
            0.44,
            0.13
          ],
          [
            0.51,
            0.17
          ],
          [
            0.58,
            0.14
          ],
          [
            0.64,
            0.22
          ],
          [
            0.61,
            0.33
          ],
          [
            0.66,
            0.45
          ],
          [
            0.61,
            0.56
          ],
          [
            0.65,
            0.68
          ],
          [
            0.56,
            0.72
          ],
          [
            0.5,
            0.83
          ],
          [
            0.43,
            0.79
          ],
          [
            0.39,
            0.68
          ],
          [
            0.36,
            0.56
          ],
          [
            0.4,
            0.42
          ],
          [
            0.33,
            0.32
          ]
        ]
      },
      {
        "id": "east",
        "label": "East",
        "points": [
          [
            0.64,
            0.22
          ],
          [
            0.72,
            0.19
          ],
          [
            0.77,
            0.26
          ],
          [
            0.85,
            0.24
          ],
          [
            0.91,
            0.33
          ],
          [
            0.87,
            0.41
          ],
          [
            0.93,
            0.47
          ],
          [
            0.87,
            0.53
          ],
          [
            0.88,
            0.59
          ],
          [
            0.81,
            0.62
          ],
          [
            0.78,
            0.71
          ],
          [
            0.71,
            0.76
          ],
          [
            0.65,
            0.68
          ],
          [
            0.61,
            0.56
          ],
          [
            0.66,
            0.45
          ],
          [
            0.61,
            0.33
          ]
        ]
      }
    ],
    "highlightIds": [
      "central"
    ],
    "fill": "var(--vdk-primary)",
    "stroke": "var(--vdk-text)",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 41 · C049 · Before & After Comparison

실행 ID: `C049` · 유형: tissue · 설명: 두 이미지를 나란히 겹쳐 놓고 경계를 움직여 전후 차이를 비교합니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `beforeImage` | string; — | `""` | `"/assets/watershed-before.svg"` | 선택 | 명시 없음 | 이전 이미지 설정 | — | 패널 편집 |
| `afterImage` | string; — | `""` | `"/assets/watershed-after.svg"` | 선택 | 명시 없음 | 이후 이미지 설정 | — | 패널 편집 |
| `beforeLabel` | string; 길이 0…24 | — | — | 선택 | 명시 없음 | 이전 라벨 설정 | — | 초기 패널 미표시; API 입력 가능 |
| `afterLabel` | string; 길이 0…24 | — | — | 선택 | 명시 없음 | 이후 라벨 설정 | — | 초기 패널 미표시; API 입력 가능 |
| `direction` | string; 선택: `horizontal`, `vertical` | `"horizontal"` | `"horizontal"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `startRatio` | number; 0…1 | `0` | `0` | 선택 | 비율 | 시작 비율 설정 | initial comparison location | 패널 편집 |
| `ratio` | number; 0…1 | — | — | 선택 | 비율 | Fraction in [0,1] | final comparison location | 초기 패널 미표시; API 입력 가능 |
| `handleColor` | string; — | `"#ffffff"` | `"#ffffff"` | 선택 | 명시 없음 | 손잡이색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C049",
  "props": {
    "beforeImage": "/assets/watershed-before.svg",
    "afterImage": "/assets/watershed-after.svg",
    "direction": "horizontal",
    "startRatio": 0,
    "handleColor": "#ffffff",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 42 · C050 · Animated Paper Tear Transition

실행 ID: `C050` · 유형: transition · 설명: 종이가 찢어지는 경계가 선택한 방향으로 이동하며 다음 장면을 드러냅니다. · 기본 표면: 테마 배경 · 홈페이지 미리보기 길이: 900ms (카탈로그 기본 모션 900ms).

| 실제 입력 속성 | 타입·범위·선택 옵션 | 런타임 기본 | 갤러리 값/예시 | 필수 | 단위 | 실제 역할 | 의존 관계 | 홈페이지 우측 패널 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fromText` | string; 길이 0…60 | `"CHAPTER 01"` | `"ARCHIVE"` | 선택 | 명시 없음 | 시작 문구 설정 | — | 패널 편집 |
| `toText` | string; 길이 0…60 | `"CHAPTER 02"` | `"THE NEXT CHAPTER"` | 선택 | 명시 없음 | 종료 문구 설정 | — | 패널 편집 |
| `fromImage` | string; — | `""` | `""` | 선택 | 명시 없음 | 시작 이미지 설정 | — | 패널 편집 |
| `toImage` | string; — | `""` | `""` | 선택 | 명시 없음 | 종료 이미지 설정 | — | 패널 편집 |
| `direction` | string; 선택: `left`, `right`, `up`, `down` | `"right"` | `"right"` | 선택 | 명시 없음 | Direction selected from the listed enum | — | 패널 편집 |
| `edgeAmplitude` | number; 1…20 | `7` | `7` | 선택 | 명시 없음 | 가장자리 진폭 설정 | — | 패널 편집 |
| `seed` | string; — | `"paper-tear"` | `"fixture-tear"` | 선택 | 명시 없음 | Deterministic random seed | — | 패널 편집 |
| `shadow` | number; 0…40 | `18` | `18` | 선택 | 명시 없음 | 그림자 설정 | — | 패널 편집 |
| `paperColor` | string; — | `"#F5F5F5"` | `"#F5F5F5"` | 선택 | 명시 없음 | 종이색 설정 | — | 패널 편집 |
| `durationMs` | number; 0…+∞ | — | `900` | 선택 | ms (패널은 초) | One animation cycle length | durationMs=0 즉시 완료; theme.animationDuration 폴백 | 패널 편집 |
| `delayMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Delay before motion begins | — | 초기 패널 미표시; API 입력 가능 |
| `holdDurationMs` | number; 0…+∞ | — | — | 선택 | ms (패널은 초) | Hold after each cycle | — | 초기 패널 미표시; API 입력 가능 |
| `repeat` | number; 0…+∞; 정수 | — | — | 선택 | 명시 없음 | Additional repeat cycles | holdDurationMs와 함께 각 사이클에 적용 | 초기 패널 미표시; API 입력 가능 |
| `speed` | number; 0.01…+∞ | — | — | 선택 | 명시 없음 | Runtime time multiplier | — | 초기 패널 미표시; API 입력 가능 |
| `easing` | string; 선택: `linear`, `easeIn`, `easeOut`, `easeInOut` | — | `"easeOut"` | 선택 | 명시 없음 | Progress curve | theme.animationEasing 폴백 | 패널 편집 |

**시간 제어:** `renderAt(timeMs)`로 스키마의 시간 옵션을 절대 시간에 적용. 홈페이지는 시간 슬라이더와 재생/정지/루프/속도를 제공한다.

**홈페이지와 런타임 차이:** 표의 패널 열을 참고한다. 런타임 스키마에 없는 홈페이지 배경·파일 업로드·루프는 props 속성이 아니다.

**실행 가능한 JSON 입력 예시:**

```json
{
  "id": "C050",
  "props": {
    "fromText": "ARCHIVE",
    "toText": "THE NEXT CHAPTER",
    "fromImage": "",
    "toImage": "",
    "direction": "right",
    "edgeAmplitude": 7,
    "seed": "fixture-tear",
    "shadow": 18,
    "paperColor": "#F5F5F5",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 홈페이지 브라우저 테스트의 테마 배경색 실패 분석

- 선택 브라우저 스크립트 `frontend/scripts/test-design-kit.cjs`의 배경색 단언(86행)은 색상 변경 후 `.vdk` 요소의 `getComputedStyle(...).backgroundColor`가 `rgb(204, 34, 68)`이기를 기대한다. 실제 C001 화면에서 `.vdk`는 `rgba(0, 0, 0, 0)`이고, 부모 미리보기 보드가 `rgb(204, 34, 68)`이다. `.vdk`의 `--vdk-background` 토큰은 `#111111`로 남아 있다.
- 원인은 회사 `DesignKitPreview.tsx`의 기존 미커밋 `paintPreviewBackdrop()`이 사용자 선택 배경을 보드의 `style.backgroundColor`에 적용하는 구조와, 테스트가 `.vdk`를 검사하는 위치의 불일치다. 이번 5개 컴포넌트 작업에서 추가한 C029 `previewLength` 분기와 무관하며 C001에서도 재현된다. **이번 5개 수정으로 발생한 회귀는 아니다.** 다만 회사의 기존 미커밋 UI 변경과 현재 선택 브라우저 테스트 사이의 불일치이며, 과거 어느 시점에 처음 생겼는지는 커밋 전 미커밋 이력만으로 확정할 수 없다. 테스트 조건과 소스는 이 분석을 위해 수정하지 않았다.

