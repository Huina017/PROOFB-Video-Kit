# 영상 제작용 컴포넌트 참고서

공개 갤러리 순서대로 64종을 정리했다. **원본 ID**는 카탈로그의 `id`이며, **실행 ID**는 `createComponent()`에 전달하는 `executionId`다. 공개 목록에 없는 `C056`, `C058`은 내부 런타임에 남아 있다.

- 공개 순서와 예시 [카탈로그](src/registry/catalog.json), 입력 계약과 기본값 [API 레지스트리](src/registry/api.json)
- 실행과 갱신 [런타임 진입점](src/index.js), [인스턴스·입력 검증](src/core/instance.js), [스키마](src/core/schema.js), [글자 수 제한](src/core/text-limits.js)
- [갤러리 타이밍 어댑터](src/gallery-preview.js), [재생 진행률 계산](src/animations/timing.js), [테마](src/themes/index.js), [공통 스타일](src/style.css)

## 실행과 조합

1. 원본 루트에서 `npm start`로 브라우저 환경을 연다. 제작 코드에서는 `/src/index.js`의 `createComponent`를 가져오고 `/src/style.css`를 로드한다. 각 예시 JSON을 파싱해 그대로 생성 함수에 전달한다.
2. 반환된 `element`를 장면에 배치한다. 레이어 순서와 시작 시간을 장면 코드에서 정하고 `renderAt(밀리초)`로 프레임을 구성한다. `update({props, theme})`는 값을 갱신한다. `play()`, `pause()`, `reset()`, `destroy()`를 지원한다.
3. 이미지 래퍼나 입자 표면에 `ready`가 있으면 기다린다. SVG 이미지 요소도 이미지 디코딩을 확인한다. 폰트 준비 후 실제 해상도에서 작은 글자, 이미지 잘림, 첫 프레임과 마지막 프레임을 확인한다.
4. 정답·반전 공개는 실제 공개 발화에 맞춘다. 공개 전에는 해당 컴포넌트의 로컬 시간만 안전한 프레임에 두고 다른 레이어와 음성은 진행시킨다. 공개 전·직전·중간·완료를 실제 출력으로 확인한다.

### 입력 표 읽는 법

- **필수**는 스키마의 `required`다. 필수여도 기본값이 제공되면 호출에서 해당 키를 생략할 수 있다. **—**는 별도 기본값이나 범위가 선언되지 않았음을 뜻한다. 범위가 없는 숫자도 유한수여야 한다.
- 배열 원소 경로는 `items[].label`처럼 쓴다. 항목 목록 기본값은 배열 행에 표시한다. 원소를 새로 넣을 때 그 행의 필수 속성을 지정한다. 글자 상한은 런타임의 문자소 기준이다. 구현상 조건과 스키마에 있지만 적용되지 않는 입력은 조합 주의에 표시했다.
- JSON 예시는 원본 자산 경로를 사용한다. 갤러리 기준 `durationMs`와 이징을 명시했으며, 이 값과 스키마 기본값은 구분해서 읽는다. 뷰포트 예시의 단위는 픽셀이다.

### 색상·이미지

- 모든 인스턴스에서 `theme`에 `modern`, `editorial`, `minimal`, `educational` 중 하나를 쓰거나 객체를 넣을 수 있다. 적용 순서는 공통값 → 프리셋 → `theme.components[실행 ID]` → `theme.tokens`다. 예를 들어 `{"preset":"minimal","tokens":{"accent":"#111111","background":"#f5f5f5"}}`를 사용한다.
- 개별 색상 입력이 있는 경우 CSS 색상 또는 해당 렌더러가 읽는 `var(--vdk-accent)` 같은 테마 토큰을 사용한다. 내장 도형의 고정색·이미지 원색은 테마 변경으로 일괄 치환되지 않는다. `backgroundImage`는 테마 CSS 변수에 전달되며 모든 루트에 공통 배경 이미지가 깔리는 동작은 아니다.
- 이미지 입력은 브라우저가 읽을 수 있는 URL 또는 데이터 URL을 쓴다. SVG는 이미지로 로드한다. 아이콘 전용 입력에서는 `/assets/…svg` 또는 `data:image/svg+xml,…` 형식을 사용한다. 지원되는 아이콘의 단색 틴트는 SVG 참조 끝에 `#vdk-icon-color=RRGGBB`를 붙인다. SVG 마크업을 HTML에 직접 삽입하거나 파일 선택 UI를 사용하는 방식은 이 JSON 계약에 포함되지 않는다.

### 시간 제어

표준 진행의 구간은 `(delayMs + (durationMs + holdDurationMs) * (repeat + 1)) / speed`다. `repeat`는 추가 반복 횟수다. 일반 렌더의 시간 기본값은 900ms, 지연·유지는 0ms, 반복은 0, 속도는 1이며 이징은 테마에서 얻는다. 말풍선·입자·선택지·타임라인은 각 절의 예외를 확인한다.

선택적으로 `animations` 배열에서 인스턴스 바깥쪽 레이어에 `slide`, `fade`, `scale`, `zoom`, `rotation`, `maskReveal`를 적용할 수 있다. 시간 옵션은 레이어별로 지정한다. 효과 방향이나 크기를 바꾸는 경우 실제 레이어에 해당 효과의 속성이 적용되는지 확인한다.

## 공개 목록

| 번호 | 원본 ID | 실행 ID | 이름 |
| ---: | --- | --- | --- |
| 01 | `C001` | `verticalSlide` | Vertical Slide Transition |
| 02 | `C002` | `zoomOverlay` | Zoom-Out Overlay Transition |
| 03 | `C003` | `diagonalWipe` | Diagonal Wipe Transition |
| 04 | `C004` | `fadeThroughColor` | Fade Through Color Transition |
| 05 | `C005` | `barChart` | Animated Bar Chart |
| 06 | `C006` | `spotlight` | Spotlight Highlight |
| 07 | `C007` | `textReveal` | Sequential Text Reveal |
| 08 | `C008` | `underline` | Animated Underline |
| 09 | `C010` | `comparisonCard` | Animated Comparison Card Layout |
| 10 | `C011` | `mapMarker` | Animated Map Marker Reveal |
| 11 | `C012` | `arrow` | Animated Arrow |
| 12 | `C013` | `number` | Number Counter Animation |
| 13 | `C014` | `lineChart` | Animated Line Chart |
| 14 | `C015` | `donutChart` | Animated Donut Chart |
| 15 | `C016` | `pictogramChart` | Animated Pictogram Chart |
| 16 | `C017` | `timeline` | Animated Timeline |
| 17 | `C019` | `callout` | Animated Callout Label |
| 18 | `C020` | `magnifier` | Magnifier Zoom Effect |
| 19 | `C021` | `C021` | Speech Bubble |
| 20 | `C022` | `C022` | Circular Iris Transition |
| 21 | `C023` | `C023` | Animated Particle Dissolution |
| 22 | `C025` | `C025` | Animated Character Expression V2 |
| 23 | `C026` | `C026` | Animated Thermometer |
| 24 | `C029` | `C029` | Animated Choice Reveal |
| 25 | `C030` | `C030` | Animated Data Table Reveal |
| 26 | `C031` | `C031` | Animated Stamp Effect |
| 27 | `C032` | `C032` | Animated Scroll Unfold |
| 28 | `C033` | `C033` | Animated Selective Opacity |
| 29 | `C034` | `C034` | Animated Object Transfer |
| 30 | `C035` | `C035` | Animated Staircase Progression |
| 31 | `C036` | `C036` | Animated Calendar Marking |
| 32 | `C037` | `C037` | Animated Segmented Indicator |
| 33 | `C038` | `C038` | Animated Door Reveal |
| 34 | `C039` | `C039` | Animated Benefit Checklist |
| 35 | `C040` | `C040` | Animated Clock Movement |
| 36 | `C042` | `C042` | Animated Badge Promotion |
| 37 | `C043` | `C043` | Animated Profile Card |
| 38 | `C044` | `C044` | Animated Card Grid |
| 39 | `C046` | `C046` | Animated Quote Layout |
| 40 | `C047` | `C047` | Animated Map Region Highlight |
| 41 | `C049` | `C049` | Before & After Comparison |
| 42 | `C050` | `C050` | Animated Paper Tear Transition |
| 43 | `C051` | `C051` | Converging Flow |
| 44 | `C053` | `C053` | Cycle Diagram |
| 45 | `C055` | `C055` | Layered Cross Section |
| 46 | `C059` | `C059` | Object Turntable |
| 47 | `C060` | `C060` | Perspective Path |
| 48 | `C064` | `C064` | Opening Book |
| 49 | `C066` | `C066` | Vinyl Playback |
| 50 | `C067` | `C067` | Padlock |
| 51 | `C068` | `C068` | Instant Camera |
| 52 | `C069` | `C069` | Seedling Growth |
| 53 | `C070` | `C070` | Signal Dish |
| 54 | `C073` | `C073` | Crane Lift |
| 55 | `C074` | `C074` | Eclipse Passage |
| 56 | `C076` | `C076` | Gear Mesh |
| 57 | `C089` | `C089` | Compass Alignment |
| 58 | `C091` | `C091` | Route Trace |
| 59 | `C092` | `C092` | Parallel Progress |
| 60 | `C094` | `C094` | Image Match Cut |
| 61 | `C095` | `C095` | Smartphone Frame |
| 62 | `C096` | `C096` | Monitor Frame |
| 63 | `C098` | `C098` | Browser Window |
| 64 | `C099` | `C099` | Mouse Cursor |

## 01 · C001 · Vertical Slide Transition

[구현 소스](src/transitions/index.js)

