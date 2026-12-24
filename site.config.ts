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
  description: 'React와 Next.js로 화면을 만들면서 겪은 문제와 해결한 과정을 기록합니다.',
};

/** 홈에 나오는 내용. 최신 글은 저절로 바뀌고, 아래 셋은 직접 써요. */
export const home = {
  /** 블로그 이름 아래에 나오는 소개 한 줄. 비워 두면('') 사라져요. */
  intro: 'React와 Next.js로 만들며 겪은 문제를 기록합니다',
  /** 요즘 하는 것. 비워 두면('') 칸이 사라져요. */
  now: 'Spring Boot 공부',
  /** 한 줄 메모. 날마다 하나씩 돌아가며 나와요. 모두 지우면([]) 칸이 사라져요. */
  memos: [
    'key가 없으면 React는 배열의 순서를 key처럼 씁니다',
    '에러 바운더리는 이벤트 핸들러의 에러를 잡지 못합니다',
    'dialog는 showModal()로 열어야 모달이 됩니다',
    '입력이 멈춘 뒤에 저장하면 API 호출이 줄어듭니다',
    'defer 스크립트는 HTML 파싱이 끝난 뒤 실행됩니다',
    'generateMetadata의 느린 요청은 화면 전환을 늦출 수 있습니다',
    'query key는 queryOptions로 한곳에 모아 둡니다',
  ],
};

/** 소개 화면에 나오는 내용 */
export const about = {
  subtitle: 'huui의 개발 기록',
  intro:
    'React와 Next.js로 화면을 만들면서 맡은 기능을 어떻게 구현했는지, 어디서 막혔고 어떻게 해결했는지 기록합니다. 동작하는 코드에서 끝내지 않고, 왜 그렇게 되는지와 더 나은 방법은 없는지도 함께 찾아봅니다.',
  /** image는 src/assets/projects에 넣은 그림의 파일 이름이에요. 16:9 비율이 잘 맞고, 빼면 글만 나와요. */
  projects: [
    {
      name: 'Rolling',
      image: 'rolling.webp',
      summary: '온라인 롤링 페이퍼를 만들고 공유하는 서비스',
      role: '이모지 반응, 카카오톡·URL 공유',
      note: '기초 프로젝트, JavaScript',
      url: 'https://github.com/huuitae/Rolling',
    },
    {
      name: 'WHYNE',
      image: 'whyne.webp',
      summary: '와인 리뷰를 보고 고를 수 있는 와인 리뷰 플랫폼',
      role: '로그인·회원가입, 와인 등록·수정, 라우트 가드',
      note: '중급 프로젝트, TypeScript',
      url: 'https://github.com/Part-3-2/WHYNE',
    },
    {
      name: 'coworkers',
      image: 'coworkers.webp',
      summary: '그룹의 할 일을 함께 관리하는 협업용 To-do 서비스',
      role: '팀장, 할 일 목록·상세, 마이 히스토리',
      note: '심화 프로젝트, TypeScript',
      url: 'https://github.com/Part-4-1/coworkers',
    },
  ],
  links: [{ name: 'GitHub', note: 'huuitae', url: 'https://github.com/huuitae' }],
};
