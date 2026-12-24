---
title: CSS만으로 따라오는 목차 만들기
description: position sticky가 멈추지 않을 때 확인할 것
date: 2026-12-20
tag: HTML&CSS
sample: true
draft: true
---

넓은 화면에서 이 블로그의 목차는 스크롤을 따라와요. 자바스크립트 없이 `position: sticky` 한 줄로 만든 거예요.

## 기본 모양

```css title="toc.css"
.toc {
  position: sticky;
  top: 20px;
  align-self: start;
}
```

`top`은 화면 위에서 얼마나 떨어져 멈출지 정해요. 이 값이 없으면 붙지 않아요.

## 붙지 않을 때

- **부모의 overflow:** 바깥 요소에 `overflow: hidden`이나 `auto`가 있으면 그 요소 안에서만 붙어요. 가로 넘침만 막을 때는 `overflow-x: clip`을 써요.
- **grid 안에서 늘어난 높이:** grid 자식은 기본으로 줄 높이만큼 늘어나서 움직일 자리가 없어요. `align-self: start`로 내용 높이만 쓰게 해요.
- **짧은 부모:** 부모보다 더 멀리는 따라오지 않아요.
