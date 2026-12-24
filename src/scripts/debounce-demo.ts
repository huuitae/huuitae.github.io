export function setupDebounceDemo(root: ParentNode = document) {
  for (const demo of root.querySelectorAll('[data-debounce-demo]')) {
    const every = demo.querySelector('[data-every]')!;
    const paused = demo.querySelector('[data-paused]')!;
    let timer = 0;
    demo.querySelector('input')!.addEventListener('input', () => {
      every.textContent = String(Number(every.textContent) + 1);
      clearTimeout(timer);
      timer = window.setTimeout(() => (paused.textContent = String(Number(paused.textContent) + 1)), 500);
    });
  }
}
