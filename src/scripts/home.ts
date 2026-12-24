/** 홈 유리판에서 날짜에 따라 바뀌는 것: 한 줄 메모, 글 쓴 기록 */
import { writingLog } from '../lib/writing-log';

export function setupHome(root: ParentNode = document) {
  const now = new Date();
  const time = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  // 메모를 날마다 하나씩 돌아가며 보여줘요. 순서는 site.config.ts의 memos 그대로예요.
  const memo = root.querySelector<HTMLElement>('[data-memos]');
  if (memo) {
    const memos: string[] = JSON.parse(memo.dataset.memos!);
    memo.textContent = memos[(time / 86_400_000) % memos.length];
  }

  const log = root.querySelector<HTMLElement>('[data-log]');
  if (log) log.innerHTML = writingLog(JSON.parse(log.dataset.log!), new Date(time).toISOString().slice(0, 10));
}
