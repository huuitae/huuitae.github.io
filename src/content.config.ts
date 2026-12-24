import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 새 태그는 여기에 먼저 더해요. 목록에 없는 태그는 빌드가 멈춰요.
const tags = ['React', 'Next.js', 'HTML&CSS', 'Spring Boot', '팀플', '블로그', '미정'] as const;

/** 한국 시간으로 내일부터는 미래예요. (date는 UTC 0시로 읽혀요) */
const isFuture = (date: Date) => +date > Date.now() + 9 * 3_600_000;

// src/content/posts 안의 .md, .mdx 파일이 글이 돼요. 파일 이름이 주소가 돼요.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  // 글 맨 위 설정값이에요. 빠뜨리거나 형식이 틀리면 빌드할 때 알려 줘요.
  schema: z
    .strictObject({
      title: z.string().trim().min(1, '제목이 비어 있어요'),
      description: z.string().trim().min(1, '설명이 비어 있어요'),
      date: z.date('2026-12-25처럼 하이픈으로 써 주세요'),
      tag: z.enum(tags, `이 중에서 골라 주세요: ${tags.join(', ')} (새 태그는 content.config.ts에 추가)`),
      /** true면 npm run dev에서만 보이고 배포에서는 빠져요. */
      draft: z.boolean().default(false),
      /** 처음 들어 있는 예시 글 표시예요. 직접 쓴 글에는 넣지 않아도 돼요. */
      sample: z.boolean().default(false),
    })
    .refine(({ date, draft }) => draft || !isFuture(date), {
      path: ['date'],
      message: '오늘보다 뒤의 날짜예요. 아직 올리지 않을 글이면 draft: true를 넣어 주세요',
    }),
});

export const collections = { posts };
