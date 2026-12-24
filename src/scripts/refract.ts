/**
 * 유리 굴절 계산. 브라우저 필터를 쓰지 않고 배경 그림의 픽셀을 직접 옮겨서,
 * SVG 굴절 필터가 안 되는 사파리에서도 같은 모양이 나와요.
 * 화면(DOM)은 전혀 건드리지 않아요. 화면에 붙이는 일은 glass.ts가 해요.
 */

export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/** 흐리게 만든 작은 그림. scale 칸에 한 픽셀씩만 담아요. */
export interface Soft {
  data: Float32Array;
  width: number;
  height: number;
  scale: number;
}

/** 배경 그림 안에서 유리판이 놓인 자리 (단위: 캔버스 픽셀) */
export interface Pane {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface GlassLook {
  /** 가장자리에서 휘기 시작하는 폭 */
  band: number;
  /** 가장 바깥에서 그림을 당겨 오는 거리. 클수록 많이 휘어요. */
  push: number;
  /** 유리에 섞는 색의 진하기 (0~1). 클수록 글자가 잘 읽혀요. */
  tint: number;
  color: [number, number, number];
  /** 테두리 빛의 날카로움, 빛 받는 쪽과 반대쪽의 밝기 */
  rimSharpness: number;
  rimLight: number;
  rimBack: number;
  /** 빛 반대쪽 안쪽 그늘 */
  shade: number;
}

/** ratio는 화면 배율(레티나 2). small은 밝기 버튼처럼 작은 유리예요. */
export function glassLook(dark: boolean, small: boolean, ratio: number): GlassLook {
  return {
    band: (small ? 15 : 22) * ratio,
    push: (small ? 8 : 16) * ratio,
    tint: dark ? (small ? 0.34 : 0.6) : small ? 0.3 : 0.62,
    color: dark ? [14, 22, 48] : [255, 255, 255],
    rimSharpness: 7 * ratio,
    rimLight: dark ? 0.85 : 1,
    rimBack: dark ? 0.5 : 0.8,
    shade: 0.25,
  };
}

const clamp = (v: number, max: number) => (v < 0 ? 0 : v > max ? max : v);

/** 그림을 줄인 다음 가로세로로 세 번 평균 내서 고르게 흐려요. */
export function soften(src: Pixels, scale: number, radius: number): Soft {
  const width = Math.ceil(src.width / scale);
  const height = Math.ceil(src.height / scale);
  const a = new Float32Array(width * height * 3);
  const b = new Float32Array(width * height * 3);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sx = Math.min(src.width - 1, x * scale + (scale >> 1));
      const sy = Math.min(src.height - 1, y * scale + (scale >> 1));
      const from = (sy * src.width + sx) * 4;
      const to = (y * width + x) * 3;
      for (let c = 0; c < 3; c++) a[to + c] = src.data[from + c];
    }
  }

  // 한 방향으로 평균 내기: length칸짜리 줄이 lines개, 칸 간격 step, 줄 간격 lineStep
  const pass = (from: Float32Array, to: Float32Array, length: number, lines: number, step: number, lineStep: number) => {
    for (let line = 0; line < lines; line++) {
      for (let c = 0; c < 3; c++) {
        const start = line * lineStep + c;
        const at = (k: number) => from[start + clamp(k, length - 1) * step];
        let sum = 0;
        for (let k = -radius; k <= radius; k++) sum += at(k);
        for (let k = 0; k < length; k++) {
          to[start + k * step] = sum / (2 * radius + 1);
          sum += at(k + radius + 1) - at(k - radius);
        }
      }
    }
  };
  for (let n = 0; n < 3; n++) {
    pass(a, b, width, height, 3, width * 3);
    pass(b, a, height, width, width * 3, 3);
  }
  return { data: a, width, height, scale };
}

