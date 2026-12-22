# 디바이스 프레임과 커서 조합

공개 카탈로그 61–64번은 C095(스마트폰), C096(모니터), C098(브라우저 창), C099(마우스 커서)다. C097은 목록에서 제외한 ID다. [API 레지스트리](../src/registry/api.json)에 전체 입력 타입, 기본값과 범위가 있다. 기존 인스턴스와 같은 `createComponent`와 `viewport`를 사용한다.

## 화면과 시간 좌표

- `mediaSrc`는 브라우저에서 읽을 수 있는 자산 경로나 데이터 URL이다. `mediaKind`를 자동으로 두면 확장자나 데이터 URL에서 이미지·영상을 구분한다. 확장자가 없는 원격 영상은 `video`로 지정한다. 빈 문자열은 배경색만 표시한다.
- `frameX/frameY`는 출력 크기에 대한 0–1 중심 좌표다. `frameScale`은 자동 맞춤 배율에 곱하고 `frameRotation`은 도 단위다. `mediaX/Y`는 화면 너비·높이에 대한 이동량이며 `mediaZoom`은 화면 가운데를 기준으로 확대한다.
- `scrollFrom/To`는 스크롤 범위 내 0–1 값이다. 아래·오른쪽은 문서 처음에서 끝으로, 위·왼쪽은 반대 방향으로 진행한다. 미디어 고유 비율로 스크롤 축의 길이를 계산하고, `contentLength`로 그 축의 최소 길이(화면 배수)를 지정할 수 있다.
- `scrollStartMs`, `scrollDurationMs`, `enterMs`, `exitMs`는 컴포넌트 로컬 모션의 밀리초다. `videoStartMs`와 `videoSpeed`로 그 시간에 대응하는 영상 위치를 정한다. 미디어는 무음으로 표시된다.
- 프레임 안의 자식은 `props.children`에 `id`, `props`와 필요에 따라 `theme`, `space`, `x/y/width/height`, `startMs/endMs`를 지정한다. 자식의 위치는 선택한 영역의 왼쪽 위 기준이다. `screen`은 스크롤되지 않는 화면, `content`는 스크롤되는 콘텐츠, `stage`는 프레임과 함께 변형되지 않는 전체 장면이다. 프레임 안 두 영역은 화면 윤곽에서 잘린다. 한 장면 트리는 5단계 중첩과 총 32개 자식까지 허용한다.
- 커서의 기본 좌표계는 `stage`다. 프레임에 넣은 커서의 `coordinateSpace`를 `screen`으로 설정하면 화면에 고정된다. 자식의 `space`를 명시하면 그 영역을 우선한다. `start/end/waypoints` 좌표는 선택한 영역 기준 0–1이며 `holdMs`와 `action`을 지정할 수 있다. `clicks`는 `x/y/timeMs/action`을 가진 시간 순서 이벤트다. 끝 지점 클릭은 `end.holdMs`로 표시 시간을 남긴다.
- 영상 캡처에는 반드시 `await instance.renderAtAsync(timeMs)`를 사용한다. 화면 내부 영상의 탐색과 디코딩, 중첩된 영상의 준비까지 기다린다. 실시간 플레이어는 기존 `renderAt` 호출로 최신 시각을 전달한다. 사용이 끝나면 `destroy()`를 호출한다.

## 다섯 가지 실행 예시

```json
[
  {
    "id": "C095",
    "viewport": {"width":540,"height":960},
    "props": {
      "mediaSrc":"/assets/terrain.svg","scrollDirection":"down","contentLength":2,
      "children":[{"id":"C099","props":{"coordinateSpace":"screen","start":{"x":0.2,"y":0.3},"end":{"x":0.7,"y":0.66,"action":"click","holdMs":400}}}]
    }
  },
  {
    "id": "C096",
    "viewport": {"width":960,"height":540},
    "props": {
      "children":[
        {"id":"C098","props":{"url":"example.com/overview","mediaSrc":"/assets/terrain-mono.svg"}},
        {"id":"C099","space":"screen","props":{"cursorType":"hand","cursorPath":"straight"}}
      ]
    }
  },
  {
    "id": "C096",
    "viewport": {"width":960,"height":540},
    "props": {
      "aspectRatio":"16:10",
      "children":[{"id":"C098","props":{"children":[{"id":"barChart","props":{"data":[{"label":"첫째","value":12},{"label":"둘째","value":19}]}}]}}]
    }
  },
  {
    "id": "C095",
    "viewport": {"width":960,"height":540},
    "props": {
      "orientation":"horizontal",
      "children":[
        {"id":"mapMarker","props":{"src":"/assets/terrain.svg","text":"출발"}},
        {"id":"C091","props":{"stops":[{"x":0.1,"y":0.7,"label":"출발"},{"x":0.35,"y":0.4,"label":"경유"},{"x":0.85,"y":0.4,"label":"도착"}]}}
      ]
    }
  },
  {
    "id": "C098",
    "viewport": {"width":960,"height":540},
    "props": {
      "windowTheme":"light","showTabs":false,
      "children":[{"id":"C094","props":{"cutPercent":55}}]
    }
  }
]
```

배열의 각 객체를 `createComponent`에 전달한다. JSON 예시의 주소는 화면에 표시하는 문구다. 브라우저 페이지나 운영체제 커서를 제어하지 않는다.

`npm run test:devices`는 이미지·영상 포맷, 영상 프레임 역탐색, 중첩 조합, 위치, 클리핑과 순환 거부를 검사한다. 두 프로젝트 비교에서 `COMPARE_REVIEW_DIR`을 지정하면 신규 네 항목의 대표 PNG를 보존한다.
