---
title: 브라우저는 어떤 방식을 거쳐서 내용을 보여주는 걸까?
description: 브라우저가 화면을 그리는 방식 알아보기
date: 2026-01-14
tag: HTML&CSS
---

![바이트가 문자, 토큰, 노드를 거쳐 DOM이 되는 과정](./images/how-does-a-browser-display-content/02.webp)

## 브라우저가 화면을 그리는 과정

브라우저가 서버에 요청한 HTML, CSS 파일을 받으면 각각 파싱을 시작하여 **DOM 트리, CSSOM 트리**로 변환합니다. 이때 **JavaScript를 만나게 되면 파싱을 중단한 뒤 JavaScript 파일을 먼저** 다운로드하고 실행합니다.

그 후 다시 파싱을 진행하게 됩니다. 따라서 `<script>`태그를 `<body>` 태그의 맨 아래에 두거나 `<script defer>`를 사용해서 HTML 파싱이 종료된 후 JavaScript를 실행하도록 합니다.

여기서 잠시 DOM과 CSSOM에 대해 간단하게 알아보겠습니다.

## DOM(Document Object Model)

DOM(문서 객체 모델)은 HTML, XML 문서의 프로그래밍 인터페이스로, 프로그래밍 언어들이 사용할 수 있게 `nodes`와 `objects`로 문서를 표현합니다.

DOM 트리에 있는 요소는 모두 객체로 이루어져있습니다. **태그는 요소 노드**, 태그 안에 있는 **문자열, 공백, 줄넘김은 텍스트 노드**가 됩니다. 텍스트 노드는 자식 노드를 가질 수 없기 때문에 잎 노드(leaf node)가 됩니다.

이렇게 만들어진 DOM 객체를 JavaScript의 `document` 객체로 접근하여 사용할 수 있습니다.

## CSSOM(CSS Object Model)

CSSOM도 DOM을 생성하는 것과 같은 프로세스로 트리 구조를 가지게 됩니다. 그 후 **cascading룰**을 통해 스타일 적용 우선순위가 세분화 됩니다.

## Render Tree

DOM과 CSSOM 생성 후 브라우저는 이 **두 개의 트리를 결합하여 Render Tree**를 만듭니다.

![DOM과 CSSOM을 합쳐 만든 렌더 트리](./images/how-does-a-browser-display-content/01.webp)
*Render Tree*

이때 `<script>`, `<meta>`태그는 렌더링 되지 않기 때문에 생략되고, `display: none`이 적용된 요소는 트리에서 제외됩니다. 그 후 각 노드에 일치하는 CSSOM이 적용되고 콘텐츠와 계산된 스타일이 있는 표출되는 노드를 함께 내보냅니다.

## Layout

렌더 트리가 준비되면 레이아웃 단계로 넘어갑니다. 현재 렌더 트리는 **기기의 뷰포트에 맞는 정확한 위치와 크기**는 계산하지 않은 상태입니다. 이를 계산하는 단계를 레이아웃(리플로우)라고 합니다. 브라우저는 정확한 크기와 위치를 파악하기 위해 렌더 트리를 순회합니다.

## Paint

이제 뷰포트에 맞는 정확한 위치와 크기를 파악했으니 렌더 트리의 **각 노드를 화면의 실제 픽셀로 변환하는 최종 단계인 Painting** 작업을 수행하게 됩니다. 이 과정을 **Critical Rendering Path** 라고 합니다.

**DOM이 변경되거나 크기, 위치를 바꾸는 CSS 애니메이션이 실행되면 Reflow와 Repaint**가 실행되는데 이를 최적화 하는 것이 중요합니다.

---

> [렌더링 트리 생성, 레이아웃 및 페인트 - web.dev](https://web.dev/articles/critical-rendering-path/render-tree-construction?hl=ko)
