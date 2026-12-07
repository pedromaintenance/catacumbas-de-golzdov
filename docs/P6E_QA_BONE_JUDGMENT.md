# P6E.QA — O Julgamento dos Ossos
Revisão da candidata acumulada #67–74. Todas as oito PRs estavam mergeable na consulta; #73 terminou CI com sucesso; #74 passou sintaxe, unidade, build e propriedades, Chromium pendente na consulta inicial. Nenhum merge ou deploy foi autorizado.
## Correções
- Arena no estrato 1 não deve consumir prioridade do Custódio: priorizar arena elegível nos estratos 2–4; fora destes, tentar outras salas antes dela. Sem garantia de encaixe.
- Escolhas indisponíveis ficam nativamente desabilitadas; foco inicial na primeira disponível, setas pulam indisponíveis, foco via Tab/click sincroniza seleção de evento. Preservação de modal anterior.
## Evidências
- Relatórios p6e-generation.json e p6e-build-matrix.json arquivados pelo CI (se a suíte chegar aos testes); matriz inclui resultados por cenário. 216 duelos, duplicados para determinismo, duas situações controladas, não partidas naturais. Nenhum limiar artificial de vitória para declarar equilíbrio.
- Smoke Chromium dedicado: criar expedição opt-in, carregar fixture de arena gerada com inimigos/itens removidos para isolar modal, recusar pelo teclado, invocar por toque, recuperar escolha pendente e aviso offline, screenshots e erros de rede/JS. Não testa hardware nem garante qualidade visual.
- Sintaxe explícita de todos os módulos P6E.
## Gates remanescentes
CI e leitura das taxas; nove campanhas naturais incluindo chefe final, revisão de XP/âmbar removidos e disponibilidade de arena; Tiled GUI/reexportação; hardware teclado/touch/Xbox/PWA, revisão acessibilidade; avaliação de save/SW e aprovação humana. Não adotar variante ou publicar na main automaticamente. P6F.1 InkJS permanece próximo piloto de conteúdo após revisão.
