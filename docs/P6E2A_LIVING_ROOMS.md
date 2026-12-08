# P6E.2a — Catacumbas Vivas: salas especiais
Base: PR #68, CI aprovado. Continuamos com Tiled JSON local, sem nova dependência, sem alterar clássico, sem publicar. Seis modelos incluindo o piloto:
| Sala | Dimensão | Função provisória |
| --- | --- | --- |
| Câmara dos Ecos Sepultados | 7×7 | Memória funerária |
| Biblioteca dos Nomes Riscados | 7×5 | Estantes ósseas guardam registros raspados da memória da Corte. |
| Cárcere das Costelas | 5×7 | Grades entre costelas preservam a memória dos que foram aprisionados. |
| Santuário da Raiz Silente | 5×5 | Raízes gravadas no osso lembram uma liturgia anterior à ocupação. |
| Arena dos Juramentos Partidos | 7×7 | Marcas circulares delimitam o lugar onde antigos juramentos eram disputados. |
| Ossuário da Medula Fraturada | 5×5 | Fragmentos de medula petrificada atravessam um antigo depósito funerário. |
Cada template tem geometria e símbolo distintos, não novos efeitos de combate/recompensas. Um por estrato, rotacionado por seed/estrato com alternativas se não encaixar; sem deslocar entidades, sem consumo de RNG, sem bloquear conectividade. O jogador descobre o nome na primeira entrada, por evento existente do core. A decoração respeita fog-of-war. `?authored=1` mantém o piloto anterior. `?authored=2` ativa o catálogo em uma **nova** expedição; exporte seu save antes de trocar. O campo opcional livingRoomsVersion=1 preserva a variante nas descidas e nos backups; saves anteriores permanecem sem alteração. A variante pode falhar em encaixar, nesse caso o estrato fica procedural. Sem conteúdo obrigatório ou bônus para builds específicas.
## QA
1.000 combinações seed/estrato por template (6.000 total), fallback, posições, conectividade, RNG, descoberta, persistência nas três classes, backup. A aprovação da suíte não equivale a playtest natural; Tiled GUI/reexportação, validação específica offline e equilíbrio de 3 builds/classe ainda pendentes. Próximos sistemas: cinco eventos com decisões; três papéis táticos; quatro afixos; chefe opcional; diretor. Sem nova biblioteca — Tiled e fast-check já constam do catálogo; nenhum custo adicional de runtime.
