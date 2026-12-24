/**
 * 글 목록의 검색과 태그. 글은 이미 HTML에 다 들어 있고 여기서는 숨기고 보이기만 해요.
 * 고른 태그와 검색어는 주소(?tag=React&q=...)에 남아서 뒤로 가기나 공유를 해도 그대로예요.
 */
const normalize = (text: string) => text.normalize('NFC').toLowerCase();

export function setupPostList(root: ParentNode = document) {
  const list = root.querySelector<HTMLElement>('[data-post-list]');
  const input = root.querySelector<HTMLInputElement>('[data-search]');
  const empty = root.querySelector<HTMLElement>('[data-empty]');
  if (!list || !input || !empty) return;

  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-tag]')];
  const rows = [...list.querySelectorAll<HTMLElement>('[data-id]')].map((el) => ({
    el,
    title: el.querySelector('b')!,
    text: el.querySelector('b')!.textContent!.normalize('NFC'),
    tag: el.dataset.rowTag!,
    search: normalize(el.textContent!),
  }));

  const query = new URLSearchParams(location.search);
  input.value = query.get('q') ?? '';
  let tag = query.get('tag') ?? '';
  if (!buttons.some((button) => button.dataset.tag === tag)) tag = '';

  function update() {
    const word = normalize(input!.value.trim());
    let shown = 0;
    for (const row of rows) {
      const visible = (!tag || row.tag === tag) && row.search.includes(word);
      row.el.hidden = !visible;
      if (visible) shown++;
      highlight(row.title, row.text, word);
    }
    empty!.hidden = shown > 0;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.tag === tag));

    const next = new URLSearchParams();
    if (tag) next.set('tag', tag);
    if (word) next.set('q', input!.value.trim());
    history.replaceState(history.state, '', location.pathname + (tag || word ? `?${next}` : ''));
  }

  // 본문까지 찾도록, 검색을 시작할 때 본문 모음(search.json)을 한 번 불러와요.
  let loading = false;
  async function loadBodies() {
    if (loading) return;
    loading = true;
    try {
      const response = await fetch(input!.dataset.search!);
      const bodies: Record<string, string> = await response.json();
      for (const row of rows) row.search += ' ' + normalize(bodies[row.el.dataset.id!] ?? '');
      update();
    } catch {
      loading = false; // 못 불러오면 제목과 설명으로만 찾아요.
    }
  }

  input.addEventListener('focus', loadBodies);
  input.addEventListener('input', update);
  for (const button of buttons) {
    button.addEventListener('click', () => {
      tag = button.dataset.tag!;
      update();
    });
  }
  if (input.value) loadBodies();
  update();
}

/** 제목에서 찾은 낱말에 색을 입혀요. */
function highlight(el: Element, text: string, word: string) {
  const at = word ? normalize(text).indexOf(word) : -1;
  if (at < 0) {
    el.textContent = text;
    return;
  }
  const mark = document.createElement('mark');
  mark.textContent = text.slice(at, at + word.length);
  el.replaceChildren(text.slice(0, at), mark, text.slice(at + word.length));
}
