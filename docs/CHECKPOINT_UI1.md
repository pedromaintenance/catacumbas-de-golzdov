# Playtest Zero Scroll UI — candidato isolado
Fonte ca0fa7d5ab4500478395691c4d04cc11b6be153e. Rota /playtest-ui1/, modo 18, interface ui=1 padrão. Cache, manifesto e armazenamento independentes de /playtest-p6g3b/. Publicação condicionada ao build, verificação offline e matriz específica de oito viewports. Regressão completa continua na PR #88. Conteúdos longos e painéis aninhados ainda em tratamento no ciclo UI.2; não é release oficial. Importação de backup manual, sem sobrescrita de partidas anteriores.

Atualização de interação: f36ede50745c633c20e6b9b15fe57667bffe69a6. LB interagir, navegação geométrica, teste real Gamepad API além dos oito viewports. Mantém o mesmo namespace, rota e saves. Publicação condicionada aos gates.

P6G.UI.2 — fonte aabf5a578dc4a89e1f3008e7b61cb794002188ea. Leitor paginado, grupos de página e revisão da navegação espacial. A publicação anterior falhou no retorno vertical de cartão após 8/8 viewports verdes. Nova publicação exige os oito viewports, smoke de interação e navegação, leitura integral e comparação. Mantém rota e saves; nenhum merge das PRs de desenvolvimento.

P6G.UI.QA — fonte 8d3293153df40b0ca6d3e50186f07cce250dea8e. Preserva toques amostrados, remove throttle de combate em menus, QA sincronizado e auditoria de painéis em três viewports. Gate anterior 353 testes/8 viewports aprovado, gamepad intermitente bloqueou publicação. Novo gate inclui leitor, painéis e gamepad; mesma rota e saves. Sem merge.
