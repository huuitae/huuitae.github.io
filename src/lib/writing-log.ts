/**
 * 글 쓴 기록. 한 줄이 한 주(일~토)이고, 글을 쓴 날의 칸이 채워져요.
 * 빌드할 때 한 번 그리고, 브라우저에서 오늘 날짜에 맞춰 다시 그려요(scripts/home.ts).
 */
const DAY = 86_400_000;
const WEEKS = 53; // 1년. 화면에는 최근 26주가 보이고, 옆으로 넘기면 나머지가 나와요

/** days: 글을 쓴 날마다 글 수 { '2026-12-24': 1 }, today: 'YYYY-MM-DD' */
export function writingLog(days: Record<string, number>, today: string): string {
  const end = Date.parse(today);
  const sunday = end - new Date(end).getUTCDay() * DAY;
  let html = '';
  // 최근 주를 먼저 적어요. 화면에서는 CSS가 오른쪽부터 놓아요.
  for (let week = 0; week < WEEKS; week++) {
    const start = sunday - week * 7 * DAY;
    let cells = '';
    for (let i = 0; i < 7; i++) {
      const at = start + i * DAY;
      const date = new Date(at).toISOString().slice(0, 10);
      const count = days[date] ?? 0;
      if (at > end) cells += '<i class="later"></i>';
      else if (count) cells += `<i class="on" title="${date.replaceAll('-', '.')}, 글 ${count}편"></i>`;
      else cells += '<i></i>';
    }
    // 달이 바뀌는 주에 달 이름을 붙여요. 맨 오른쪽 주는 글자가 잘려서 빼요.
    const month = new Date(start).getUTCMonth();
    const label = week > 0 && month !== new Date(start - 7 * DAY).getUTCMonth() ? `<b>${month + 1}월</b>` : '';
    html += `<span>${label}${cells}</span>`;
  }
  return html;
}
