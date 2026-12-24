/**
 * 블로그 안의 주소를 만들어요. 프로젝트 사이트(/blog/)에서도 맞도록 앞부분을 붙여요.
 * 예) href('posts/') → '/posts/' 또는 '/blog/posts/'
 */
export function href(path = ''): string {
  return import.meta.env.BASE_URL.replace(/\/+$/, '') + '/' + path;
}
