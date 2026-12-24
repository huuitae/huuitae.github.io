---
title: 마크다운으로 쓸 수 있는 것들
description: 그림, 표, 인용, 코드가 블로그에서 보이는 모습
date: 2026-12-22
tag: 블로그
sample: true
draft: true
---

글에 자주 쓰는 모양을 모았어요. 이 파일을 열어서 그대로 따라 쓰면 돼요.

## 글자

**굵은 글자**, *기울인 글자*, ~~지운 글자~~, `코드 글자`를 쓸 수 있고, [링크](https://docs.astro.build/en/guides/markdown-content/)도 넣을 수 있어요.

> 인용은 줄 앞에 `>`를 붙여요.

## 목록

- 순서가 없는 목록
- 하이픈으로 시작해요

1. 순서가 있는 목록
2. 숫자로 시작해요

## 그림

그림은 글 옆 `images` 폴더에 넣고 상대 주소로 불러요. 빌드할 때 알맞은 크기와 형식으로 바꿔 줘요.

![겨울 바다 앞에서 모자와 목도리를 하고 자는 주황색 고양이](./images/cat.png)

## 표

| 문법 | 결과 |
| --- | --- |
| `## 제목` | 목차에 들어가는 제목 |
| `### 제목` | 작은 제목 |
| `---` | 가로줄 |

## 코드

언어 이름 뒤에 `title="파일이름"`을 붙이면 코드 위에 이름이 나와요.

```tsx title="Greeting.tsx"
// 줄이 길면 옆으로 밀어서 봐요
export function Greeting({ name }: { name: string }) {
  return <p className="greeting">{name}님, 반가워요. 오늘은 어떤 문제를 풀었나요?</p>;
}
```

이름을 붙이지 않으면 언어가 나와요.

```bash
npm run dev
```
