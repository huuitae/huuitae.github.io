/** 홈의 한 줄 메모를 날마다 하나씩 돌아가며 보여줘요. 순서는 site.config.ts의 memos 그대로예요. */
export function setupMemo(root: ParentNode = document) {
  const el = root.querySelector<HTMLElement>('[data-memos]');
  if (!el) return;
  const memos: string[] = JSON.parse(el.dataset.memos!);
  const now = new Date();
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  el.textContent = memos[day % memos.length];
}
