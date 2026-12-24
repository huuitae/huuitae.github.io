import { getCollection, type CollectionEntry } from 'astro:content';
import { href } from './url';

export type Post = CollectionEntry<'posts'>;

/** 새 글이 먼저 오도록 정렬한 글 목록. 날짜가 같으면 파일 이름이 뒤인 글(02)이 먼저예요. 배포할 때는 draft 글을 빼요. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => +b.data.date - +a.data.date || b.id.localeCompare(a.id));
}

/** 태그와 글 수. 글이 많은 태그가 먼저 와요. */
export function countTags(posts: Post[]): [tag: string, count: number][] {
  const counts = new Map<string, number>();
  for (const { data } of posts) counts.set(data.tag, (counts.get(data.tag) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const postUrl = (post: Post) => href(`posts/${post.id}/`);

/** 2026-12-24 → 2026.12.24 (설정값의 날짜 그대로, 시간대에 따라 바뀌지 않게) */
export const formatDate = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '.');

/** 마지막 글의 날짜와 주제(태그) 표시. 새 글을 올리면 저절로 바뀌어요. */
export const lastPostNote = ([newest]: Post[]) =>
  newest ? `최근 업데이트 ${formatDate(newest.data.date)} · 주제 ${newest.data.tag}` : '아직 글이 없어요';

/** 글을 쓴 날마다 글 수 { '2026-12-24': 1 } */
export function countDays(posts: Post[]) {
  const days: Record<string, number> = {};
  for (const { data } of posts) {
    const day = data.date.toISOString().slice(0, 10);
    days[day] = (days[day] ?? 0) + 1;
  }
  return days;
}

/** 날짜와 태그 한 줄 */
export const postMeta = ({ data }: Post) =>
  [formatDate(data.date), data.tag, data.sample && '예시 글'].filter(Boolean).join(', ');
