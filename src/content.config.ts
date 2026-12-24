import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// src/content/posts 안의 .md, .mdx 파일이 글이 돼요. 파일 이름이 주소가 돼요.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  // 글 맨 위 설정값이에요. 빠뜨리거나 형식이 틀리면 빌드할 때 알려 줘요.
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tag: z.string(),
    /** true면 npm run dev에서만 보이고 배포에서는 빠져요. */
    draft: z.boolean().default(false),
    /** 처음 들어 있는 예시 글 표시예요. 직접 쓴 글에는 넣지 않아도 돼요. */
    sample: z.boolean().default(false),
  }),
});

export const collections = { posts };
