# P6E.QA — O Julgamento dos Ossos
Revisão da candidata acumulada #67–74. Todas as oito PRs estavam mergeable na consulta; #73 terminou CI com sucesso; #74 concluiu CI integralmente (47750591241): 290 testes, zero falhas, Chromium aprovado. Nenhum merge ou deploy foi autorizado.
## Correções
- Arena no estrato 1 não deve consumir prioridade do Custódio: priorizar arena elegível nos estratos 2–4; fora destes, tentar outras salas antes dela. Sem garantia de encaixe.
- Escolhas indisponíveis ficam nativamente desabilitadas; foco inicial na primeira disponível, setas pulam indisponíveis, foco via Tab/click sincroniza seleção de evento. Preservação de modal anterior.
## Evidências
- Relatórios p6e-generation.json e p6e-build-matrix.json arquivados pelo CI (se a suíte chegar aos testes); matriz inclui resultados por cenário. 216 duelos, duplicados para determinismo, duas situações controladas, não partidas naturais. Nenhum limiar artificial de vitória para declarar equilíbrio.
- Smoke Chromium dedicado: criar expedição opt-in, carregar fixture de arena gerada com inimigos/itens removidos para isolar modal, recusar pelo teclado, invocar por toque, recuperar escolha pendente e aviso offline, screenshots e erros de rede/JS. Não testa hardware nem garante qualidade visual.
- Sintaxe explícita de todos os módulos P6E.
## Gates remanescentes
CI e leitura das taxas; nove campanhas naturais incluindo chefe final, revisão de XP/âmbar removidos e disponibilidade de arena; Tiled GUI/reexportação; hardware teclado/touch/Xbox/PWA, revisão acessibilidade; avaliação de save/SW e aprovação humana. Não adotar variante ou publicar na main automaticamente. P6F.1 InkJS permanece próximo piloto de conteúdo após revisão.

## Baseline verificada — PR #74, antes das correções deste ciclo
Fonte: [CI 47750591241](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/47750591241), job 146402269702.

- floors: 1000
- rooms: 971
- arenas: 237
- eligible: 600
- removed: 0
- moved: 1856
- elites: 800
- converted: 19

Arena: 237/600 estratos elegíveis gerados isoladamente, não probabilidade por campanha. 971/1000 salas; nenhum inimigo removido nesta amostra. 800/800 estratos elegíveis para elite com elite. 216/216 duelos vencidos; cenários não discriminam sobrevivência e não justificam alterar atributos ainda.

| Classe | Talentos | V/D/T | Turnos totais | Média |
|---|---|---:|---:|---:|
| vigia | v_muralha + v_runa | 24/0/0 | 167 | 6.96 |
| vigia | v_muralha + v_juramento | 24/0/0 | 193 | 8.04 |
| vigia | v_runa + v_juramento | 24/0/0 | 167 | 6.96 |
| arcanista | a_ricochete + a_faminto | 24/0/0 | 91 | 3.79 |
| arcanista | a_ricochete + a_sonho | 24/0/0 | 91 | 3.79 |
| arcanista | a_faminto + a_sonho | 24/0/0 | 91 | 3.79 |
| errante | e_predador + e_drenante | 24/0/0 | 107 | 4.46 |
| errante | e_predador + e_tiro | 24/0/0 | 97 | 4.04 |
| errante | e_drenante + e_tiro | 24/0/0 | 97 | 4.04 |

Próxima avaliação de equilíbrio: dano recebido, consumo líquido de foco/poções, sobrevivência acumulada, economia e chefes, com partidas naturais e revisão humana. Não interpretar 100% de vitória em duelos como taxa de vitória de campanha.
