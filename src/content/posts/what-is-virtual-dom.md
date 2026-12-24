---
title: Virtual DOM은 무엇인가
description: React의 Virtual DOM과 배열 렌더링에 key를 넣는 이유
date: 2026-01-15
tag: React
---

## Virtual DOM

Critical Rendering Path 과정에서 Reflow와 Repaint 과정이 생기게 되는데 이는 많은 비용이 들기 때문에 자주 발생할 경우에 성능이 악화될 수 있습니다. 그래서 이 문제를 해결하고자 Virtual DOM이 등장하게 됐습니다.

**Virtual DOM**은 DOM Tree를 복제하여 메모리에 저장시킨 자바스크립트 객체입니다. DOM에 대한 정보를 가지고 있지만 DOM을 조작하는 메서드는 가지고 있지 않습니다.

이 작업은 메모리상에서 진행하기 때문에 브라우저에서 작업을 수행할 때와 달리 굉장히 효율적으로 작업을 수행할 수 있습니다.

### React의 Virtual DOM

React에서는 렌더링 이전의 화면 구조와 렌더링 이후의 화면 구조를 가진 두 개의 Virtual DOM 객체를 보유하고 있습니다.

React에서 `Re-rendering`이 발생되면 새로운 내용이 담긴 Virtual DOM을 생성하고, 렌더링 이전의 화면 구조를 담고있던 Virtual DOM과, 새로 생성된 Virtual DOM의 내용을 비교합니다.

그리고 `Diffing` 알고리즘을을 통해 차이가 있는 부분을 효율적으로 찾아내서 최소한의 변경 사항만 실제 DOM에 적용합니다.

이 Diffing 알고리즘은 두 루트 엘리먼트의 타입이 다르면, React는 이전 트리를 버리고 완전히 새로운 트리를 구축합니다. 만약 타입이 같다면 변경된 속성만 갱신합니다. 이어서 해당 노드의 자식들을 재귀적으로 처리합니다.

이 과정을 React는 <strong>Reconciliation(재조정)</strong>이라고 부릅니다.

![이전 Virtual DOM과 새 Virtual DOM을 비교해 달라진 부분만 브라우저 DOM에 반영하는 재조정 과정](./images/what-is-virtual-dom/01.png)
*이미지 출처: momo - Medium*

## 배열을 렌더링 할 때 key를 사용해야 하는 이유

왜 뜬금없이 `key` 얘기를 하는거지? 라고 생각하실 수 있지만, Reconciliation과 관련된 내용입니다.

React에서 배열을 렌더링할 때 key 속성을 넣지 않고 실행한다면 콘솔창에 key에 관련된 오류가 발생하게 됩니다.

key는 요소의 목록을 만들 때 포함해야하는 특수한 문자열 속성인데요, 이 속성은 어떤 항목을 변경, 추가, 삭제할지 식별하는 것을 돕는 역할을 합니다.

```html
<ul>
  <li>second</li>
  <li>third</li>
</ul>
```

원래 있던 요소에서

```html
<ul>
  <li>first</li>
  <!--추가됨-->
  <li>second</li>
  <li>third</li>
</ul>
```

이렇게 맨 위에 새로운 요소를 하나 추가한다고 했을 때, 여기서 리액트는 `<li>second</li>`와 `<li>third</li>`의 트리를 유지하는 것이 아니라, `<ul>`안의 모든 자식들을 변경하게 됩니다.

조금 더 구체적으로 설명하자면, key가 없을 때 React는 **배열의 인덱스(순서)를 key처럼 사용**합니다. 따라서 맨 앞에 새로운 요소가 추가되면, React는 다음과 같이 인식합니다.

- `0번째` 요소가 `<li>second</li>`에서 `<li>first</li>`로 **내용이 변경되었다.**
- `1번째` 요소가 `<li>third</li>`에서 `<li>second</li>`로 **내용이 변경되었다.**
- `2번째` 요소로 `<li>third</li>`가 **새로 추가되었다.**

이런 비효율을 해결하기 위해 key 속성을 사용하여 기존 Virtual DOM 트리와 변경된 Virtual DOM 트리의 자식들이 일치하는 지 확인합니다.

```html
<ul>
  <li key="1">first</li>
  <!--추가됨-->
  <li key="2">second</li>
  <li key="3">third</li>
</ul>
```

이제 이전과는 다르게 새로운 요소가 맨 첫 번째에 추가되어도, 기존에 있던 요소는 유지하고 새로운 요소가 추가됩니다.
