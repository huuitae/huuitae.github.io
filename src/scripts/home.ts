/** 홈 유리판에서 날짜에 따라 바뀌는 것: 명언, 글 쓴 기록 */
import { writingLog } from '../lib/writing-log';

export function setupHome(root: ParentNode = document) {
  const now = new Date();
  const time = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  // 명언을 날마다 하나씩 돌아가며 보여줘요. 순서는 site.config.ts의 memos 그대로예요.
  const memo = root.querySelector<HTMLElement>('[data-memos]');
  if (memo) {
    const memos: { text: string; by: string }[] = JSON.parse(memo.dataset.memos!);
    const { text, by } = memos[(time / 86_400_000) % memos.length];
    memo.children[0].textContent = text;
    memo.children[1].textContent = by;
  }

  const log = root.querySelector<HTMLElement>('[data-log]');
  if (log) {
    log.innerHTML = writingLog(JSON.parse(log.dataset.log!), new Date(time).toISOString().slice(0, 10));

    // 손가락과 트랙패드는 브라우저가 알아서 넘겨요. 마우스는 잡고 끌 수 있게 해요.
    log.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      log.setPointerCapture(event.pointerId);
      log.dataset.drag = '';
    });
    log.addEventListener('pointermove', (event) => {
      if ('drag' in log.dataset) log.scrollLeft -= event.movementX;
    });
    log.addEventListener('lostpointercapture', () => delete log.dataset.drag);
  }
}
