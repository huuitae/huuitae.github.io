---
title: Next.js middleware로 라우트 가드 구축하기
description: Next.js의 middleware 사용해서 라우트 가드와 이전 페이지 이동 기능 구현
date: 2026-01-18
tag: Next.js
---

## Next.js middleware

Next.js의 `middleware`는 라우트가 렌더링 되기 전에 서버에서 코드를 실행할 때 사용됩니다. 들어오는 요청에 따라 응답을 재작성하거나 redirect, 헤더 수정 등의 작업을 할 수 있습니다.

이 middleware를 사용해서 사용자가 로그인된 상태인지 판단하고, 로그인되지 않은 상태라면 로그인 페이지로 이동하는 기능을 구현해보도록 하겠습니다.

이 글은 Next.js 15를 기준으로 작성했습니다. Next.js 16부터는 middleware의 이름이 proxy로 바뀌어 파일은 `proxy.ts`, 함수 이름은 `proxy`로 작성합니다.

## Middleware 구현하기

src 디렉토리 하위에 `middleware.ts` 파일을 생성하는 것으로 미들웨어를 정의할 수 있습니다.

```ts
const middleware = (request: NextRequest) => {};

export default middleware;
```

미들웨어를 정의할 때 `NextRequest` 타입의 매개변수를 받아 사용할 수 있습니다. 이 매개변수는 HTTP 요청을 나타내는 객체입니다.

쿠키에 저장된 토큰을 사용해서 로그인 여부를 확인하는 방법을 사용하도록 하겠습니다. 쿠키가 있는지만 확인하는 것이므로, 토큰이 유효한지는 데이터를 요청할 때 서버에서 다시 확인해야 합니다.

```ts
const middleware = (request: NextRequest) => {
  const token = request.cookies.get('accessToken')?.value;
  const requestedPage = request.nextUrl.pathname;

  if (!token) {
    if (requestedPage === '/login' || requestedPage === '/signup') {
      return NextResponse.next();
    }

    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirect', requestedPage);

    return NextResponse.redirect(url);
  }
};
```

- `token`: accessToken 이름의 쿠키 값
- `requestedPage`: 요청된 페이지의 경로를 나타내는 문자열

토큰이 없을 때(로그인 상태가 아닐 때) `if (requestedPage === '/login' || requestedPage === '/signup')` 구문으로 로그인, 회원가입 페이지 이동 요청은 허용합니다.

그 외의 요청은 복사한 `request.nextUrl`을 사용하여 로그인 페이지로 이동하도록 경로를 변경합니다. `url.searchParams.set()`을 사용하여 `redirect` 쿼리스트링으로 이전에 요청한 페이지 경로를 설정합니다.

그 후 `NextResponse.redirect(url)`을 리턴하여 로그인 페이지로 redirect 합니다. 로그인 페이지에서 로그인이 성공할 경우 `redirect` 쿼리스트링 값을 사용해 next의 `redirect()` 함수로 이전에 요청한 페이지 경로로 이동하게 됩니다.

```js
// mypage로의 요청이 있을 때

const requestedPage = request.nextUrl.pathname // '/mypage';
const url = { href: 'http://localhost:3000/mypage', origin: ... };  // request 객체
url.pathname = '/login'
// { href: 'http://localhost:3000/login', ...}

url.searchParams.set('redirect', requestedPage);
// { href: 'http://localhost:3000/login?redirect=/mypage', ...}

// login.ts
const redirectUrl = formData.get("redirect")?.toString() ?? "/";
const isInternal = /^\/(?![/\\\s])/.test(redirectUrl); // 우리 사이트 경로만 허용
redirect(isInternal ? redirectUrl : "/");
```

`redirect` 값은 누구나 주소창에 입력할 수 있기 때문에, 다른 사이트 주소가 들어오면 `/`로 이동하도록 확인합니다.

이제 토큰이 있을 경우를 처리해주는 코드를 작성하겠습니다.

```js
if (requestedPage === '/login' || requestedPage === '/signup') {
  return NextResponse.redirect(new URL('/myprofile', request.url));
}
```

토큰이 있을 때(로그인 상태일 때) 로그인, 회원가입 페이지 이동 요청이 있다면 /myprofile 페이지로 이동시킵니다.

## config 설정하기

`middleware.ts` 파일에서 config 객체를 생성해서 내보낼 수 있습니다. 해당 객체는 미들웨어가 적용될 경로를 지정할 수 있습니다.

```ts
export const config = {
  matcher: [
    '/myprofile',
    '/wine/:path*',
    '/register/:path*',
    '/review/:path*',
    '/login',
    '/signup',
  ],
};
```

단일 경로의 경우에는 문자열 하나만 작성하면 되지만 여러 경로를 포함하고 싶을 땐 `matcher` 속성에 배열로 경로를 선언해줍니다. `/:path*`는 해당 경로와 그 아래의 모든 경로를 포함합니다.

전체 코드

```ts
import { NextRequest, NextResponse } from 'next/server';

const middleware = (request: NextRequest) => {
  const token = request.cookies.get('accessToken')?.value;
  const requestedPage = request.nextUrl.pathname;

  if (!token) {
    if (requestedPage === '/login' || requestedPage === '/signup') {
      return NextResponse.next();
    }

    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirect', requestedPage);

    return NextResponse.redirect(url);
  }

  if (requestedPage === '/login' || requestedPage === '/signup') {
    return NextResponse.redirect(new URL('/myprofile', request.url));
  }

  return NextResponse.next();
};

export const config = {
  matcher: [
    '/myprofile',
    '/wine/:path*',
    '/register/:path*',
    '/review/:path*',
    '/login',
    '/signup',
  ],
};

export default middleware;
```

> [_Next.js 한글문서 middleware_](https://nextjs-ko.org/docs/app/building-your-application/routing/middleware)
