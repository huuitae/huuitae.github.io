/**
 * 유리판(.glass)에 굴절된 배경을 그려 넣어요.
 * 뒤에 비치는 건 그림(Sea.astro)과, 그 아래쪽을 덮는 단색 바탕(.sheet)이에요.
 * 크기나 밝기가 바뀔 때만 다시 그리고, 스크롤할 때는 아무 계산도 하지 않아요.
 * 그리지 못하면 global.css의 흐린 유리(backdrop-filter)가 그대로 보여요.
 */
import seaLight from '../assets/sea-light.svg?url';
import seaDark from '../assets/sea-dark.svg?url';
import { glassLook, refract, soften } from './refract';
import { isDark } from './theme';

const AROUND = 40;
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

const latest = new WeakMap<Element, symbol>();

async function draw(sea: HTMLElement, sheet: HTMLElement | null, panes: HTMLElement[]) {
  const turn = Symbol();
  latest.set(sea, turn);
  const dark = isDark();
  const image = await loadImage(dark ? seaDark : seaLight);
  if (latest.get(sea) !== turn) return; // 기다리는 동안 다시 그리기 시작했으면 그만둬요

  const picture = sea.querySelector('.sea-picture');
  const area = sea.getBoundingClientRect();
  if (!picture || !area.width || !area.height) return;
  const at = picture.getBoundingClientRect(); // 배경 그림의 크기와 자리는 CSS가 정해요

  const cover = sheet?.getBoundingClientRect();
  const coverStyle = sheet && getComputedStyle(sheet);

  for (const glass of panes) {
    // 유리판과 그 둘레만 그려요. 둘레는 가장자리에서 흐려지고 휘어 들어오는 만큼의 여유예요.
    const box = glass.getBoundingClientRect();
    const left = Math.max(area.left, box.left - AROUND);
    const top = Math.max(area.top, box.top - AROUND);
    const width = Math.min(area.right, box.right + AROUND) - left;
    const height = box.bottom + AROUND - top;

    let ratio = Math.min(2, devicePixelRatio || 1);
    if (width * height * ratio * ratio > MAX_PIXELS) ratio = Math.sqrt(MAX_PIXELS / width / height);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(
      image,
      (at.left - left) * ratio,
      (at.top - top) * ratio,
      at.width * ratio,
      at.height * ratio,
    );
    // 단색 바탕은 그 안에 놓인 유리판에만 비쳐요 (홈에서는 바탕이 유리판 앞을 지나가요)
    if (cover && coverStyle && sheet.contains(glass) && cover.top < top + height) {
      const corner = parseFloat(coverStyle.borderTopLeftRadius) * ratio;
      const y = (cover.top - top) * ratio;
      context.fillStyle = coverStyle.backgroundColor;
      context.beginPath();
      context.roundRect((area.left - left) * ratio, y, area.width * ratio, canvas.height - y + corner, corner);
      context.fill();
    }
    // 1.7이 "보통" 블러예요. 0.85면 약하게, 2.9면 강하게 흐려져요.
    const soft = soften(context.getImageData(0, 0, canvas.width, canvas.height), 4, Math.max(1, Math.round(1.7 * ratio)));
    const pane = {
      x: Math.round((box.left - left) * ratio),
      y: Math.round((box.top - top) * ratio),
      width: Math.max(1, Math.round(box.width * ratio)),
      height: Math.max(1, Math.round(box.height * ratio)),
      radius: parseFloat(getComputedStyle(glass).borderTopLeftRadius) * ratio,
    };
    const pixels = refract(soft, pane, glassLook(dark, box.height < 60, ratio));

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

  let frame = 0;
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      draw(sea, sheet, panes).catch(() => {
        for (const glass of panes) delete glass.dataset.drawn;
      });
    });
  };
  // 화면 폭이 바뀌거나 글꼴이 늦게 와서 유리판 크기가 달라질 때 (처음 한 번도 여기서 그려요)
  const watcher = new ResizeObserver(redraw);
  watcher.observe(sea);
  panes.forEach((glass) => watcher.observe(glass));
  document.addEventListener('themechange', redraw);
}
