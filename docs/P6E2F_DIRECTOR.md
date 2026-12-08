# P6E.2f — A Vontade de Golzdov
Nova expedição `?authored=7`, cumulativa. Diretor opera uma vez por estrato, antes da exploração, sem adaptar dificuldade durante combate. Core clássico e variantes 1–6 intocados. Sem dependências novas.
| Estrato | Orçamento por sala (inclui elite) | Limite de criaturas num raio Manhattan 2, centrado em cada inimigo comum |
| --- | --- | --- |
| 1 | 6 | 2 |
| 2 | 8 | 2 |
| 3 | 10 | 3 |
| 4 | 12 | 3 |
| 5 | 14 | 3 |
Pesos: rato 1; sentinela/lodo/arqueiro 2; kappa/eco/cavaleiro 3; elite +2. Reserva de 2 por sala nos estratos 2–5. Mantém posição original se válida; senão redistribui por menor carga da sala, distância e coordenadas, sem RNG. Se não houver célula válida, omite inimigo (pode reduzir XP/âmbar potencial). Distância mínima de 5 do spawn, 4 do chefe final, sala do chefe sem comuns. Não toca chefe, herói, altar, escada, geometria original antes do overlay. Limites são de geração, não de movimentação dinâmica. Custódio voluntário fora do orçamento comum.
Uma sala especial no máximo, prioriza arena ainda não oferecida nos estratos 2–4, depois eventos inéditos; fallback se não encaixa. Não garante arena ou todos os eventos. Se não há poção/foco/cura no mapa, converte uma armadilha ou pilha de âmbar existente em poção quando possível; não inventa item nem posição. Elite usa regra anterior. Histórico de geração persistente por estrato, validado no save/backup, com cargas, salas, elite, relocação, remoção e provisão.
## QA e limites
1.000 mapas com orçamento, colisões, conectividade, posição, contagem, RNG, preservação do chefe, reprodutibilidade e relatório; descida e backup. Matriz: três pares possíveis de talentos exclusivos por classe, 12 seeds, dois encontros controlados (elite espectral e grupo misto), 216 duelos e repetição determinística. Fixture usa arena aberta e talentos concedidos por função de escolha; política simples, não jogador humano, não campanha natural, não valida boss final/combinações de relíquias. Resultados impressos na suíte, não limiar de vitória. Requer nove campanhas naturais, balanceamento, teste de UI/offline específico, hardware e decisão de integração antes de publicar. PRs encadeadas continuam em rascunho. Próxima P6F.1: piloto InkJS; revisar gates antes de adoção.
