/**
 * 블로그 설정은 이 파일 한 곳에서 바꿔요.
 *
 * GitHub Pages 주소는 저장소 이름에 따라 두 가지예요.
 *
 *  1) 사용자 사이트: 저장소 이름이 <아이디>.github.io
 *     주소 https://<아이디>.github.io/          → repo: ''
 *  2) 프로젝트 사이트: 저장소 이름이 그 밖의 이름(예: blog)
 *     주소 https://<아이디>.github.io/blog/     → repo: 'blog'
 */
export const deploy = {
  origin: 'https://huuitae.github.io',
  repo: '',
};

export const site = {
  title: 'huuilog',
  author: 'huui',
  description: 'React와 Next.js로 화면을 만들면서 막혔던 문제와 푼 방법을 적어요.',
};

/** 소개 화면에 나오는 내용 */
export const about = {
  subtitle: 'huui의 개발 기록',
  // 예시 문장이에요. 직접 쓴 글로 바꿔 주세요.
  intro:
    'React와 Next.js로 화면을 만들면서 막혔던 문제와 푼 방법을 적어요. 나중에 다시 찾아볼 저를 위해, 그리고 같은 문제를 만난 분을 위해 써요.',
  projects: [
    { name: 'Rolling', note: '기초 프로젝트, JavaScript', url: 'https://github.com/huuitae/Rolling' },
    { name: 'WHYNE', note: '중급 프로젝트, TypeScript', url: 'https://github.com/Part-3-2/WHYNE' },
    { name: 'coworkers', note: '심화 프로젝트, TypeScript', url: 'https://github.com/Part-4-1/coworkers' },
  ],
  links: [{ name: 'GitHub', note: 'huuitae', url: 'https://github.com/huuitae' }],
};
