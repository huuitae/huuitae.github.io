---
title: 새 글 쓰는 방법
description: 마크다운 파일 하나로 글을 올리는 순서
date: 2026-12-23
tag: 블로그
sample: true
draft: true
---

`src/content/posts` 폴더에 마크다운 파일을 하나 넣으면 글이 돼요. 목록, 태그, 검색, 목차는 자동으로 채워져요.

## 파일 만들기

파일 이름이 글 주소가 돼요. `my-first-post.md`로 만들면 주소는 `/posts/my-first-post/`예요. 주소로 쓰이니 영어 소문자와 하이픈으로 짓는 편이 좋아요.

## 맨 위에 설정값 쓰기

파일은 글 정보로 시작해요.

```md title="my-first-post.md"
---
title: 첫 글
description: 목록에서 제목 아래에 나오는 한 줄
date: 2026-12-25
tag: React
---

여기부터 본문이에요.
```

`title`, `description`, `date`, `tag`는 꼭 있어야 해요. 빠뜨리면 빌드가 멈추고 어느 글인지 알려 줘요. 쓰는 중인 글에는 `draft: true`를 넣으면 내 컴퓨터에서만 보여요.

## 목차

본문에서 `##`로 시작하는 줄이 목차에 들어가요. 더 작은 제목은 `###`로 쓰고, 목차에는 나오지 않아요.

## 다른 글로 연결하기

[마크다운으로 쓸 수 있는 것들](../markdown-examples/)처럼 `../파일이름/`으로 적어요. 블로그 주소가 바뀌어도 끊어지지 않아요.
