/** 글 읽기 화면: 읽은 정도 표시와 코드 복사 */
export function setupPost(root: ParentNode = document) {
  const bar = root.querySelector<HTMLElement>('[data-progress]');
  if (bar) {
    const update = () => {
      const page = document.documentElement;
      const length = Math.max(1, page.scrollHeight - innerHeight);
      bar.style.setProperty('--read', String(Math.min(1, Math.max(0, scrollY / length))));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  for (const code of root.querySelectorAll('.code')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '복사';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.querySelector('pre')!.textContent!);
        button.textContent = '복사했어요';
      } catch {
        button.textContent = '복사하지 못했어요';
      }
      setTimeout(() => (button.textContent = '복사'), 1600);
    });
    code.querySelector('.code-head')!.append(button);
  }
}
