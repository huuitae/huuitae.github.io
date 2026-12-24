import type { ShikiTransformer, ThemeRegistration } from 'shiki';

/** 코드 색. 밝은 화면과 어두운 화면 모두 짙은 바탕이라 한 벌이면 돼요. */
export const codeTheme: ThemeRegistration = {
  name: 'huuilog',
  type: 'dark',
  colors: { 'editor.background': '#13242f', 'editor.foreground': '#e9ebf5' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#93a4b8' } },
    {
      scope: ['keyword', 'storage', 'keyword.operator.new', 'entity.name.tag', 'variable.language'],
      settings: { foreground: '#ffab7a' },
    },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: '#c3cadb' } },
    {
      scope: ['entity.name.function', 'support.function', 'entity.other.attribute-name', 'support.type.property-name'],
      settings: { foreground: '#8fdcf2' },
    },
    { scope: ['string', 'punctuation.definition.string', 'constant.numeric', 'constant.language'], settings: { foreground: '#ffe09a' } },
  ],
};

/**
 * 코드 위에 파일 이름 줄을 붙여요. 복사 버튼은 scripts/post.ts가 여기에 넣어요.
 * 글에서는 ```ts title="파일이름.ts" 처럼 써요. title이 없으면 언어 이름이 나와요.
 */
export const codeFrame: ShikiTransformer = {
  name: 'code-frame',
  root(root) {
    const meta = this.options.meta?.__raw ?? '';
    const label = /title="([^"]*)"/.exec(meta)?.[1] ?? this.options.lang;
    const pre = root.children[0];
    if (pre?.type !== 'element') return;
    root.children = [
      {
        type: 'element',
        tagName: 'div',
        properties: { class: 'code' },
        children: [
          {
            type: 'element',
            tagName: 'div',
            properties: { class: 'code-head' },
            children: [
              { type: 'element', tagName: 'span', properties: {}, children: [{ type: 'text', value: label }] },
            ],
          },
          pre,
        ],
      },
    ];
  },
};
