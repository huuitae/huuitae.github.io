/**
 * 넓은 화면의 홈에서 스크롤에 맞춰 유리판을 움직여요.
 *  1) 처음: 유리판은 가운데, 흰 바탕은 화면 아래에 숨어 있어요.
 *  2) 내리는 동안: 흰 바탕과 유리판이 함께 올라가요.
 *  3) 끝까지 내리면: 유리판이 왼쪽으로 옮겨 가고 오른쪽에 글 목록이 나타나요.
 * 모양은 pages/index.astro의 CSS가 정하고, 여기서는 얼마나 움직일지만 계산해요.
 */
const WIDE = '(min-width: 1024px) and (min-height: 640px) and (orientation: landscape) and (scripting: enabled)';
const NEAR_END = 24; // 끝에서 이만큼 남으면 다 내린 것으로 봐요 (px)
const TOP = 100; // 다 올라간 유리판의 위쪽 여백. 로고 아래예요

const between = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));

export function setupHomeScroll(root: ParentNode = document) {
  const panel = root.querySelector<HTMLElement>('.panel');
  const picture = root.querySelector<HTMLElement>('.sea-home .sea-picture');
  const sheet = root.querySelector<HTMLElement>('.sheet');
  const inner = root.querySelector<HTMLElement>('.sheet .inner');
  if (!panel || !picture || !sheet || !inner) return;
  const page = panel.closest<HTMLElement>('.page')!;
  const wide = matchMedia(WIDE);

  let end = 0; // 스크롤할 수 있는 높이
  let lift = 0; // 끝까지 내렸을 때 유리판이 올라간 높이
  let shift = 0; // 끝까지 내렸을 때 그림이 올라간 높이
  let slideUntil = 0;
  let frame = 0;

  function measure() {
    end = document.documentElement.scrollHeight - innerHeight;
    const sheetTop = sheet!.getBoundingClientRect().top + scrollY - end; // 끝까지 내렸을 때 흰 바탕의 위쪽 끝
    const start = panel!.offsetTop;
    const goal = Math.max(TOP, Math.min(start, sheetTop - panel!.offsetHeight / 2)); // 반은 그림에, 반은 흰 바탕에
    lift = goal - start;
    // 그림은 고양이 얼굴(원본 1200x900에서 세로 634까지)이 흰 바탕에 가리지 않을 만큼만 올려요.
    const face = picture!.offsetTop + picture!.offsetWidth * 0.75 * 0.704;
    shift = Math.min(0, sheetTop - 12 - face);
    const left = inner!.getBoundingClientRect().left;
    panel!.style.setProperty('--side', `${Math.round(left - panel!.offsetLeft)}px`);
    update();
  }

  function update() {
    if (!wide.matches) return page.removeAttribute('data-docked');
    const progress = end > 0 ? between(0, scrollY / end, 1) : 0;
    panel!.style.setProperty('--lift', `${lift * progress}px`);
    picture!.style.setProperty('--shift', `${shift * progress}px`);
    const docked = end > 0 && end - scrollY <= NEAR_END;
    if (docked !== page.hasAttribute('data-docked')) {
      page.toggleAttribute('data-docked', docked);
      slideUntil = performance.now() + 800; // 옆으로 옮겨 가는 동안(0.7초) 유리도 계속 다시 그려요
    }
    document.dispatchEvent(new Event('glassmove'));
    if (performance.now() < slideUntil) next();
  }

  function next() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }

  addEventListener('scroll', next, { passive: true });
  addEventListener('resize', measure);
  wide.addEventListener('change', measure);
  new ResizeObserver(measure).observe(sheet); // 글꼴이 늦게 와서 높이가 달라질 때
}