- **실행 ID** `verticalSlide`
- **기능과 활용** 상하 슬라이드로 장면이나 장을 전환한다.
- **이미지·SVG** 브라우저 DOM 장면을 복제해 사용한다. JSON에서는 문구를 사용한다.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fromBackgroundColor`, `toBackgroundColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 장면 배경색을 각각 지정한다. 가로 전환은 별도 등록 ID인 `horizontalSlide`를 호출한다. 복제된 DOM은 원본 재생기와 자동 동기화되지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `fromText` | `string` | 아니요 | `""` | 60글자 이하 |
| `toText` | `string` | 아니요 | `""` | 60글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |
| `fromScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `toScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `fromBackgroundColor` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `toBackgroundColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `direction` | `string` | 아니요 | `"down"` | `"down"`, `"up"` |
| `distance` | `number` | 아니요 | `100` | 0 이상 |

**실행 예시**

```json
{
  "id": "verticalSlide",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 02 · C002 · Zoom-Out Overlay Transition

[구현 소스](src/transitions/index.js)

- **실행 ID** `zoomOverlay`
- **기능과 활용** 앞 장면을 축소하면서 새 장면을 합류시켜 관찰 범위를 바꾼다.
- **이미지·SVG** DOM 장면 복제. 전용 이미지 URL 필드는 없다.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fromBackgroundColor`, `toBackgroundColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 중앙에서는 새 장면을 좌우로 분할한다. 방향 기준점은 top·bottom·left·right를 사용한다. 중앙 분할에는 복제 시 ID가 제거되므로 내부 ID 참조가 있는 SVG는 결과를 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `fromText` | `string` | 아니요 | `""` | 60글자 이하 |
| `toText` | `string` | 아니요 | `""` | 60글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |
| `fromScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `toScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `fromBackgroundColor` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `toBackgroundColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `scale` | `number` | 아니요 | `0.55` | 0.01–1 |
| `distance` | `number` | 아니요 | `100` | 0 이상 |
| `origin` | `string` | 아니요 | `"center"` | — |

**실행 예시**

```json
{
  "id": "zoomOverlay",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 03 · C003 · Diagonal Wipe Transition

[구현 소스](src/transitions/index.js)

- **실행 ID** `diagonalWipe`
- **기능과 활용** 대각 마스크로 두 장면을 교체해 구획이나 비교의 전환점을 강조한다.
- **이미지·SVG** DOM 장면 복제. 전용 이미지 URL 필드는 없다.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fromBackgroundColor`, `toBackgroundColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 각도와 경계 너비를 바꿀 수 있다. 컷 경계에서 두 화면의 제목이 함께 읽히는지 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `fromText` | `string` | 아니요 | `""` | 60글자 이하 |
| `toText` | `string` | 아니요 | `""` | 60글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |
| `fromScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `toScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `fromBackgroundColor` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `toBackgroundColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `angleDeg` | `number` | 아니요 | `28` | -89–89 |
| `direction` | `string` | 아니요 | `"right"` | `"left"`, `"right"` |
| `softness` | `number` | 아니요 | `0` | 0–30 |

**실행 예시**

```json
{
  "id": "diagonalWipe",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 04 · C004 · Fade Through Color Transition

[구현 소스](src/transitions/index.js)

- **실행 ID** `fadeThroughColor`
- **기능과 활용** 단색 레이어를 통과할 때 장면을 바꿔 단락 구분을 만든다.
- **이미지·SVG** DOM 장면 복제. 전용 이미지 URL 필드는 없다.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fromBackgroundColor`, `toBackgroundColor`, `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 가리는 색은 `color`로 지정한다. 장면 교체 위치는 `switchAt`이며 최대 불투명도가 낮으면 전환 중 이전 화면이 비칠 수 있다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `fromText` | `string` | 아니요 | `""` | 60글자 이하 |
| `toText` | `string` | 아니요 | `""` | 60글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |
| `fromScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `toScene` | `DOM Element` | 아니요 | — | 브라우저 요소 노드, JSON 직렬화 불가 |
| `fromBackgroundColor` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `toBackgroundColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `color` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `maxOpacity` | `number` | 아니요 | `1` | 0–1 |
| `switchAt` | `number` | 아니요 | `0.5` | 0.01–0.99 |

**실행 예시**

```json
{
  "id": "fadeThroughColor",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "TERRAIN ATLAS",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 05 · C005 · Animated Bar Chart

[구현 소스](src/tissues/index.js)

- **실행 ID** `barChart`
- **기능과 활용** 0 기준으로 양수·음수 막대를 키워 같은 단위의 값을 비교한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`, `accent`, `data[].color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 막대는 `color`, 선택 막대는 `accent`를 사용한다. `highlightIndex`는 0부터 시작한다. 행별 `color`는 이 렌더러에서 사용하지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `data` | `object[]` | 예 | — | — |
| `data[].label` | `string` | 예 | — | 32글자 이하 |
| `data[].value` | `number` | 예 | — | — |
| `data[].color` | `string` | 아니요 | — | — |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `accent` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `unit` | `string` | 아니요 | `""` | 10글자 이하 |
| `source` | `string` | 아니요 | `""` | 90글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |
| `highlightIndex` | `integer` | 아니요 | — | 0 이상 |

**실행 예시**

```json
{
  "id": "barChart",
  "props": {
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
    "unit": " km",
    "highlightIndex": 2,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 06 · C006 · Spotlight Highlight

[구현 소스](src/core/special.js)

- **실행 ID** `spotlight`
- **기능과 활용** 이미지 위의 지정 지점은 남기고 주변을 어둡게 해 관찰 위치를 짚는다.
- **이미지·SVG** 이미지 및 이미지로 로드되는 SVG `src`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 출력 화면에서 정규화한 좌표를 사용한다. 이미지가 cover로 잘리면 원본 픽셀 좌표와 달라질 수 있다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `src` | `string` | 예 | — | — |
| `alt` | `string` | 아니요 | `""` | 120글자 이하 |
| `x` | `number` | 아니요 | `0.5` | 0–1 |
| `y` | `number` | 아니요 | `0.5` | 0–1 |
| `radius` | `number` | 아니요 | `19` | 0–100 |
| `softness` | `number` | 아니요 | `12` | 0–100 |
| `opacity` | `number` | 아니요 | `0.85` | 0–1 |
| `color` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "spotlight",
  "props": {
    "src": "/assets/terrain-mono.svg",
    "alt": "Illustrated terrain",
    "x": 0.38,
    "y": 0.42,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 07 · C007 · Sequential Text Reveal

[구현 소스](src/core/special.js)

- **실행 ID** `textReveal`
- **기능과 활용** 문자·단어·줄을 차례로 노출해 설명어의 읽는 순서를 만든다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `stagger`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 글자색과 서체는 테마를 사용한다. C008과 조합할 때 동일한 텍스트 너비 및 줄바꿈과 별도의 시작 시각을 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `text` | `string` | 예 | — | 180글자 이하 |
| `granularity` | `string` | 아니요 | `"word"` | `"grapheme"`, `"word"`, `"line"` |
| `direction` | `string` | 아니요 | `"right"` | `"left"`, `"right"` |
| `stagger` | `number` | 아니요 | `0.55` | 0–0.99 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "textReveal",
  "props": {
    "text": "Terrain changes over time.",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 08 · C008 · Animated Underline

[구현 소스](src/cells/index.js)

- **실행 ID** `underline`
- **기능과 활용** 문구 너비에 맞춘 직선 밑줄로 핵심어를 강조한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 밑줄은 `color` 사용. C007의 본문과 이 컴포넌트 자체 문구가 서로 겹치지 않도록 배치한다. 실행 방향은 좌우다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `text` | `string` | 예 | — | 64글자 이하 |
| `color` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `direction` | `string` | 아니요 | `"right"` | `"left"`, `"right"` |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "underline",
  "props": {
    "text": "Along the ridge",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 09 · C010 · Animated Comparison Card Layout

[구현 소스](src/tissues/index.js)

- **실행 ID** `comparisonCard`
- **기능과 활용** 이미지 카드를 이동시키고 페이드해 같은 기준의 대상을 나란히 보여 준다.
- **이미지·SVG** 이미지 및 이미지로 로드되는 SVG `items[].src`.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `items`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 카드에는 이미지가 렌더링된다. 객체의 추가 속성은 허용되지만 제목·본문을 이 구현이 그리지 않는다. 텍스트는 별도 레이어로 배치한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `items` | `object[]` | 예 | — | — |
| `items[].src` | `string` | 예 | — | 1글자 이상 |
| `items[].alt` | `string` | 아니요 | — | 120글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 10 · C011 · Animated Map Marker Reveal

[구현 소스](src/tissues/index.js)

- **실행 ID** `mapMarker`
- **기능과 활용** 지도에 위치 점·스템·라벨을 붙여 지명을 소개한다.
- **이미지·SVG** 지도 `src`, SVG 아이콘 `icon`.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 지도는 fill로 표시된다. 지도와 연결선은 동일한 표시 영역 기준으로 맞추고 복수 마커가 필요하면 불필요한 지도 레이어 중복을 피한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `src` | `string` | 예 | — | — |
| `alt` | `string` | 아니요 | `""` | 120글자 이하 |
| `point` | `[number, number]` | 아니요 | `[0.4,0.63]` | 각 좌표 0–1 |
| `text` | `string` | 예 | — | 40글자 이하 |
| `icon` | `string` | 아니요 | `""` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "mapMarker",
  "props": {
    "src": "/assets/terrain-mono.svg",
    "alt": "Illustrated terrain",
    "point": [
      0.4,
      0.42
    ],
    "text": "Ridge station",
    "icon": "◆",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 11 · C012 · Animated Arrow

[구현 소스](src/cells/index.js)

- **실행 ID** `arrow`
- **기능과 활용** 출발점과 도착점을 연결해 이동 방향이나 관계를 설명한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 좌표·경유점은 정규화 값이다. 화살촉과 그리기 모드는 별개다. 대상 크롭 또는 비율 변경 후 좌표를 다시 맞춘다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `from` | `[number, number]` | 아니요 | — | 각 좌표 0–1 |
| `to` | `[number, number]` | 아니요 | — | 각 좌표 0–1 |
| `waypoints` | `[number, number][]` | 아니요 | `[]` | 원소 각 좌표 0–1 |
| `orientation` | `string` | 아니요 | `"horizontal"` | `"horizontal"`, `"vertical"` |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `weight` | `number` | 아니요 | `4` | 0 이상 |
| `route` | `string` | 아니요 | `"straight"` | `"straight"`, `"curve"`, `"elbow"` |
| `heads` | `string` | 아니요 | `"end"` | `"both"`, `"end"`, `"none"` |
| `drawMode` | `string` | 아니요 | `"forward"` | `"center"`, `"forward"`, `"reverse"` |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "arrow",
  "props": {
    "from": [
      0.15,
      0.5
    ],
    "to": [
      0.85,
      0.5
    ],
    "heads": "end",
    "orientation": "horizontal",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 12 · C013 · Number Counter Animation

[구현 소스](src/cells/index.js)

- **실행 ID** `number`
- **기능과 활용** 시작값에서 목표값을 보간해 수치 변화나 결과를 강조한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 숫자 색과 서체는 테마다. 고정 수치의 공개에는 앞선 프레임과 자막에서 값이 먼저 보이지 않게 한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `from` | `number` | 아니요 | `0` | — |
| `to` | `number` | 예 | — | — |
| `precision` | `integer` | 아니요 | `0` | 0–10 |
| `prefix` | `string` | 아니요 | `""` | 10글자 이하 |
| `suffix` | `string` | 아니요 | `""` | 10글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "number",
  "props": {
    "from": 24,
    "to": 96,
    "suffix": " km",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 13 · C014 · Animated Line Chart

[구현 소스](src/tissues/index.js)

- **실행 ID** `lineChart`
- **기능과 활용** 입력 순서대로 선과 마커를 표시해 변화 추이를 설명한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`, `accent`, `data[].color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `color`는 선, `accent`는 마커다. 행별 `color`는 사용하지 않는다. X축은 배열 순서에 따른 등간격이라 실제 시각 간격을 자동 적용하지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `data` | `object[]` | 예 | — | — |
| `data[].label` | `string` | 예 | — | 32글자 이하 |
| `data[].value` | `number` | 예 | — | — |
| `data[].color` | `string` | 아니요 | — | — |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `accent` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `unit` | `string` | 아니요 | `""` | 10글자 이하 |
| `source` | `string` | 아니요 | `""` | 90글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |
| `strokeWidth` | `number` | 아니요 | `4` | 0–20 |

**실행 예시**

```json
{
  "id": "lineChart",
  "props": {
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
    "unit": " m",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 14 · C015 · Animated Donut Chart

[구현 소스](src/tissues/index.js)

- **실행 ID** `donutChart`
- **기능과 활용** 특정 항목의 비율과 중앙 백분율을 함께 강조한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`, `track`, `data[].color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 0 이상의 값만 허용하고, 행별 `color`는 #RGB·#RGBA·#RRGGBB·#RRGGBBAA만 허용한다. 총합 0은 대시로 표시하며 항목은 실제 비교 구성을 담는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `data` | `object[]` | 예 | — | — |
| `data[].label` | `string` | 예 | — | 32글자 이하 |
| `data[].value` | `number` | 예 | — | — |
| `data[].color` | `string` | 아니요 | — | — |
| `highlightIndex` | `integer` | 아니요 | `0` | 0 이상 |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `track` | `string` | 아니요 | `"var(--vdk-secondary)"` | — |
| `startAngleDeg` | `number` | 아니요 | `-90` | — |
| `direction` | `string` | 아니요 | `"right"` | `"left"`, `"right"` |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "donutChart",
  "props": {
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
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 15 · C016 · Animated Pictogram Chart

[구현 소스](src/tissues/index.js)

- **실행 ID** `pictogramChart`
- **기능과 활용** 아이콘 그리드의 일부를 강조해 개수나 비율을 설명한다.
- **이미지·SVG** SVG 아이콘 `icon`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 강조 개수의 최대 효과는 전체 개수까지다. SVG는 원본 색을 사용하며 SVG 색까지 바꾸려면 공통 SVG 틴트 형식을 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `total` | `integer` | 예 | — | 0–400 |
| `highlighted` | `integer` | 예 | — | 0–400 |
| `columns` | `integer` | 아니요 | `8` | 1–30 |
| `icon` | `string` | 아니요 | `"◆"` | — |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "pictogramChart",
  "props": {
    "total": 24,
    "highlighted": 15,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 16 · C017 · Animated Timeline

[구현 소스](src/tissues/index.js)

- **실행 ID** `timeline`
- **기능과 활용** 기준선과 사건 노드를 차례로 보여 주어 시간 순서를 설명한다.
- **이미지·SVG** 사건 이미지 또는 SVG `items[].src`.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 1600ms, 어댑터 기준 총 1600ms. `items`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 선과 점은 테마 기본색·강조색을 사용한다. 사건별 절대 날짜로 간격을 계산하지 않는다. 자체 순서 계산은 바깥 `easing` 대신 선형 진행과 내부 이징을 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `items` | `object[]` | 예 | — | — |
| `items[].title` | `string` | 예 | — | 56글자 이하 |
| `items[].text` | `string` | 예 | — | 160글자 이하 |
| `items[].src` | `string` | 아니요 | — | — |
| `direction` | `string` | 아니요 | `"vertical"` | `"vertical"`, `"horizontal"` |
| `startLabel` | `string` | 아니요 | `"START"` | — |
| `endLabel` | `string` | 아니요 | `"END"` | — |
| `railWidth` | `number` | 아니요 | `2` | 1–12 |
| `dotSize` | `number` | 아니요 | `10` | 4–30 |
| `connectorWidth` | `number` | 아니요 | `2` | 1–12 |
| `eventGap` | `number` | 아니요 | `16` | 4–56 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "timeline",
  "props": {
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
    "easing": "easeOut",
    "startLabel": "시작",
    "endLabel": "끝"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 17 · C019 · Animated Callout Label

[구현 소스](src/tissues/index.js)

- **실행 ID** `callout`
- **기능과 활용** 지점에서 연결선을 뻗고 끝에 라벨을 붙여 구조를 짚는다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 선은 `color`를 사용한다. 연결선 끝 라벨이 다른 주석을 덮지 않도록 실제 화면에서 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `from` | `[number, number]` | 아니요 | `[0.24,0.68]` | 각 좌표 0–1 |
| `to` | `[number, number]` | 아니요 | `[0.65,0.28]` | 각 좌표 0–1 |
| `text` | `string` | 예 | — | 48글자 이하 |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `route` | `string` | 아니요 | `"elbow"` | `"straight"`, `"curve"`, `"elbow"` |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "callout",
  "props": {
    "text": "Sample location",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 18 · C020 · Magnifier Zoom Effect

[구현 소스](src/tissues/index.js)

- **실행 ID** `magnifier`
- **기능과 활용** 지정 위치를 확대해 작은 디테일을 보여 준다.
- **이미지·SVG** 이미지 및 이미지로 로드되는 SVG `src`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `connectorColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `point`는 확대 원본 지점, `position`은 렌즈 배치 지점이다. 연결선을 사용하면 렌즈가 이동하므로 통과 영역을 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `src` | `string` | 예 | — | — |
| `point` | `[number, number]` | 아니요 | `[0.4,0.42]` | 각 좌표 0–1 |
| `position` | `[number, number]` | 아니요 | `[0.7,0.64]` | 각 좌표 0–1 |
| `scale` | `number` | 아니요 | `2.8` | 1–12 |
| `shape` | `string` | 아니요 | `"circle"` | `"circle"`, `"square"` |
| `size` | `number` | 아니요 | `36` | 10–60 |
| `connectorColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `connectorWidth` | `number` | 아니요 | `5` | 1–20 |
| `connector` | `boolean` | 아니요 | `true` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "magnifier",
  "props": {
    "src": "/assets/terrain-mono.svg",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 19 · C021 · Speech Bubble

[구현 소스](src/cells/speech-bubble.js)

- **실행 ID** `C021`
- **기능과 활용** 캐릭터 대사나 짧은 설명을 투명 레이어에 올린다.
- **이미지·SVG** 사진·외부 SVG 입력 없음. 말풍선 자체는 내부 SVG.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fillColor`, `borderColor`, `shadowColor`, `textColor`.
- **시간 제어** 카탈로그 600ms, 어댑터 기준 총 600ms. `typingSpeed`, `exitDurationMs`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 채움·테두리·글씨·그림자를 각각 지정할 수 있다. 모양별 꼬리 옵션이 조건부로 적용된다. `minWidth ≤ maxWidth`가 필요하다. 타이핑·퇴장이 포함되면 `speechBubbleLength`로 길이를 구한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `variant` | `string` | 아니요 | `"rounded"` | `"basic"`, `"rounded"`, `"messenger"`, `"thought"`, `"shout"`, `"handDrawn"` |
| `text` | `string` | 아니요 | `""` | 120글자 이하 |
| `fillColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `fillOpacity` | `number` | 아니요 | `1` | 0–1 |
| `showBorder` | `boolean` | 아니요 | `true` | — |
| `borderColor` | `string` | 아니요 | `"var(--vdk-text)"` | — |
| `borderWidth` | `number` | 아니요 | `2` | 0–16 |
| `borderOpacity` | `number` | 아니요 | `1` | 0–1 |
| `borderRadius` | `number` | 아니요 | `14` | 0–32 |
| `showShadow` | `boolean` | 아니요 | `false` | — |
| `shadowColor` | `string` | 아니요 | `"#000000"` | — |
| `shadowStrength` | `number` | 아니요 | `0.28` | 0–1 |
| `width` | `number` | 아니요 | `0.48` | 0.05–1 |
| `height` | `number` | 아니요 | `0.27` | 0.03–1 |
| `x` | `number` | 아니요 | `0.5` | 0–1 |
| `y` | `number` | 아니요 | `0.5` | 0–1 |
| `rotation` | `number` | 아니요 | `0` | -180–180 |
| `anchor` | `string` | 아니요 | `"center"` | `"center"`, `"left"`, `"right"`, `"top"`, `"bottom"` |
| `paddingX` | `number` | 아니요 | `20` | 0–100 |
| `paddingY` | `number` | 아니요 | `14` | 0–100 |
| `autoSize` | `boolean` | 아니요 | `false` | — |
| `minWidth` | `number` | 아니요 | `0.25` | 0.05–1 |
| `maxWidth` | `number` | 아니요 | `0.78` | 0.05–1 |
| `tailDirection` | `string` | 아니요 | `"bottom"` | `"top"`, `"bottom"`, `"left"`, `"right"`, `"none"` |
| `tailPosition` | `number` | 아니요 | `0.25` | 0–1 |
| `tailWidth` | `number` | 아니요 | `18` | 2–48 |
| `tailLength` | `number` | 아니요 | `22` | 1–50 |
| `tailSkew` | `number` | 아니요 | `-0.25` | -1–1 |
| `tailAngle` | `number` | 아니요 | `0` | -65–65 |
| `tailCurvature` | `number` | 아니요 | `0.78` | 0–1 |
| `cloudBulge` | `number` | 아니요 | `10` | 2–20 |
| `thoughtDots` | `integer` | 아니요 | `3` | 1–5 |
| `spikeCount` | `integer` | 아니요 | `24` | 8–40 |
| `spikeStrength` | `number` | 아니요 | `12` | 3–24 |
| `roughness` | `number` | 아니요 | `0.65` | 0–1 |
| `lineTexture` | `number` | 아니요 | `0.25` | 0–1 |
| `fontFamily` | `string` | 아니요 | `"var(--vdk-font-family)"` | — |
| `fontSize` | `number` | 아니요 | `32` | 8–160 |
| `fontWeight` | `integer` | 아니요 | `600` | 100–900 |
| `textColor` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `textOpacity` | `number` | 아니요 | `1` | 0–1 |
| `letterSpacing` | `number` | 아니요 | `0` | -8–20 |
| `lineHeight` | `number` | 아니요 | `1.3` | 0.8–3 |
| `textAlign` | `string` | 아니요 | `"center"` | `"left"`, `"center"`, `"right"` |
| `verticalAlign` | `string` | 아니요 | `"center"` | `"top"`, `"center"`, `"bottom"` |
| `wrap` | `boolean` | 아니요 | `true` | — |
| `animation` | `string` | 아니요 | `"pop"` | `"pop"`, `"fade"`, `"typing"`, `"bounce"`, `"tailExpand"`, `"none"` |
| `typingSpeed` | `number` | 아니요 | `24` | 1–120 |
| `exit` | `boolean` | 아니요 | `false` | — |
| `exitDurationMs` | `number` | 아니요 | `240` | 0–10000 |
| `durationMs` | `number` | 아니요 | `600` | 0 이상 |
| `delayMs` | `number` | 아니요 | `0` | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | `0` | 0 이상 |
| `repeat` | `integer` | 아니요 | `0` | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"easeOut"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C021",
  "props": {
    "text": "잠깐, 이 부분을 봐 주세요.",
    "durationMs": 600,
    "easing": "easeOut",
    "x": 0.5,
    "y": 0.5,
    "anchor": "center",
    "rotation": 0
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 20 · C022 · Circular Iris Transition

[구현 소스](src/components/vol2.js)

- **실행 ID** `C022`
- **기능과 활용** 원형 마스크로 다음 장면을 드러내 관찰 지점을 좁히거나 장면을 바꾼다.
- **이미지·SVG** 두 장면의 `fromImage`, `toImage`에 이미지/SVG.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 마스크 중심·반경은 실제 잘림을 확인한다. 숨겨야 하는 결과라면 공개 시점 전까지 레이어를 안전 프레임에 둔다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `fromText` | `string` | 아니요 | `"CHAPTER 01"` | 60글자 이하 |
| `toText` | `string` | 아니요 | `"CHAPTER 02"` | 60글자 이하 |
| `fromImage` | `string` | 아니요 | `""` | — |
| `toImage` | `string` | 아니요 | `""` | — |
| `center` | `[number, number]` | 아니요 | `[0.5,0.5]` | 각 좌표 0–1 |
| `direction` | `string` | 아니요 | `"expand"` | `"expand"`, `"contract"` |
| `startRadius` | `number` | 아니요 | `0` | 0–160 |
| `endRadius` | `number` | 아니요 | `150` | 0–160 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C022",
  "props": {
    "fromText": "FIELD NOTES",
    "toText": "NEW DISCOVERY",
    "center": [
      0.42,
      0.48
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 21 · C023 · Animated Particle Dissolution

[구현 소스](src/cells/particle-dissolution.js)

- **실행 ID** `C023`
- **기능과 활용** 텍스트·이미지를 입자로 분해하거나 조립해 상태 전환을 설명한다.
- **이미지·SVG** 이미지 및 캔버스에 그릴 수 있는 SVG `image`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `textColor`, `color`, `palette`.
- **시간 제어** 카탈로그 1150ms, 어댑터 기준 총 3080ms. `particleSpeed`, `rotationSpeed`, `initialHoldMs`, `dissolveDurationMs`, `particleLifetimeMs`, `scatterHoldMs`, `assembleDurationMs`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 투명 표면이다. 이미지 모드의 외부 URL은 캔버스 픽셀 접근이 가능해야 한다. `minParticleSize ≤ maxParticleSize`가 필요하고 시드와 뷰포트를 고정한다. 길이는 `particleLength`를 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `sourceType` | `string` | 아니요 | `"text"` | `"text"`, `"image"` |
| `text` | `string` | 아니요 | `"DISSOLVE"` | 100글자 이하 |
| `image` | `string` | 아니요 | `""` | — |
| `fontFamily` | `string` | 아니요 | `"var(--vdk-font-family)"` | — |
| `fontSize` | `number` | 아니요 | `112` | 10–180 |
| `fontWeight` | `integer` | 아니요 | `800` | 100–900 |
| `textColor` | `string` | 아니요 | `"var(--vdk-text)"` | — |
| `letterSpacing` | `number` | 아니요 | `1` | -6–24 |
| `lineHeight` | `number` | 아니요 | `1.2` | 0.8–3 |
| `x` | `number` | 아니요 | `0.5` | 0–1 |
| `y` | `number` | 아니요 | `0.5` | 0–1 |
| `width` | `number` | 아니요 | `0.76` | 0.1–1 |
| `height` | `number` | 아니요 | `0.56` | 0.1–1 |
| `mode` | `string` | 아니요 | `"dissolve"` | `"dissolve"`, `"assemble"`, `"dissolveAssemble"` |
| `particleStyle` | `string` | 아니요 | `"dust"` | `"dust"`, `"circle"`, `"square"`, `"sparkle"`, `"fragment"`, `"ash"` |
| `particleCount` | `integer` | 아니요 | `640` | 4–1200 |
| `size` | `number` | 아니요 | — | 1–24 |
| `minParticleSize` | `number` | 아니요 | `1` | 0.5–24 |
| `maxParticleSize` | `number` | 아니요 | `5` | 0.5–36 |
| `spread` | `number` | 아니요 | `108` | 0–480 |
| `particleSpeed` | `number` | 아니요 | `1` | 0.1–3 |
| `opacity` | `number` | 아니요 | `1` | 0–1 |
| `rotate` | `boolean` | 아니요 | `true` | — |
| `rotationSpeed` | `number` | 아니요 | `95` | -720–720 |
| `scatter` | `number` | 아니요 | `0.5` | 0–2 |
| `gravity` | `number` | 아니요 | `28` | -300–300 |
| `wind` | `number` | 아니요 | `12` | -300–300 |
| `seed` | `string` | 아니요 | `"dissolve"` | — |
| `dissolveDirection` | `string` | 아니요 | `"right"` | `"left"`, `"right"`, `"up"`, `"down"`, `"outward"`, `"inward"`, `"random"`, `"simultaneous"` |
| `movementDirection` | `string` | 아니요 | `"custom"` | `"left"`, `"right"`, `"up"`, `"down"`, `"outward"`, `"inward"`, `"random"`, `"custom"` |
| `movementAngle` | `number` | 아니요 | `-30` | -180–180 |
| `colorMode` | `string` | 아니요 | `"original"` | `"original"`, `"single"`, `"palette"`, `"theme"` |
| `color` | `string` | 아니요 | `"#F2D57C"` | — |
| `palette` | `string[]` | 아니요 | `["#F2D57C","#F6A974","#F9F3DE"]` | 12개 이하 |
| `initialHoldMs` | `number` | 아니요 | `650` | 0–12000 |
| `dissolveDurationMs` | `number` | 아니요 | — | 0–12000 |
| `particleLifetimeMs` | `number` | 아니요 | `780` | 16–12000 |
| `scatterHoldMs` | `number` | 아니요 | `220` | 0–12000 |
| `assembleDurationMs` | `number` | 아니요 | `1100` | 0–12000 |
| `durationMs` | `number` | 아니요 | `1150` | 0 이상 |
| `delayMs` | `number` | 아니요 | `0` | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | `500` | 0 이상 |
| `repeat` | `integer` | 아니요 | `0` | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"easeOut"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C023",
  "props": {
    "text": "DISSOLVE",
    "particleCount": 640,
    "seed": "fixture-particles",
    "durationMs": 1150,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 22 · C025 · Animated Character Expression V2

[구현 소스](src/components/vol2.js)

- **실행 ID** `C025`
- **기능과 활용** 표정이나 몸 동작을 조합해 반응이나 감정 전환을 보여 준다.
- **이미지·SVG** 외부 이미지·SVG 입력 없음. 일부 내부 아이콘 사용.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `skinColor`, `hairColor`, `shirtColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 피부·머리·옷 색을 지정한다. `name`은 스키마에 있지만 이름 라벨을 그리지 않는다. C021과 조합할 때 꼬리 방향과 인물 영역을 맞춘다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `name` | `string` | 아니요 | `"Mina"` | 32글자 이하 |
| `emotion` | `string` | 아니요 | `"happy"` | `"neutral"`, `"happy"`, `"sad"`, `"angry"`, `"surprised"`, `"embarrassed"`, `"tired"`, `"shy"` |
| `intensity` | `number` | 아니요 | `82` | 0–100 |
| `bodyMotion` | `string` | 아니요 | `"bounce"` | `"none"`, `"bounce"`, `"shake"`, `"sway"` |
| `skinColor` | `string` | 아니요 | `"#D4D4D4"` | — |
| `hairColor` | `string` | 아니요 | `"#262626"` | — |
| `shirtColor` | `string` | 아니요 | `"var(--vdk-secondary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C025",
  "props": {
    "name": "Mina",
    "emotion": "happy",
    "intensity": 88,
    "bodyMotion": "bounce",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 23 · C026 · Animated Thermometer

[구현 소스](src/components/vol2.js)

- **실행 ID** `C026`
- **기능과 활용** 액체 높이와 현재 값을 함께 움직여 온도 변화나 목표값을 설명한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fillColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `fillColor`가 액체색이다. `max > min`이 필요하며 값의 표시 단위는 자료에 맞게 명시한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `min` | `number` | 아니요 | `-20` | — |
| `max` | `number` | 아니요 | `50` | — |
| `value` | `number` | 아니요 | `34` | — |
| `unit` | `string` | 아니요 | `"°C"` | 10글자 이하 |
| `ticks` | `integer` | 아니요 | `8` | 2–20 |
| `fillColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C026",
  "props": {
    "min": -10,
    "max": 60,
    "value": 42,
    "unit": "°C",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 24 · C029 · Animated Choice Reveal

[구현 소스](src/components/vol2.js)

- **실행 ID** `C029`
- **기능과 활용** 선택지를 유지하고 공개 구간에 정답을 강조한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `coverColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 2850ms. `waitSeconds`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `answer`는 `options[].id`를 참조한다. 양수 `waitSeconds`에서는 원시 시간으로 진행하므로 표준 반복·속도·이징을 그대로 가정하지 않는다. 의도된 공개 발화에 외부 시간을 연결하고 첫 강조 프레임과 자막을 함께 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `options` | `object[]` | 예 | `[{"id":"a","label":"A","content":"Observe"},{"id":"b","label":"B","content":"Compare"},{"id":"c","label":"C","content":"Decide"}]` | 2–12개 |
| `options[].id` | `string` | 예 | — | — |
| `options[].label` | `string` | 예 | — | 32글자 이하 |
| `options[].content` | `string` | 예 | — | 300글자 이하 |
| `answer` | `string` | 아니요 | `"b"` | — |
| `waitSeconds` | `number` | 아니요 | `3` | 0–30 |
| `direction` | `string` | 아니요 | `"up"` | `"up"`, `"down"`, `"left"`, `"right"` |
| `coverColor` | `string` | 아니요 | `"var(--vdk-secondary)"` | — |
| `durationMs` | `number` | 아니요 | 양수 대기에서 `waitSeconds*1000 + 900` (생략 시) | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "durationMs": 2400,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 25 · C030 · Animated Data Table Reveal

[구현 소스](src/components/vol2.js)

- **실행 ID** `C030`
- **기능과 활용** 표를 행·열·셀 순서로 드러내고 일부 셀을 강조한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `highlightCells`는 0부터 센 `행:열`이다. 열 수는 헤더가 정하며 부족한 셀은 빈칸으로 채우고 초과 셀은 표시하지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `headers` | `string[]` | 예 | `["LEVEL","ACCESS","STATUS"]` | 1개 이상 · 원소 24글자 이하 |
| `rows` | `string[][]` | 예 | `[["01","Basic","Open"],["02","Plus","Review"],["03","Pro","Ready"]]` | 1개 이상 · 원소 1개 이상 · 원소 원소 40글자 이하 |
| `revealBy` | `string` | 아니요 | `"row"` | `"row"`, `"column"`, `"cell"` |
| `highlightCells` | `string[]` | 예 | `["2:2"]` | 0개 이상 |
| `color` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "highlightCells": [
      "2:2"
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 26 · C031 · Animated Stamp Effect

[구현 소스](src/components/vol2.js)

- **실행 ID** `C031`
- **기능과 활용** 지정 위치에서 도장이 찍히게 해 결과나 판정을 강조한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `inkColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `inkColor`는 도장 색이다. 도장이 처음에 크게 그려지므로 레이어 밖 잘림을 확인한다. 반전이면 공개 시점에만 재생한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `text` | `string` | 예 | `"APPROVED"` | 24글자 이하 |
| `shape` | `string` | 아니요 | `"oval"` | `"circle"`, `"rectangle"`, `"oval"` |
| `inkColor` | `string` | 아니요 | `"var(--vdk-text)"` | — |
| `angleDeg` | `number` | 아니요 | `-9` | -45–45 |
| `position` | `[number, number]` | 아니요 | `[0.5,0.5]` | 각 좌표 0–1 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C031",
  "props": {
    "text": "VERIFIED",
    "shape": "oval",
    "angleDeg": -8,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 27 · C032 · Animated Scroll Unfold

[구현 소스](src/components/vol2.js)

- **실행 ID** `C032`
- **기능과 활용** 두루마리를 펼쳐 화면 안 문구나 이미지를 공개한다.
- **이미지·SVG** 이미지 및 SVG `image`, `sourceType: image`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `paperColor`, `inkColor`, `rollerColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 용지·잉크·롤러 색은 별도다. 문구는 text 모드에서만 보이고 이미지 모드에서는 contain을 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `sourceType` | `string` | 아니요 | `"image"` | `"image"`, `"text"` |
| `image` | `string` | 아니요 | `""` | — |
| `text` | `string` | 아니요 | `"Your message here"` | 160글자 이하 |
| `orientation` | `string` | 아니요 | `"horizontal"` | `"horizontal"`, `"vertical"` |
| `paperColor` | `string` | 아니요 | `"#F5F5F5"` | — |
| `inkColor` | `string` | 아니요 | `"#111111"` | — |
| `rollerColor` | `string` | 아니요 | `"#737373"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C032",
  "props": {
    "image": "/assets/terrain-mono.svg",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 28 · C033 · Animated Selective Opacity

[구현 소스](src/components/vol2.js)

- **실행 ID** `C033`
- **기능과 활용** 선택 항목을 흐리게 만들어 비교의 주목 대상을 구분한다.
- **이미지·SVG** 항목 이미지 `items[].image`, SVG 아이콘 `items[].icon`.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `items`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 실제 렌더는 `opacity`만 바꾼다. `saturation`, `brightness`는 스키마에 있지만 시각 효과를 적용하지 않는다. `targets`는 항목 ID다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `items` | `object[]` | 예 | `[{"id":"a","label":"Keep","icon":"●"},{"id":"b","label":"Exclude","icon":"◆"},{"id":"c","label":"Compare","icon":"▲"}]` | 1개 이상 |
| `items[].id` | `string` | 예 | — | — |
| `items[].label` | `string` | 예 | — | 32글자 이하 |
| `items[].icon` | `string` | 아니요 | — | — |
| `items[].image` | `string` | 아니요 | — | — |
| `targets` | `string[]` | 예 | `["b"]` | 0개 이상 |
| `saturation` | `number` | 아니요 | — | 0–1 |
| `brightness` | `number` | 아니요 | — | 0–2 |
| `opacity` | `number` | 아니요 | `0.48` | 0–1 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 29 · C034 · Animated Object Transfer

[구현 소스](src/components/vol2.js)

- **실행 ID** `C034`
- **기능과 활용** 항목을 그룹 사이로 보내 소속이나 위치 변화를 설명한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 그룹 번호는 0부터 시작한다. 존재하는 그룹 인덱스를 사용하고 유효한 그룹 개수에서 위치를 확인한다. `color`는 이동 항목 색이다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `groups` | `string[]` | 예 | `["TEAM A","TEAM B"]` | 2개 이상 · 원소 24글자 이하 |
| `item` | `string` | 예 | `"MEMBER"` | 32글자 이하 |
| `fromGroup` | `integer` | 아니요 | `0` | 0–9 |
| `toGroup` | `integer` | 아니요 | `1` | 0–9 |
| `path` | `string` | 아니요 | `"arc"` | `"line"`, `"arc"` |
| `color` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 30 · C035 · Animated Staircase Progression

[구현 소스](src/components/vol2.js)

- **실행 ID** `C035`
- **기능과 활용** 계단과 마커로 성장이나 단계 진행을 보여 준다.
- **이미지·SVG** 마커 SVG 아이콘 `icon`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `currentStep`은 0부터 시작한다. 방향이 down이면 이동량 계산이 달라지므로 끝 프레임으로 목표 단계의 의미를 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `steps` | `string[]` | 예 | `["START","LEVEL 1","LEVEL 2","MASTER"]` | 2개 이상 · 원소 32글자 이하 |
| `icon` | `string` | 아니요 | `"star"` | — |
| `direction` | `string` | 아니요 | `"up"` | `"up"`, `"down"` |
| `jump` | `number` | 아니요 | `34` | 0–80 |
| `currentStep` | `integer` | 아니요 | `3` | 0–20 |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "currentStep": 3,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 31 · C036 · Animated Calendar Marking

[구현 소스](src/components/vol2.js)

- **실행 ID** `C036`
- **기능과 활용** 월간 달력에서 기간과 특정 날짜를 표시한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 한 달 단위의 UTC 달력이다. 강조 날짜는 표시 범위 안에서 확인한다. 날짜 배열과 표기 범위가 해당 월과 맞아야 한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `year` | `integer` | 아니요 | `2026` | 1970–2200 |
| `month` | `integer` | 아니요 | `12` | 1–12 |
| `startDay` | `integer` | 아니요 | `3` | 1–31 |
| `endDay` | `integer` | 아니요 | `12` | 1–31 |
| `highlights` | `integer[]` | 예 | `[7,12]` | 원소 1–31 |
| `markStyle` | `string` | 아니요 | `"check"` | `"fill"`, `"check"`, `"x"` |
| `color` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 32 · C037 · Animated Segmented Indicator

[구현 소스](src/components/vol2.js)

- **실행 ID** `C037`
- **기능과 활용** 가로 게이지와 수치로 목표값과 임계값을 비교한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `activeColor`, `warningColor`, `inactiveColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `max > min` 필수. 게이지와 임계선은 범위로 제한되지만 표기 숫자는 입력 `value`를 기준으로 움직인다. 임계값 전후 채움색은 실제 `warningColor`와 `activeColor`를 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `count` | `integer` | 아니요 | `24` | 2–80 |
| `value` | `number` | 아니요 | `68` | — |
| `min` | `number` | 아니요 | `0` | — |
| `max` | `number` | 아니요 | `100` | — |
| `threshold` | `number` | 아니요 | `60` | — |
| `thresholdText` | `string` | 아니요 | `"THRESHOLD"` | 24글자 이하 |
| `activeColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `warningColor` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `inactiveColor` | `string` | 아니요 | `"var(--vdk-secondary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C037",
  "props": {
    "count": 24,
    "value": 72,
    "threshold": 60,
    "durationMs": 900,
    "easing": "easeOut",
    "thresholdText": "기준값"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 33 · C038 · Animated Door Reveal

[구현 소스](src/components/vol2.js)

- **실행 ID** `C038`
- **기능과 활용** 닫힌 문 뒤의 대상이나 문구를 열어 공개한다.
- **이미지·SVG** 내부 이미지 또는 SVG `image`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `doorColor`, `interiorColor`, `lightColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 실제 문짝은 항상 두 개다. `panels`와 `lightColor`는 스키마에 있으나 렌더에서 쓰지 않는다. 공개 전 닫힌 프레임의 틈을 확인하고 발화 전에는 문 레이어 시간만 고정한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `content` | `string` | 아니요 | `"A new scene is waiting inside."` | 300글자 이하 |
| `image` | `string` | 아니요 | `""` | — |
| `panels` | `integer` | 아니요 | — | 1–2 |
| `direction` | `string` | 아니요 | `"horizontal"` | `"horizontal"`, `"vertical"` |
| `doorColor` | `string` | 아니요 | `"var(--vdk-secondary)"` | — |
| `interiorColor` | `string` | 아니요 | `"var(--vdk-background)"` | — |
| `lightColor` | `string` | 아니요 | — | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C038",
  "props": {
    "content": "The next opportunity is open.",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 34 · C039 · Animated Benefit Checklist

[구현 소스](src/components/vol2.js)

- **실행 ID** `C039`
- **기능과 활용** 항목을 순차 표시하고 통과·실패·대기 상태를 구분한다.
- **이미지·SVG** 항목 SVG 아이콘 `items[].icon`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `accentColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `items`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 상태별 기호는 구현이 결정하고 아이콘은 별도다. 정답 단서가 되는 상태는 공개 전에 화면에 올리지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `items` | `object[]` | 예 | `[{"text":"Priority access","status":"pass","icon":"◆"},{"text":"Flexible schedule","status":"pass","icon":"◐"},{"text":"Final review","status":"pending","icon":"□"}]` | 1개 이상 |
| `items[].text` | `string` | 예 | — | 72글자 이하 |
| `items[].status` | `string` | 아니요 | — | `"pass"`, `"fail"`, `"pending"` |
| `items[].icon` | `string` | 아니요 | — | — |
| `accentColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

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
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 35 · C040 · Animated Clock Movement

[구현 소스](src/components/vol2.js)

- **실행 ID** `C040`
- **기능과 활용** 시곗바늘과 수치로 시각 변화를 보여 준다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 입력은 자정 기준 분이다. 역방향은 보간 순서를 반대로 하며 자정 통과를 자동 계산하지 않는다. 초침은 분 값과 독립적으로 회전한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `startMinutes` | `number` | 아니요 | `540` | 0–1439 |
| `endMinutes` | `number` | 아니요 | `1020` | 0–1439 |
| `showSeconds` | `boolean` | 아니요 | `true` | — |
| `direction` | `string` | 아니요 | `"forward"` | `"forward"`, `"reverse"` |
| `color` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C040",
  "props": {
    "startMinutes": 540,
    "endMinutes": 1020,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 36 · C042 · Animated Badge Promotion

[구현 소스](src/components/vol2.js)

- **실행 ID** `C042`
- **기능과 활용** 등급을 순차로 바꿔 승급·단계 변화를 설명한다.
- **이미지·SVG** 등급 SVG 아이콘 `levels[].icon`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `levels[].color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 등급 색은 각 행의 `color`다. 등급 번호는 0부터 시작하며 애니메이션 도중 중간 등급도 표시된다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `levels` | `object[]` | 예 | `[{"label":"BRONZE","icon":"Ⅰ","color":"#525252"},{"label":"SILVER","icon":"Ⅱ","color":"#737373"},{"label":"GOLD","icon":"Ⅲ","color":"#A3A3A3"},{"label":"STAR","icon":"★","color":"#D4D4D4"}]` | 1개 이상 |
| `levels[].label` | `string` | 예 | — | 32글자 이하 |
| `levels[].icon` | `string` | 예 | — | — |
| `levels[].color` | `string` | 예 | — | — |
| `fromIndex` | `integer` | 아니요 | `0` | 0–20 |
| `toIndex` | `integer` | 아니요 | `3` | 0–20 |
| `glow` | `number` | 아니요 | `0` | 0–60 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C042",
  "props": {
    "fromIndex": 0,
    "toIndex": 3,
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 37 · C043 · Animated Profile Card

[구현 소스](src/components/vol2.js)

- **실행 ID** `C043`
- **기능과 활용** 인물 사진과 역할·소개를 함께 공개한다.
- **이미지·SVG** 프로필 이미지 또는 SVG `image`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `accentColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 사진이 없으면 이름에서 이니셜을 만든다. 좌우·상하 배치에서 사진 비율과 긴 소개의 잘림을 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `image` | `string` | 아니요 | `""` | — |
| `name` | `string` | 예 | `"Alex Kim"` | 32글자 이하 |
| `role` | `string` | 아니요 | `"Creative Director"` | 48글자 이하 |
| `description` | `string` | 아니요 | `"Stories, systems, and motion design."` | 240글자 이하 |
| `layout` | `string` | 아니요 | `"left"` | `"left"`, `"right"`, `"stack"` |
| `accentColor` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C043",
  "props": {
    "image": "/assets/atlas-portrait.svg",
    "name": "Alex Kim",
    "role": "Creative Director",
    "description": "Stories, systems, and motion design.",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 38 · C044 · Animated Card Grid

[구현 소스](src/components/vol2.js)

- **실행 ID** `C044`
- **기능과 활용** 카드를 지정한 열로 배치해 기능이나 목록을 소개한다.
- **이미지·SVG** 각 카드의 SVG 아이콘 `items[].icon`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `items[].color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `items`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 카드별 `color`와 공통 테마를 쓴다. 열 수는 작은 화면에서 본문 길이와 함께 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `items` | `object[]` | 예 | `[{"title":"Sunrise","text":"Warm start","icon":"●","color":"var(--vdk-primary)"},{"title":"Bloom","text":"Growth","icon":"✦","color":"var(--vdk-primary)"},{"title":"Flow","text":"Momentum","icon":"≈","color":"var(--vdk-primary)"},{"title":"Signal","text":"Clarity","icon":"◆","color":"var(--vdk-primary)"}]` | 1개 이상 |
| `items[].title` | `string` | 예 | — | 56글자 이하 |
| `items[].text` | `string` | 아니요 | — | 120글자 이하 |
| `items[].icon` | `string` | 아니요 | — | — |
| `items[].color` | `string` | 아니요 | — | — |
| `columns` | `integer` | 아니요 | `2` | 1–6 |
| `gap` | `number` | 아니요 | `14` | 0–48 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C044",
  "props": {
    "columns": 2,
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
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 39 · C046 · Animated Quote Layout

[구현 소스](src/components/vol2.js)

- **실행 ID** `C046`
- **기능과 활용** 문구와 화자·출처를 함께 배치해 인용임을 보여 준다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `color`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 인용부호 모양, 정렬, 색을 바꿀 수 있다. 자막과 인용문이 겹치거나 출처가 잘리지 않도록 배치한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `quote` | `string` | 예 | `"Good design makes a complex idea feel clear."` | 260글자 이하 |
| `attribution` | `string` | 아니요 | `"Design principle"` | 48글자 이하 |
| `source` | `string` | 아니요 | `"Video Design Kit"` | 90글자 이하 |
| `markStyle` | `string` | 아니요 | `"curly"` | `"curly"`, `"line"`, `"minimal"` |
| `align` | `string` | 아니요 | `"left"` | `"left"`, `"center"`, `"right"` |
| `color` | `string` | 아니요 | `"var(--vdk-accent)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C046",
  "props": {
    "quote": "Good design makes a complex idea feel clear.",
    "attribution": "Design principle",
    "source": "Video Design Kit",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 40 · C047 · Animated Map Region Highlight

[구현 소스](src/components/vol2.js)

- **실행 ID** `C047`
- **기능과 활용** 정규화한 다각형 영역의 일부를 지도처럼 강조한다.
- **이미지·SVG** 외부 지도 이미지·SVG 입력 없음. 입력 점으로 내부 SVG를 그림.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `fill`, `stroke`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 실제 지도와 합성하면 좌표계를 맞춘다. 강조 ID는 정의된 영역을 참조한다. 다각형의 지리 정확도는 직접 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `regions` | `object[]` | 예 | `[{"id":"west","label":"West","points":[[0.21,0.23],[0.28,0.15],[0.36,0.19],[0.33,0.32],[0.4,0.42],[0.36,0.56],[0.39,0.68],[0.31,0.76],[0.23,0.72],[0.22,0.64],[0.13,0.61],[0.16,0.53],[0.09,0.48],[0.13,0.42],[0.11,0.33],[0.18,0.34]]},{"id":"central","label":"Central","points":[[0.36,0.19],[0.44,0.13],[0.51,0.17],[0.58,0.14],[0.64,0.22],[0.61,0.33],[0.66,0.45],[0.61,0.56],[0.65,0.68],[0.56,0.72],[0.5,0.83],[0.43,0.79],[0.39,0.68],[0.36,0.56],[0.4,0.42],[0.33,0.32]]},{"id":"east","label":"East","points":[[0.64,0.22],[0.72,0.19],[0.77,0.26],[0.85,0.24],[0.91,0.33],[0.87,0.41],[0.93,0.47],[0.87,0.53],[0.88,0.59],[0.81,0.62],[0.78,0.71],[0.71,0.76],[0.65,0.68],[0.61,0.56],[0.66,0.45],[0.61,0.33]]}]` | 1개 이상 |
| `regions[].id` | `string` | 예 | — | — |
| `regions[].label` | `string` | 아니요 | — | 32글자 이하 |
| `regions[].points` | `[number, number][]` | 예 | — | 3개 이상 · 원소 각 좌표 0–1 |
| `highlightIds` | `string[]` | 예 | `["central"]` | 0개 이상 |
| `fill` | `string` | 아니요 | `"var(--vdk-primary)"` | — |
| `stroke` | `string` | 아니요 | `"var(--vdk-text)"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C047",
  "props": {
    "highlightIds": [
      "central"
    ],
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 41 · C049 · Before & After Comparison

[구현 소스](src/components/vol2.js)

- **실행 ID** `C049`
- **기능과 활용** 두 이미지를 같은 기준에서 비교하며 경계선을 이동한다.
- **이미지·SVG** 전·후 이미지 또는 SVG `beforeImage`, `afterImage`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `handleColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 실제 문구는 BEFORE/AFTER이며 `beforeLabel`, `afterLabel`, `ratio`는 렌더에서 사용하지 않는다. 자동 경계는 `startRatio`에서 1까지 가고, 드래그는 별도 포인터 상태다. 동일한 크롭으로 비교한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `beforeImage` | `string` | 아니요 | `""` | — |
| `afterImage` | `string` | 아니요 | `""` | — |
| `beforeLabel` | `string` | 아니요 | — | 24글자 이하 |
| `afterLabel` | `string` | 아니요 | — | 24글자 이하 |
| `direction` | `string` | 아니요 | `"horizontal"` | `"horizontal"`, `"vertical"` |
| `startRatio` | `number` | 아니요 | `0` | 0–1 |
| `ratio` | `number` | 아니요 | — | 0–1 |
| `handleColor` | `string` | 아니요 | `"#ffffff"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C049",
  "props": {
    "beforeImage": "/assets/watershed-before.svg",
    "afterImage": "/assets/watershed-after.svg",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 42 · C050 · Animated Paper Tear Transition

[구현 소스](src/components/vol2.js)

- **실행 ID** `C050`
- **기능과 활용** 찢기는 종이 경계로 앞 화면을 걷어내 다음 장면을 드러낸다.
- **이미지·SVG** 두 장면 이미지 또는 SVG `fromImage`, `toImage`.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `paperColor`.
- **시간 제어** 카탈로그 900ms, 어댑터 기준 총 900ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 경계 패턴은 시드로 고정한다. 결과를 숨길 때는 공개 전 시작 상태와 경계 가장자리를 검사한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `fromText` | `string` | 아니요 | `"CHAPTER 01"` | 60글자 이하 |
| `toText` | `string` | 아니요 | `"CHAPTER 02"` | 60글자 이하 |
| `fromImage` | `string` | 아니요 | `""` | — |
| `toImage` | `string` | 아니요 | `""` | — |
| `direction` | `string` | 아니요 | `"right"` | `"left"`, `"right"`, `"up"`, `"down"` |
| `edgeAmplitude` | `number` | 아니요 | `7` | 1–20 |
| `seed` | `string` | 아니요 | `"paper-tear"` | — |
| `shadow` | `number` | 아니요 | `18` | 0–40 |
| `paperColor` | `string` | 아니요 | `"#F5F5F5"` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C050",
  "props": {
    "fromText": "ARCHIVE",
    "toText": "THE NEXT CHAPTER",
    "direction": "right",
    "seed": "fixture-tear",
    "durationMs": 900,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 43 · C051 · Converging Flow

[구현 소스](src/components/expansion-one.js)

- **실행 ID** `C051`
- **기능과 활용** 여러 출발 흐름을 하나로 모으며 입력값의 합을 표시한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 1200ms, 어댑터 기준 총 1200ms. `streams`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 흐름선과 원은 테마 강조색이다. 합계는 등장 전부터 표시된다. 합계가 정답이라면 조합 단계에서 해당 레이어를 숨긴다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `streams` | `object[]` | 예 | `[{"label":"유입 A","value":70},{"label":"유입 B","value":45},{"label":"유입 C","value":30}]` | 2–5개 |
| `streams[].label` | `string` | 예 | — | 32글자 이하 |
| `streams[].value` | `number` | 아니요 | — | 0–100 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C051",
  "props": {
    "streams": [
      {
        "value": 70,
        "label": "유입 A"
      },
      {
        "value": 45,
        "label": "유입 B"
      },
      {
        "value": 30,
        "label": "유입 C"
      }
    ],
    "durationMs": 1200,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 44 · C053 · Cycle Diagram

[구현 소스](src/components/expansion-one.js)

- **실행 ID** `C053`
- **기능과 활용** 순환선과 3–6개의 단계를 보여 준다.
- **이미지·SVG** 각 단계의 `icon`은 SVG 전용.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 1200ms, 어댑터 기준 총 1200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 단계 SVG는 중앙 고정이고 `iconSize`만 바꾼다. SVG가 있으면 라벨 생략 가능, 둘 다 비면 오류다. `phaseDesign:none`은 원·테두리를 없애며 단계 자리의 선 마스크는 유지한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `phases` | `object[]` | 예 | `[{"label":"수집"},{"label":"처리"},{"label":"활용"}]` | 3–6개 |
| `phases[].label` | `string` | 아니요 | — | 32글자 이하 |
| `phases[].icon` | `string` | 아니요 | — | — |
| `phases[].iconSize` | `number` | 아니요 | `32` (렌더러 폴백) | 8–112 |
| `phaseDesign` | `string` | 아니요 | `"circle"` | `"circle"`, `"none"` |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C053",
  "props": {
    "phases": [
      {
        "label": "수집"
      },
      {
        "icon": "/assets/atlas-portrait.svg",
        "iconSize": 44
      },
      {
        "label": "활용"
      }
    ],
    "phaseDesign": "none",
    "durationMs": 1200,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 45 · C055 · Layered Cross Section

[구현 소스](src/components/expansion-one.js)

- **실행 ID** `C055`
- **기능과 활용** 쌓인 단면의 층을 차례로 보여 준다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `layers[].color`.
- **시간 제어** 카탈로그 1200ms, 어댑터 기준 총 1200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 층별 `layers[].color`를 지정할 수 있다. 미지정 시 강조색·보조색이 번갈아 적용되며 구현의 층별 불투명도가 남는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `layers` | `object[]` | 예 | `[{"label":"표면"},{"label":"중간층"},{"label":"기반"}]` | 2–6개 |
| `layers[].label` | `string` | 예 | — | 32글자 이하 |
| `layers[].color` | `string` | 아니요 | — | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C055",
  "props": {
    "layers": [
      {
        "label": "표면",
        "color": "#F5F5F5"
      },
      {
        "label": "중간층",
        "color": "#A3A3A3"
      },
      {
        "label": "기반",
        "color": "#525252"
      }
    ],
    "durationMs": 1200,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 46 · C059 · Object Turntable

[구현 소스](src/components/expansion-two.js)

- **실행 ID** `C059`
- **기능과 활용** 한 물체의 앞뒷면을 돌려 보여 준다.
- **이미지·SVG** `frontImage`·`backImage`에 이미지/SVG.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 1200ms, 어댑터 기준 총 1200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 사진은 중앙 카드 전체를 cover하고 둥근 모서리에 잘린다. 사진이 있는 면의 라벨은 비워도 되며 사진과 라벨이 모두 비면 오류다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `frontLabel` | `string` | 아니요 | `"앞면"` | — |
| `backLabel` | `string` | 아니요 | `"뒷면"` | — |
| `frontImage` | `string` | 아니요 | `""` | — |
| `backImage` | `string` | 아니요 | `""` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C059",
  "props": {
    "backLabel": "",
    "frontLabel": "",
    "frontImage": "/assets/watershed-before.svg",
    "backImage": "/assets/watershed-after.svg",
    "durationMs": 1200,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 47 · C060 · Perspective Path

[구현 소스](src/components/expansion-two.js)

- **실행 ID** `C060`
- **기능과 활용** 원근이 적용된 통로에 경유 마커를 차례로 보여 준다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 1200ms, 어댑터 기준 총 1200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 마커 위치는 배열 순서의 고정 간격이다. 5개를 넣으면 마지막 마커가 프레임 위로 벗어날 수 있다. 실제 경로 설명에는 C091을 사용하거나 자료의 좌표를 별도로 표현한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `milestones` | `object[]` | 예 | `[{"label":"출발"},{"label":"경유"},{"label":"도착"}]` | 2–5개 |
| `milestones[].label` | `string` | 예 | — | 32글자 이하 |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C060",
  "props": {
    "milestones": [
      {
        "label": "출발"
      },
      {
        "label": "경유"
      },
      {
        "label": "도착"
      }
    ],
    "durationMs": 1200,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 48 · C064 · Opening Book

[구현 소스](src/components/expansion-three.js)

- **실행 ID** `C064`
- **기능과 활용** 오른쪽 책장이 왼쪽으로 넘어가며 다음 양면을 보여 준다.
- **이미지·SVG** 전·후 네 면의 `leftPhoto`, `rightPhoto`, `nextLeftPhoto`, `nextRightPhoto`에 이미지/SVG.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 1200ms, 어댑터 기준 총 1200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 사진은 쪽 윤곽에 맞춰 잘린다. 시작 면은 글씨 또는 사진이 필요하다. 다음 면 사진을 비우면 같은 쪽 시작 사진을 재사용한다. 뒤집힌 쪽 사진이 거울처럼 바뀌지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `leftPage` | `string` | 아니요 | `"처음"` | — |
| `leftPhoto` | `string` | 아니요 | `""` | — |
| `rightPage` | `string` | 아니요 | `"다음"` | — |
| `rightPhoto` | `string` | 아니요 | `""` | — |
| `nextLeftPage` | `string` | 아니요 | `""` | — |
| `nextLeftPhoto` | `string` | 아니요 | `""` | — |
| `nextRightPage` | `string` | 아니요 | `""` | — |
| `nextRightPhoto` | `string` | 아니요 | `""` | — |
| `durationMs` | `number` | 아니요 | 900ms 또는 테마의 `animationDuration` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | 테마의 `animationEasing` (modern은 `easeOut`) | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C064",
  "props": {
    "rightPage": "",
    "leftPage": "",
    "leftPhoto": "/assets/terrain.svg",
    "rightPhoto": "/assets/watershed-before.svg",
    "nextLeftPhoto": "/assets/watershed-after.svg",
    "nextRightPhoto": "/assets/terrain-mono.svg",
    "durationMs": 1200,
    "easing": "easeOut"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 49 · C066 · Vinyl Playback

[구현 소스](src/components/expansion-four.js)

- **실행 ID** `C066`
- **기능과 활용** 바늘이 LP에 닿은 뒤 판과 중앙 사진을 함께 돌린다.
- **이미지·SVG** 중앙 원형 라벨의 이미지/SVG `recordPhoto`.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `turns`, `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 처음 25%에 바늘이 접근하고 이후 전체 지정 회전을 수행한다. 사진은 원형으로 잘리며 중심 핀은 남는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `turns` | `number` | 아니요 | `2` | 0.25–6 |
| `recordPhoto` | `string` | 아니요 | `""` | — |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C066",
  "props": {
    "turns": 2,
    "durationMs": 2200,
    "easing": "linear",
    "recordPhoto": "/assets/atlas-portrait.svg"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 50 · C067 · Padlock

[구현 소스](src/components/expansion-four.js)

- **실행 ID** `C067`
- **기능과 활용** 열쇠 모양과 고리의 움직임으로 잠금·해제를 설명한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `lockColor`.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `lockColor`는 몸체와 열쇠 모양 및 밝게 보정한 하이라이트를 바꾼다. 고리는 테마 글씨·보조색을 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `action` | `string` | 아니요 | `"unlock"` | `"unlock"`, `"lock"` |
| `lockColor` | `string` | 아니요 | `"#ffbc49"` | — |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C067",
  "props": {
    "action": "unlock",
    "durationMs": 2200,
    "easing": "linear",
    "lockColor": "#727272"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 51 · C068 · Instant Camera

[구현 소스](src/components/expansion-four.js)

- **실행 ID** `C068`
- **기능과 활용** 플래시 후 인화지가 배출되고 이미지가 서서히 나타난다.
- **이미지·SVG** 인화 이미지/SVG `instantPhoto`.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 미지정 시 `landscape`의 낮·밤 그림을 쓴다. 종이는 배출구 아래로만 표시된다. 공개 전 플래시·인화 이미지·자막이 먼저 보이지 않는지 확인한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `landscape` | `string` | 아니요 | `"day"` | `"day"`, `"night"` |
| `instantPhoto` | `string` | 아니요 | `""` | — |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C068",
  "props": {
    "landscape": "day",
    "durationMs": 2200,
    "easing": "linear",
    "instantPhoto": "/assets/atlas-portrait.svg"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 52 · C069 · Seedling Growth

[구현 소스](src/components/expansion-four.js)

- **실행 ID** `C069`
- **기능과 활용** 줄기와 잎의 성장을 보여 준다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `growth`는 성장 정도다. 내부 식물색은 고정이다. 생물의 실제 성장 속도나 축척으로 사용하려면 별도 자료를 제시한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `growth` | `number` | 아니요 | `1` | 0–1 |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C069",
  "props": {
    "growth": 1,
    "durationMs": 2200,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 53 · C070 · Signal Dish

[구현 소스](src/components/expansion-four.js)

- **실행 ID** `C070`
- **기능과 활용** 접시 안테나 끝에서 전파가 퍼지는 모습이다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `waveColor`.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `waveColor`는 전파와 끝의 구체에 함께 적용된다. `pulses`는 진행 중 반복 패턴 조절이며 물리 단위나 실측 주파수 표시가 아니다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `pulses` | `integer` | 아니요 | `2` | 1–5 |
| `waveColor` | `string` | 아니요 | `"#ff815c"` | — |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C070",
  "props": {
    "pulses": 2,
    "durationMs": 2200,
    "easing": "linear",
    "waveColor": "#86C8F0"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 54 · C073 · Crane Lift

[구현 소스](src/components/expansion-five.js)

- **실행 ID** `C073`
- **기능과 활용** 크레인이 화물을 들어 올리고 옆으로 이동한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `lift`는 들어 올리는 정도다. 도형 자체의 색과 크기는 구현에 정해져 있으므로 실제 하중이나 길이로 해석하지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `lift` | `number` | 아니요 | `0.88` | 0–1 |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C073",
  "props": {
    "lift": 0.88,
    "durationMs": 2200,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 55 · C074 · Eclipse Passage

[구현 소스](src/components/expansion-five.js)

- **실행 ID** `C074`
- **기능과 활용** 천체가 다른 광원을 가리는 과정을 설명한다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** `coverage`는 가리는 정도다. 과학적 각지름이나 정확한 식 시각을 자동 계산하지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `coverage` | `number` | 아니요 | `1` | 0–1 |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C074",
  "props": {
    "coverage": 1,
    "durationMs": 2200,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 56 · C076 · Gear Mesh

[구현 소스](src/components/expansion-six.js)

- **실행 ID** `C076`
- **기능과 활용** 두 톱니가 맞물려 반대 방향과 서로 다른 각속도로 돈다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 등록된 색상 입력은 `driverColor`, `followerColor`.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 큰 톱니·작은 톱니의 색을 각각 지정한다. 돌림 방향을 바꿔도 이 구현의 톱니 수와 회전비는 고정이다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `direction` | `string` | 아니요 | `"forward"` | `"forward"`, `"reverse"` |
| `driverColor` | `string` | 아니요 | `"#f4f4f4"` | — |
| `followerColor` | `string` | 아니요 | `"#a6a6a6"` | — |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C076",
  "props": {
    "direction": "forward",
    "durationMs": 2200,
    "easing": "linear",
    "driverColor": "#F4F4F4",
    "followerColor": "#A6A6A6"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 57 · C089 · Compass Alignment

[구현 소스](src/components/expansion-eight.js)

- **실행 ID** `C089`
- **기능과 활용** 나침반 바늘이 방위각으로 정렬되는 장면이다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 바늘의 내부 강조색은 고정이다. `heading`은 각도 입력이며 실제 센서나 지도 방향과 자동 연동되지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `heading` | `number` | 아니요 | `67` | -180–180 |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C089",
  "props": {
    "heading": 67,
    "durationMs": 2200,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 58 · C091 · Route Trace

[구현 소스](src/components/expansion-nine.js)

- **실행 ID** `C091`
- **기능과 활용** 이동 표식과 이미 지나온 경로를 동시에 보여 준다.
- **이미지·SVG** 외부 지도·SVG 입력 없음. 정규화 좌표로 내부 SVG를 그림.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 연속 경유점은 같은 좌표일 수 없다. 표식은 구간별 길이 비례로 움직이고 실제 도로를 추정하지 않는다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `stops` | `object[]` | 예 | `[{"x":0.05,"y":0.75,"label":"출발"},{"x":0.24,"y":0.28,"label":"수거"},{"x":0.51,"y":0.51,"label":"환승"},{"x":0.72,"y":0.22,"label":"분류"},{"x":0.95,"y":0.48,"label":"도착"}]` | 2–12개 |
| `stops[].x` | `number` | 예 | — | 0–1 |
| `stops[].y` | `number` | 예 | — | 0–1 |
| `stops[].label` | `string` | 아니요 | — | 16글자 이하 |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C091",
  "props": {
    "stops": [
      {
        "x": 0.05,
        "y": 0.75,
        "label": "출발"
      },
      {
        "x": 0.24,
        "y": 0.28,
        "label": "수거"
      },
      {
        "x": 0.51,
        "y": 0.51,
        "label": "환승"
      },
      {
        "x": 0.72,
        "y": 0.22,
        "label": "분류"
      },
      {
        "x": 0.95,
        "y": 0.48,
        "label": "도착"
      }
    ],
    "durationMs": 2200,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 59 · C092 · Parallel Progress

[구현 소스](src/components/expansion-nine.js)

- **실행 ID** `C092`
- **기능과 활용** 한 축에서 작업별 시작·끝과 겹침을 동시에 보여 준다.
- **이미지·SVG** 없음.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2200ms, 어댑터 기준 총 2200ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 각 항목은 `end > start`여야 한다. 입력 범위는 0–100이며 시각 단위 변환과 의미 표시는 별도로 정한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `lanes` | `object[]` | 예 | `[{"label":"자료 수집","start":0,"end":56},{"label":"화면 제작","start":18,"end":85},{"label":"검수","start":66,"end":100}]` | 2–5개 |
| `lanes[].label` | `string` | 예 | — | 16글자 이하 |
| `lanes[].start` | `number` | 예 | — | 0–100 |
| `lanes[].end` | `number` | 예 | — | 0–100 |
| `durationMs` | `number` | 아니요 | `2200` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C092",
  "props": {
    "lanes": [
      {
        "label": "자료 수집",
        "start": 0,
        "end": 56
      },
      {
        "label": "화면 제작",
        "start": 18,
        "end": 85
      },
      {
        "label": "검수",
        "start": 66,
        "end": 100
      }
    ],
    "durationMs": 2200,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 60 · C094 · Image Match Cut

[구현 소스](src/components/image-match-cut.js)

- **실행 ID** `C094`
- **기능과 활용** 두 이미지의 기준점을 맞추며 확대·축소하다가 지정 시점에 컷을 교체한다.
- **이미지·SVG** `before.src`, `after.src`에 이미지/SVG.
- **색상·테마** 공통 테마 적용. 별도 색상 키가 등록돼 있지 않다.
- **시간 제어** 카탈로그 2800ms, 어댑터 기준 총 2800ms. `durationMs`, `delayMs`, `holdDurationMs`, `repeat`, `speed`, `easing`.
- **조합 주의** 좌표는 cover로 자른 프레임 기준이다. 가장자리가 비지 않도록 구현이 필요 최소 배율을 높일 수 있다. 정확한 컷 시점은 `cutPercent`이며 연속 슬라이드 비교는 C049를 사용한다.

| 입력 경로 | 자료형 | 필수 | 기본값 | 허용 범위·조건 |
| --- | --- | --- | --- | --- |
| `before` | `object` | 예 | `{"src":"/assets/watershed-before.svg","x":0.335,"y":0.6,"zoom":1.65}` | 정의된 키만 허용 |
| `before.src` | `string` | 예 | `"/assets/watershed-before.svg"` | — |
| `before.x` | `number` | 예 | `0.335` | 0.2–0.8 |
| `before.y` | `number` | 예 | `0.6` | 0.2–0.8 |
| `before.zoom` | `number` | 예 | `1.65` | 1–4 |
| `after` | `object` | 예 | `{"src":"/assets/watershed-after.svg","x":0.335,"y":0.55,"zoom":1.65}` | 정의된 키만 허용 |
| `after.src` | `string` | 예 | `"/assets/watershed-after.svg"` | — |
| `after.x` | `number` | 예 | `0.335` | 0.2–0.8 |
| `after.y` | `number` | 예 | `0.55` | 0.2–0.8 |
| `after.zoom` | `number` | 예 | `1.65` | 1–4 |
| `cutPercent` | `number` | 아니요 | `50` | 25–75 |
| `durationMs` | `number` | 아니요 | `2800` | 0 이상 |
| `delayMs` | `number` | 아니요 | 0ms | 0 이상 |
| `holdDurationMs` | `number` | 아니요 | 0ms | 0 이상 |
| `repeat` | `integer` | 아니요 | 0 | 0 이상 |
| `speed` | `number` | 아니요 | 1 | 0.01 이상 |
| `easing` | `string` | 아니요 | `"linear"` | `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"` |

**실행 예시**

```json
{
  "id": "C094",
  "props": {
    "before": {
      "src": "/assets/watershed-before.svg",
      "x": 0.335,
      "y": 0.6,
      "zoom": 1.65
    },
    "after": {
      "src": "/assets/watershed-after.svg",
      "x": 0.335,
      "y": 0.55,
      "zoom": 1.65
    },
    "cutPercent": 50,
    "durationMs": 2800,
    "easing": "linear"
  },
  "theme": {
    "preset": "modern"
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 61 · C095 · Smartphone Frame

세로·가로, 전면 카메라 표시, 기기 색상, 내부 이미지·영상, 화면 스크롤과 자식 레이어.

좌표, 시간, 이미지·영상 입력과 하위 배열의 상세 스키마는 [디바이스 조합 가이드](docs/device-composition.md)와 [API 레지스트리](src/registry/api.json)를 참고한다.

| 키 | 자료형 | 기본값 | 범위 |
| --- | --- | --- | --- |
| `frameX` | `number` | `0.5` | 최소 0 · 최대 1 |
| `frameY` | `number` | `0.5` | 최소 0 · 최대 1 |
| `frameScale` | `number` | `0.95` | 최소 0.1 · 최대 1.5 |
| `frameRotation` | `number` | `0` | 최소 -180 · 최대 180 |
| `deviceColor` | `string` | `"#3a3e45"` | — |
| `screenColor` | `string` | `"#12151b"` | — |
| `shadowEnabled` | `boolean` | `false` | — |
| `enterEffect` | `string` | `"none"` | none, fade, scale, slide |
| `exitEffect` | `string` | `"none"` | none, fade, scale, slide |
| `enterMs` | `number` | `320` | 최소 0 · 최대 3600000 |
| `exitMs` | `number` | `320` | 최소 0 · 최대 3600000 |
| `mediaKind` | `string` | `"auto"` | auto, image, video |
| `mediaSrc` | `string` | `""` | — |
| `mediaFit` | `string` | `"cover"` | contain, cover, fill |
| `mediaX` | `number` | `0` | 최소 -1 · 최대 1 |
| `mediaY` | `number` | `0` | 최소 -1 · 최대 1 |
| `mediaZoom` | `number` | `1` | 최소 0.1 · 최대 5 |
| `videoStartMs` | `number` | `0` | 최소 0 · 최대 3600000 |
| `videoSpeed` | `number` | `1` | 최소 0.1 · 최대 4 |
| `videoLoop` | `boolean` | `false` | — |
| `scrollDirection` | `string` | `"none"` | none, down, up, right, left |
| `scrollFrom` | `number` | `0` | 최소 0 · 최대 1 |
| `scrollTo` | `number` | `1` | 최소 0 · 최대 1 |
| `scrollStartMs` | `number` | `300` | 최소 0 · 최대 3600000 |
| `scrollDurationMs` | `number` | `1700` | 최소 0 · 최대 3600000 |
| `contentLength` | `number` | `1` | 최소 1 · 최대 12 |
| `children` | `array` | `[]` | 최대 12개 |
| `durationMs` | `number` | `2400` | 최소 0 |
| `delayMs` | `number` | — | 최소 0 |
| `holdDurationMs` | `number` | — | 최소 0 |
| `repeat` | `integer` | — | 최소 0 |
| `speed` | `number` | — | 최소 0.01 |
| `easing` | `string` | `"linear"` | linear, easeIn, easeOut, easeInOut |
| `orientation` | `string` | `"vertical"` | vertical, horizontal |
| `showCamera` | `boolean` | `true` | — |

```json
{
  "id": "C095",
  "props": {
    "orientation": "vertical",
    "mediaSrc": "/assets/terrain.svg",
    "scrollDirection": "down",
    "contentLength": 1.8,
    "durationMs": 2400
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 62 · C096 · Monitor Frame

다섯 가지 화면 비율, 받침대 표시, 기기 색상, 내부 이미지·영상, 화면 스크롤과 자식 레이어.

좌표, 시간, 이미지·영상 입력과 하위 배열의 상세 스키마는 [디바이스 조합 가이드](docs/device-composition.md)와 [API 레지스트리](src/registry/api.json)를 참고한다.

| 키 | 자료형 | 기본값 | 범위 |
| --- | --- | --- | --- |
| `frameX` | `number` | `0.5` | 최소 0 · 최대 1 |
| `frameY` | `number` | `0.5` | 최소 0 · 최대 1 |
| `frameScale` | `number` | `0.95` | 최소 0.1 · 최대 1.5 |
| `frameRotation` | `number` | `0` | 최소 -180 · 최대 180 |
| `deviceColor` | `string` | `"#3a3e45"` | — |
| `screenColor` | `string` | `"#12151b"` | — |
| `shadowEnabled` | `boolean` | `false` | — |
| `enterEffect` | `string` | `"none"` | none, fade, scale, slide |
| `exitEffect` | `string` | `"none"` | none, fade, scale, slide |
| `enterMs` | `number` | `320` | 최소 0 · 최대 3600000 |
| `exitMs` | `number` | `320` | 최소 0 · 최대 3600000 |
| `mediaKind` | `string` | `"auto"` | auto, image, video |
| `mediaSrc` | `string` | `""` | — |
| `mediaFit` | `string` | `"cover"` | contain, cover, fill |
| `mediaX` | `number` | `0` | 최소 -1 · 최대 1 |
| `mediaY` | `number` | `0` | 최소 -1 · 최대 1 |
| `mediaZoom` | `number` | `1` | 최소 0.1 · 최대 5 |
| `videoStartMs` | `number` | `0` | 최소 0 · 최대 3600000 |
| `videoSpeed` | `number` | `1` | 최소 0.1 · 최대 4 |
| `videoLoop` | `boolean` | `false` | — |
| `scrollDirection` | `string` | `"none"` | none, down, up, right, left |
| `scrollFrom` | `number` | `0` | 최소 0 · 최대 1 |
| `scrollTo` | `number` | `1` | 최소 0 · 최대 1 |
| `scrollStartMs` | `number` | `300` | 최소 0 · 최대 3600000 |
| `scrollDurationMs` | `number` | `1700` | 최소 0 · 최대 3600000 |
| `contentLength` | `number` | `1` | 최소 1 · 최대 12 |
| `children` | `array` | `[]` | 최대 12개 |
| `durationMs` | `number` | `2400` | 최소 0 |
| `delayMs` | `number` | — | 최소 0 |
| `holdDurationMs` | `number` | — | 최소 0 |
| `repeat` | `integer` | — | 최소 0 |
| `speed` | `number` | — | 최소 0.01 |
| `easing` | `string` | `"linear"` | linear, easeIn, easeOut, easeInOut |
| `aspectRatio` | `string` | `"16:9"` | 16:9, 16:10, 21:9, 4:3, 1:1 |
| `showStand` | `boolean` | `true` | — |

```json
{
  "id": "C096",
  "props": {
    "mediaSrc": "/assets/watershed-after.svg",
    "aspectRatio": "16:9",
    "durationMs": 2400
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 63 · C098 · Browser Window

탭 문구·주소, 창 크기와 둥글기, 밝은·어두운 테마, 화면 스크롤과 자식 레이어.

좌표, 시간, 이미지·영상 입력과 하위 배열의 상세 스키마는 [디바이스 조합 가이드](docs/device-composition.md)와 [API 레지스트리](src/registry/api.json)를 참고한다.

| 키 | 자료형 | 기본값 | 범위 |
| --- | --- | --- | --- |
| `frameX` | `number` | `0.5` | 최소 0 · 최대 1 |
| `frameY` | `number` | `0.5` | 최소 0 · 최대 1 |
| `frameScale` | `number` | `0.95` | 최소 0.1 · 최대 1.5 |
| `frameRotation` | `number` | `0` | 최소 -180 · 최대 180 |
| `deviceColor` | `string` | `"#3a3e45"` | — |
| `screenColor` | `string` | `"#12151b"` | — |
| `shadowEnabled` | `boolean` | `false` | — |
| `enterEffect` | `string` | `"none"` | none, fade, scale, slide |
| `exitEffect` | `string` | `"none"` | none, fade, scale, slide |
| `enterMs` | `number` | `320` | 최소 0 · 최대 3600000 |
| `exitMs` | `number` | `320` | 최소 0 · 최대 3600000 |
| `mediaKind` | `string` | `"auto"` | auto, image, video |
| `mediaSrc` | `string` | `""` | — |
| `mediaFit` | `string` | `"cover"` | contain, cover, fill |
| `mediaX` | `number` | `0` | 최소 -1 · 최대 1 |
| `mediaY` | `number` | `0` | 최소 -1 · 최대 1 |
| `mediaZoom` | `number` | `1` | 최소 0.1 · 최대 5 |
| `videoStartMs` | `number` | `0` | 최소 0 · 최대 3600000 |
| `videoSpeed` | `number` | `1` | 최소 0.1 · 최대 4 |
| `videoLoop` | `boolean` | `false` | — |
| `scrollDirection` | `string` | `"none"` | none, down, up, right, left |
| `scrollFrom` | `number` | `0` | 최소 0 · 최대 1 |
| `scrollTo` | `number` | `1` | 최소 0 · 최대 1 |
| `scrollStartMs` | `number` | `300` | 최소 0 · 최대 3600000 |
| `scrollDurationMs` | `number` | `1700` | 최소 0 · 최대 3600000 |
| `contentLength` | `number` | `1` | 최소 1 · 최대 12 |
| `children` | `array` | `[]` | 최대 12개 |
| `durationMs` | `number` | `2400` | 최소 0 |
| `delayMs` | `number` | — | 최소 0 |
| `holdDurationMs` | `number` | — | 최소 0 |
| `repeat` | `integer` | — | 최소 0 |
| `speed` | `number` | — | 최소 0.01 |
| `easing` | `string` | `"linear"` | linear, easeIn, easeOut, easeInOut |
| `url` | `string` | `"example.com"` | 최대 160글자 |
| `tabName` | `string` | `"새 탭"` | 최대 56글자 |
| `showAddressBar` | `boolean` | `true` | — |
| `showTabs` | `boolean` | `true` | — |
| `windowTheme` | `string` | `"dark"` | light, dark |
| `windowWidth` | `number` | `720` | 최소 300 · 최대 1200 |
| `windowHeight` | `number` | `438` | 최소 180 · 최대 1000 |
| `windowRadius` | `number` | `16` | 최소 0 · 최대 60 |

```json
{
  "id": "C098",
  "props": {
    "tabName": "프로젝트",
    "url": "example.com/project",
    "mediaSrc": "/assets/terrain-mono.svg",
    "scrollDirection": "down",
    "contentLength": 1.6,
    "windowTheme": "light",
    "durationMs": 2400
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```

## 64 · C099 · Mouse Cursor

화살표·손·텍스트 커서, 선형·곡선 경로, 경유점 대기, 클릭·더블클릭·드래그와 파동·강조.

좌표, 시간, 이미지·영상 입력과 하위 배열의 상세 스키마는 [디바이스 조합 가이드](docs/device-composition.md)와 [API 레지스트리](src/registry/api.json)를 참고한다.

| 키 | 자료형 | 기본값 | 범위 |
| --- | --- | --- | --- |
| `cursorType` | `string` | `"arrow"` | arrow, hand, text |
| `coordinateSpace` | `string` | `"stage"` | stage, screen |
| `start` | `object` | `{"x":0.17,"y":0.25}` | — |
| `end` | `object` | `{"x":0.72,"y":0.68,"holdMs":420,"action":"click"}` | — |
| `waypoints` | `array` | `[]` | 최대 18개 |
| `clicks` | `array` | `[]` | 최대 18개 |
| `cursorPath` | `string` | `"curve"` | straight, curve |
| `clickEffect` | `string` | `"ripple"` | none, ripple, highlight |
| `cursorSize` | `number` | `42` | 최소 12 · 최대 120 |
| `cursorColor` | `string` | `"#fbfbfb"` | — |
| `outlineColor` | `string` | `"#171717"` | — |
| `durationMs` | `number` | `2600` | 최소 0 |
| `delayMs` | `number` | — | 최소 0 |
| `holdDurationMs` | `number` | — | 최소 0 |
| `repeat` | `integer` | — | 최소 0 |
| `speed` | `number` | — | 최소 0.01 |
| `easing` | `string` | `"easeInOut"` | linear, easeIn, easeOut, easeInOut |

```json
{
  "id": "C099",
  "props": {
    "waypoints": [
      {
        "x": 0.43,
        "y": 0.56,
        "holdMs": 350,
        "action": "click"
      }
    ],
    "start": {
      "x": 0.24,
      "y": 0.27
    },
    "end": {
      "x": 0.72,
      "y": 0.68,
      "holdMs": 500,
      "action": "doubleClick"
    },
    "durationMs": 2800
  },
  "viewport": {
    "width": 960,
    "height": 540
  }
}
```
