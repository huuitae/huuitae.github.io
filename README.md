# huuilog

바다 앞 고양이 그림 위에 유리판을 얹은 개발 블로그예요. [Astro](https://docs.astro.build)로 만들었고, 글은 마크다운으로 써요.

## 맥에서 실행하기

Node.js 22.23.4 이상이 필요해요. 터미널에서 `node -v`로 확인하고, 없거나 낮으면 [nodejs.org](https://nodejs.org)에서 LTS 버전을 설치하세요.

```bash
cd huuilog
npm install      # 처음 한 번
npm run dev      # http://localhost:4321 에서 보기, 고치면 바로 바뀌어요
```

| 명령어 | 하는 일 |
| --- | --- |
| `npm run dev` | 쓰면서 보기 (`draft: true` 글도 보여요) |
| `npm run build` | 올릴 파일을 `dist/`에 만들기 |
| `npm run preview` | 만든 결과를 그대로 확인하기 |
| `npm run check` | 타입 검사 |

같은 와이파이의 아이폰에서 보려면 `npm run dev -- --host`로 켜고, 터미널에 나오는 `Network` 주소를 아이폰 사파리에서 여세요. 이 주소(http)에서는 브라우저가 코드 복사 버튼을 막아서 "복사하지 못했어요"가 나와요. 배포한 https 주소에서는 돼요.

## 새 글 쓰기

`src/content/posts/`에 `my-first-post.md`처럼 파일을 만들어요. 파일 이름이 주소(`/posts/my-first-post/`)가 되니 영어 소문자와 하이픈을 권해요.

```md
---
title: 첫 글
description: 목록에서 제목 아래에 나오는 한 줄
date: 2026-12-25
tag: React
---

여기부터 본문이에요.
```

- **설정값:** 위 네 가지는 꼭 있어야 해요. 빠뜨리거나, 이름을 잘못 쓰거나(`darft`), 날짜가 오늘보다 뒤면 빌드가 멈추고 어느 글인지 알려 줘요. `npm run dev`에서는 이유가 터미널에 나와요.
- **날짜:** `2026-12-25`처럼 하이픈으로 써요.
- **태그:** `src/content.config.ts`의 `tags`에 있는 것만 쓸 수 있어요. 새 태그는 거기에 먼저 더하세요.
- **쓰는 중인 글:** `draft: true`를 넣으면 배포에서 빠져요.
- **목차:** `##` 제목으로 자동으로 만들어요.
- **코드 이름:** 코드 블록 첫 줄에 ` ```ts title="파일이름.ts" `처럼 써요.
- **그림:** `src/content/posts/images/글이름/`에 넣고 `![설명](./images/글이름/파일.png)`으로 불러요. 바로 아랫줄에 `*설명*`을 쓰면 그림 아래에 작은 글씨로 나와요.
- **다른 글 링크:** `[제목](../다른-글/)`처럼 써요.
- **눌러보는 예제:** 파일을 `.mdx`로 만들면 컴포넌트를 넣을 수 있어요. `debounce-input.mdx`를 참고하세요.

## 배포 전에 바꿀 곳

1. **주소:** `site.config.ts`의 `deploy`

   | 저장소 이름 | 블로그 주소 | `repo` 값 |
   | --- | --- | --- |
   | `huuitae.github.io` | `https://huuitae.github.io/` | `''` |
   | 그 밖의 이름, 예: `blog` | `https://huuitae.github.io/blog/` | `'blog'` |

   지금은 첫 번째로 되어 있어요. 여기만 바꾸면 메뉴, 그림, 검색 주소가 모두 따라가요. 두 번째로 바꾸면 내 컴퓨터에서도 `http://localhost:4321/blog/`로 열려요.

2. **소개 글:** `site.config.ts`의 `about`. 프로젝트 이름과 설명도 확인해 주세요. 프로젝트 그림은 `src/assets/projects/`에 16:9로 넣고 파일 이름을 `image`에 적어요.
3. **홈 유리판:** `site.config.ts`의 `home`. `intro`는 블로그 이름 아래의 소개 한 줄, `now`는 요즘 하는 것 한 줄, `memos`는 날마다 하나씩 돌아가며 나오는 한 줄 메모예요. 최신 글과 글 쓴 기록은 글의 `date`로 저절로 채워져요. 글 쓴 기록은 최근 26주에 쓴 글이 없거나 화면 폭이 700px보다 좁으면(휴대폰 세로 화면) 숨겨요.
4. **예시 글:** `sample: true`가 있는 네 편은 예시라서 `draft: true`로 숨겨 뒀어요. 필요 없으면 지우세요. `debounce-input.mdx`를 지우면 `src/components/DebounceDemo.astro`와 `src/scripts/debounce-demo.ts`도 지워도 돼요.

## GitHub Pages에 올리기

1. GitHub에 저장소를 만들고 이 폴더를 `main` 브랜치로 푸시해요. `package-lock.json`도 함께 올려야 해요.
2. 저장소의 **Settings > Pages > Source**를 **GitHub Actions**로 바꿔요.
3. **Actions** 탭에서 `Deploy to GitHub Pages`를 한 번 실행해요. 그다음부터는 `main`에 푸시할 때마다 자동으로 올라가요.

설정은 `.github/workflows/deploy.yml`에 있고 [Astro 공식 안내](https://docs.astro.build/en/guides/deploy/github/)를 따랐어요.

## 폴더 구조

```
site.config.ts            블로그 이름, 주소, 홈 유리판과 소개 내용
src/
  content/posts/          글 (.md, .mdx)
  content.config.ts       글 설정값의 형식
  pages/                  주소 하나에 파일 하나 (Next.js의 pages와 비슷해요)
  layouts/Base.astro      모든 화면의 틀
  components/             Sea(그림 영역), Glass(유리판), Dock(아래 메뉴), Toc(목차)...
  scripts/                브라우저에서 도는 코드
    refract.ts            유리 굴절 계산
    glass.ts              계산한 유리를 화면에 그리기
    post-list.ts          검색과 태그
    home.ts               홈의 한 줄 메모와 글 쓴 기록
    home-scroll.ts        홈에서 스크롤에 따라 그림과 유리판 움직이기
    home-cat.ts           홈의 고양이가 털실(커서)을 쫓게 하기
    theme.ts, post.ts     다크 모드, 읽은 정도와 코드 복사
  styles/                 색과 공통 모양(global.css), 본문 모양(prose.css)
  assets/                 밝은 바다, 밤바다 그림, 털실 커서, 프로젝트 그림
```

`.astro` 파일은 `---` 사이가 빌드할 때만 도는 코드이고, 그 아래가 JSX와 비슷한 화면이에요. Next.js의 서버 컴포넌트처럼 생각하면 편해요.

## 유리 고치기

- **블러 세기:** `src/scripts/glass.ts`의 `1.7`. 시안의 "보통"이에요.
- **휘는 정도, 유리 색:** `src/scripts/refract.ts`의 `glassLook`
- **색:** `src/styles/global.css` 맨 위
- **배경 그림:** `src/assets/sea-light.svg`, `sea-dark.svg`

기기에서 대비를 높이면 유리가 단색 판으로 바뀌어요. 투명도 줄이기 설정도 같은 방식으로 처리했지만, 사파리는 아직 이 설정을 웹페이지에 알려 주지 않아서 크롬과 엣지에서만 바뀌어요.

## 알아둘 점

- `npm install` 뒤에 취약점 6건이 있다는 안내가 나와요(2026-12-24 기준). Astro가 빌드할 때 쓰는 SVG 도구에서 나온 것이고 배포되는 화면에는 들어가지 않아요. `npm audit fix --force`는 Astro를 5버전으로 내려서 블로그가 깨지니 실행하지 마세요.
