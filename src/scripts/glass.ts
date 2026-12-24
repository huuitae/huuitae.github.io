/**
 * 유리판(.glass)에 굴절된 배경을 그려 넣어요.
 * 뒤에 비치는 건 그림(Sea.astro)과, 그 아래쪽을 덮는 단색 바탕(.sheet)이에요.
 * 크기나 밝기가 바뀔 때만 다시 그려요. 스크롤할 때는 유리판이 따로 움직이는 넓은 화면의 홈에서만 다시 그려요.
 * 그리지 못하면 global.css의 흐린 유리(backdrop-filter)가 그대로 보여요.
 */
import seaLight from '../assets/sea-light.svg?url';
import seaDark from '../assets/sea-dark.svg?url';
import { glassLook, makeLens, refract, soften, type Lens } from './refract';
import { isDark } from './theme';

const AROUND = 40;
const MOVING = 0.5; // 유리판이 움직이는 동안의 배율. 낮을수록 빠르고 거칠어요
const MAX_PIXELS = 3_000_000; // 유리판이 아주 클 때 계산이 길어지지 않게 하는 한도
const images = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string) {
  let image = images.get(src);
  if (!image) {
    image = new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = src;
    });
    images.set(src, image);
  }
  return image;
}

/** 화면 배율로 미리 그려 둔 작은 그림. 유리판이 움직이는 동안 매번 SVG를 다시 그리지 않으려고 써요. */
let small: { image: HTMLImageElement; width: number; canvas: HTMLCanvasElement } | undefined;
function smallPicture(image: HTMLImageElement, width: number, height: number) {
  if (small?.image !== image || small.width !== width) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * MOVING);
    canvas.height = Math.round(height * MOVING);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    small = { image, width, canvas };
  }
  return small.canvas;
}

const lenses = new WeakMap<Element, { key: string; lens: Lens }>();

/** moving이면 움직이는 중이라 거칠고 빠르게 그려요. 멈추면 선명하게 다시 그려요. */
function draw(sea: HTMLElement, sheet: HTMLElement | null, panes: HTMLElement[], image: HTMLImageElement, moving: boolean) {
  const dark = isDark();
  const picture = sea.querySelector('.sea-picture');
  const area = sea.getBoundingClientRect();
  if (!picture || !area.width || !area.height) return;
  const at = picture.getBoundingClientRect(); // 배경 그림의 크기와 자리는 CSS가 정해요
  const source = moving ? smallPicture(image, at.width, at.height) : image;

  const cover = sheet?.getBoundingClientRect();
  const coverStyle = sheet && getComputedStyle(sheet);

  for (const glass of panes) {
    // 유리판과 그 둘레만 그려요. 둘레는 가장자리에서 흐려지고 휘어 들어오는 만큼의 여유예요.
    const box = glass.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const left = Math.max(area.left, box.left - AROUND);
    const top = Math.max(area.top, box.top - AROUND);
    const width = Math.min(area.right, box.right + AROUND) - left;
    const height = box.bottom + AROUND - top;

    let ratio = moving ? MOVING : Math.min(2, devicePixelRatio || 1);
    if (width * height * ratio * ratio > MAX_PIXELS) ratio = Math.sqrt(MAX_PIXELS / width / height);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(
      source,
      (at.left - left) * ratio,
      (at.top - top) * ratio,
      at.width * ratio,
      at.height * ratio,
    );
    // 단색 바탕은 그 위에 놓인 유리판에만 비쳐요. 그림 안의 밝기 버튼에는 비치지 않아요.
    if (cover && coverStyle && !sea.contains(glass) && cover.top < top + height) {
      const corner = parseFloat(coverStyle.borderTopLeftRadius) * ratio;
      const y = (cover.top - top) * ratio;
      context.fillStyle = coverStyle.backgroundColor;
      context.beginPath();
      context.roundRect((area.left - left) * ratio, y, area.width * ratio, canvas.height - y + corner, corner);
      context.fill();
    }
    // 1.7이 "보통" 블러예요. 0.85면 약하게, 2.9면 강하게 흐려져요.
    const cell = moving ? 2 : 4;
    const radius = Math.max(1, Math.round((1.7 * ratio * 4) / cell));
    const soft = soften(context.getImageData(0, 0, canvas.width, canvas.height), cell, radius);
    const pane = {
      x: Math.round((box.left - left) * ratio),
      y: Math.round((box.top - top) * ratio),
      width: Math.max(1, Math.round(box.width * ratio)),
      height: Math.max(1, Math.round(box.height * ratio)),
      radius: parseFloat(getComputedStyle(glass).borderTopLeftRadius) * ratio,
    };
    const look = glassLook(dark, box.height < 60, ratio);
    // 테두리 빛은 멈췄을 때와 같은 굵기로 보이게 해요
    if (moving) look.rimSharpness *= Math.min(2, devicePixelRatio || 1) / ratio;
    // 움직이는 동안에는 크기가 그대로라서 유리의 휘는 모양을 한 번만 계산해 두고 써요
    let lens: Lens | undefined;
    if (moving) {
      const key = [pane.width, pane.height, pane.radius, dark].join();
      const saved = lenses.get(glass);
      lens = saved?.key === key ? saved.lens : makeLens(pane, look);
      lenses.set(glass, { key, lens });
    }
    const pixels = refract(soft, pane, look, lens);

    let layer = glass.querySelector<HTMLCanvasElement>(':scope > canvas');
    if (!layer) {
      layer = document.createElement('canvas');
      layer.setAttribute('aria-hidden', 'true');
      glass.prepend(layer);
    }
    layer.width = pane.width;
    layer.height = pane.height;
    layer.getContext('2d')!.putImageData(new ImageData(pixels, pane.width, pane.height), 0, 0);
    glass.dataset.drawn = '';
  }
}

export function setupGlass(root: ParentNode = document) {
  const sea = root.querySelector<HTMLElement>('.sea');
  if (!sea) return;
  const sheet = root.querySelector<HTMLElement>('.sheet');
  const panes = [...root.querySelectorAll<HTMLElement>('.glass')];

  let image: HTMLImageElement | undefined;
  let frame = 0;
  const fail = () => {
    for (const glass of panes) delete glass.dataset.drawn;
  };
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(async () => {
      try {
        const dark = isDark();
        const loaded = await loadImage(dark ? seaDark : seaLight);
        if (dark !== isDark()) return; // 불러오는 동안 밝기가 바뀌었으면 다음 차례에 그려요
        image = loaded;
        draw(sea, sheet, panes, image, false);
      } catch {
        fail();
      }
    });
  };
  // 화면 폭이 바뀌거나 글꼴이 늦게 와서 유리판 크기가 달라질 때 (처음 한 번도 여기서 그려요)
  // 움직이면서 커지는 동안은 건너뛰어요. 그때는 아래의 glassmove가 그려요.
  let moved = -Infinity;
  const watcher = new ResizeObserver(() => {
    if (performance.now() - moved > 140) redraw();
  });
  watcher.observe(sea);
  panes.forEach((glass) => watcher.observe(glass));
  document.addEventListener('themechange', () => {
    image = undefined;
    redraw();
  });

  // 홈에서 유리판이 움직이는 동안(scripts/home-scroll.ts)에는 거칠게 바로 그리고, 멈추면 선명하게 그려요.
  let still = 0;
  document.addEventListener('glassmove', () => {
    clearTimeout(still);
    still = window.setTimeout(redraw, 140);
    try {
      if (!image) return;
      moved = performance.now();
      draw(sea, sheet, panes, image, true);
    } catch {
      fail();
    }
  });
}
