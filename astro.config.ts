import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { deploy } from './site.config';
import { codeFrame, codeTheme } from './src/lib/code-block';

export default defineConfig({
  // 주소는 site.config.ts에서 바꿔요.
  site: deploy.origin,
  base: deploy.repo ? `/${deploy.repo}/` : '/',
  trailingSlash: 'always',

  // .md는 기본으로 되고, mdx()는 글 안에 컴포넌트를 넣는 .mdx를 위한 거예요.
  integrations: [mdx()],

  markdown: {
    shikiConfig: { theme: codeTheme, transformers: [codeFrame] },
  },

  vite: {
    build: {
      // 이 버전까지 필요한 접두사(-webkit-backdrop-filter 등)를 남겨요.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
});
