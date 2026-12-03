# P6A.4 — A Escrita dos Mortos

Quatro famílias licenciadas SIL OFL 1.1, distribuídas sem alterações binárias a partir de [Fontsource/font-files](https://github.com/fontsource/font-files/tree/5a72889057f592bb0659629e38337359f94d53b2). As licenças originais ficam em `phaser-src/public/font-licenses/` e são publicadas e precacheadas. Nenhum pacote npm adicional, CDN ou fontes de rede. WOFF2 é o formato escolhido para os navegadores modernos da preview.

- Cinzel Decorative 400: títulos, não textos corridos.
- Alegreya 400/700/itálico: prosa, cartas e descrições.
- Pixelify Sans 400: apenas números do HUD; comandos e metadados mantêm monoespaçada de sistema.
- Noto Serif JP 400: quatro subconjuntos originais, com unicode-range limitado a 本 U+672C, 光 U+5149, 根 U+6839 e 夢 U+5922. Não é cobertura completa do japonês; novos caracteres precisam de auditoria e novos subconjuntos. Fallbacks do sistema permanecem.
- CSS responsivo, font-display swap e fontes como assets Vite com hash. Cache do SW da preview inclui fontes e licenças e muda quando seu conteúdo muda. Jogo clássico e saves intocados.

| WOFF2 | Git blob SHA-1 original |
|---|---|
| [cinzel-decorative-latin-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/cinzel-decorative/files/cinzel-decorative-latin-400-normal.woff2) | `3e410d7d165a21335f27b412b640c43cfc7a1cb7` |
| [alegreya-latin-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/alegreya/files/alegreya-latin-400-normal.woff2) | `b010ac524f5f17230e420d5fb7d91e1eeb0e392e` |
| [alegreya-latin-700-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/alegreya/files/alegreya-latin-700-normal.woff2) | `9e564e58a799413957a279dfbdfdeb1d692f2665` |
| [alegreya-latin-400-italic.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/alegreya/files/alegreya-latin-400-italic.woff2) | `1e096a7ecf193aa0c42a9fc5f2d03b16caf0d6a5` |
| [pixelify-sans-latin-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/pixelify-sans/files/pixelify-sans-latin-400-normal.woff2) | `1ca23ecbf6fc614ca47ffc1a4f3153351f1740e1` |
| [noto-serif-jp-102-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/noto-serif-jp/files/noto-serif-jp-102-400-normal.woff2) | `70afe7bc061fca4a84f2d1262d9172290c7b4c08` |
| [noto-serif-jp-107-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/noto-serif-jp/files/noto-serif-jp-107-400-normal.woff2) | `0d66984159785a8fb8c230242550d27cdeaf732d` |
| [noto-serif-jp-111-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/noto-serif-jp/files/noto-serif-jp-111-400-normal.woff2) | `29374a1e48d2cebc34a9210702bb77d50b789bb6` |
| [noto-serif-jp-117-400-normal.woff2](https://github.com/fontsource/font-files/blob/5a72889057f592bb0659629e38337359f94d53b2/fonts/google/noto-serif-jp/files/noto-serif-jp-117-400-normal.woff2) | `3aea1897bbdc66f6585e37198070f1c1c9f16315` |
