# P6F.2d — O Nome Proibido
Opt-in cumulativo `?authored=12`, nova expedição. Base #79: testes lógicos e compilação aprovados; Chromium final em verificação na abertura deste ciclo. Sem dependências novas. Core e modos anteriores intocados.
## Escrivão reativo
Atributos, spawn, recompensa e finais Luz/Raiz existentes preservados. Primeiro anúncio reconhece testemunhos preservados, libertação, relações políticas, dívida e Nome Roubado/Marca de Raiz, quando aplicável. Sem estabelecer novo cânone. Perfil derivado, sem pontuações duplicadas.
- Acima de meia vida: Palavra Proibida, célula do herói, 9 dano bruto + poder.
- A meia vida ou menos: prioridade Nome Reclamado (dívida >=3 ou Nome Roubado; célula atual, à frente da linha do golpe e um lado), Raiz Usurpada (Yokai >=1 ou Marca de Raiz; laterais), Decreto da Corte (Corte ou Resistência >=1; prolonga linha de golpe), Luz Fraturada (restante; direção do chefe). 12 dano bruto + poder.
- Poder: bônus de Dívida 0–3, +1 se Nome Roubado equipado; máximo 4. Fixado no anúncio, não no impacto. Padrão/células podem ser reduzidos para deixar uma saída cardinal caminhável e desocupada. Sem saída, não anuncia; recorre à IA normal. Aviso somente com visibilidade mútua e alcance 1–3. Ataque na próxima ação, se ainda estiver na célula marcada e em linha de visão; stun/root interrompe. Um turno de recuperação. Fora do alcance, IA original; ataque especial não faz rolagem adicional nem ataque extra. Dano passa pela defesa/relíquias existentes, não rola esquiva normal. Marca de mapa e painel respeitam visibilidade. Sem novo asset.
## Persistência
scribeVersion e scribeState (null antes do primeiro anúncio, readyTurn, warning fixo); validação de faixa, fase, geometria e boss vivo, cancela aviso na morte. Backup e clássico isolados. Nenhuma alteração no desfecho atual. 
## QA
1.000 mapas comparados com modo 11, ações reais de três classes, geometria e contra-jogo, perfil, save/backup, recompensas e finais existentes. Fixtures controladas; CI e smoke Chromium específico ainda a confirmar. Números provisórios; não comprova balanceamento ou campanhas naturais. Próximo P6F.2e — Os Nomes que Restam.

Segundo commit: teste de telegráficos em arenas finais geradas (100 seeds, chefe isolado) e smoke do Chromium de anúncio, recarga offline, painel e esquiva real por teclado. A saída garantida é local no instante do anúncio, não uma garantia contra movimentação posterior de outras criaturas. Fixture controlada; não equivale a campanha natural. CI final pendente.
