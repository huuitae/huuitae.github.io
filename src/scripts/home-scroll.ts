/**
 * 넓은 화면의 홈에서 스크롤에 맞춰 그림과 유리판을 움직여요.
 *  1) 처음: 유리판은 한가운데, 흰 바탕은 맨 아래에 조금만 보여요.
 *  2) 내리는 동안: 흰 바탕, 고양이 그림, 유리판이 함께 올라가요.
 *  3) 흰 바탕이 다 올라와 멈춘 뒤: 유리판이 조금 더 올라가다가 왼쪽으로 옮겨 가고, 오른쪽에 글 목록이 나타나요.
 * 흰 바탕은 CSS(position: sticky)로 올라오고 멈춰요. 여기서는 멈출 자리와 나머지가 움직일 거리를 계산해요.
 */
const WIDE = '(min-width: 1024px) and (min-height: 640px) and (orientation: landscape) and (scripting: enabled)';
const TOP = 92; // 다 올라간 유리판의 위쪽 여백. 로고 아래예요 (px)

const between = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));
/** from~to 사이를 0~1로 바꾸고, 천천히 시작해서 천천히 멈추게 해요. */
const ease = (value: number, from: number, to: number) => {
  const t = between(0, (value - from) / (to - from), 1);
  return t * t * (3 - 2 * t);
};

export function setupHomeScroll(root: ParentNode = document) {
  const panel = root.querySelector<HTMLElement>('.panel');
  const picture = root.querySelector<HTMLElement>('.sea-home .sea-picture');
  const sheet = root.querySelector<HTMLElement>('.sheet');
  const inner = root.querySelector<HTMLElement>('.sheet .inner');
  const rest = root.querySelector<HTMLElement>('.rest');
  if (!panel || !picture || !sheet || !inner || !rest) return;
  const wide = matchMedia(WIDE);

  let rise = 1; // 흰 바탕이 멈출 때까지 스크롤하는 거리
  let slide = 1; // 그 뒤로 유리판이 왼쪽으로 가는 동안 스크롤하는 거리
  let lift = 0; // 유리판이 올라가는 높이
  let side = 0; // 유리판이 왼쪽으로 가는 거리
  let shift = 0; // 그림이 올라가는 높이
  let frame = 0;

  function measure() {
    if (wide.matches) {
      slide = rest!.offsetHeight;
      rise = Math.max(1, document.documentElement.scrollHeight - innerHeight - slide);
      const peek = parseFloat(getComputedStyle(sheet!).getPropertyValue('--peek'));
      const hold = innerHeight - peek - rise; // 멈춘 흰 바탕의 위쪽 끝
      sheet!.style.setProperty('--hold', `${hold}px`);

      const start = panel!.offsetTop;
      lift = Math.max(TOP, Math.min(start - 100, hold - panel!.offsetHeight / 2)) - start;
      side = inner!.getBoundingClientRect().left - panel!.offsetLeft;
      // 고양이 얼굴(원본 1200x900에서 세로 634까지)이 멈춘 흰 바탕 바로 위에 오게 올려요.
      const face = picture!.offsetTop + picture!.offsetWidth * 0.75 * 0.704;
      shift = Math.min(0, hold - 12 - face);
    }
    update();
  }

  function update() {
    if (!wide.matches) return;
    const up = between(0, scrollY / rise, 1);
    const left = between(0, (scrollY - rise) / slide, 1);
    const y = lift * (0.75 * up + 0.25 * ease(left, 0, 0.5));
    const x = side * ease(left, 0.2, 0.95);
    panel!.style.transform = `translate(${x}px, ${y}px)`;
    picture!.style.transform = `translateY(${shift * up}px)`;
    inner!.style.setProperty('--show', `${ease(left, 0.5, 0.95)}`);
    sheet!.toggleAttribute('data-docked', left > 0.7);
    document.dispatchEvent(new Event('glassmove'));
  }

  function next() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }

  addEventListener('scroll', next, { passive: true });
  addEventListener('resize', measure);
  wide.addEventListener('change', () => {
    if (!wide.matches) panel.style.transform = picture.style.transform = '';
    measure();
  });
  new ResizeObserver(measure).observe(sheet); // 글꼴이 늦게 와서 높이가 달라질 때
}
