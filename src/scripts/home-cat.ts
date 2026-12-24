/**
 * 홈의 고양이: 마우스가 그림에 들어오면 눈을 뜨고, 눈과 앞발로 털실(커서)을 쫓아요. 나가면 잠시 뒤 다시 자요.
 * 좌표는 모두 배경 그림(폭 1200)의 단위예요. 모양은 components/AwakeCat.astro에 있어요.
 */
const SLEEP_AFTER = 1500; // 털실이 나간 뒤 다시 잠들 때까지 (ms)
const REACH = 200; // 앞발이 뻗는 최대 길이
const STIFF = 90; // 앞발이 털실을 따라가는 힘. 클수록 빨라요
const DAMP = 13; // 앞발이 흔들리다 멈추는 정도. 작을수록 출렁여요
const EYES = { x: 651, y: 541 };

export function setupHomeCat(root: ParentNode = document) {
  const sea = root.querySelector<HTMLElement>('.sea-home');
  const picture = sea?.querySelector<HTMLElement>('.sea-picture');
  const cat = sea?.querySelector<SVGSVGElement>('.awake-cat');
  if (!sea || !picture || !cat) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const pupils = [...cat.querySelectorAll('.pupil')];
  const paws = [...cat.querySelectorAll<SVGGElement>('.paw')].map((el) => ({
    el,
    arm: el.querySelectorAll('path.edge, path.fur'),
    tip: el.querySelector('.tip')!,
    left: el.dataset.paw === 'left',
    root: { x: Number(el.dataset.x), y: Number(el.dataset.y) },
    // 어깨에서 발끝까지의 거리와 속도
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  }));

  let mouse: { x: number; y: number } | undefined; // 화면 좌표. 그림 밖이면 없어요
  let useLeft = true;
  let frame = 0;
  let before = 0;
  let bedtime = 0;

  function update(now: number) {
    const step = Math.min(0.032, (now - before) / 1000 || 0.016);
    before = now;
    let moving = false;

    let yarn: { x: number; y: number } | undefined;
    if (mouse) {
      const box = picture!.getBoundingClientRect(); // 스크롤로 그림이 움직여도 맞게 매번 재요
      const unit = box.width / 1200;
      yarn = { x: (mouse.x - box.left) / unit, y: (mouse.y - box.top) / unit };

      const dx = yarn.x - EYES.x;
      const dy = yarn.y - EYES.y;
      const far = Math.hypot(dx, dy) || 1;
      const look = Math.min(1, far / 120);
      for (const pupil of pupils) pupil.setAttribute('transform', `translate(${(dx / far) * look * 7.5} ${(dy / far) * look * 5.5})`);

      // 가운데에서 두 발이 번갈아 나오지 않게 조금 넘어가야 발을 바꿔요
      if (yarn.x < 670) useLeft = true;
      else if (yarn.x > 730) useLeft = false;
    }

    for (const paw of paws) {
      let toX = 0;
      let toY = 0;
      if (yarn && paw.left === useLeft) {
        const dx = yarn.x - paw.root.x;
        const dy = Math.min(yarn.y, 700) - paw.root.y;
        const far = Math.hypot(dx, dy) || 1;
        const long = Math.min(REACH, Math.max(0, far - 12));
        toX = (dx / far) * long;
        toY = (dy / far) * long;
      }
      paw.vx += ((toX - paw.x) * STIFF - paw.vx * DAMP) * step;
      paw.vy += ((toY - paw.y) * STIFF - paw.vy * DAMP) * step;
      paw.x += paw.vx * step;
      paw.y += paw.vy * step;
      if (Math.abs(toX - paw.x) + Math.abs(toY - paw.y) + Math.abs(paw.vx) + Math.abs(paw.vy) > 0.6) moving = true;
      else [paw.x, paw.y, paw.vx, paw.vy] = [toX, toY, 0, 0];
      drawPaw(paw);
    }

    frame = moving ? requestAnimationFrame(update) : 0; // 다 따라갔으면 다음에 움직일 때까지 쉬어요
  }

  function drawPaw({ el, arm, tip, left, root: from, x, y }: (typeof paws)[number]) {
    const long = Math.hypot(x, y);
    el.style.visibility = long < 14 ? 'hidden' : '';
    if (long < 14) return;
    // 덜 뻗었을 때는 팔꿈치가 바깥으로 조금 굽어요
    const bend = (Math.max(0, REACH - long) / long) * 0.22 * (left ? 1 : -1);
    const elbow = `${from.x + x / 2 + y * bend} ${from.y + y / 2 - x * bend}`;
    const line = `M${from.x} ${from.y}Q${elbow} ${from.x + x} ${from.y + y}`;
    for (const path of arm) path.setAttribute('d', line);
    const size = Math.min(1, long / 60);
    const angle = (Math.atan2(y, x) * 180) / Math.PI;
    tip.setAttribute('transform', `translate(${from.x + x} ${from.y + y}) rotate(${angle}) scale(${size})`);
  }

  function wake() {
    if (!frame) {
      before = performance.now();
      frame = requestAnimationFrame(update);
    }
  }

  sea.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || calm.matches) return;
    mouse = { x: event.clientX, y: event.clientY };
    clearTimeout(bedtime);
    cat.dataset.cat = 'awake';
    wake();
  });
  sea.addEventListener('pointerleave', () => {
    if (!mouse) return;
    mouse = undefined;
    wake(); // 발을 거둬요
    clearTimeout(bedtime);
    bedtime = window.setTimeout(() => {
      cat.dataset.cat = 'closing';
      bedtime = window.setTimeout(() => delete cat.dataset.cat, 260);
    }, SLEEP_AFTER);
  });
  addEventListener('scroll', () => mouse && wake(), { passive: true });

  paws.forEach(drawPaw);
}