/** 유리판의 모양에서만 정해지는 값. 크기가 그대로면 유리판이 움직여도 다시 쓸 수 있어요. */
export interface Lens {
  /** 픽셀마다 네 칸: 가로로 당겨 오는 거리, 세로로 당겨 오는 거리, 테두리 빛, 그늘 */
  data: Float32Array;
}

export function makeLens({ width, height, radius: corner }: Pane, look: GlassLook): Lens {
  const data = new Float32Array(width * height * 4);
  const halfW = width / 2;
  const halfH = height / 2;
  const radius = Math.min(corner, halfW, halfH);
  const lightX = -0.5; // 빛은 왼쪽 위에서 와요
  const lightY = -0.866;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW;
      const py = y + 0.5 - halfH;

      // 가장 가까운 가장자리까지의 거리(depth)와 그 방향(nx, ny)
      const ax = Math.abs(px) - (halfW - radius);
      const ay = Math.abs(py) - (halfH - radius);
      let nx: number, ny: number, depth: number;
      if (ax > 0 && ay > 0) {
        const len = Math.hypot(ax, ay) || 1;
        nx = ax / len;
        ny = ay / len;
        depth = radius - len;
      } else if (ax > ay) {
        nx = 1;
        ny = 0;
        depth = radius - ax;
      } else {
        nx = 0;
        ny = 1;
        depth = radius - ay;
      }
      if (depth >= look.band) continue; // 가운데는 휘지도 빛나지도 않아요
      if (px < 0) nx = -nx;
      if (py < 0) ny = -ny;

      // edge: 안쪽 0 → 가장 바깥 1. 볼록 렌즈처럼 바깥으로 갈수록 급하게 휘어요.
      const edge = clamp(1 - Math.max(depth, 0) / look.band, 1);
      const bend = (1 - Math.sqrt(1 - edge * edge)) * look.push;
      const facing = nx * lightX + ny * lightY;
      const rim =
        Math.pow(edge, look.rimSharpness) *
        (Math.pow(Math.max(0, facing), 1.6) * look.rimLight + Math.pow(Math.max(0, -facing), 2.4) * look.rimBack);

      const i = (y * width + x) * 4;
      data[i] = nx * bend;
      data[i + 1] = ny * bend;
      data[i + 2] = Math.min(1, rim);
      data[i + 3] = edge * edge * (3 - 2 * edge) * Math.max(0, -facing) * (1 - edge) * look.shade;
    }
  }
  return { data };
}

/** 유리판 한 장의 픽셀을 만들어요. */
export function refract(soft: Soft, pane: Pane, look: GlassLook, lens = makeLens(pane, look)): Uint8ClampedArray<ArrayBuffer> {
  const { width, height } = pane;
  const out = new Uint8ClampedArray(width * height * 4);
  const from = soft.data;
  const row = soft.width * 3;
  const maxX = soft.width - 1.01;
  const maxY = soft.height - 1.01;
  const clear = 1 - look.tint;
  const tint = [look.color[0] * look.tint, look.color[1] * look.tint, look.color[2] * look.tint];

  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      const rim = lens.data[i + 2];
      const light = (1 - lens.data[i + 3]) * clear;

      // 흐린 그림에서 당겨 온 자리의 색을 이웃 네 칸으로 부드럽게 읽기
      const sx = clamp((pane.x + x - lens.data[i]) / soft.scale - 0.5, maxX);
      const sy = clamp((pane.y + y - lens.data[i + 1]) / soft.scale - 0.5, maxY);
      const x0 = sx | 0;
      const y0 = sy | 0;
      const u = sx - x0;
      const v = sy - y0;
      const at = y0 * row + x0 * 3;
      for (let c = 0; c < 3; c++) {
        const k = at + c;
        const seen = (from[k] * (1 - u) + from[k + 3] * u) * (1 - v) + (from[k + row] * (1 - u) + from[k + row + 3] * u) * v;
        const glass = seen * light + tint[c];
        out[i + c] = glass + (255 - glass) * rim;
      }
      out[i + 3] = 255;
    }
  }
  return out;
}
