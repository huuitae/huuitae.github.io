/**
 * 넓은 화면의 홈에서 스크롤에 맞춰 그림과 유리판을 움직여요.
 *  1) 처음: 최신 글만 담긴 작은 유리판이 아래쪽 가운데에 있고, 흰 바탕은 맨 아래에 살짝만 보여요.
 *  2) 내리는 동안: 흰 바탕, 고양이 그림, 유리판이 함께 올라가고, 유리판은 커지면서 나머지 칸이 나타나요.
 *  3) 흰 바탕이 다 올라와 멈춘 뒤: 유리판이 조금 더 올라가다가 왼쪽으로 옮겨 가고, 오른쪽에 글 목록이 나타나요.
 * 흰 바탕은 CSS(position: sticky)로 올라오고 멈춰요. 여기서는 멈출 자리와 나머지가 움직일 거리를 계산해요.
 */
const WIDE = '(min-width: 1024px) and (min-height: 560px) and (orientation: landscape) and (scripting: enabled)';
const TOP = 92; // 다 올라간 유리판의 위쪽 여백. 로고 아래예요 (px)
const SMALL = 420; // 처음 유리판의 폭. pages/index.astro의 --small과 같게 두세요
const BOTTOM = 88; // 처음 유리판의 아래쪽 여백. 메뉴 바로 위예요

const between = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
/** from~to 사이를 0~1로 바꾸고, 천천히 시작해서 천천히 멈추게 해요. */
const ease = (value: number, from: number, to: number) => {
  const t = between(0, (value - from) / (to - from), 1);
  return t * t * (3 - 2 * t);
};

export function setupHomeScroll(root: ParentNode = document) {
  const panel = root.querySelector<HTMLElement>('.panel');
  const cells = root.querySelector<HTMLElement>('.panel .cells');
  const picture = root.querySelector<HTMLElement>('.sea-home .sea-picture');
  const intro = root.querySelector<HTMLElement>('.sea-home .intro');
  const sheet = root.querySelector<HTMLElement>('.sheet');
  const inner = root.querySelector<HTMLElement>('.sheet .inner');
  const rest = root.querySelector<HTMLElement>('.rest');
  if (!panel || !cells || !picture || !sheet || !inner || !rest) return;
  const wide = matchMedia(WIDE);

  let rise = 1; // 흰 바탕이 멈출 때까지 스크롤하는 거리
  let slide = 1; // 그 뒤로 유리판이 왼쪽으로 가는 동안 스크롤하는 거리
  let settle = 0; // 제목이 두 줄이라 작은 유리판이 높을 때 처음부터 그림을 올려 둘 높이
  let shift = 0; // 그림이 올라가는 높이
  let small = { width: 0, height: 0, top: 0 }; // 처음의 작은 유리판
  let full = { width: 0, height: 0, top: 0, left: 0 }; // 다 커져서 왼쪽에 놓인 유리판
  let frame = 0;

  function measure() {
    if (wide.matches) {
      slide = rest!.offsetHeight;
      rise = Math.max(1, document.documentElement.scrollHeight - innerHeight - slide);
      const peek = parseFloat(getComputedStyle(sheet!).getPropertyValue('--peek'));
      const hold = innerHeight - peek - rise; // 멈춘 흰 바탕의 위쪽 끝
      sheet!.style.setProperty('--hold', `${hold}px`);

      // 작은 유리판에는 첫 칸(최신 글)만 보여요
      const { width, height, top } = cells!.getBoundingClientRect();
      const first = cells!.firstElementChild!.getBoundingClientRect().bottom - top + 6;
      small = { width: SMALL, height: first, top: innerHeight - BOTTOM - first };
      settle = Math.min(0, 140 - first); // 그림의 처음 자리(Sea.astro)는 유리판 높이 140px에 맞춰져 있어요
      full = { width, height, top: Math.max(TOP, hold - height / 2), left: inner!.getBoundingClientRect().left };

      // 고양이 턱(원본 폭 1200에서 세로 634)이 멈춘 흰 바탕 바로 위에 오게 올려요.
      // 모자(세로 377부터)가 화면 위로 잘리면 턱이 조금 가려질 만큼만 덜 올려요.
      const unit = picture!.offsetWidth / 1200;
      const chin = hold - 12 - (picture!.offsetTop + 634 * unit);
      const hat = 8 - (picture!.offsetTop + 377 * unit);
      shift = Math.min(settle, between(chin, hat, chin + 24 * unit));
    }
    update();
  }

  function update() {
    if (!wide.matches) return;
    const up = between(0, scrollY / rise, 1);
    const left = between(0, (scrollY - rise) / slide, 1);

    const grow = ease(up, 0.1, 0.9);
    const width = mix(small.width, full.width, grow);
    const height = mix(small.height, full.height, grow);
    const y = mix(small.top, full.top + 32, up) - 32 * ease(left, 0, 0.5);
    const x = mix((document.documentElement.clientWidth - width) / 2, full.left, ease(left, 0.2, 0.95));
    panel!.style.setProperty('--width', `${width}px`);
    panel!.style.setProperty('--height', `${height}px`);
    panel!.style.setProperty('--more', `${ease(up, 0.4, 0.9)}`);
    panel!.style.transform = `translate(${x}px, ${y}px)`;

    picture!.style.transform = `translateY(${mix(settle, shift, up)}px)`;
    if (intro) intro.style.opacity = `${1 - ease(up, 0.1, 0.5)}`; // 유리판이 이 자리로 오기 전에 사라져요
    inner!.style.setProperty('--show', `${ease(left, 0.5, 0.95)}`);
    sheet!.toggleAttribute('data-docked', left > 0.7);
    document.dispatchEvent(new Event('glassmove'));
  }

  function next() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }

  // Tab으로 아직 안 보이는 칸이나 글 목록에 가면, 그것이 보이는 자리까지 스크롤해요.
  document.addEventListener('focusin', ({ target }) => {
    if (!wide.matches || !(target as Element).matches(':focus-visible')) return;
    const top = inner.contains(target as Node) ? rise + slide : cells.querySelector('.log') === target ? rise : 0;
    if (scrollY < top) requestAnimationFrame(() => scrollTo({ top }));
  });

  addEventListener('scroll', next, { passive: true });
  addEventListener('resize', measure);
  wide.addEventListener('change', () => {
    if (!wide.matches) {
      panel.style.cssText = picture.style.cssText = '';
      if (intro) intro.style.opacity = '';
    }
    measure();
  });
  // 글꼴이 늦게 와서 높이가 달라질 때
  const watcher = new ResizeObserver(measure);
  watcher.observe(sheet);
  watcher.observe(cells);
}
