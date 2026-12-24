// 본문까지 검색할 수 있도록 글 내용을 한 파일로 모아요. (scripts/post-list.ts가 읽어요)
import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const bodies = Object.fromEntries(
    posts.map(({ id, body = '' }) => [
      id,
      body
        .replace(/^import .*$/gm, '')
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // 링크와 그림은 글자만
        .replace(/[#*`>|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    ]),
  );
  return Response.json(bodies);
};
