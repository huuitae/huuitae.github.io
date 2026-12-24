/** 밝은 화면과 어두운 화면. 첫 화면의 값은 Base.astro의 짧은 스크립트가 먼저 정해요. */
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');

export const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);

function announce() {
  const label = isDark() ? '밝은 화면으로' : '어두운 화면으로';
  document.querySelectorAll('[data-theme-button]').forEach((button) => button.setAttribute('aria-label', label));
  document.dispatchEvent(new Event('themechange'));
}

export function setupTheme() {
  document.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('[data-theme-button]')) return;
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset.theme);
    } catch {
      // 저장이 막힌 브라우저에서는 이번 화면에서만 바뀌어요.
    }
    announce();
  });
  // 직접 고른 적이 없으면 기기 설정을 따라가요.
  system.addEventListener('change', announce);
  announce();
}
