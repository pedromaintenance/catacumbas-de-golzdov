# Roadmap de migração — Catacumbas de Golzdov → Phaser 4

**Status:** P0–P1C.3B.3B.2C integrados à `main`. [PR #31](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/31): **80/80 testes verdes**, 252 replays de habilidades e 480 sequências multi-ação com saves. Build 1.3.6 / cache v20 no código principal para teste no Pages. P2A.1 **concluída** no [PR #33](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/33), CI **84/84** + bundle Vite/Phaser validado. P2B.1 **integrada** pelo [PR #34](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/34), CI **90/90**; o job pós-merge colocou `phaser/index.html` e assets na `main`. A rota [`/phaser/`](https://pedromaintenance.github.io/catacumbas-de-golzdov/phaser/) está preparada para teste, **sem confirmação externa de propagação do Pages ou teste de navegador físico**. P3A.1 **integrada** pelo [PR #37](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/37), CI **100/100**, novo bundle de classes e magias na main. P2B.2 **integrada** pelo [PR #36](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/36), CI **94/94 testes** e bundle Vite compilado. **Bundle atualizado em `phaser/` na `main`**, ainda sem playtest externo/browser confirmado. Rota clássica preservada.
## P3A.2 — Ascensão e escolha de talentos (16/10/2026; integrada)

- [x] Portar sem rebalanceamento os nove talentos específicos (3 por classe) e as três melhorias universais do HTML clássico para `phaser-src/src/preview-talents.js`.
- [x] Substituir a progressão simplificada P2B por `nextXP = floor(nextXP * 1.48 + 6)`, recuperação de 4 PV sem alterar o máximo, e três alternativas de talento; no máximo **dois talentos exclusivos** por expedição.
- [x] Persistir `pendingTalentChoices` no save da preview v1, com opções sorteadas **uma única vez** pelo RNG do núcleo; bloqueio de movimentos, combate e habilidades enquanto a escolha estiver pendente.
- [x] Modal responsivo com suporte a mouse, toque, 1/2/3, D-pad e A; escolha válida sem turno adicional e sem nova rolagem aleatória.
- [x] Habilitar Muralha Viva, Olho Predador e Último Juramento na ponte de combate/defesa. Os efeitos de seis talentos ofensivos já existiam em `core/skills.js`.
- [x] Testes de igualdade com as tabelas canônicas, pausa, RNG, persistência, seleção, limite de talentos e juramento.
- [x] [PR #38](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/38) integrado na `main` (`9d2a838`), [CI #38989453125](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38989453125) **107/107** e compilação Vite/Phaser. [Workflow pós-merge #38989521087](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38989521087) publicou `phaser/index.html`, `index-VYWbE8gZ.js` e `index-B9Wb8Tj2.css` na `main`. QA de navegador público e Xbox físico continuam pendentes.
- [ ] Verificar via HTTP/visual a atualização no Pages e em Xbox/celular reais; sem presumir confirmação.
- [ ] Próximos blocos P3: relíquias e gatilhos (`onAttack`, `onRoot`, `onDefend` etc.), loot/altar/mercador, finais Luz/Raiz, importação de cópia e paridade dos replays. **Preview não substitui o jogo clássico.**

## P5B.2 — O Gesto Preciso: comandos Xbox sem repetição, foco seguro e replays naturais (17/10/2026; integrada)

- [x] Adicionar `preview-pad-latch.js` com leitura das **bordas de pressionamento** de ações Xbox e separação por contexto (classe, talentos, relicário/mercador/altar/escada, decisão final, rota e exploração). Segurar A/B/X/Y/RB não deve repetir compras, confirmar duas vezes nem gastar turnos adicionais. Um toque breve durante a janela de 175 ms fica enfileirado; botões segurados durante troca de tela **não atravessam o modal**.
- [x] Preservar repetição natural de **D-pad/analógico para navegação** e movimento; trava de borda aplica-se apenas a ações discretas, sem alterar FPS do Phaser, regras de combate ou save.
- [x] **B volta em menus reversíveis:** no relicário com troca selecionada B escolhe VOLTAR antes de RECUSAR; em relicário inicial B recusa; no mercador B fecha e retorna à escada; na escada B continua explorando. No altar, B não inventa cancelamento de bênção inexistente no núcleo.
- [x] Melhoria de acessibilidade e mobile: opção destacada no modal acompanha o scroll ao navegar com D-pad, `aria-current` identifica escolha, atalhos do jogo não capturam Enter/Espaço quando o foco está em botões HTML externos aos diálogos. Ajuda Xbox responsiva na preview.
- [x] Testar estado puro da trava, reconexão, mudança de contexto, botões de volta e estrutura de cena; testar replays **sem reforços e sem teleporte de herói**, com inimigos e RNG canônicos, save/load após cada turno, três classes × três seeds × duas execuções iguais, até morte ou 35 turnos. **Limitação:** são simulações defensivas de espera, não campanhas completas vitoriosas ou QA físico.
- [x] [PR #48](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/48) integrado (squash `504ddac`). [CI #39045766191](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39045766191): **185/185 testes**, Vite/Phaser e verificador offline PWA aprovados. [Workflow pós-merge #39045815677](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39045815677) **success**: publicou `phaser/index.html`, `assets/index-BsYlV7XK.js`, `assets/index-DGxYFL3T.css` e cache offline `golzdov-phaser-offline-4118482b5517`. Testes em navegador, toque e Xbox físico ainda pendentes.
- [ ] QA físico em Xbox e mobile: pressionar A prolongadamente em mercador/relicário/talento/final, B voltar, troca de foco entre botões, scroll vertical e toque rápido, perder e reconectar controle.
- [ ] P5B.3: expansão dos replays **com decisões táticas naturais**, verificação de performance e tempo de resposta mobile; P6 só após revisão de paridade e testes visuais. Preservar HTML/PWA clássico, seus caches e saves.

## P5B.1 — A Travessia dos Vivos: Xbox na seleção e replays adversariais (17/10/2026; integrada)

- [x] Corrigir fluxo **sem teclado/mouse**: a tela inicial de classe da preview aceita **D-pad / analógico esquerdo + A** no Xbox, com classe selecionada realçada e texto de instruções. Setas + Enter/tecla Espaço também selecionam e confirmam no teclado; 1/2/3 e toque continuam funcionais.
- [x] **Proteção contra botão A mantido:** após confirmar classe no controle, suprimir entrada de gamepad enquanto A permanecer pressionado; impede disparar ataque acidental no primeiro turno. Não modifica combat, saves, seed ou RNG.
- [x] Status textual acessível de controle conectado/desconectado; foco visual consistente das opções com contraste e layout mobile. Teclas usadas em crônicas, ameaças ou painel de instalação não são reinterpretadas como ações de combate.
- [x] Extrair `classPickerInput` / `nextClassPickerIndex` como funções puras de Gamepad API para teste de zona morta, D-pad, confirmação, ausência/desconexão e wrap de seleção.
- [x] Testes integrados de **combate real contra monstros gerados em cada um dos cinco estratos**, inclusive o Escrivão Sem Nome: turnos reais de IA, esquiva/dano, rolagens do núcleo, recompensa/abate, escadas, troca de estrato, save/load e decisão final Luz; três classes e replay repetido de uma seed para conferir determinismo.
- [x] Limitação explícita desses replays: a fixture reforça os atributos do herói e **o reposiciona** ao lado dos monstros e escadas para isolar lógica de combate/transições. **Não remove a IA nem os inimigos**, mas **não comprova campanha completa jogada naturalmente, balanceamento, UX visual ou controles físicos**.
- [x] [PR #47](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/47) integrado à `main` (squash `b5da14f`). [CI do PR #39038867060](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39038867060) **177/177 testes**, build Vite/Phaser e verificador offline PWA aprovados. [Workflow pós-merge #39038943319](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39038943319) **success**; publicados `phaser/index.html`, `assets/index-CcpfHGhe.js`, `assets/index-rZQi1avr.css` e novo cache `golzdov-phaser-offline-8144f199dc4c` na `main`. QA visual/HTTP e Xbox físico ainda pendentes.
- [ ] QA manual no Pages/Xbox real: escolher classe só no controle, segurar A após confirmação, reiniciar e escolher outra classe, menus, scroll, toque e gamepad desconectado. QA de campanha integral sem teleporte/atributos reforçados continua pendente.
- [ ] Próximo P5B.2: testes prolongados de navegação/campanha sem fixture reforçada, desempenho mobile, controle de foco ao trocar modos e relatório de diagnóstico; preservar jogo HTML/PWA clássico.

## P5A.1 — O Osso Permanece: PWA offline exclusivo da preview (17/10/2026; integrada)

- [x] Manifesto `phaser-src/public/manifest.webmanifest` com identidade, nome, `start_url` e `scope` **exclusivos da pasta /phaser/**, sem substituir a instalação do HTML clássico. Ícones locais de 192/512 copiados do projeto durante a compilação para `/phaser/icons/`.
- [x] Botão **INSTALAR / AJUDA** na própria página, que utiliza `beforeinstallprompt` quando o navegador oferece instalação e apresenta instruções manuais Chrome/Edge e Safari quando não houver prompt. Indicador textual acessível de preparo/ativação do cache, sem prometer suporte em browsers incompatíveis.
- [x] Service worker **escopado em /phaser/**: não intercepta `/`, `/index.html`, `/sw.js`, outros projetos ou requisições não GET. A navegação offline entrega apenas o `index.html` da preview; não oferece fallback para rotas de aplicação inexistentes.
- [x] Geração determinística no pós-build `scripts/build-phaser-pwa.cjs`: lê HTML compilado pelo Vite, verifica JS/CSS reais, copia PNGs locais, cria `sw.js` com lista de precache e hash de conteúdo. Atualização instala todo o bundle antes de ativar e remove apenas caches com prefixo `golzdov-phaser-offline-`, nunca `golzdov-offline-` do legado.
- [x] Verificador técnico `scripts/verify-phaser-dist.cjs` ampliado para validar SW e conteúdo de cache, manifesto, ícones, paths relativos e bundle Phaser sem CDN. Testes em VM de cache, modo offline com query seed, isolamento de rotas, atualização e botão de instalação.
- [x] [PR #46](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/46) integrado (squash `c11140d`). [CI do PR #39035276228](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39035276228): **173/173 testes verdes**, Vite/Phaser e validação PWA aprovados. [Workflow pós-merge #39035416868](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39035416868) **success**; publicados `phaser/index.html`, `phaser/sw.js`, `phaser/manifest.webmanifest`, ícones 192/512 e bundles `index-B1Pw0vNf.js` e `index-tWTIgzkB.css` na `main`. SW gerado: cache `golzdov-phaser-offline-1310545c1493` com 7 caminhos. QA real no navegador e instalação física ainda pendente.
- [ ] QA manual no Pages: abrir online, recarregar para instalar/ativar SW, desligar rede, recarregar em modo avião, mover, salvar e retomar. Verificar instalação separada do app clássico em Chrome Android/desktop e Safari iOS; comportamento pode variar com o navegador.
- [ ] Próximos blocos P5A.2 e P5B: QA físico Android/iOS/Xbox, atualização/rollback offline, observabilidade de falhas e replay completo dos cinco estratos com inimigos reais; preservar PWA e saves clássicos até a substituição formal P6.

## P4A.3 — Olhos na Escuridão: condições, ameaças e combate por toque (17/10/2026; integrada)

- [x] Novo painel expansível **OLHOS NA ESCURIDÃO** com até oito inimigos **atualmente visíveis**, ordenados por proximidade e ID, mostrando nome canônico, PV atual/máximo, distância e coordenadas. Mostra total visível sem listar o que permanece na neblina.
- [x] Mostrar estados extraídos diretamente da run: **Atordoado**, **Enraizado**, **Chamas** e **Recarga** (esta última apenas para inimigos com ataque à distância), com número de turnos. Mostrar também Bastião, Revanche e Exaustão do herói.
- [x] Botão contextual **ATACAR** em cada inimigo visível, habilitado somente com alcance e linha de visão válidos, sem seleção/aim/mercador/talento pendente. Dispara `previewAction({type:'ATTACK'})`, sem regras paralelas ou gasto de RNG ao inspecionar.
- [x] Corrigir um bug visual anterior: os glifos de atordoamento/chamas eram enviados para uma consulta de visibilidade com coordenadas **fracionárias**, ficando invisíveis. Agora os glifos são desenhados após confirmar a visibilidade do inimigo, incluindo o novo marcador de raízes `根` e recarga `⌛`.
- [x] Projeção `preview-status.js` pura, sem DOM, storage ou RNG; interface constrói elementos com `textContent`, suporte a teclado/toque/leitor de tela e layout responsivo.
- [x] Testes de condições, limite/ordenação, neblina, alcance e obstrução, atualização da run no ataque, símbolos Canvas vistos/ocultos, pureza da projeção e conectividade da UI.
- [x] [PR #45](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/45) integrado (squash `b6f309b`). [CI #39033283658](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39033283658) **165/165 testes verdes**, build Vite/Phaser e verificação de bundle aprovados. [Workflow pós-merge #39033331654](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39033331654) **success**: publicou `phaser/index.html`, `assets/index-DWCa3hmR.js` e `assets/index-gfGRQNgw.css` na `main`. QA visual no navegador/dispositivos ainda pendente.
- [ ] QA real no Pages/celular/Xbox: conferir ícones pequenos, painel, scroll, foco em botões, alvos ocultos e condição alterando por turno.
- [ ] Depois: replays de combate em cinco estratos com inimigos reais, PWA offline e controles/legibilidade mobile, preservando a edição HTML/PWA clássica.

## P4A.2 — Marcas do Combate: feedback de impacto e acessibilidade (17/10/2026; integrada)

- [x] Emitir sinais `combat-feedback` **a partir de mutações reais do motor**: acerto e dano de inimigos, crítico, erro, abate, dano sofrido e esquiva; sem interpretar mensagens para inferir resultados, alterar cálculos, turno ou RNG.
- [x] Projeção pura em `preview-combat-feedback.js`, validando coordenadas/valores, limitando a 12 efeitos recentes por ação e gerando anúncio curto para leitores de tela.
- [x] Renderer Phaser desenha texto flutuante no mapa **somente após a ação ser resolvida**, sem afetar o estado da expedição. Críticos, esquivas, falhas e dano têm identificação visual distinta. Limpeza de objetos temporários ao reiniciar ou sair da cena.
- [x] Suporte a `prefers-reduced-motion: reduce` sem movimento flutuante; status textual `aria-live` permanece disponível mesmo com animações reduzidas ou não renderizadas.
- [x] Testes de resultados canônicos: crítico, falha, abate, dano real de armadilha, esquiva e pureza/limite da projeção; checagem de integração do status e da UI.
- [x] [PR #44](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/44) integrado (squash `2bec662`). [CI #39025810756](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39025810756) **157/157 testes verdes**, build Vite/Phaser e verificação de bundle aprovadas. [Workflow pós-merge #39025846463](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39025846463) **success**; publicados `phaser/index.html`, `assets/index-CE_qBH2R.js` e `assets/index-Si4L97zV.css` na `main`. QA visual em navegador e dispositivos físicos ainda pendente.
- [ ] QA manual no Pages (cores, legibilidade, efeitos em inimigos e herói, tela estreita, opção de movimento reduzido, Xbox e toque).
- [ ] Próximos: leitura visual de condições de combate, replays reais com inimigos pelos cinco estratos, PWA offline e QA mobile; versão HTML clássica permanece a referência.

## P4A.1 — Caminhos do Osso: navegação, feedback e segurança (17/10/2026; integrada)

- [x] A rota automática de clique/toque mostra **quadrados do trajeto, marcador de destino e passos restantes**, desenhados em overlay Phaser, sem mutação de mapa, RNG ou save.
- [x] Botão contextual **PARAR CAMINHADA** com área de toque acessível e estado de rota em `aria-live`. Tecla Esc, botão B do controle Xbox, D-pad/analógico ou ataque manual interrompem a caminhada automaticamente.
- [x] Resolver precedência de gamepad: B cancela antes do próximo passo, sem disparar acidentalmente a habilidade 2 enquanto permanecer pressionado. Input manual tem prioridade sobre o piloto automático.
- [x] Interromper rota quando surgir inimigo vivo, visível, a até três casas; a simulação não ataca sozinha nem muda a ordem de resolução de turnos. Escolhas de relicário/altar/escada continuam interrompendo o trajeto.
- [x] Planejamento em `preview-route.js` reaproveita BFS canônica `GolzdovNavigation.findPath`, rejeitando paredes, neblina, inimigos e destinos inválidos. Cursor/caminhada automática só existe na interface, jamais no save.
- [x] Testes puros de rota/ameaça e integração de passagem por **cinco estratos gerados de verdade, três seeds**, com caminhada até escadas, menus, descida, recarga de save, verificação de estoque e decisão final. Para isolar topologia, esse teste remove inimigos/itens: **não é teste de balanceamento de combate nem playtest visual completo**.
- [x] [PR #43](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/43) integrado (squash `91fb408`). [CI #39024903627](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39024903627): **151/151 testes verdes**, Vite/Phaser build e verificação de bundle aprovadas. [Workflow pós-merge #39024968353](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/39024968353) **success**; publicados `phaser/index.html`, `assets/index-CbfeBsyd.js`, `assets/index-CRL77jBx.css` na `main`. QA manual no Pages, celular e Xbox físico ainda pendente.
- [ ] QA físico no Pages, Android/iOS e Xbox (câmera/ponteiro, ameaça, B durante caminhada e acessibilidade).
- [ ] P4A.2/P5: feedback visual de combate, otimização mobile, PWA/offline da preview e replays integrais com inimigos reais. Preservar rota clássica até aprovação formal da P6.

## P3B.4 — Crônicas e pós-jogo persistente (16/10/2026; integrada)

- [x] Criar **arquivo de crônicas da preview**, separado do save de execução e das duas chaves do jogo clássico: `carcaca_golzdov_phaser_history_v1`, sem importar ou substituir metadados HTML.
- [x] Acumular estatísticas canônicas via `GolzdovEndings.updateMeta`: expedições encerradas, vitórias, melhor estrato e abates; detalhar separadamente derrotas e caminhos Luz 光 / Raiz 根.
- [x] Arquivar somente derrotas e epílogos **já confirmados**, nunca decisão final pendente; preservar registro definitivo após recarregar a página ou iniciar outra classe.
- [x] Histórico limitado a **20 registros recentes**, mantendo totais agregados de todas as partidas. Capturar classe, estrato, nível, turnos, abates, âmbar e seed; IDs por expedição evitam contar a mesma vitória repetidamente. Saves antigos sem ID recebem chave derivada estável.
- [x] Painel expansível de crônicas, responsivo, acessível e construído com `textContent` (sem conteúdo HTML injetado). Reiniciar apenas substitui a run quando o jogador confirma nova classe; histórico permanece intacto.
- [x] Reorganizar `REINICIAR` para funcionar mesmo após a vitória/derrota e com modais abertos, sem destruir a campanha ao apenas abrir o seletor.
- [x] Testes: vitória Luz/Raiz, derrota, decisão pendente, idempotência, limite de registros, saves isolados, reinício, dados corrompidos e indisponibilidade de armazenamento.
- [x] [PR #42](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/42) integrado (squash `cae7d22`). [CI de PR #38993777912](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38993777912): **145/145 testes** e build Vite/Phaser. [Workflow pós-merge #38993888149](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38993888149): publicação **success** de `phaser/index.html`, `assets/index-BE0NbQp3.js` e `assets/index-DajqIWb5.css` na `main`; teste HTTP/visual em navegador real ainda pendente.
- [ ] QA real no GitHub Pages e mobile/Xbox: conferir o painel antes, durante e após cada encerramento.
- [ ] Próximo: replays completos dos cinco estratos, evolução de navegação e QA do PWA/compilação mobile antes do corte da versão clássica.

## P3B.3 — O Nome Sepultado: Luz e Raiz (16/10/2026; integrada)

- [x] Substituir o término genérico ao derrotar o Escrivão Sem Nome pela **decisão final**: revelar o Nome (Luz 光) ou guardar o Nome (Raiz 根), com os textos originais de `showFinalChoice` e `showVictoryEnding` da versão HTML.
- [x] Encerrar a simulação e impedir novos turnos/RNG ao matar o chefe. Escolher Luz ou Raiz uma única vez, sem consumo adicional de turno ou sorteio; exibir epílogo específico e estatísticas da expedição.
- [x] Persistir decisão pendente e caminho escolhido na chave isolada `carcaca_golzdov_phaser_preview_run_v1`. Ao recarregar, reabrir a decisão ou exibir o epílogo já finalizado, sem trocar o resultado.
- [x] Migrar saves da preview anterior com `bossDown`, `over` e `previewOutcome='victory'` para a nova decisão, sem tocar no estado de herói, seed, RNG ou contagem de turnos.
- [x] Interface narrativa responsiva com controles 1/2, setas + Enter, mouse/toque e direcional + A no Xbox; botão de nova expedição só após resolver a decisão. Tela de derrota utiliza o texto canônico.
- [x] Testes de coerência narrativa com a base HTML, ambos os finais, bloqueio de entradas, idempotência, morte, saves antigos/novos e compatibilidade das chaves do clássico.
- [x] [PR #41](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/41) integrado à `main` (squash `bc86ea7`). [CI da branch #38992996657](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38992996657) **135/135 testes** e compilação Phaser/Vite. [Workflow pós-merge #38993049907](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38993049907) publicou `phaser/index.html`, `assets/index-BBnVlTOT.js` e `assets/index-AZsgjZtz.css` na `main`; QA visual no navegador físico ainda pendente.
- [ ] QA visual/HTTP no Pages, caminho completo até o chefe e Xbox/celular físicos. O recorte da preview permanece **separado do PWA HTML**.
- [ ] Próximos marcos: tela de início/pós-jogo, histórico de expedições (metadados exclusivos da preview), replays de cinco estratos, paridade de interface, PWA/QA mobile.

## P3B.2 — Mercador e economia entre estratos (16/10/2026; integrada)

- [x] Integrar à escada o mercador do HTML clássico com os mesmos seis serviços e preços: poção (◈20), cura de 18 PV (◈16), foco cheio (◈16), ataque +1 (◈38), defesa +1 (◈38) e relicário (◈54).
- [x] Manter a compra por ação determinística, sem turno nem RNG extra; impedir compras sem saldo e permitir retorno à escadaria sem descer.
- [x] Persistir as **duas ofertas** de relíquia por estrato na propriedade existente `shopOffers`; não ressorteá-las ao recusar, voltar ao mercado, recarregar o save ou comprar uma delas.
- [x] Cobrar 54 âmbar **somente após a equipagem confirmada**, inclusive em trocas por slots: nenhuma cobrança ao escolher, marcar remoções, recusar ou cancelar a transação. O estoque esgotado não concede recompensas gratuitas.
- [x] Usar o mesmo modal de decisões para mouse, teclado (1–9/Enter/Esc), toque e gamepad; exibir saldo e falta de âmbar.
- [x] Testes de paridade dos seis preços com o HTML, compras, saldo insuficiente, persistência de ofertas, cobrança única, mercado esgotado e transação de troca.
- [x] [PR #40](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/40) integrado à `main` (`e8e9c4d`); [CI da branch #38992226895](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38992226895) **127/127** testes e build Phaser/Vite. [Workflow pós-merge #38992297739](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38992297739) publicou `phaser/index.html`, `assets/index-DMglLbkv.js` e `assets/index-BbSzixHU.css` na `main`. QA HTTP/visual real ainda pendente.
- [ ] QA HTTP/visual real no Pages e controle/celular físicos.
- [ ] Próximas entregas: finais narrativos Luz/Raiz e pós-jogo, fluxos de progresso, replays completos e balanceamento. HTML/PWA clássico continuam preservados.

## P3B.1 — Interação de itens no Phaser (16/10/2026, integrada)

- [x] Corrigir o recorte P3A que desenhava objetos, mas ignorava quatro tipos de coleta: arma, armadura, armadilha e relicário. Agora todas as oito categorias passam por `GolzdovActions.dispatch(COLLECT)` e `core/loot.js` (incluindo RNG determinístico, dano, status e consumo único).
- [x] Usar o catálogo canônico de **11 relíquias**, ofertas ponderadas, quatro espaços e substituição **transacional** com confirmação, sem perder itens antes da escolha. As ofertas pendentes persistem no save independente e não são sorteadas novamente ao reabrir.
- [x] Integrar eventos de domínio das relíquias (`onAttack/onKill/onRoot/onEnterRoom/onTurnStart/onDodge/onDefend/onHurt`) e recompensas de inimigos ao núcleo da preview.
- [x] Fazer o altar oferecer cura, foco ou relicário; impedir a descida automática pela escada (explorar/descer com confirmação).
- [x] Implementar `E` / botão **INTERAGIR** na casa atual e clique no mapa com caminho BFS até posições conhecidas, um turno por passo e interrupção quando houver escolha, obstáculo ou combate.
- [x] Exibir âmbar e capacidade da bolsa no HUD; modal responsivo para mouse, toque, teclado e Xbox.
- [x] [PR #39](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/39) integrado à `main` (`f0cbb977`); [CI da branch #38991556082](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38991556082) **117/117 testes** e build verde. [Workflow pós-merge #38991631866](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38991631866) publicou `phaser/index.html`, `index-OZQXHKtv.js` e `index-BbSzixHU.css` na `main`. QA HTTP/visual externo e hardware pendentes.
- [ ] QA manual no Pages/celular/Xbox e checagem de instalação/atualização do cache.
- [ ] P3B seguinte: mercador completo, narrativa de finais Luz/Raiz, fluxo integral de batalha, importação segura de cópia de save, paridade de replays contra HTML. Rota principal e saves clássicos preservados.

**Data do diagnóstico:** 15/10/2026.
**Acompanhamento GitHub:** [issue #11 — migração Phaser](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/11); [issue #12 — corrigir roteamento PWA](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/12).
**Objetivo:** migrar a apresentação, a composição das cenas e a entrada para Phaser 4 sem alterar silenciosamente as regras do roguelike, perder os saves ou bloquear o GitHub Pages.

> **Regra de ouro:** cada incremento de código só entra na `main` depois dos testes. A versão estável em `/catacumbas-de-golzdov/` deve permanecer jogável; a versão Phaser será testada em `/catacumbas-de-golzdov/phaser/`. Este caminho experimental é planejado, **não está publicado ainda**.

## 1. Inventário do jogo real (15/10/2026)

Inspecionado diretamente na branch principal do repositório:

- Jogo de HTML único (`index.html`, aproximadamente 94 KB, 500 linhas de código altamente compactado), com layout CSS, telas, interface, desenho no Canvas 2D, entradas e regras de gameplay fortemente acopladas.
- Mapa procedural de **35 × 35**, cinco estratos, salas, corredores, campo de visão, neblina, busca de caminho e mapa menor; a renderização atual é em pixel art procedural por comandos Canvas (`drawSprite`, `drawFloor`, `drawWall`, `drawItem`, `render`).
- **Três classes**, nove talentos de classe, upgrades universais, ataque básico, duas habilidades ativas, poções, combate e IA por **turnos**, mercador, altars, escolhas de nível, chefe e dois finais existentes.
- RNG próprio com `seed` e `rngState` persistidos. Save local `carcaca_golzdov_run_v1` com `schemaVersion: 2`; metaprogressão em `carcaca_golzdov_meta_v1`; importação e exportação JSON.
- Módulos separados `gamepad.js`, `relic-effects.js` e `relic-offers.js`. Onze relíquias após 1.2C, três sinergias, cinco categorias de raridade, slots e troca confirmada.
- PWA `sw.js` com cache `golzdov-offline-v7`; `manifest.webmanifest` e ícones. Testes Node em `tests/*.test.cjs` via GitHub Actions, incluindo mil mapas.
- Roadmap de conteúdo 2.0 permanece em `docs/ROADMAP_2.0.md`; migração de engine é **trilha técnica paralela**, não substitui aquele planejamento.

### Por que migrar

Phaser oferece estrutura de cenas, câmeras, sprite/textura, efeitos, áudio e entrada unificada. Não é necessário usar física de tempo real: Golzdov continuará em grade e por turnos; Phaser será o **renderer e adaptador de entradas**, não o dono das regras.

**Stack-base recomendada:** Phaser **4.2.1** (versão estável verificada em 15/10/2026; fixar dependências no início da implementação), JavaScript moderno com **Vite** e módulos ES. Evitar adicionar React ou grandes frameworks de UI nesta migração. O código de gameplay deve ser puro, importável sem DOM, Phaser ou Canvas. Evolução para TypeScript pode ocorrer mais tarde, de forma independente.

Referências técnicas oficiais:
- https://github.com/phaserjs/phaser/releases
- https://github.com/phaserjs/template-vite
- https://docs.phaser.io/phaser/getting-started/installation
- https://docs.phaser.io/phaser/concepts/input
- https://docs.phaser.io/api-documentation/class/input-gamepad-gamepad

## 2. Estratégia de publicação e saves (decisões obrigatórias)

### Duas rotas no mesmo GitHub Pages

| Rota | Conteúdo | Quem pode mudar |
| --- | --- | --- |
| `/catacumbas-de-golzdov/` | Jogo atual, estável (HTML/Canvas/PWA) | PR próprio com testes; não substituir até paridade |
| `/catacumbas-de-golzdov/phaser/` | Preview da nova engine | Builds funcionais e verificadas, publicadas por PR |
| `/docs/` no repositório | Roadmaps, design, matriz de paridade e changelog | Cada entrega documenta o estado |

**IMPORTANTE — bug de roteamento antes de qualquer preview:** o `sw.js` atual responde a *todas* as navegações de seu escopo com o `index.html` legado em cache. Isso inclui `/phaser/`! Criar PR inicial para restringir a resposta de navegação do SW raiz somente a `/` e `/index.html` relativos à raiz do projeto. Navegações fora dessas rotas devem ir à rede/cache correto, sem retornar o HTML legado. Testar com PWA previamente instalado e sem limpar saves. A versão Phaser poderá usar seu próprio SW com `scope: './'` na pasta `phaser/` e nome de cache distinto.

**Publicação do preview:** código-fonte em `phaser-app/` e build Vite versionado/distribuído estaticamente em `phaser/`, compatível com um Pages servido de `main/(root)`. Ajustar `base: '/catacumbas-de-golzdov/phaser/'` e validar todas as referências de assets. Primeiro confirmar a configuração real do Pages; se a publicação estiver por Actions, adaptar o workflow para servir as duas rotas num mesmo artefato. Nunca trocar settings do Pages sem confirmar o modo existente. Preferir CI que executa `npm ci`, `npm run build`, testes e validação de links da build antes do merge. Não considerar o merge como prova de propagação do Pages; fazer teste HTTP do caminho público quando possível.

### Compatibilidade e isolamento de armazenamento

**Durante preview**, o Phaser não pode escrever automaticamente na chave de save do jogo estável, apesar das rotas terem a mesma origem e compartilharem `localStorage`.

- Legacy somente leitura: `carcaca_golzdov_run_v1` e `carcaca_golzdov_meta_v1`.
- Preview escreve sob prefixos próprios, por exemplo `carcaca_golzdov_phaser_preview_run_v1` e `carcaca_golzdov_phaser_preview_meta_v1`.
- Ferramenta `Importar cópia da expedição atual`: clona e migra o estado, sem alterar a chave original. Exportação JSON segue disponível.
- Definir versão de schema explicitamente; validar alterações compatíveis e estados recuperáveis, inclusive escolhas de relicário pendentes, poções, talentos, relíquias, queimadura, cursor/target, lojas, salas visitadas e carregamento de saves v1/v2.
- Manter `seed` e `rngState` e preservar ordem de chamadas RNG em regras equivalentes. Animação, partículas, UI e áudio usam RNG visual separado (ou não usam RNG).
- Só propor unificar as chaves quando o Phaser substituir a versão estável **e** a migração bidirecional/backup de rollback for resolvida.

## 3. Arquitetura-alvo

```text
phaser-app/
  package.json
  package-lock.json
  vite.config.js
  index.html
  public/
    assets/               # sprites, tiles, áudio e fontes do próprio projeto
    manifest.webmanifest
    icons/
    sw.js                 # escopo restrito à preview Phaser
  src/
    main.js
    core/                 # SEM Phaser, DOM, áudio ou render
      state.js
      actions.js          # MOVE, ATTACK, SKILL, WAIT, POTION, CHOOSE...
      rng.js
      dungeon.js          # grade 35×35, salas, conectividade e seeds
      visibility.js
      pathfinding.js
      combat.js
      enemies.js
      relics.js
      rewards.js
      progression.js
      narrative.js
      save.js
    adapters/
      input.js            # teclado, toque e controle para as mesmas ações
      storage.js          # chaves da preview, migrador, export/import
    phaser/
      config.js
      scenes/
        BootScene.js
        HomeScene.js
        SelectScene.js
        DungeonScene.js
        ModalScene.js
        EndScene.js
      render/
        TileLayer.js
        EntityLayer.js
        EffectsLayer.js
        CameraController.js
    ui/
      hud.js               # inicialmente reaproveitar HUD DOM responsivo
      modal.js             # modal acessível, foco e confirmação
    styles/
      main.css
  tests/
    core.test.js
    migration.test.js
    parity.test.js
    input.test.js
phaser/                    # arquivos estáticos gerados para teste em Pages
docs/
  ROADMAP_PHASER.md
  ROADMAP_2.0.md
```

**Divisão de responsabilidades:**
- `core` recebe uma ação e devolve novo estado + eventos (`MOVE`, `ATTACK`, `DAMAGE`, `SHOW_MODAL`). Um turno só avança quando o núcleo aceita uma ação, nunca por `scene.update()`.
- `Phaser Scenes` e camadas representam o estado e animam eventos, mas não alteram `hp`, `mana`, RNG de simulação, inventário ou IA.
- HUD e escolhas podem continuar em DOM inicialmente (inclusive acessibilidade e layouts mobile). Migrar para UI totalmente Phaser só se houver vantagem demonstrada.
- Sprites atuais desenhados por código podem ser usados como **texturas geradas** em uma primeira versão. Não exigir refazer todos os assets para começar.
- Não usar Arcade Physics ou gravidade para navegação em grade; colisão, visão e pathfinding permanecem no núcleo.
- Uma fila visual pode esperar a conclusão de uma animação **sem** permitir múltiplos turnos ou perda de input; pausar e retomar sem bloquear o save.

## 4. Roadmap incremental — pequenas entregas publicáveis

### P0 — Proteger o Pages atual (pré-requisito; PR isolado)

- [x] Corrigir o fallback de `navigate` no SW legado para não devolver index antigo sob `/phaser/`. (cache v8)
- [x] Simular root online/offline, subrotas, instalação, ativação e cache antigo em testes de Node. **Teste manual com PWA previamente instalado ainda pendente.**
- [ ] Confirmar pelo painel de Settings → Pages se o site serve `main/(root)` ou Actions. A conexão disponível com GitHub não expõe as configurações do Pages; URL pública não foi acessível pelo verificador automático. **Não inferir modo de deploy.**
- [x] Criar smoke test de rotas e de cache para regressões (`tests/sw-routing.test.cjs`).
- [ ] Criar link de preview **apenas quando existir uma página funcional**.

**Aceite:** jogo atual continua utilizável; subpasta acessível sem ser sequestrada pelo SW; saves não mudam. Publicar na `main` porque este PR é uma correção funcional.
**Registro P0 (15/10/2026):** [PR #14](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/14) integrado à main (commit `15df229`), GitHub Actions `success`. [Issue #12](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/12) fechada.  O handler de `navigate` só chama `respondWith` quando a URL requisitada é exatamente a raiz do projeto ou `index.html`; para `/phaser/` e quaisquer páginas da subpasta ele se abstém, permitindo navegação pela rede ou pelo futuro service worker independente. `golzdov-offline-v8` elimina apenas caches antigos com prefixo legado; cache da futura engine permanece intocado. O jogo principal continua sem alteração de gameplay e as chaves de save existentes não foram alteradas. Deploy real e teste em dispositivo físico ainda a confirmar.


#### Incremento P1A — RNG e geração de masmorras (15/10/2026)

- [x] Extrair o xorshift32 para `core/rng.js`, independente de DOM, áudio, render e Phaser.
- [x] Extrair a geração de mapa, salas, escadas, altar, inimigos, boss e loot para `core/dungeon.js`.
- [x] Fazer o jogo atual usar os módulos novos, preservando as chamadas de render/HUD/visão no adaptador legado.
- [x] Gravar **50 golden snapshots da implementação original** (10 seeds × 5 estratos), com hash de mapa/salas/itens/inimigos/spawn e estado final do RNG.
- [x] Acrescentar testes de paridade por golden snapshots, repetibilidade e isolamento de instâncias.
- [x] Atualizar service worker e verificação de cache para **golzdov-offline-v9**.
- [ ] Extrair campo de visão, pathfinding, ações, IA e efeitos para módulos sem DOM (P1B).
- [ ] Implementar `dispatch(action)` puramente testável com snapshots de combate (P1B/P1C).

**Integração:** concluída pelo [PR #15](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/15), commit `10abed3`. **GitHub Actions: 42/42 testes aprovados.** O jogo legado continua na raiz e inclui o novo núcleo; **não existe preview Phaser jogável ainda**.
#### Incremento P1B — Visibilidade e navegação (15/10/2026)

- [x] Extrair linha de visão (LOS), neblina/tiles visíveis e pathfinding BFS para `core/navigation.js`, independente de DOM, Canvas, Phaser, RNG e armazenamento.
- [x] Fazer jogo legado delegar cálculos de visão e percurso ao módulo; manter `reveal()` marcando o mapa como explorado e HUD/controle como adaptadores.
- [x] Gravar 50 referências anteriores à extração (10 seeds × 5 estratos), comparando neblina, áreas visíveis, LOS e BFS para 16 destinos por mapa.
- [x] Cobrir caminhos bloqueados por inimigos, destinos não revelados e paredes em testes próprios.
- [x] Atualizar cache offline para `golzdov-offline-v10` e testes da versão instalada.
- [ ] Extrair combate, IA, turnos e dispatch(action) sem dependências gráficas (P1C).

**Integração:** [PR #17](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/17) integrado à main, commit `b8c8fa4`, GitHub Actions `success`. Goldens de 50 cenários e 1.000 masmorras verdes. O jogo original continua jogável; preview Phaser ainda não publicada.
### P1C.3B.3B.2C — Seis habilidades via SKILL e replays sequenciais (16/10/2026)

- [x] Acrescentar `SKILL` ao despachante `core/actions.js` com duas fases: `instant` (Bastião e Círculo de Espinhos) e `targeted` (Martelo Rúnico, Glifo de Luz, Sonho Afundado e Tiro Fantasma).
- [x] Preservar validações de foco, alcance, linha de visão, mira, talentos, ricochetes, enraizamento e efeitos síncronos de relíquias. O núcleo de habilidades `core/skills.js` continua responsável pela resolução determinística, sem DOM/Phaser.
- [x] Eventos de log, áudio e avanço de turno produzidos pelo dispatcher; o adaptador `index.html` continua gerenciando mira, exibição e saves nas mesmas posições do ciclo.
- [x] Manter os **252 replays originais** de habilidades e acrescentar **480 sequências multi-ação**: 3 classes × 5 estratos × 8 seeds × 4 roteiros, misturando SKILL, WAIT, POTION, MOVE e ATTACK, conferindo estado completo e mira depois de cada ação.
- [x] Atualizar PWA para `golzdov-offline-v20` e identificar **BUILD 1.3.6 · CACHE V20 · P1C.3B.3B.2C** no menu.
- [x] Integrar à `main` após CI verde ([PR #31](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/31)); **propagação real no Pages, PWA e controle físico continuam pendentes de confirmação**.
- [ ] Consolidar checklist de validação do núcleo e iniciar [P2A/P2B (issue #32)](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/32), com Phaser/Vite e armazenamento isolado, sem afetar a rota estável. Os callbacks de domínio de `core/skills.js` ainda são síncronos, não uma fila de eventos puramente serializável.

**Concluído:** [PR #31](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/31), squash `a312365` em `main`. [CI #38966706705](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38966706705): **80/80 testes aprovados**, incluindo 480 sequências (com estado, mira, save e meta após cada ação) e 252 replays de habilidades. Os callbacks de efeitos de domínio são síncronos e podem requerer posterior serialização para Phaser. A preview `/phaser/` ainda **não** está jogável; P2A e P2B continuam pendentes.

### P1C.3B.3B.2B — Morte, escolha final e vitória por eventos (16/10/2026)

- [x] Congelar literalmente `die`, `finalDecision`, `victory` e `endMeta` da build 1.3.4 em `tests/fixtures/legacy-endings.js` **antes** de extrair o código.
- [x] Criar `core/endings.js` sem DOM, Phaser, armazenamento ou RNG. `loss(run)` marca a morte, `decision(run)` marca escolha final e `victory(run,ending)` emite os efeitos finais; `updateMeta(run,meta,win)` calcula o registro sem acessar localStorage.
- [x] Emitir eventos ordenados para `end-meta`, `clear-save`, modal de morte/escolha/vitória e som; interpretação permanece no adaptador `index.html`, preservando os textos e botões anteriores.
- [x] Criar **288 replays** (3 classes × 8 seeds × 12 cenários) de morte, escolha Luz/Raiz, cliques, repetição de chamadas, estatísticas de meta, mensagens dos modais, save e RNG.
- [x] Atualizar a PWA para `golzdov-offline-v19`, com identificação visível **BUILD 1.3.5 · CACHE V19 · P1C.3B.3B.2B**.
- [x] Integrar à `main` após CI verde ([PR #30](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/30)); **verificar Pages propagado e PWA em dispositivo físico ainda pendente**.
- [ ] **P1C.3B.3B.2C:** unificar habilidades `SKILL` e replay de sequências de ações em três classes e cinco estratos.

**Concluído:** [PR #30](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/30), squash `7821d82`, integrado à `main`. [CI #38965206701](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38965206701) aprovou **78/78 testes, zero falhas**, incluindo 288 replays sem diferenças de modais, meta, saves e RNG. A propagação real no Pages e testes de gamepad/PWA instalado ainda precisam de confirmação.

### P1C.3B.3B.2A — Dano recebido, Grilhões e Último Juramento (16/10/2026)

- [x] Congelar `receiveDamage` original **antes** da extração em `tests/fixtures/legacy-received-damage.js`.
- [x] Criar `core/defense.js` sem DOM, Phaser, áudio ou armazenamento, separando três momentos: `reduce` (mitigação/buffs/correntes), `apply` (PV e eventos de log/som), `afterHurt` (Último Juramento ou evento `die`).
- [x] Preservar exatamente os gatilhos `onDefend` após mitigação e `onHurt` após redução de PV; **o Juramento só dispara depois de `onHurt`**, permitindo efeitos de relíquias na ordem original.
- [x] Adaptar o `receiveDamage` existente aos eventos, mantendo o modal de morte e a lógica de meta/save legados intactos.
- [x] Acrescentar **576 replays de regressão** (3 classes × 8 seeds × 24 cenários), incluindo golpe fatal, correntes, buffs defensivos, Riposte, Juramento esgotado, dois golpes consecutivos, zero/negativo e relíquias.
- [x] Atualizar PWA `golzdov-offline-v18` e identificação do menu **BUILD 1.3.4 · CACHE V18 · P1C.3B.3B.2A**.
- [x] Integrar à `main` após CI verde ([PR #29](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/29)); **validar propagação no Pages e PWA instalado ainda pendente**.
- [ ] **P1C.3B.3B.2B:** resultados terminais (`die`, `finalDecision`, `victory`) como transições de estado e eventos de UI/meta.
- [ ] **P1C.3B.3B.2C:** unificar `SKILL` no dispatcher, replay de sequências longas de ações/saves e ciclo dos cinco estratos.

**Concluído:** [PR #29](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/29), squash `34e1866`, integrado à `main`. [CI #38963042502](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38963042502): **76 testes aprovados, zero falhas**, incluindo 576 replays pareados (HP, logs, RNG, meta, morte e saves) e 408 replays de movimento. Não há alteração de chaves de save; o jogo legado continua jogável na rota principal. **A propagação no Pages/PWA e teste em dispositivo real continuam pendentes.**

### P1C.3B.3B.1 — Ataque básico e dano direto via eventos (16/10/2026)

- [x] Congelar **antes** da refatoração os handlers `attack`, `heroHit`, `hitEnemy` e `receiveDamage` em `tests/fixtures/legacy-attack-damage.js`.
- [x] Adicionar `ATTACK` a `core/actions.js`, com alvo e alcance válidos, linha de visão, acerto, crítico, talentos Olho Predador e Muralha Viva e consumo de riposte. O dispatcher devolve eventos ordenados `log`, `hero-hit`, `sound`, `turn`.
- [x] Extrair a redução direta de PV do inimigo para `core/combat.js::damageEnemy`, devolvendo eventos `log` e `defeat-enemy` para que `relicEvent(onAttack)` e `onKill` permaneçam na ordem legada.
- [x] Adaptar `attack` e `hitEnemy` no `index.html` sem modificar esquema do save, mira, hit effects, resultados terminais ou áudio.
- [x] Criar **504 replays comparativos** (360 ataques: três classes × oito seeds × 15 cenários; 144 impactos diretos: três classes × oito seeds × seis cenários), comparando run, RNG, save, meta, log, morte e relíquias.
- [x] Testar ação sem alvo / fora de alcance sem turno nem consumo de RNG; manter 408 replays de movimento, 336 de coleta/abates e 192 de combate básico como regressão.
- [x] Bump da aplicação para **BUILD 1.3.3 · CACHE V17 · P1C.3B.3B.1** e atualização do PWA `golzdov-offline-v17`.
- [x] Integrar à `main` após CI verde ([PR #28](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/28)); **verificação real da propagação no Pages e PWA instalado ainda pendente**.
- [ ] **P1C.3B.3B.2** — dano recebido (defesa/Último Juramento), escolha de finais, morte permanente, `SKILL` como ação unificada e replay de múltiplas ações.

**Integrado:** [PR #28](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/28), merge `6d3cf03`. [CI #38961207182](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38961207182) com **73/73 testes verdes**, incluindo 504 replays idênticos. Uma referência já morta em chamada direta a `attack` continua consumindo turno e RNG, como no legado (o buscador normal de alvos não permite selecioná-la). Os eventos `heroHit` e de relíquias ainda são síncronos; P1C.3B.3B.2 continua pendente. **Nenhuma preview Phaser jogável em `/phaser/`.**

### P1C.3B.3A — Coleta e recompensas por eventos (16/10/2026)

- [x] Congelar `collect(item)` e `killEnemy(enemy,source)` originais **antes** da refatoração em `tests/fixtures/legacy-loot-rewards.js`.
- [x] Criar `core/loot.js`: coleta dos oito tipos de itens (âmbar, poção, mana, cura, armadilha, relicário, arma e armadura), com RNG xorshift compartilhado e eventos ordenados `log`, `damage`, `sound` sem DOM, Canvas, Phaser ou armazenamento.
- [x] Criar `core/rewards.js`: experiência, âmbar, foco, remoção do inimigo e eventos ordenados de `onKill`, log e `boss-down`; manter efeitos de relíquias **antes** da derrota do chefe ser finalizada, como no jogo anterior.
- [x] Adicionar `COLLECT` a `GolzdovActions.dispatch`: remover do mundo somente o primeiro item sob o herói; não gastar turno extra, recursos ou RNG para ações sem item.
- [x] Adaptar `doMove`, `collect` e `killEnemy` para consumir eventos preservando dano, sons, logs, armadilhas fatais, relíquias, recompensas e saves; nenhuma nova chave de armazenamento.
- [x] **336 replays** dedicados: 240 de coleta (3 classes × 8 seeds × 10 cenários) + 96 de abates (3 classes × 8 seeds × 4 cenários); 408 replays anteriores de movimento permanecem como regressão integrada.
- [x] Bump do PWA para `golzdov-offline-v16` e menu **BUILD 1.3.2 · CACHE V16 · P1C.3B.3A**.
- [x] Publicar no código principal após CI verde ([PR #26](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/26)); **verificação manual do Pages/PWA ainda pendente**.
- [ ] **[P1C.3B.3B](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/27):** extrair resolução completa de `ATTACK`, efeitos de dano, vitória, morte e fila de eventos; replay de sequências antes da preview Phaser.

**Integração concluída:** [PR #26](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/26), merge `ec6e707` em `main`; [CI #38957375374](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38957375374): **69/69 testes aprovados**, incluindo 336 replays de coleta/recompensas, 408 replays de movimento e regressões de RNG, saves e PWA. A build fica na rota raiz; **ainda não existe preview Phaser jogável**. Teste real de Pages, gamepad e cache antigo instalado continua pendente.

### P1C.3B.2 — Movimento por eventos + identificação da versão (16/10/2026)

- [x] Preservar `doMove(dx,dy)` original em `tests/fixtures/legacy-movement.js`, anterior à refatoração.
- [x] Acrescentar `MOVE` ao `GolzdovActions.dispatch`: verificar direção cardinal, paredes/limites, colisões com inimigos, coordenadas, passos e salas visitadas sem acessar DOM/Phaser.
- [x] Retornar eventos ordenados de movimentação, ataque delegado, descoberta de sala, coleta e conclusão de turno. O adaptador do legado ainda executa os efeitos de relíquias/loot, modal, som e salvamento na mesma ordem antiga.
- [x] Cobrir **408 replays pareados** (3 classes × 8 seeds × 17 cenários): salas novas/visitadas, bloqueios, inimigos, moedas, poção, foco, cura, armadilhas/fatalidade, relicários, armas, armaduras, altar e escadas.
- [x] Validar que movimentos inválidos/diagonais não gastam turno, RNG nem recursos; bater em um inimigo delega ao ataque preexistente.
- [x] Exibir no menu inicial **BUILD 1.3.1 · CACHE V15 · P1C.3B.2** para diferenciar atualização realmente carregada, sem tocar no save.
- [x] Bump do service worker para `golzdov-offline-v15` e atualização das regressões de cache.
- [x] Integrar após CI verde (PR #25, 65/65); validação visual no Pages e no PWA instalado ainda pendente.
- [ ] **P1C.3B.3**: migrar ataques direcionados, coleta, recompensas e estados finais para eventos de domínio; replay multi-turno antes da primeira preview Phaser.

**Integrado:** [PR #25](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/25), commit `c30f052` em `main`. [CI #38955997010](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38955997010) **65/65 testes verdes**, incluindo 408 replays idênticos. A página de produção pode receber a versão PWA v15 após publicação/atualização do cache. A engine Phaser **ainda não** é jogável em `/phaser/`.


#### Roteiro de validação no Pages — BUILD 1.3.6

1. Abra [o Pages](https://pedromaintenance.github.io/catacumbas-de-golzdov/) **conectado à internet**; recarregue até ver `BUILD 1.3.6 · CACHE V20 · P1C.3B.3B.2C` abaixo do estado offline. Se a versão não aparecer, feche/reabra o PWA instalado após atualização online.
2. Inicie uma expedição com cada uma das três classes e tente andar em parede/limite, entrar em sala, pisar sobre moedas e consumir poção; nenhum movimento inválido deve consumir um turno.
3. Ande contra um inimigo: deve atacar em vez de mover. Teste espera e poção: inimigos agem **uma vez** por turno. Derrote inimigos comuns e, ao final, o chefe; confira XP, âmbar e comportamento do encerramento.
4. Teste os oito tipos de coleta, especialmente equipamento, armadilhas (inclusive fatal), relicário, altar e escada. A expedição deve continuar normalmente após fechar e reabrir o PWA; importe/exporte um save com cuidado, sem sobrescrever um backup.
5. Ataque de perto e à distância com as três classes; provoque críticos, teste alvos fora de alcance e efeitos de relíquias de ataque/abate. Ataques inválidos não devem avançar o turno, e cada ataque válido deve avançar uma vez.
6. Teste a defesa ativa do Vigia, danos fatais e o talento Último Juramento: ele deve impedir a primeira morte e deixar a guarda enfraquecida, mas não salvar o segundo golpe fatal. Se possível, confira correntes e efeitos de relíquias que respondem ao dano recebido.
7. Termine uma expedição: deixe o personagem morrer, confira a tela de morte, meta e remoção do save da campanha. Em uma vitória, compare as escolhas **REVELAR O NOME** e **GUARDAR O NOME**, o retorno ao menu e o contador de vitórias. Use um backup antes de um teste de morte permanente.
8. Use **as duas habilidades das três classes**. Confira falta de foco, mira em parede/inimigo fora do alcance, ricochete do Arcanista, espinhos do Errante e Bastião do Vigia. Alternar habilidade, andar, beber poção e atacar não pode causar turno duplo.
9. Confirme que o status `✓ PRONTO PARA JOGAR SEM INTERNET` aparece e teste a abertura offline. **Não validado aqui em dispositivo físico:** CI não substitui teste de Android/iOS/Xbox e serviço GitHub Pages propagado.

**Não confundir build e cache:** o texto no menu informa a versão do HTML carregado, não prova por si só que todos os assets estão atualizados; o status offline e o teste sem rede completam a verificação.

### P1C.3B.1 — Despachante de ações e eventos (16/10/2026)

- [x] Congelar as funções `drink()` e `waitTurn()` do jogo original antes de alterá-las, em `tests/fixtures/legacy-utility-actions.js`.
- [x] Criar `core/actions.js` com `dispatch(run,{type}) → {state,status,consumesTurn,events}`. O módulo só altera o estado de simulação; não invoca UI, áudio, armazenamento, temporizadores ou Phaser.
- [x] Extrair as ações `WAIT` e `POTION` do `index.html`, com consumo de foco, cura, validações e eventos ordenados para mensagens, áudio e uma única solicitação de turno.
- [x] Comparar **192 replays** (3 classes × 8 seeds × 8 cenários) entre funções legadas congeladas e novo despachante, incluindo efeitos de relíquias, inimigos, morte, estado salvo e RNG.
- [x] Rejeitar ação inválida, ausência de poção, vida cheia ou campanha encerrada sem consumir um turno, poção ou RNG.
- [x] Atualizar PWA `golzdov-offline-v14` com `core/actions.js` e regressões de cache.
- [ ] **P1C.3B.2** — movimento, coleta e ataques através do mesmo despachante, com eventos em vez de chamadas de UI.
- [ ] **P1C.3B.3** — sequências completas de ações, recompensas e finais comparadas ao legado em três classes e cinco estratos.
- [ ] Playtest real de navegador, controle Xbox e PWA previamente instalado.

**P1C.3B.1 concluído:** [PR #24](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/24) integrado à main, commit `6d67da7`, [CI #38952682930](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38952682930) com **61/61 testes verdes** e 192 replays. O incremento de motor não cria página `/phaser/` jogável.

### P1C.3A — IA e sequência de turnos (16/10/2026)

- [x] Congelar `enemyStep` e `worldTurn` do legado antes da refatoração em `tests/fixtures/legacy-ai-turns.js`.
- [x] Criar `core/enemies.js`: stun, root, melee, ataque à distância, recarga, perseguição, obstáculos, limiar de detecção e escolha de direção. Depende de dados explícitos e de `GolzdovCombat`/`GolzdovCoreRng`, sem DOM ou Phaser.
- [x] Criar `core/turns.js`: rodadas explícitas, `onTurnStart`, ação de IA por inimigo, atualização de campo de visão, morte, vitória, level-up e save via adaptador; zero turnos disparados por render.
- [x] Fazer `index.html` consumir os dois módulos novos e preservar a interface, save e efeitos sonoros existentes.
- [x] Testar a nova implementação **contra funções legadas originais** em 360 cenários de IA (3 classes × 10 seeds × 12 situações) e 300 cenários de rodada inteira (3 classes × 10 seeds × 10 situações).
- [x] Garantir que turnos já encerrados não sejam contabilizados de novo.
- [x] Precaching do PWA atualizado para `golzdov-offline-v13`, mantendo escopo protegido da futura rota `/phaser/`.
- [ ] P1C.3B: despachante `dispatch(state,action)`, ações sem efeitos de UI, fila de eventos, replay de sequências. **O P1C completo ainda depende desta entrega.**
- [ ] Testes manuais de browser/PWA previamente instalado e de controle Xbox físico.

**P1C.3A concluído:** [PR #23](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/23) integrado à main (commit `be2d0b9`), **57/57 testes verdes**, incluindo 660 comparações de IA/rodadas. Esta etapa é um avanço de arquitetura no jogo atual, não uma preview Phaser.

### P1C.2 — Habilidades de classe compartilhadas (16/10/2026)

- [x] Congelar `skill(which)` e `castOn(x,y)` do legado *antes* da refatoração em `tests/fixtures/legacy-skills.js`, sem alterar seu comportamento.
- [x] Criar `core/skills.js` independente de DOM, Canvas, Phaser, áudio e `localStorage`; selecionar as habilidades pelo catálogo existente (custo, alcance e alvo).
- [x] Extrair **seis habilidades**: Martelo Rúnico, Bastião, Glifo de Luz, Sonho Afundado, Tiro Fantasma e Círculo de Espinhos.
- [x] Preservar regras de três classes e talentos: Runa Estilhaçante, Glifo Ricochete, Glifo Faminto, Sonho Profundo, Tiro Calculado e Espinhos Drenantes.
- [x] Manter callbacks de domínio síncronos para `heroHit` e `relicEvent('onRoot')`, com efeitos de UI (som, mensagens, mira, HUD e save) exclusivamente no adaptador legado; migrar para eventos puros somente em P1C.3.
- [x] Criar **252 replays comparativos** (3 classes × 6 seeds × 14 cenários) entre as funções originais congeladas e o novo módulo; comparar HP, foco, turnos, RNG, estados dos inimigos, relíquias, logs e mortes.
- [x] Atualizar scripts e cache offline do PWA para `golzdov-offline-v12`.
- [ ] Realizar playtest manual do Xbox e das seis habilidades no Pages após propagação do merge.
- [ ] Implementar a fase P1C.3 de IA e ações independentes de renderer, com `dispatch(state, action)`.

**Integração concluída:** [PR #21](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/21), merge `e579ec5`, CI [#38880680139](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38880680139) com **53/53 testes aprovados**, incluindo **252 replays idênticos**. Saves e modo offline preservados nos testes. **Não há preview Phaser publicada**; P1C.3 ainda é necessária.

### P1C.1 — Núcleo básico de combate e turnos (15/10/2026)

- [x] Congelar **192 snapshots de combate antes de qualquer refatoração**: três classes × oito seeds × oito cenários. Cobre ataque, crítico, esquiva, mitigação, ataques à distância, palavra proibida e avanço de turno.
- [x] Criar `core/combat.js`, sem DOM, Phaser, canvas, áudio ou localStorage, usando RNG de `core/rng.js` e estado explícito.
- [x] Adaptar o jogo legado para consumir as rolagens de ataque básico, a esquiva/ataque corpo a corpo do inimigo, os ataques à distância, a mitigação inicial e o início do turno pelo novo módulo.
- [x] **Manter** o `GolzdovRelicEffects` como responsável pelos eventos de relicários (`onAttack`, `onDefend`, `onHurt`, etc.); nenhum disparo duplicado no módulo.
- [x] Preservar ordem de consumo do RNG, buff do Vigia, Grilhões Partidos, riposte, dodge, crítico, bênção da Marca/Musgo e efeitos de ward.
- [x] Ampliar regressões automatizadas, golden hashes e precache do PWA para `golzdov-offline-v11`.
- [ ] Extrair ataques de habilidade, efeitos de talento e composição de turnos completos: **P1C.2**.
- [ ] Refatorar `enemyStep`/IA, morte e resultado de ações para `dispatch(action, state)`: **P1C.3**.

**P1C.1 integrado:** [PR #19](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/19), merge `e275783` em `main`; **50/50 testes aprovados** na [execução CI #38838973493](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38838973493), incluindo os 192 golden scenarios de combate, os 50 snapshots de dungeon e as regressões de navegação, saves e gamepad. O módulo de combate **não encerra P1C**; a primeira preview Phaser só poderá ser disponibilizada depois de um vertical slice jogável.

### Próximos passos rastreáveis

| Etapa | Entrega | Bloqueio para publicação |
| --- | --- | --- |
| P1C.2 | **Concluído**: seis habilidades, custos de foco, talentos, raiz, sono e AOE | [PR #21](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/21) e 53/53 testes verdes |
| P1C.3A | **Concluído** — IA e `worldTurn` compartilhados | 660 replays, 57/57 testes e [PR #23](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/23) |
| P1C.3B.1 | **Concluído**: WAIT/POTION e eventos ordenados | 192 replays, PR #24 e CI 61/61 |
| P1C.3B.2 | **Concluído**: MOVE, salas, coleta delegada e build visível | PR #25, 408 replays, CI **65/65**, build 1.3.1 |
| P1C.3B.3A | **Concluído**: coleta, recompensas e chefe via eventos; build 1.3.2 | [PR #26](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/26), 336 replays e CI **69/69** |
| P1C.3B.3B.1 | **Concluído**: ATTACK e dano direto por eventos | [PR #28](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/28), 504 replays, **73/73 testes** |
| P1C.3B.3B.2A | **Concluído**: dano recebido, defesa e Último Juramento | [PR #29](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/29), 576 replays, **76/76 testes**, build 1.3.4 |
| P1C.3B.3B.2B | **Concluído**: morte, escolha e vitória por eventos | [PR #30](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/30), 288 replays, **78/78 testes**, cache v19 |
| P1C.3B.3B.2C | **Concluído**: SKILL instant/targeted e 480 sequências | [PR #31](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/31), CI **80/80**, build 1.3.6 |
| P2A.1 | **Concluído**: Phaser 4/Vite, câmera/mapa compartilhado e build CI isolado | [PR #33](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/33), **84/84 testes**; não jogável/não publicado |
| P2B.1 | **Integrada**: preview jogável limitada, HUD e save isolado | [PR #34](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/34), **90/90**, bundle na main; testar Pages real |
| P2B | Movimento, combate básico, HUD, controle e save isolado na preview | Primeira build realmente jogável em `/phaser/` |
| P3–P6 | Paridade completa, UI/polimento, PWA e lançamento | Playtests reais e plano de rollback |

### P1 — Extrair o núcleo determinístico (2–3 PRs)

- [ ] Separar RNG, entidades, estado, geração de dungeon, visibilidade e pathfinding dos acessos a Canvas/DOM.
- [ ] Criar interface de `dispatch(action) → {state, events}`; manter regras de turnos, acertos, custo de habilidades e finalizações.
- [ ] Portar talentos, relíquias, trocas, merchant e progressão sem efeitos DOM dentro do núcleo.
- [ ] Produzir fixtures estáveis de seeds e ações + snapshots de mapa, XP, HP, recursos e inimigos para comparar legado e novo.
- [ ] Assegurar que o gameplay ainda seja jogável pela interface atual, sem introduzir dois motores divergentes.
- [ ] Cobrir migração de save e determinismo em milhares de gerações, incluindo troca de relíquias e escolhas pendentes.

**Aceite:** teste `core` roda em Node sem browser, e uma mesma seed + sequência de ações gera o mesmo estado lógico (excluindo campos meramente visuais). Código antigo não é removido até o novo núcleo alcançar o comportamento desejado.

### P3A.1 — Três classes e seis habilidades na prévia Phaser (16/10/2026)

- [x] Copiar os **dados canônicos do HTML 1.3.6** (atributos, armas, armaduras, nomes e seis habilidades) para `phaser-src/src/preview-classes.js`, sem inventar novo balanceamento.
- [x] Criar Vigia, Arcanista e Errante com os respectivos PV, foco, ataque, defesa, esquiva e alcance de arma; os desenhos dos heróis já distinguem as classes no renderer clássico.
- [x] Introduzir seletor de classe antes da primeira expedição e ao reiniciar, acessível em desktop e celular. **O save da preview só é substituído ao confirmar a classe**, sem tocar nas chaves do HTML.
- [x] Integrar as duas habilidades de cada classe no `GolzdovActions.dispatch({type:'SKILL'})`: instantânea ou com mira. Usar `core/skills.js` para efeito, `core/combat.js` para dano, `core/turns.js` para **um turno por ação válida**.
- [x] Adicionar botões de habilidade, mira por clique/toque ou alvo próximo por F/A, seleção por teclas 1/2 e comandos de gamepad Y/B. Foco insuficiente e alvo inválido não devem consumir turno/RNG.
- [x] Criar testes de paridade de classe/dados contra `index.html`, 3 classes × 3 estratos determinísticos, seis habilidades, validação de custo/alcance, save e controles. 
- [x] [PR #37](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/37) integrado à main (squash `2aff702`) após [CI #38988576891](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38988576891) **100/100 testes verdes**, sintaxe e build Vite aprovadas. Publicados `phaser/index.html`, `assets/index-DyEWuZGx.js` e `assets/index-Dq7KlHNq.css`.
- [ ] Confirmar carregamento real do Pages, seletor de classe, seis magias, gamepad e responsividade em navegador/dispositivo.
- [ ] **P3A.2/P3B:** gatilhos de relíquias `onAttack`/`onRoot`, talentos, mira avançada Xbox, seleção/progressão de talentos, loot completo, mercador e finais. **A seleção de classe e as seis magias não significam paridade completa.**

**Segurança:** usa `carcaca_golzdov_phaser_preview_run_v1` e não importa nem substitui saves do jogo clássico. Não muda `index.html` raiz ou `sw.js`. [Issue #35 — P3](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/35).

### P2B.2 — Paridade visual inicial e tela de derrota (17/10/2026)

- [x] **Portar a arte procedural da versão HTML**, e não criar uma segunda estética: sprites de herói e oito criaturas, itens, pisos, paredes e as cinco paletas originais em `phaser-src/src/classic-art.js`.
- [x] Integrar a composição original ao Phaser usando texturas Canvas atualizadas por ação (sem sorteio nem novo turno na renderização); câmera e mundo compartilham o núcleo determinístico.
- [x] Enriquecer HUD com barras visíveis de PV/foco e reorganizar o palco para manter a leitura da masmorra em desktop e celular; botões táteis e gamepad continuam como no P2B.
- [x] Tela de derrota/vitória na própria cena, com comando de nova expedição; corrigir saves P2B que guardavam **PV 0 sem flag `over`**, bloqueando turnos indevidos ao retomar.
- [x] Adicionar testes de paleta idêntica à original, sprites/pisos, desenho sem mutação de RNG, save legado intocado e encerramento de partida.
- [x] [PR #36](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/36) integrado com [CI #38987541337](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38987541337): **94/94 testes verdes**, sintaxe dos módulos validada e bundle Phaser/Vite concluído.
- [x] Bundle gerado pelo job pós-merge: `phaser/index.html` com `run-ending` e barras de PV/foco; assets `index-Dw9sLxcB.js` e `index-D_J-jb0i.css` confirmados na `main`.
- [ ] Confirmar **carregamento HTTP do Pages, renderização, controles e desempenho no navegador**; verificação dos arquivos no repositório não equivale a teste interativo.
- [ ] Teste visual real e de desempenho com dispositivo: o screenshot de referência mostra o P2B rudimentar; QA manual do P2B.2 ainda é necessário.
- [ ] A paridade funcional P3 (classes, talentos, magia, relíquias, mercador e finais narrativos) e a interface P4 completa permanecem **pendentes**.

**Aceite:** o jogo da rota clássica segue na **build 1.3.6 / cache v20** sem mudanças; o renderer Phaser passa a apresentar **a mesma linguagem visual** dos sprites, pisos e itens originais, mantendo os saves em chaves isoladas. [Issue #35 — P3](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/35).

### P2B.1 — Primeira prévia jogável de exploração/combate (16/10/2026)

- [x] Motor `phaser-src/src/preview-engine.js` conectado ao dispatcher `MOVE`, `ATTACK`, `WAIT`, `POTION`, ao RNG/combate `GolzdovCombat` e à IA/ordem de turnos `GolzdovEnemies`/`GolzdovTurns`.
- [x] Cena `DungeonScene` com câmera seguindo o herói, mapa/visibilidade reativos e HUD (PV, foco, nível, turno, estrato, poções e abates); teclas, clique em casa adjacente, D-pad toque e gamepad via Gamepad API.
- [x] Save experimental em **`carcaca_golzdov_phaser_preview_run_v1`**, sem ler/gravar as chaves do jogo clássico. Recuperação e reinício separados.
- [x] Ciclo simplificado de exploração nos cinco estratos, coleta básica, inimigos e derrota/vitória no recorte de combate; **não** reivindica a paridade da versão 1.3.6.
- [x] Novos testes de turnos, combate, bloqueio, cinco estratos, input e isolamento de armazenamento.
- [x] Workflow de publicação: CI de PR compila sem deploy; quando mesclado à main **após testes verdes**, gera `phaser/` com bundle Vite e guarda lockfile. Não altera a raiz, nem SW do legado.
- [x] [PR #34](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/34) integrado à main (merge `a6f042f`), [CI #38985209433](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38985209433) **90/90 verdes**. Job de publicação criou `phaser/index.html`, `phaser/assets/` e `phaser-src/package-lock.json` na main.
- [ ] Conferir HTTP real do Pages e fazer smoke visual/interativo em browser; ambiente local bloqueou navegação do Chromium durante tentativa de teste.
- [ ] Confirmar controles em navegador desktop/Android e gamepad Xbox físico.
- [ ] **P3:** paridade das três classes, habilidades, relíquias, mercador, progressão, menus e finais. **P5:** PWA próprio da preview.

**Aceite parcial:** primeira expedição interativa em `/phaser/`, testável separadamente; o jogo clássico **BUILD 1.3.6 / CACHE V20** permanece intacto. [Issue #32](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/32).

### P2A.1 — Laboratório Phaser 4/Vite e primeira cena (16/10/2026)

- [x] Criar fonte separada `phaser-src/`, **sem substituir `index.html` da versão estável** e sem publicar `/phaser/` antecipadamente.
- [x] Fixar dependências diretas Phaser **4.2.1** e Vite **6.3.1**, usar `base:'./'` e construir o bundle em `phaser-src/dist/` (artefato de CI, não Pages).
- [x] Criar `BootScene` e `DungeonScene` com câmera, paredes, chão, campo de visão, herói, inimigos, itens, escada e santuário desenhados com Graphics/Text provisórios.
- [x] Gerar o mapa a partir de **`core/rng.js`, `core/dungeon.js` e `core/navigation.js` originais**; seeds e estratos determinísticos por URL. O catálogo mínimo de inimigos no adaptador é conferido contra o legado.
- [x] Criar testes específicos de paridade de catálogo, conectividade de 20 mapas de cinco estratos, ausência de escrita nos saves, rotas e ausência de CDN/SW da preview.
- [x] CI: instalar dependências, compilar Phaser/Vite, validar caminhos relativos e bundle autocontido e armazenar artefato privado de CI sem publicá-lo no Pages.
- [x] [PR #33](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/33) integrado à `main` após [CI #38969595128](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/38969595128): **84/84 testes verdes**, build Vite/Phaser com 11 módulos transformados, paths relativos verificados e artefato `golzdov-phaser-p2a` enviado para a CI.
- [ ] Registrar `package-lock.json` com árvore transitiva fixada antes de P2B. P2A fixa somente versões diretas (não reivindicar reprodutibilidade total).
- [ ] **P2B:** input, comandos/turnos, HUD, isolamento de save e **primeira preview realmente jogável** em `/phaser/`.

**Integração concluída:** squash `7386064` em `main`. O build técnico ainda não foi publicado em `/phaser/` e não existe cena jogável na rota experimental. Renderização em navegador real ainda não foi inspecionada; o build/CI, por si só, não comprova FPS, câmera ou compatibilidade mobile.

**Segurança da publicação:** não alterar `sw.js`, as chaves `carcaca_golzdov_run_v1`/`carcaca_golzdov_meta_v1` nem a rota principal. Uma cena renderizada sem movimento **não** é jogo jogável. [Tracker #32](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/32).

### P2 — Phaser vertical slice jogável (primeira preview em Pages; 1–2 PRs)

- [ ] Gerar aplicativo Vite + Phaser 4 com build reproduzível e `base` correto.
- [ ] Criar BootScene + DungeonScene lendo mapas 35×35 e posição do herói do núcleo extraído.
- [ ] Mostrar paredes, chão, fog-of-war, câmera seguindo herói, ao menos um inimigo e um item; usar gráficos/texturas provisórias ou convertidas do Canvas legado.
- [ ] Ligar teclado e controle Xbox básicos ao mesmo `dispatch`; movimento em grade, um ataque, esperar e consumir turno.
- [ ] Renderizar HUD mínimo (vida, foco, estrato, mensagem) e salvar/retomar uma expedição de preview sob chaves próprias.
- [ ] Gerar `npm run build` e publicar **exclusivamente o conteúdo funcional** em `/phaser/` depois dos checks.

**Aceite:** jogar e interagir num estrato diretamente pelo Pages em PC e celular, sem mexer na versão antiga. Este é o **primeiro marco de playtest público**.

### P3 — Paridade de combate e progressão (2–3 PRs)

**Execução rastreada:** [issue #35 — P3A/P3B](https://github.com/pedromaintenance/catacumbas-de-golzdov/issues/35), com três classes, habilidades, relíquias, progressão e finais completos. A preview P2B.1 é limitada e não substitui estas etapas.

- [ ] Três classes + ambas as habilidades, mira e projéteis, custo de mana, alcance, linha de visão e interrupções.
- [ ] Todo o ciclo de turnos: movimento, busca de caminho, inimigos corpo a corpo/distância, IA e boss.
- [ ] Onze relíquias, cinco raridades, três sinergias, 4 slots/legado e trocas confirmadas; 9 talentos de classe.
- [ ] Equipamentos, coleta, loot, mercador, altar, escadas, morte permanente, três estatísticas de progresso (turnos, kills, tesouro) e dois finais atuais.
- [ ] Comparar estado final do mesmo roteiro simulado entre legado e Phaser, com seed e condições de entrada iguais.

**Aceite:** pelo menos uma run completa por classe, vitória/derrota/reentrada e importação de partida legada sem perda de itens ou turnos.

### P4 — Interface, gamepad e polimento do mundo (2 PRs)

- [ ] Cenas de título, seleção, diário, inventário, mapa, nível, mercador, altar, finais e confirmacões de abandono.
- [ ] Input único teclado/mouse/toque/Xbox, incluindo A/B/X/Y, D-pad, analógicos, gatilhos e câmera/mira. Um pressionamento não deve duplicar turno.
- [ ] Reaproveitar botões/estrutura HUD atual e melhorar escalonamento celular, safe areas, fonte/tamanho de modal, navegação por foco.
- [ ] Converter sprites atuais para texturas com pixel art nítida; depois evoluir para atlas/spritesheets com animações 2D.
- [ ] Transições curtas, feedback visual de golpe, queimadura, exposição, crítico e descoberta; efeitos devem ser cosméticos e dispensáveis.
- [ ] Preferências: som, intensidade de efeitos, desligar shake e animações. Se houver opção de qualidade, testá-la em mobile.

**Aceite:** jogo inteiro navegável com **apenas controle Xbox**, apenas toque ou apenas teclado. Poder retomar após mudar de aba/tela.

### P5 — PWA independente, testes e publicação em paralelo (1–2 PRs)

- [ ] Service worker próprio, escopo limitado a `/phaser/`, com cache versionado dos JS/CSS/assets hashados do Vite.
- [ ] Teste de instalação, atualização, fechamento/reabertura offline e tratamento de cache antigo.
- [ ] Importar **cópia** de save legado; exportação do preview e backups íntegros. Não compartilhar escrita em storage com o jogo antigo.
- [ ] CI: `npm ci`, build, testes do núcleo, verificação de bundle, smoke browser de carregamento e testes antigos; inspeção das rotas e das referências `/phaser/assets/...`.
- [ ] Testar ao menos Chrome/Edge desktop, Android, um navegador móvel adicional se disponível e controle Xbox físico.
- [ ] Medir responsividade, memória, tamanho de download e animações em dispositivo fraco; desligar efeitos visualmente caros sem mudar o combate.

**Aceite:** preview realmente jogável offline e atualizável com saves preservados, sem interferir no PWA raiz.

### P6 — Paridade certificada e corte controlado (1–2 PRs)

- [ ] Checklist de todos os fluxos do jogo antigo versus novo, incluindo boss, finais, morte permanente, altar, relíquias, classe, cheat-proof de saves/seed e UI Xbox.
- [ ] Testes determinísticos de ao menos 1.000 mapas em cada variação de dungeon já implementada.
- [ ] Checar diferenças de regras intencionais versus bugs; mudanças de game design ficam em PR de conteúdo separado e documentado.
- [ ] Criar backup da versão estável e plano explícito de **rollback**.
- [ ] Exibir aviso e opção de migrar save ao Phaser; nunca sobrescrever automaticamente o save da versão anterior.
- [ ] Após aceite no Pages e validação de um playtest completo por classe, levar Phaser à rota principal. Manter rota de fallback para o legado durante uma janela de transição.

**Aceite:** Phaser torna-se versão oficial **somente** quando tiver paridade funcional verificada; nenhuma interrupção não planejada para o jogador.

## 5. Matriz obrigatória de paridade

| Sistema | Mínimo exigido antes do corte |
| --- | --- |
| Geração de mapas | 5 estratos, conexão total das células relevantes, mesmos pesos/premissas, seeds |
| Combate | Ataque, skills, visão, linha de tiro, inimigos, estados alterados, morte |
| Classes | Vigia, Arcanista, Errante; respectivos upgrades e talentos |
| Inventário | 11 relíquias, sinergias, raridades, maldição, 4 slots e trocas |
| Exploração | Fog, itens, altar, mercador, escadas, salas conhecidas, pathfinding |
| Progressão | XP, nível, vitórias, derrota, estatísticas e 2 finais |
| Controles | Teclado, pointer/touch, gamepad Xbox, mira e navegação por menus |
| Continuidade | Saves de v1/v2, import/export JSON, seed RNG, sem conflitos storage |
| Distribuição | GitHub Pages, HTTPS, PWA offline, atualização, cache e fallback |

**A versão Phaser não precisa ter arte final para ser testável.** Precisa manter as regras corretas.

## 6. Dependências, riscos e mitigação

1. **Service worker existente sequestra /phaser/:** P0 obrigatório; não só criar uma subpasta e presumir que funcionará.
2. **Save com duas versões na mesma origem:** preview usa chaves separadas, importa apenas cópia. Nunca converter automaticamente o save da produção.
3. **Reescrita altera ordem do RNG:** snapshots de eventos/ações, RNG só em core, RNG visual independente.
4. **Animation lock ou múltiplos turnos:** fila simples e única; rejeitar input duplicado durante turnos/overlays.
5. **Desempenho mobile/WebGL:** validar fallback/compatibilidade nos dispositivos reais, priorizar poucos draw calls, texturas agrupadas e filtros opcionais.
6. **Pacotes Vite/Phaser ou assets online quebram PWA:** travar lockfile, empacotar dependências; não usar Phaser de CDN na release offline.
7. **Build incompatível com subdiretório GitHub Pages:** testar `base`, ícones, manifesto, worker, import/export e cache com URLs relativas.
8. **Paridade de interface:** manter DOM onde for superior para texto longo e acessibilidade; engine não obriga tudo a virar canvas.
9. **Escopo do Game Design 2.0 cresce durante migração:** versionar alterações de gameplay em paralelo, mas congelar uma versão de referência para os testes de equivalência.

## 7. Sequência sugerida de pull requests

| PR | Primeiro ganho observável | Publicação |
| --- | --- | --- |
| P0 | Bug do SW raiz corrigido + rota do Pages protegida | main estável |
| P1A | Núcleo extraído: RNG/mapa/estado com golden tests | main sem mudança de gameplay |
| P1B | Núcleo de combate/itens/migração com testes | main sem mudança de gameplay |
| P2A | Cena Phaser exibe dungeon + camera e herói | preview quando funcional |
| P2B | Movimento/combate simples e save isolado | `/phaser/`, primeira build jogável |
| P3A | Combate, inimigos e classes | `/phaser/` |
| P3B | Progressão, 11 relíquias, mercador, vitória/morte | `/phaser/` |
| P4A | UI, Xbox, touch e animações iniciais | `/phaser/` |
| P5 | PWA, QA mobile, regressões e offline | `/phaser/` |
| P6 | Comparação final, backup, corte e rollback | rota principal depois da aprovação |

A sequência pode ser repartida em PRs menores. **Nenhum deploy experimental deve substituir o `index.html` estável prematuramente.**

## 8. Interface de revisão a cada entrega

Em cada PR registrar:
- Quais recursos estão **jogáveis no Pages** e em qual rota.
- Evidências: testes verdes, prints se relevantes, inputs suportados, versão cache e hash da build.
- Saves suportados e se a leitura/escrita afeta produção (deve ser `não` até P6).
- Limitações visíveis, problemas conhecidos e instrução simples de teste.
- Critério objetivo para liberar merge e regressão coberta.
- Atualização de `docs/ROADMAP_PHASER.md` e ligação ao roadmap de conteúdo `docs/ROADMAP_2.0.md`.

**Progresso:** P0, P1A ([PR #15](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/15)), P1B ([PR #17](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/17)), P1C.1 ([PR #19](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/19)) e P1C.2 ([PR #21](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/21)) concluídos com CI verde. IA e turnos P1C.3A concluídos ([PR #23](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/23)); despacho WAIT/POTION P1C.3B.1 concluído ([PR #24](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/24)); MOVE P1C.3B.2 concluído ([PR #25](https://github.com/pedromaintenance/catacumbas-de-golzdov/pull/25), 65 testes verdes), P1C.3B.3 e P2–P6 pendentes. Verificação real do Pages/PWA e Xbox físico ainda pendentes.

## Recursos adicionais de desenvolvimento — avaliação transversal (03/12/2026)

Consultar o [catálogo de bibliotecas, ferramentas e assets](../additional-dev-resources.md) no planejamento de novos ciclos. Considerar as prioridades específicas deste projeto e registrar a decisão de adoção, adiamento ou rejeição com justificativa. Prototipar isoladamente, validar licença, compatibilidade, desempenho, acessibilidade, PWA offline e regressões antes de integração. Este registro não altera a ordem dos marcos vigentes, não autoriza migração de engine e não representa dependências instaladas.

## P6A.1 — O Despertar dos Nomes (integração inicial GSAP, em validação)

- [x] Proposta de código restrita à preview Phaser: GSAP 3.13.0 fixado no manifesto e lockfile, sem CDN; licença [Standard no charge](https://gsap.com/standard-license/).
- [x] Entradas discretas dos títulos e marcadores dos quatro diálogos: classe, ascensão, item/mercador/relicário/altar/escada e final. Os botões, foco, rolagem e regras continuam sob controle dos módulos atuais.
- [x] Adaptador com observação de visibilidade, cancelamento ao fechar, respeito a movimento reduzido e limpeza no pagehide; testes de unidade adicionados.
- [ ] CI: npm ci, suíte Node, build Vite e auditoria PWA; medir tamanho do bundle antes/depois.
- [ ] QA visual em navegador/mobile/Xbox, alternância de movimento reduzido e reabertura offline; só então homologar.
- Próximos candidatos: RexUI (spike isolado para a versão exata do Phaser), iconografia e fontes locais, áudio e efeitos nativos, Playwright. A framework compartilhada fica explicitamente adiada; não há migração da versão estável nem mudança de saves.

## P6A.2 — A Placa dos Estratos (piloto RexUI 4)

- [x] Selecionar `phaser4-rex-plugins@4.2.0` (MIT) e importar somente `templates/ui/label/Label.js`; evitar plugin global e importação ampla de componentes.
- [x] Cena paralela opcional ativada por `?rexui=1`, com placa do estrato atual; oculta durante diálogos de classe, talento, item e final. Não altera comandos, RNG, regras, saves, câmera principal ou menus DOM.
- [x] npm lockfile real gerado pelo CI; auditoria inicialmente identificou alertas transitivos em i18next e i18next-http-backend. Overrides específicos para 26.3.4 e 4.0.4, versões corrigidas conforme [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) e [GHSA-3cmx-xjww-583x](https://github.com/advisories/GHSA-3cmx-xjww-583x). Não usar funções de internacionalização do RexUI sem validar a compatibilidade desses overrides.
- [x] [CI do piloto corrigido](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/47187903276): 191/191 testes, auditoria de produção com zero vulnerabilidades reportadas, build e cache local aprovados; Chromium real (viewport 390x844, movimento reduzido) validou default sem piloto, seleção de classe, visibilidade da placa, turno e recarga offline com save.
- [x] Bundle piloto: 2.070,74 kB JS / 499,26 kB gzip; incremento aproximado de 215,86 kB bruto / 55,54 kB gzip sobre P6A.1. Reavaliar custo/benefício antes de migrar menus inteiros. O código está no bundle mesmo com piloto visual desativado.
- [x] Fixar runner de smoke em Ubuntu 24.04 para Playwright 1.56.1 isolado do runtime; primeira tentativa no Ubuntu 26.04 falhou na instalação do navegador. Manter npm ci e auditoria reproduzíveis.
- [ ] Homologação física e avaliação visual; promover componente somente após aprovação. Não iniciar framework compartilhada.
- Próxima etapa: P6A.3 — iconografia local, licenças e acessibilidade. Não pressupor que piloto de Label valida todos os componentes RexUI.

## P6A.3 — A Iconografia dos Ossos

- [x] Curadoria de 21 SVGs Game-icons.net (Lorc e Delapouite, CC BY 3.0), origem e hashes fixados em [ICONOGRAPHY_P6A3.md](ICONOGRAPHY_P6A3.md), créditos na interface.
- [x] HUD, classes, seis habilidades, talentos, mercador/relicário/altar/escadas, condições inimigas, ações, finais e crônicas com glifos locais. Texto e kanji sem alteração de regras. Relíquias usam símbolo de categoria; arte individual fica para outro ciclo.
- [x] SVG inline decorativo, sem captura de foco ou ponteiro, integrado ao bundle que o PWA já precacheia. Sem dependências npm novas.
- [ ] CI, Chromium, offline, conferência física e visual. Não marcar homologado antes da validação.
- Próximo: P6A.4 — fontes locais.

## P6A.4 — A Escrita dos Mortos

- [x] Quatro famílias WOFF2 locais e 4 licenças OFL 1.1; 9 binários com hashes conferidos contra Fontsource, ver [TYPOGRAPHY_P6A4.md](TYPOGRAPHY_P6A4.md).
- [x] Hierarquia tipográfica para títulos, narrativa, cartas e números do HUD, com quatro kanji canônicos. Texto técnico mantém família de sistema; fallback e font-display swap.
- [x] Cache PWA inclui fontes referenciadas pelo CSS e licenças. Testes de integridade, cache e Chromium (inclui 320px e recarga offline).
- [ ] Validação CI, homologação visual/dispositivos físicos. Próximo: P6B.1 iluminação e shaders.

## P6B.1 — As Sombras da Carcaça

- [x] Cinco paletas atmosféricas, luz por classe e fontes visíveis de altar, escada, relíquia e foco, recortadas à visibilidade/seen e aplicadas antes dos sprites.
- [x] Vinheta nativa Phaser 4.2.1 WebGL; fallback Canvas; opt-out por URL. Sem shaders customizados, normal maps, animação ou nova dependência.
- [x] Testes de visibilidade, imutabilidade, limite de fontes, ordem de desenho, fallback e smoke Chromium. Ver [ATMOSPHERE_P6B1.md](ATMOSPHERE_P6B1.md).
- [ ] Homologação CI e visual física; medir FPS/GPU em dispositivos reais. Próximo: P6B.2 partículas e efeitos visuais.

## P6B.1a — O Gesto Imersivo (prioridade do jogador, antes de P6B.2)

- [x] WASD/setas, Q/E habilidades, Espaço ataque/confirmação de mira, 1 esperar, 2 poção, 3 interagir, 4 reiniciar (abre escolha, não apaga save); aliases F/Enter, H/P, R e ponto. Modais conservam números e confirmação; sem repetição de ações únicas.
- [x] Desktop ocupa viewport e usa barra única com teclas; mobile paisagem usa D-pad à esquerda, mapa central e ações à direita. Retrato continua jogável com aviso de rotação. Painéis e manual acessíveis abaixo da área de jogo.
- [x] Tela cheia por gesto, tentativa de lock landscape em touch e orientação landscape no manifest. Fallback sem bloqueio em navegadores incompatíveis; sem mudança no clássico.
- [ ] Homologação CI, dispositivos físicos e Xbox. Próximo P6B.2 partículas.

## P6B.1b — A Mão do Sobrevivente

- [x] Refinamento do P6B.1a no mesmo PR #54 antes do merge: seis ações na barra desktop; reinício removido da barra e do atalho direto. 4/R abrem configurações; menu nativo com continuar, tela cheia, painéis, ajuda, reinício confirmado e clássico. Nova expedição permanece disponível após encerramento.
- [x] Touch paisagem: ataque dominante no canto inferior direito; duas habilidades acima com metade da largura; esperar, poção e interagir empilhados junto à lateral direita. Fallback retrato; sem duplicar botões.
- [x] Configurações bloqueiam ações de teclado, ponteiro, gamepad e rota; Xbox Start abre/fecha e direcional/A navega; B fecha. Reinício só substitui save ao escolher outra classe. Fullscreen por gesto fecha o menu antes da chamada nativa.
- [ ] CI e homologação física em mobile e Xbox. Áudio permanece no ciclo P6C.1; não inserir controles inoperantes.

## Plano de evolução pós-P6B.1b — 06/12/2026

**Baseline:** PR #54 (merge `aa3cf0c`), [validação final](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/47243904562), 206/206 testes, [publicação pós-merge](https://github.com/pedromaintenance/catacumbas-de-golzdov/actions/runs/47244156951) concluída com sucesso; a main contém `phaser/index.html` com o diálogo de configurações. O jogador aprovou a nova interface. Homologação de hardware físico não está certificada. GSAP, iconografia, fontes, iluminação e interface estão integrados; RexUI permanece piloto opt-in e Playwright já roda smoke no CI. Este plano não implementa funcionalidades nem autoriza substituir a versão clássica.

### Fase I — Acabamento audiovisual

| Ciclo | Entrega proposta | Critério de aceite |
|---|---|---|
| P6B.2a — O Sopro dos Mortos: combate | Emissores nativos Phaser para acerto, crítico, erro, dano sofrido, esquiva e derrota. Adaptador visual dos cinco tipos de eventos já existentes; limitar partículas simultâneas, reaproveitar emissores, cancelar ao reiniciar/descer/fechar cena. | Teste real de emissão e limpeza; desligar efeitos não altera replay/save/RNG; sem efeitos para alvos invisíveis; respeitar movimento reduzido. |
| P6B.2b — O Sopro dos Mortos: magia | Assinaturas das seis habilidades: Martelo Rúnico (impacto/ossos), Bastião (escudo/onda), Glifo de Luz (ciano/光), Sonho Afundado (violeta/夢), Tiro Fantasma (flecha), Círculo de Espinhos (raízes/根); estados atordoado, enraizado, queimando e ativações de relíquias. Introduzir metadados de evento estritamente aditivos quando não houver informação suficiente; nunca inferir habilidade por texto de log. | Cada conjuração válida reconhecível; nenhuma animação para ação rejeitada; informação de estado permanece textual; nenhum atraso obrigatório de turno. |
| P6B.2c — O Sopro dos Mortos: ambiente | Poeira/cinzas, partículas de altares visíveis, cintilação discreta e configurações de efeitos (desligado/baixo/alto, tremor de câmera separado). | Densidade limitada por qualidade, visibilidade respeitada, pausa/retomada e saída sem vazamentos; Canvas/fallback; medir frame time antes/depois. |
| P6B.3a — Os Corpos da Carcaça: piloto | Um atlas do Vigia com idle, andar, ataque, conjuração, dano e morte; direção visual pixel art sombria; comparar escala e silhueta com renderer atual. Avaliar Aseprite/LibreSprite, TexturePacker e atlas Phaser; sem impor ferramenta. | Aprovação estética do piloto, alinhamento no grid, fallback aos desenhos atuais, atlas e licença no cache PWA. |
| P6B.3b — Os Corpos da Carcaça: elenco | Expandir atlas às 3 classes e 8 tipos de inimigo (incluindo chefe); objetos, tiles e decoração dos cinco estratos; arte individual das 11 relíquias em lotes menores. | Leitura das silhuetas em mobile, nenhum sprite altera hitbox/regra; assets com autoria/licença, sem recorte ou blur indevido. |
| P6C.1a — Os Ecos da Medula: SFX | Áudio nativo Phaser primeiro; Howler.js somente se lacuna mensurável. Sons de golpe, crítico, esquiva, morte, habilidades, passos, coleta e UI. Som inicia após gesto, volumes mestre/SFX, mute e preferências isoladas do save. | Sem autoplay bloqueante, som opcional, volumes reais, sem sobreposição excessiva, offline e pausa ao perder foco. |
| P6C.1b — Os Ecos da Medula: ambiência | Música/ambiência por estrato, transições de combate e chefe, crossfade, volumes independentes. Curadoria/produção original e licenças verificadas. | Sem cliques/loops abruptos, sem dependência de rede, tamanho do cache medido, ausência de áudio não bloqueia jogo. |

### Fase II — Experiência, qualidade e preparação para release

| Ciclo | Entrega proposta | Critério de aceite |
|---|---|---|
| P6D.1 — O Crivo dos Ossos | Evoluir Playwright existente para cenários E2E e snapshots visuais de menus, mapa, inventário, morte/final, configurações, touch 640×360/844×390, desktop 1280×720, atualização offline. Avaliar fast-check e axe-core no ambiente de QA, sem dependência runtime. | Replays determinísticos, testes de input único, regressão de foco, screenshots estáveis e evidência de cache/upgrade; hardware físico separado. |
| P6D.2 — O Inventário dos Mortos | Painel de personagem e inventário em jogo, relíquias equipadas/slots/raridade/maldição/sinergias, talentos e efeitos ativos, descrição de habilidades/custo/alcance, diário e minimapa opcional de células exploradas. Acesso por menu/teclado/Xbox, sem transbordar rodapé. | Somente projeção dos dados atuais; nenhuma revelação de mapa/inimigo oculto; navegação por teclado/toque/controle; menus pausam ações. |
| P6D.3 — O Primeiro Nome | Tela de entrada (Continuar, Nova expedição, Crônicas, Configurações, créditos/versão), tutorial curto opcional e contextual; preferências de som, efeitos, orientação e controles. | Continuar preserva save; reinício confirmado; tutorial dispensável e não altera economia; nenhum botão sem função. |
| P6D.4 — O Peso da Carcaça | Perfil de desempenho, FPS/frame time, memória, draw calls e cache; testar PWA instalado em Android e, se disponível, iOS; Xbox físico e desktop. Reavaliar custo do RexUI piloto (carregado mesmo desativado), propor lazy loading/remoção se ganho não justificar. | Comparar antes/depois no mesmo dispositivo/cenário. Metas propostas: 60 FPS desktop, 30 FPS mobile modesto (p95 frame time <=33,3 ms); medir sem prometer atingir; reduzir efeitos/ajustar assets se necessário. Registrar dispositivos, sessões, limitações. |
| P6D.5 — O Nome Preservado | Exportação/importação segura de save da preview e cópia validada do legado, matriz de paridade, runs completas naturais das três classes, backup, rollback, release candidata e decisão explícita do jogador sobre promoção à rota principal. | Paridade/regressões, cache atualizado, dados antigos protegidos; não promover automaticamente, não confundir simulação instrumentada com playtest. |

QA deve ser transversal desde P6B.2, não aguardado até P6D.1. Se teste físico revelar falha bloqueante de controle, save, desempenho ou acessibilidade, ela tem precedência sobre o próximo ciclo de conteúdo. A ordem P6D.2–D.5 pode ser ajustada após playtest. Nenhuma framework compartilhada nesta fase.

### Fase III — Profundidade e rejogabilidade (alinhada ao ROADMAP_2.0.md)

- **P6E.1 — A Arquitetura dos Ossos:** prototipar uma sala especial authored com Tiled **ou** LDtk (escolher um após avaliação de licença, formato e fluxo de importação). Templates de sala e camadas de decoração não substituem gerador procedural/visibilidade. Testar conectividade, posicionamento de entidades, seeds e integração offline; nenhuma adoção automática.
- **P6E.2 — Catacumbas Vivas (conteúdo 1.3):** seis salas especiais, cinco eventos com decisões, três papéis táticos de inimigos, quatro afixos elite, chefe intermediário opcional, diretor de encontros. Dividir em PRs por sistema; testar 1.000 mapas por variante e balanceamento de três builds por classe. Os itens são escopo canônico do roadmap de conteúdo, ainda pendentes.
- **P6F.1 — As Inscrições que Falam:** piloto de InkJS para um único encontro ramificado, estado e consequências serializáveis; comparar com JSON declarativo existente. Se aprovado, expandir eventos e diálogos com persistência, sem depender de parsing de texto para executar regras.
- **P6F.2 — O Nome Desperta (conteúdo 2.0):** Corte das Sombras, Resistência e Guardiões Yokai, tríade Sonho/Raiz/Luz, Dívida do Nome 0–6, finais condicionais e Escrivão Sem Nome com fases reativas. Projetar regras e estados antes do conteúdo; preservar os finais atuais.
- **P6G — O Ciclo Eterno (conteúdo 2.1):** santuário, crônicas ampliadas, desbloqueios horizontais, contratos, modificadores de expedição e desafio diário por seed local; descida sem fim opcional. Não introduzir grind obrigatório ou bônus permanentes sem decisão de design.

As fases de conteúdo só devem avançar após estabilizar a base de release candidata. Arte final completa não é condição técnica absoluta para promover a preview; a decisão é do jogador e exige paridade e rollback. Referência: [roadmap de conteúdo](ROADMAP_2.0.md).

### Contrato de execução

Um ciclo pequeno por PR, com justificativa, escopo e critérios de aceite; registrar licenças, versões e custo real de recursos, evidência CI, build, teste Chromium e publicação. Separar integrado, testado, publicado e homologado. Preservar turno único, RNG determinístico, saves separados, fog-of-war, acessibilidade e offline. Antes de instalar uma biblioteca, demonstrar necessidade versus recursos nativos. Nenhuma migração de engine nem criação de framework compartilhada. Próxima execução: **P6B.2a — impactos e partículas do combate básico**.

## P6B.2a — O Sopro dos Mortos: impacto e terreno imersivo

- [x] Seis perfis de partículas (acerto, crítico, derrota, erro, dano recebido e esquiva), emissores nativos Phaser 4.2.1 reutilizados, texturas locais geradas por Canvas, limite global 72 e 24 por perfil. Eventos reais; filtro pelo campo de visão; sem RNG do núcleo. Limpeza ao agir/reiniciar/abrir configurações/desligar cena. Movimento reduzido preservado. `?particles=0` desativa partículas.
- [x] Pedido do jogador: chão com placas irregulares, juntas esparsas e desgaste; paredes conectadas sem contorno individual; seis categorias de elementos decorativos (ossos, entulho, raízes, cinzas, estilhaços e alvenaria) com distribuição por estrato/seed e sem entidade de gameplay. Somente células exploradas, penumbra preservada; `?terrain=classic` compara render anterior. Mapa, colisão, chances de loot e economia intactos. Revisar distribuição de loot jogável separadamente no ciclo de salas/encontros.
- [x] Testes de pureza, recorte, orçamento, descarte e replay de ataque real com fixture de posição em Chromium WebGL/Canvas, opt-out e movimento reduzido. Sem dependências novas.
- [ ] CI final, playtest visual e FPS em hardware físico. Próximo: P6B.2b, assinaturas das seis habilidades e estados.

## P6B.2b — As Assinaturas dos Nomes

- [x] Eventos aditivos de conjuração aplicada, estados aumentados, queimadura efetiva e ativação de relíquia por mudança observada de atributo/estado ou equipamento; não analisar texto nem alterar core. Ativação genérica não identifica relíquia individual quando efeitos se sobrepõem.
- [x] Seis assinaturas geométricas nativas Phaser: martelo, escudo, luz, sonho, flecha, raízes; estados stun/root/smolder/exposed e losango de relíquia. Traços de projétil por células visíveis e caminháveis, não animação de voo física. Máximo 32 glifos, uma Graphics, fade de 520 ms, limpeza ao agir/pausar/reiniciar/descer/destruir. `?particles=0` e movimento reduzido suprimem efeitos; feedback textual permanece.
- [x] Testes Node de eventos aceitos/rejeitados, estados, limite, visibilidade, descarte; Chromium com seis casts reais em arenas instrumentadas. Sem nova dependência ou asset externo.
- [ ] CI final, homologação estética e hardware. Próximo P6B.2c — ambiente, configurações de intensidade e elementos cenográficos adicionais.

## P6B.2c — A Respiração da Carcaça

- [x] Sete detalhes funerários procedurais em nichos de parede explorados: sarcófagos, velas, urnas, correntes, estátuas, raízes e inscrições. Sem colisões novas, loot ou alterações de geração. Decorados por estrato/seed.
- [x] Poeira, motes frios, brasas e esporos; pulsos suaves de velas e altar ativo. Graphics nativa reutilizada, até 20 pontos (baixo: 8), atualização 100/180 ms, confinada a células visíveis; sem redesenhar textura do mapa a cada frame. Pausa em menus/ocultação/fim e movimento reduzido. Luz ambiente respeita lighting=0; partículas=0 (query particles=0) desativa animações.
- [x] Botão de efeitos no menu, selecionável por Xbox/teclado/toque, preferência local separada do save. Alto: 72 partículas, 32 glifos, 20 pontos; baixo: 36/16/8; desligado: 0/0/0, feedback textual e iluminação estática preservados. Tremor de câmera não implementado (não havia tremor no jogo); não incluir controle inerte.
- [x] Testes de preferências, nichos, visibilidade, orçamento, pausa, persistência e movimento reduzido; smoke Chromium WebGL/Canvas. Sem novas dependências.
- [ ] CI final, homologação estética e medição de FPS/frame time em hardware físico. Próximo P6B.3a — atlas piloto do Vigia.

## P6B.3a — Os Corpos da Carcaça: Vigia piloto

- [x] Atlas PNG original indexado com transparência, 160×280, 28 quadros de 40×40 (quatro por repouso, caminhada, ataque, Martelo Rúnico, Bastião, dano e morte). Fonte reproduzível em `scripts/generate-vigia-atlas.cjs`; sem asset de terceiros. Direção: armadura de ferro, capa vinho e martelo de guerra. Apenas Vigia.
- [x] Loader atlas nativo Phaser, animação visual por quadros em relógio da cena; posição lógica instantânea, sem tween de deslocamento nem espera por animação. Espelhamento horizontal; sem direções completas. Eventos válidos de ataque/conjuração, dano, deslocamento e morte; prioridade morte > magia > ataque > dano > caminhada. Pose final de morte persistente, indicador de Bastião preservado. Pausa e movimento reduzido; preferência desligado mantém arte estática. Fallback desenho anterior em outras classes, falha de atlas ou `?sprites=classic`.
- [x] PNG e JSON locais no cache PWA versionado, verificação de integridade e quadros; smoke Chromium de animações, controles, recarga offline e fallback. Sem novos pacotes npm.
- [ ] CI final, aprovação estética do piloto e hardware físico; próxima expansão P6B.3b só após aprovação da direção visual.

## P6B.3b.1 — Os Corpos da Carcaça: Arcanista e Errante

- [x] Dois atlas originais (28 quadros cada, 40×40, PNG indexado transparente) e gerador reproduzível. Arcanista Yokai: manto azul, máscara marfim e cajado entalhado, Glifo de Luz ciano e Sonho Afundado violeta. Errante: capuz verde, couro, aljava e arco de teixo, Tiro Fantasma e Círculo de Espinhos. Total de 84 quadros nas três classes.
- [x] Controlador compartilhado de apresentação, sem alterações de lógica; fallback por classe se atlas indisponível, opção sprites=classic, movimento reduzido e pausa. Cache de todos os atlas. Mantida API piloto para testes anteriores.
- [x] Correção da validação anterior: URLs blob: da mesma origem (geradas localmente pelo loader Phaser) não são conexões externas; demais origens continuam proibidas. O smoke anterior confirmou VIGIA_ATLAS_BROWSER_OK, mas falhou na asserção de rede. Integrar ambos os ciclos no PR #58 somente após CI completo.
- [ ] CI final, homologação estética/física. Próximo: P6B.3b.2 — criaturas e monstros.

## P6B.3b.2 — O Bestiário dos Sepultados

- [x] Atlas original de 140 quadros, sete criaturas, cinco animações; gerador reproduzível.
- [x] Renderização nativa Phaser de monstros visíveis, eventos de movimento/ataque/dano/morte, fallback clássico por espécie, sem alteração de IA, RNG ou atributos. Chefe permanece clássico. Cache offline.
- [ ] CI final e homologação estética/física. Próximo: Escrivão Sem Nome.

## P6B.3b.3 — O Escrivão Sem Nome

- [x] Atlas original PNG indexado 224×336, 24 quadros de 56×56, seis sequências (idle, walk, attack, forbidden, hurt, death). Manto funerário vinho, máscara vazia, livro, bastão e fragmentos de glifos orbitais; conjuração proibida intensifica glifos. Gerador reproduzível, sem arte externa.
- [x] Textura exclusiva integrada ao controlador de monstros; escala confinada à célula, sem alterar colisão, IA, dano, RNG ou save. Metadado aditivo no callback de ataque à distância distingue a palavra proibida real; sem análise textual. Prioridade morte > palavra proibida > dano > ataque > caminhada. Fallback clássico, pausa, movimento reduzido e cache offline.
- [x] Testes de atlas, metadados e controlador; smoke real de palavra proibida em WebGL/Canvas, estado, pausa e cache. A tela de decisão final conserva prioridade sobre animação de morte (não atrasar o final).
- [ ] CI final, homologação visual/física. Próximo: P6B.3b.4 — objetos e itens coletáveis.

## P6B.3b.4 — Os Vestígios da Carcaça

- [x] Folha PNG original de dez objetos (32×32 cada, 160×64): âmbar ósseo, poção, foco, cura, relicário, arma, armadura, inscrição-armadilha discreta, escada e altar. Gerador reproduzível. Foco/cura usam iconografia estilizada. Mantém a semântica e distribuição dos itens, sem acrescentar mercador físico (continua acessível pela escada).
- [x] Composição Canvas existente consome textura Phaser local após iluminação e antes dos personagens; só objetos visíveis e altar ativo. Sem novas entidades, loot, RNG ou regras. Fallback por tipo e sprites=classic, cache offline.
- [x] Testes unitários de transparência, recorte e visibilidade; smoke real de coleta de âmbar, save, WebGL/Canvas, offline e fallback. Ajuste de QA anterior: observar mutações de pose curta em vez de depender do instante de polling; não mudar duração da animação para satisfazer testes.
- [ ] CI final e homologação visual/física; P6B.3b.3 e P6B.3b.4 reunidos antes do merge. Próximo: P6B.3b.5 — tilesets e arquitetura.

## P6B.3b.5 — A Arquitetura dos Sepultados

- [x] PNG original indexado 96×960 com dez texturas (cinco pares piso/parede de 96×96). Mosaicos de pedra em fiadas desencontradas, veios, corrosão e paletas específicas dos estratos; gerador reproduzível. Texturas repetidas em coordenadas do mundo, com deslocamento por seed e amostras contínuas de 32px por célula, sem contorno por célula.
- [x] Integração antes da luz, objetos e personagens; preserva bordas de paredes, nichos, detalhes, penumbra e limite de exploração. Sem alterações de mapa, RNG, colisão, economia ou save; fallback automático em ausência de textura. `?terrain=dressed` restaura terreno anterior; `?terrain=classic` restaura grid antigo; `?sprites=classic` permanece independente. Asset precacheado. Sem dependências.
- [x] Testes de continuidade de amostras, paletas, recorte, fallback, pureza e smoke Chromium WebGL/Canvas offline. Padrão de textura repetido a cada três células, não tileset de arquitetura autoral de salas; Tiled/LDtk permanece em P6E.1.
- [ ] CI final, homologação visual e desempenho físico. Próximo: P6B.3b.6 — relíquias e equipamentos.

## P6B.3b.6 — As Heranças dos Mortos

- [x] PNG original indexado 160×128, 20 sprites de 32×32: onze relíquias individuais, seis equipamentos iniciais das classes e três ícones genéricos. Gerador reproduzível, nenhuma arte externa.
- [x] Cartões de escolha/troca/confirmação de relíquias com arte, cor e nome de raridade e slots canônicos. Aprimoramentos de arma e armadura no mercador exibem equipamento da classe. Mantidos ícones/textos e navegação anteriores, sprites=classic desativa ilustração sem esconder informação.
- [x] Painel consultivo em Painéis e crônicas: arma, armadura, ataque/defesa totais, espaços ocupados, relíquias equipadas e sinergias realmente ativas. Não é inventário interativo, não altera economia ou sistema de equipamento. Arte genérica reservada para futuras telas; não altera loot no mapa.
- [x] Cache PWA, testes de atlas e projeção canônica, smoke de seleção real, save, raridade, sinergia e offline. Sem novas dependências.
- [ ] CI final, homologação estética/física. Próximo: P6C.1a — Os Ecos da Medula (SFX e volumes).

## P6C.1a — Os Ecos da Medula

- [x] Biblioteca de 27 SFX sintetizados originais (formas de onda, ruído filtrado, envelopes), sem arquivos externos, sem CDN nem dependência. Escolha Web Audio nativa diretamente, em vez de Phaser Sound/Howler, para sintetizar os sons sem downloads. Música/ambiência ficam para P6C.1b.
- [x] Eventos reais de ataque, conjuração, impacto, esquiva, morte, passos, coleta, poção, relíquia, altar/escada, ascensão, mercador e confirmação. Evento aditivo loot-collected; sem mudança nas regras, RNG ou saves. Até 4 cues por ação e 12 vozes simultâneas; eventos de inimigos fora da visão não geram sons posicionais. Desbloqueio por gesto exigido pelo navegador (Xbox pode exigir primeiro toque/tecla). Limpa vozes ao ocultar página, silenciar, pausar/reiniciar e destruir.
- [x] Volume geral 70%, efeitos 65%, mute, persistência independente; botões acessíveis no menu. Sem música ainda. Testes de projeção, preferências, coleta e smoke de áudio real/offline. Corrige QA do PR #62: esperar modal oculto anexado, não visível.
- [x] CI completo: 240 testes e Chromium (PR #62). Escuta/homologação física e mixagem pendentes. Próximo P6C.1b — música/ambiência adaptativa.

## P6C.1b — A Sinfonia dos Sepultados

- [x] Cinco paisagens sonoras originais sintetizadas em Web Audio (drones, intervalos, timbres e pulsação), cinco estados de tensão: exploração, ameaça visível, combate recente (4,5s), vida crítica (≤25%) e chefe visível. Prioridade chefe > crítico > combate > ameaça > exploração. Sem narrativas faladas, samples, gravações de água ou corais reais: timbres abstratos, primeira versão musical.
- [x] Mesmo AudioContext dos SFX; três osciladores audíveis e um LFO por banco, até dois bancos em crossfade de 1,25s (8 osciladores, 6 audíveis), sem RNG nem alteração da run. Pausa/ocultação/seleção/encerramento/mute interrompem música; controle independente (35% inicial) e migração da preferência anterior. SFX zero não impede música. Sem dependência/arquivo externo.
- [x] Testes de catálogo, projeção, limites, descarte e preferências; smoke de desbloqueio, exploração, chefe visível, música sem SFX, pausa e offline. Sem alterar o save.
- [x] CI final: 244 testes e Chromium (PR #63). Escuta e mixagem em hardware real pendentes. Próximo: P6D.1 — qualidade, desempenho e consolidação de testes (Playwright já integrado parcialmente).

## P6D.1 — O Crivo dos Ossos

- [x] Playwright 1.56.1 existente, fast-check 4.11.0 e axe-core 4.14.1 instalados com versões diretas fixas em RUNNER_TEMP, nunca no bundle. Dependências transitivas ainda não lockadas. Mantidos smoke tests anteriores.
- [x] 500 casos gerados por execução (180 mapas, 240 replays de 4–24 ações com save/load no meio, 80 saves de dimensão inválida), seed de QA 20261206 e contraexemplo/path reportados. Não são 500 partidas completas nem fuzzing de todas as habilidades.
- [x] Evidências Chromium Canvas com movimento reduzido: 1280×720 desktop, 844×390 e 640×360 touch emulados; seleção, mapa, configuração, equipamento, relicário, morte, decisão/vitória, foco, entrada única e recarga offline. PNGs e hashes arquivados como candidatos a baseline; ainda não há comparação pixel a pixel contra golden aprovado.
- [x] axe-core WCAG 2.0/2.1 A/AA e 2.2 AA, relatório de todas as violações/incompletos. Gates iniciais apenas button-name, aria-dialog-name, html-has-lang; demais achados diagnósticos até triagem. Não é certificação de acessibilidade.
- [ ] CI final, revisar relatórios/screenshots, aprovar golden, testar upgrade entre versões do service worker, hardware físico e navegação assistiva. Próximo P6D.2 — O Inventário dos Mortos, condicionado a bloqueios encontrados.

## P6D.2 — O Inventário dos Mortos

- [x] Cinco seções consultivas dentro do diálogo de pausa: ficha (PV, foco, XP, ataque/defesa, alcance, crítico/esquiva, recursos, estados, talentos e melhorias repetidas), equipamento (arte, raridade, slots, maldição e sinergias canônicas), habilidades (Q/E, custo, alcance e foco), diário (sete registros existentes, contadores), minimapa (somente células exploradas, posição do herói, visibilidade). Nenhum loot, inimigo oculto ou rota inferida.
- [x] Menu acessível com teclado/toque e controle via mecanismo de pausa existente; B/Esc volta às configurações, Start fecha, LB/RB rolam a área consultiva. Sem alteração de regras, RNG, persistência, rodapé de combate ou inventário transacional.
- [x] Testes unitários de pureza, catálogos e fog; evidência Chromium nos três viewports com screenshots de ficha/minimapa, axe e save inalterado. Correção do QA P6D.1: esperar evento assíncrono de restauração de foco após fechar diálogo, mantendo a asserção original.
- [x] CI completo do PR #64: 247 testes, 500 casos, 20 screenshots, 16 scans. Homologação visual e controle físico pendentes; próximo P6D.3 — O Primeiro Nome.

## P6D.3 — O Primeiro Nome

- [x] Tela de título original em CSS, narrativa curta, menu com Continuar (resumo do save), Nova Expedição, Crônicas, Configurações e Créditos/Versão; navegação nativa por teclado, toque e direcional/A. Sem novo download de arte. Configurações reutilizam diálogo existente. Menu principal acessível durante a expedição.
- [x] Seleção de classe com retratos animados dos atlas locais e movimento reduzido. Voltar cancela nova expedição sem substituir save; confirmação de classe conserva regra existente. Contexto de entrada impede comandos de jogo, música e movimento enquanto menu aberto.
- [x] Tutorial opcional: sete dicas contextuais, preferências e histórico de dicas em chave própria, sem RNG, turnos, recompensas ou alterações de save. Dicas de ameaça dependem de visibilidade. Não constitui campanha tutorial separada.
- [x] Testes unitários e Chromium de fluxo de entrada padrão, novo/continuar/cancelar, crônicas, créditos, configurações, tutorial e offline. Fixtures anteriores usam diagnóstico explícito entry=skip, não o fluxo padrão. Sem novas dependências.
- [x] CI final: 250 testes, 500 casos, 21 screenshots, 17 scans (PR #65). Homologação física, estética e áudio pendentes. Próximo P6D.4 — O Peso da Carcaça.

## P6D.4 — O Peso da Carcaça

- [x] Diagnóstico opt-in perf=1: FPS, p50/p95/p99 de intervalo de quadros, p95 CPU de composição do mapa, contagem de desenhos, qualidade e renderer; buffers limitados, publicação 1Hz, pausa sem misturar amostras. Não mede GPU, draw calls nem memória de processo.
- [x] Bestiário publica dados DOM só quando alterados, evita montagem de strings por quadro; uma consulta de gamepad por update, nível de efeitos calculado sem parsing repetido, estado modal consolidado, tutorial não reescreve hidden e música não reconstrói configuração estável. Sem mudança de simulação ou durações.
- [x] Recompressão lossless dos IDAT de todos os PNGs em dist, comparando scanlines e chunks não-IDAT, geradores/source intactos. RexUI importado dinamicamente somente com rexui=1; todos os chunks continuam precacheados (download de instalação offline inclui opcional, execução normal não carrega o módulo).
- [x] Benchmark Chromium em runner compartilhado: baseline restrito às escritas DOM antigas do bestiário vs otimizado, dois cenários (desktop WebGL/high e compacto Canvas/low), mesma seed, sete inimigos, janela 3s, save intacto. FPS/p95 diagnósticos, gate determinístico de mutações. Não é comparação histórica completa nem benchmark de hardware móvel físico. Perfis gráficos existentes alto/baixo/desligado mantidos, sem detecção automática de hardware.
- [x] CI final PR #66: 254 testes, 500 casos, PNGs 560949 → 41373 bytes (92,6%); mutações 390/905 → 0, FPS ~25,4 WebGL emulado e ~60 Canvas, sem ganho mensurável de FPS. Medição física, GPU/memória e autonomia pendentes. Próximo P6D.5 — O Nome Preservado.

## P6D.5 — O Nome Preservado

- [x] Exportação JSON v1 da prévia com expedição e crônicas; importação validada de arquivo próprio e cópia de clássico v2 em andamento, sem leitura/escrita de chaves clássicas. Migração de campos de apresentação antigos da preview v1; clássico v1/futuro rejeitado (não reconstruir RNG ausente). Histórico clássico não migra.
- [x] Limite 512 KiB, validação de estrutura, catálogos, coordenadas, estatísticas e escolhas; prévia da classe/estrato/turno e confirmação explícita. Dados ausentes no backup não apagam o atual. Validação estrutural, não assinatura ou proteção anticheat.
- [x] Cópia local antes de substituição e a cada cinco turnos, checkpoint manual; restauração com journal de transação e rollback, tentativa de recuperação na abertura. LocalStorage não é banco transacional: quota/falhas persistentes, abas concorrentes e limpeza do navegador continuam riscos. Recomendar arquivo externo. Backup exclui preferências e não recupera automaticamente arquivos arbitrariamente corrompidos.
- [x] SW não força ativação de atualização, HTML da build ativa acompanha chunks em cache; aviso para fechar todas as abas. Teste Chromium de duas versões reduzidas usando o template real (aba antiga, espera, fechamento, v2 offline); primeira migração a partir do SW antigo e atualização entre builds completas ainda requerem teste.
- [x] Testes unitários e Chromium de download, rejeição, cancelamento, confirmação e recuperação. Sem novas dependências.
- [ ] CI final; atualização real entre versões SW, runs naturais das três classes, hardware, triagem de acessibilidade e revisão do candidato. Não promover rota principal, não criar release oficial sem decisão explícita. Próximo: P6E.1 após resolver gates de lançamento.


## P6E.1 — A Arquitetura dos Ossos (candidata experimental)
- [x] Comparar Tiled/LDtk; Tiled apenas como editor de dados JSON próprios, sem biblioteca de runtime.
- [x] Sala piloto Câmara dos Ecos Sepultados, opt-in `?authored=1` em nova expedição, fallback seguro, sem alterar gerador clássico, RNG ou chaves de save.
- [x] Implementar testes de 1.000 casos seed/estrato e round-trip de backup; CI completo PR #68 aprovado (run 47745593925).
- [ ] Revisar CI, reexportação Tiled, smoke offline específico e playtest; não promover automaticamente. Base P6D.5 ainda em PR #67. Ver [P6E1_ARCHITECTURE.md](P6E1_ARCHITECTURE.md).

## P6E.2a — Catacumbas Vivas: seis salas (candidata)
- [x] Catálogo de seis templates Tiled, decoração distinta, descoberta pelo log e opção experimental `?authored=2` persistida em novos saves; uma sala no máximo por estrato, fallback procedural seguro.
- [x] Testes implementados: 1.000 mapas por template, determinismo, posições, visibilidade, compatibilidade e descida; CI completo PR #69 (47746528173) aprovado.
- [ ] Validar reexportação GUI, smoke offline específico, playtest e equilíbrio; sem adoção automática. Próximo P6E.2b: cinco eventos com escolhas; papéis táticos, elites, chefe e diretor em PRs separados. Ver [P6E2A_LIVING_ROOMS.md](P6E2A_LIVING_ROOMS.md).

## P6E.2b — Os Ecos dos Mortos (candidata)
- [x] Cinco encontros, duas trocas explícitas ou recusa, interação voluntária em segurança, sem turno extra/RNG; um encontro por estrato; custos não letais, limites de recursos e registro persistente. Opt-in `?authored=3` em nova expedição.
- [x] Reutilizar painel acessível de escolhas, teclado, toque e controle; estado opcional validado no save e backup.
- [ ] CI, smoke offline específico, homologação física e equilíbrio. As cinco histórias e valores são provisórios; P6F.1 InkJS continua independente. Próximo P6E.2c: papéis táticos. Ver [P6E2B_ROOM_EVENTS.md](P6E2B_ROOM_EVENTS.md).

## P6E.2c — A Inteligência dos Ossos (candidata)
- [x] Três papéis em cinco tipos de inimigo, opt-in persistente `?authored=4`; Bastião ocupa rotas, Escaramuçador recua, Perturbador drena 1 foco. Alternativa à ação normal, cooldown, respeita controle de grupo, colisão e visão; sem RNG adicional ou aumento de atributos.
- [x] Painel de ameaças mostra papel apenas de inimigos visíveis; save e backup validados. Sem mudanças no core clássico.
- [ ] CI final, teste específico de interação no Chromium/offline, playtest e equilíbrio de três builds por classe; não promover. Base #70: CI completo aprovado (47747636228). Próximo P6E.2d: afixos. Ver [P6E2C_TACTICS.md](P6E2C_TACTICS.md).

## P6E.2d — Os Marcados (candidata)
- [x] Quatro afixos, máximo de um elite por estrato 2–5, sem chefes ou spawn próximo; seleção por hash seed/estrato, RNG original intocado. Opt-in persistente `?authored=5`.
- [x] Encouraçado (+4 PV/+2 DEF), Sanguinário (+2 dano bruto a meia vida), Espectral (primeiro golpe direto/habilidade reduzido), Profanado (dreno adjacente na morte); recompensa +4 âmbar. Sinais no mapa e painel visível; saves validados.
- [ ] CI, teste específico offline/visual, equilíbrio e homologação física. Base #71 com CI completo aprovado (47748279569). Próximo P6E.2e: chefe opcional. Ver [P6E2D_ELITES.md](P6E2D_ELITES.md).

## P6E.2e — O Guardião Intermediário (candidata)
- [x] Custódio dos Juramentos Mortos: desafio voluntário na Arena dos Juramentos Partidos nos estratos 2–4, uma tentativa por expedição, opt-in persistente `?authored=6`.
- [x] Golpe telegrafado e Ruptura a meia vida; células fixas marcadas, esquiva por movimento, interrupção por controle, turno de recuperação, recompensa e abandono sem bloquear escada. Reusa sprite de Cavaleiro Vazio; sem novo asset/dependência.
- [x] Testes de 1.000 mapas e ações reais, persistência/backup, visibilidade, recompensa e final intacto.
- [ ] CI, playtest, arte própria, balanceamento e validação offline específica. Base #72 em verificação; próximo P6E.2f diretor e equilíbrio. Ver [P6E2E_GUARDIAN.md](P6E2E_GUARDIAN.md).

## P6E.2f — A Vontade de Golzdov (candidata)
- [x] Diretor determinístico na geração, orçamento por sala 6/8/10/12/14 (inclui reserva de elite), limite de vizinhança, distância do spawn e isolamento do chefe final; redistribui inimigos existentes, remove apenas se não houver encaixe. Sem RNG adicional.
- [x] Prioridade para salas narrativas inéditas e tentativa de arena nos estratos 2–4; fallback seguro, provisões mínimas quando possível, relatório persistente. Opt-in `?authored=7`.
- [x] Testes de 1.000 mapas, descidas, saves, compatibilidade e matriz de nove builds em duelos controlados; não equivalem a nove campanhas naturais.
- [ ] CI, revisão dos números, playtest completo, offline/hardware, integração da cadeia #67–74 e decisão de adoção; não publicar. Próximo P6F.1: piloto InkJS após revisar gates. Ver [P6E2F_DIRECTOR.md](P6E2F_DIRECTOR.md).

## P6E.QA — O Julgamento dos Ossos (candidata)
- [x] Revisar cadeia #67–74 sem promoção automática; corrigir prioridade da arena fora dos estratos elegíveis e foco/seleção de escolhas indisponíveis no modal.
- [x] Exportar relatórios estruturados de geração e matriz de duelos no artefato de QA; ampliar sintaxe e smoke Chromium para `?authored=7`, recusa por teclado, invocação por toque e recarga offline de escolha/aviso.
- [ ] CI desta candidata, leitura dos resultados, campanhas naturais, Tiled GUI, hardware, acessibilidade e decisão de integração/publicação. Ver [P6E_QA_BONE_JUDGMENT.md](P6E_QA_BONE_JUDGMENT.md).

- [x] Baseline #74 recuperada do CI 47750591241: 290/290 testes, Chromium aprovado; 971 salas/1.000 estratos, 1.856 inimigos reposicionados, zero removidos, 800 elites, 237 arenas/600 estratos elegíveis, 216/216 vitórias controladas. Valores da versão anterior às correções P6E.QA, não homologação de equilíbrio.

## P6F.1 — As Inscrições que Falam (piloto candidato)
- [x] Fonte Ink de O Nome Riscado, 7 caminhos terminais, escolhas tipadas, estado versionado por replay de IDs, consequência textual em encontro posterior; opt-in `?authored=8`.
- [x] Compilador apenas em build, runtime Story, licença local, testes de 21 combinações classe/caminho. JSON declarativo preservado para eventos simples.
- [ ] CI e checksum oficial do lock, custo de bundle, smoke específico offline, validação humana e decisão de adoção. Não promover automaticamente. Ver [P6F1_INK_PILOT.md](P6F1_INK_PILOT.md).

- [x] Base #75 concluiu CI 47751343181, 291 testes e smoke Catacumbas Vivas. Smoke Ink específico e verificação de licença/cache e bytes implementados; CI da candidata ainda a confirmar.

## P6F.2a — A Memória dos Ossos (candidata)
- [x] Memória de descobertas persistente por expedição, projeção de decisões e Custódio no diário, sem duplicação de histórico ou revelação de conteúdo oculto; opt-in `?authored=9`.
- [x] Testes de ações reais, três classes, cinco eventos, descida/backup e validação de estado.
- [ ] CI, smoke específico do diário, confirmação final InkJS/lock e homologação humana. Ver [P6F2A_MEMORY.md](P6F2A_MEMORY.md). Próximo P6F.2b: As Vozes da Carcaça.

## P6F.2b — As Vozes da Carcaça (candidata)
- [x] Quatro encontros convertidos para Ink, 30 caminhos terminais novos, memória textual derivada das escolhas anteriores, custos e Custódio preservados; opt-in `?authored=10`.
- [x] Diário e save/backup, testes de 90 replays e 90 caminhos reais em fixtures. Base #77: 298 testes e diário offline aprovados.
- [ ] CI desta candidata, smoke específico dos novos eventos, revisão humana de lore e equilíbrio. Ver [P6F2B_VOICES.md](P6F2B_VOICES.md). Próximo: P6F.2c — A Dívida dos Vivos.

## P6F.2c — A Dívida dos Vivos (candidata)
- [x] Três relações independentes −3 a +3, compromissos derivados de escolhas, apoio explícito de +2 âmbar; Dívida 0–6, bônus de habilidade/riscos de ataques arcanos, purificação custosa no altar e diário. Opt-in `?authored=11`.
- [x] Persistência derivada, validação e testes de ações reais. Base #78 CI aprovado (47755256497).
- [ ] CI, smoke específico, balanceamento e revisão humana. Contratos da Resistência permanecem P6G; chefe reativo P6F.2d. Ver [P6F2C_DEBT.md](P6F2C_DEBT.md).

## P6F.2d — O Nome Proibido (candidata)
- [x] Escrivão reativo com duas fases, Palavra Proibida e quatro padrões condicionais, diálogo contextual e contra-jogo anunciado; atributos/recompensas/finais originais preservados. Opt-in `?authored=12`.
- [x] Testes de 1.000 mapas, três classes, perfil, geometria, save/backup e finais. CI e homologação pendentes. Ver [P6F2D_SCRIBE.md](P6F2D_SCRIBE.md). Próximo P6F.2e — Os Nomes que Restam.

## P6F.2e — Os Nomes que Restam (candidata)
- [x] Três finais condicionais e epílogos derivados; Luz/Raiz preservados; opções bloqueadas explícitas, navegação teclado/toque/controle. Opt-in `?authored=13`.
- [x] Crônicas e backups compatíveis retroativamente, testes de condições e ações reais. CI, QA narrativa 2.0 e homologação humana pendentes. Ver [P6F2E_ENDINGS.md](P6F2E_ENDINGS.md).

## P6F.QA — O Julgamento dos Nomes (candidata)
- [x] Revisão da cadeia #67–81; correção do foco no smoke do Escrivão, validação de outcome modo 13.
- [x] Auditoria de 480 expedições narrativas controladas e matriz de 216 duelos isolados; relatórios JSON. Não são campanhas naturais.
- [ ] CI, leitura dos indicadores, balanceamento/hardware e decisão de integração. Ver [P6F_QA_NAME_JUDGMENT.md](P6F_QA_NAME_JUDGMENT.md). Próximo P6G.1.

## P6G.1 — O Legado dos Mortos (candidata)
- [x] Base #82 CI 47761617034: 319 testes, Chromium aprovado, auditoria controlada e duelos completos; números em P6G1_LEGACY.md.
- [x] Legado versionado nas Crônicas, conjuntos limitados, oito dossiês desbloqueáveis, compatibilidade retrospectiva, sem vantagens de combate. Opt-in `?authored=14`.
- [ ] CI, teste offline dedicado, homologação humana; próximo P6G.2 equipamentos iniciais alternativos. Ver [P6G1_LEGACY.md](P6G1_LEGACY.md).

## P6G.2 — As Armas da Memória (candidata)
- [x] Seis configurações alternativas, requisitos de Legado, atributos com contrapartidas, seleção explícita, save e Crônicas; opt-in `?authored=15`.
- [x] Testes de 900 mapas e validação de desbloqueio, descida e arquivo. CI e balanceamento humano pendentes. Ver [P6G2_LOADOUTS.md](P6G2_LOADOUTS.md).

## P6G.3 — Os Contratos da Resistência (candidata)
- [x] Cinco missões voluntárias, prioridade procedural com fallback, diário e Crônicas, sem vantagem vertical; opt-in `?authored=16`.
- [x] Testes de 300 mapas livres e 500 trajetórias controladas, efeitos e backup. CI, smoke e homologação pendentes. Ver [P6G3_CONTRACTS.md](P6G3_CONTRACTS.md).

## Feedback de playtest — Ficha e inventário
- [x] Acesso direto, mapa com marcos conhecidos, comparação de relíquias com efeitos e sinergias. Ver [PLAYTEST_INVENTORY.md](PLAYTEST_INVENTORY.md).
- [x] Mochila piloto compartilhada em `?authored=17`, oito espaços, coleta/compra/decisões e substituição com poções, descarte manual e grade.
- [ ] CI, smoke, balanceamento e novos tipos de itens. Suspende P6G.4 até consolidar a interação.

## P6G.3b — Os Espólios de Golzdov (candidata)
- [x] Catálogo de sete itens transportáveis, mercador, troca de equipamento e uso por turno, integração com mochila e substituição de relíquias; modo 18.
- [ ] CI e homologação; loot procedural, itens de missão e revisão de preços/raridades em P6G.3c. Ver [P6G3B_SPOILS.md](P6G3B_SPOILS.md).

## P6G.UI.1 — Zero Scroll UI (candidata)
- [x] Viewport fixa opt-in `?authored=18&ui=1`, inventário contextual desktop e compacto, páginas DOM e navegação de menu sem deslocamento.
- [ ] CI de geometria/navegação; P6G.UI.2 conteúdo longo, comparação, foco e acessibilidade; P6G.UI.QA homologação completa e publicação.
- [ ] P6G.3c loot/economia e P6G.4 retomados após interface. Ver [P6G_UI1_ZERO_SCROLL.md](P6G_UI1_ZERO_SCROLL.md).

## P6G.UI.2 — O Espelho dos Mortos (candidata)
- [x] Leitor de texto paginado por altura real, leitura de cena/opção, comparação de relíquias e epílogos com retorno de foco; atalhos Y/L, X/K e B/Esc.
- [x] Grupos de páginas para registros, diário, crônicas, ajuda e backups, mantendo os elementos de ação originais. Textos simples maiores que a página abrem no leitor.
- [ ] CI de leitura, foco, save, controle e matriz compacta. Auditoria de todas as opções e conteúdo composto em UI.QA antes da retomada do loot.

## P6G.UI.QA — O Crivo da Interface
- [x] Auditoria CI anterior: 353 testes, 8/8 viewports e saves intactos; publicação bloqueada por falha intermitente no smoke gamepad.
- [x] Preservar bordas direcionais amostradas, retirar throttle de exploração dos menus, repetir direção com latch; teste sincroniza com amostragem real e verifica cada vizinho.
- [ ] Auditoria ampliada de painéis, leitor e gate de publicação; homologação física desktop/mobile/controle. Ver P6G_UI_QA.md.


## P6G.3c — O Preço da Sobrevivência (piloto candidato)
- [x] Revenda de espólios transportados no modo 18, metade do custo, liberação de slot, sem turno/RNG e sem mudança de schema.
- [x] Cartões de venda com preço explícito e testes de 21 combinações classe/item e rejeições.
- [ ] CI, homologação de interface, loot procedural, itens de missão, raridades e balanceamento. Não integrar/publicar antes do gate #90. Ver [P6G3C_SURVIVAL_PRICE.md](P6G3C_SURVIVAL_PRICE.md).

## P6G.3c.2 — Os Tesouros Sepultados (candidata)
- [x] Loot adicional determinístico de espólios do catálogo em nova expedição `?authored=18&spoilsLoot=1`; até um por estrato em sala comum, longe do spawn, sem substituir itens existentes. Sem RNG de simulação.
- [x] Coleta por movimento/interação, mochila cheia ou duplicata deixa item no chão; desenho por glifo, save/backup validados, descida preserva modo. Sem alteração do clássico.
- [x] Testes escritos para 300 mapas, coleta, duplicatas, capacidade, descida, integridade e backup.
- [ ] CI, smoke Chromium e balanceamento; loot não garantido se não houver célula/catálogo disponível. Sem publicação antes de #90 e #91. Raridades e itens de missão permanecem pendentes.

## P6G.3c.3 — As Riquezas da Medula (candidata)
- [x] Nova opção `?authored=18&spoilsLoot=2`: comuns (pergaminhos), incomuns (Lâmina de Medula/Cota de Ossos), raros (Lança de Vandar/Manto de Ironwood/Grimório do Eco). Versão 1 conserva a seleção anterior. Sem alterações de atributos, preços, efeitos, quantidade de loot ou RNG de combate.
- [x] Pesos por estrato (comum/incomum/raro): I 70/25/5, II 55/35/10, III 40/40/20, IV 25/45/30, V 15/40/45. Renormalização quando uma categoria não tem itens elegíveis. Valores provisórios; probabilidades nominais condicionadas à colocação e disponibilidade do catálogo, não taxas empíricas de campanhas.
- [x] Raridade textual na coleta, mercador e descrição de espólios no inventário. Testes escritos para pesos exatos, fallback, 300 mapas, modo anterior, backup e preço de revenda.
- [ ] CI, navegador, playtest e equilíbrio econômico. Itens de missão e arte própria ainda pendentes. Não integrar nem publicar antes de #90–92.

## P6G.3c.4 — Os Despojos da Resistência (candidata)
- [x] Opt-in de nova expedição `?authored=18&spoilsLoot=2&missionItems=1`: cinco vestígios físicos opcionais, um por contrato/expedição. Sala autoral correspondente dentro da janela, ou sala comum no estrato V para o contrato do monopólio. Fallback sem item quando a geometria não permite; sem revelar coordenadas no diário.
- [x] Coleta por movimento/interação, dossiê de vestígios separado da mochila, sem venda, descarte, bônus, turno extra ou RNG. Contratos originais, recompensas e Crônicas preservados. Item não recuperado pode reaparecer numa sala elegível posterior; não reaparece depois de coletado. Sem garantia de oportunidade.
- [x] Save/backup validados, glifo de missão, projeção no diário e testes escritos para 250 mapas, capacidade, coleta, descida e compatibilidade.
- [ ] CI, smoke Chromium, auditoria econômica e homologação. Sem merge/publicação antes de #90–93. Não integra vestígios nas Crônicas permanentes neste piloto.

## P6G.QA — A Balança dos Mortos (candidata)
- [x] PR #90: CI 47953185285 aprovado, 355/355 testes, 500 propriedades, oito viewports Zero Scroll, gamepad espacial, leitor em três tamanhos e painéis em três tamanhos. Homologação física ainda pendente.
- [x] Identidades estáveis por ação e item nos cartões; nenhum ajuste de preços/atributos. Teste integrado escrito para 60 expedições controladas (300 estratos), coleta, revenda, recompra, capacidade, vestígios, save/backup e descida. Relatório separa receita de teste e não representa taxa de vitória nem economia de campanha natural.
- [x] Smoke Chromium escrito para três viewports: revenda com mochila cheia, paginação, persistência offline, recompra e RNG/turno preservados. Integração ao gate CI e arquivo de evidências.
- [ ] Aprovação integral da cadeia #91–94 e da nova candidata; playtest real da economia, controle físico e publicação separada. Não avançar para P6G.4 até consolidar resultados.

### P6G.QA — reforço de navegação comercial
- [x] CI #91 (47953537872) e #92 (47954163437) concluídos com sucesso. #93–95 ainda sem aprovação confirmada nesta consulta.
- [x] Navegação espacial vertical pula páginas contendo apenas opções desabilitadas e restaura a página de origem quando não há destino elegível. Confirmação de item oculto em Zero Scroll apenas recupera foco; exige confirmação posterior explícita, não executa compra/venda oculta. Dois testes de regressão escritos.
- [ ] Revalidar gate completo do PR #95 após correção. Sem mudança econômica, sem merge/publicação; acesso ao repositório pelo conector, execução local completa indisponível.

### P6G.QA.3 — Os Vestígios dos Mortos
- [x] #93 e #94 aprovados nas etapas de testes de lógica, build e propriedades, Chromium ainda em execução nesta consulta.
- [x] Novo smoke obrigatório `scripts/qa-discovery.cjs`: 3 viewports × 2 tipos de objeto, fixtures geradas pelo motor e herói posicionado sobre o objeto, teclado desktop e toque mobile. Com mochila cheia, espólio permanece no chão; poção libera slot, coleta não gasta outro turno, RNG e âmbar preservados. Vestígio entra no dossiê sem slot, sem mudança de contrato. Reload offline e leitura paginada do dossiê verificam save intacto, sem scroll de documento e erros JS. Evidência `discovery-browser.json`.
- [ ] Executar gate completo e corrigir regressões se houver. Não confundir teste controlado de interação com percurso natural ou homologação física. Nenhuma mudança de motor, economia, saves ou publicação neste incremento.

## P6G.4.1 — As Maldições de Golzdov: O Preço da Descida (piloto isolado)
- [x] #93 e #94 CI integral aprovado; primeira revisão #95 aprovada (47955588745), revisão acumulada 47957940464 ainda em Chromium na consulta. Não modificar a base #95 neste incremento.
- [x] Três restrições voluntárias da recuperação ao descer: `curse=marrow-fast` (0 PV/6 foco), `curse=silent-light` (5 PV/0 foco), `curse=bone-pilgrimage` (0/0). Exigem `authored=18` e nova expedição; uma única maldição escolhida via URL, informada na seleção de classe e diário, persistente no save/backup. Sem seleção por menu neste piloto.
- [x] Sem maldição, recuperação original 5 PV/6 foco (3 no núcleo + 3 na camada preview). Não altera inimigos, loot, mapa, RNG, custo de turno, mercado ou recuperação por outros meios. Sem recompensa de poder e sem mudança nas Crônicas.
- [x] Testes escritos de 90 mapas iniciais, 36 descidas reais em fixtures e compatibilidade de backup.
- [ ] CI, smoke de interface, playtest e balanceamento; integrar somente após aprovação completa da cadeia #95 e homologação. Sem publicação. Seletor acessível e registro nas Crônicas ficam para incremento posterior.

- Correção CI 47959829033: teste de descida revelou os 3 pontos de foco adicionais do gerador clássico. Preservar recuperação total normal de até 6; maldição usa foco anterior à geração para aplicar o total prometido. Sem alterações no núcleo clássico. Revalidação obrigatória.

## P6G.4.2 — Os Votos dos Condenados
- [x] CI #95 47957940464 aprovado integralmente; auditoria controlada: 60 expedições, 300 espólios coletados, 240 vendas primárias e 60 vestígios. Não equivale a playtest natural.
- [x] Correção da recuperação de foco de P6G.4.1; falha 8 != 6 causada pelos 3 pontos de foco concedidos pelo gerador antes da recuperação preview. Normal até 5 PV/6 foco; Jejum 0/6, Silêncio 5/0, Peregrinação 0/0. Núcleo clássico preservado.
- [x] Seletor em modo 18, padrão sem maldição (URL anterior pode pré-selecionar), ciclo por clique/toque, V/Shift+V e X/Y, contrato e voto lado a lado. Nenhuma gravação antes de confirmar a classe. Save existente mantém voto original. Uma maldição por expedição.
- [x] Teste unitário de ciclo; smoke Chromium escrito para três resoluções com teclado/toque e reload offline. Integração ao gate. Sem confirmação de execução nesta revisão, sem teste físico de gamepad, sem merge/publicação.
- [ ] Revalidar PR #96 e decidir registro de votos nas Crônicas / feitos, após aprovação completa. Não empilhar novas candidatas até corrigir falhas observadas.

## P6G.5.1 — Os Feitos dos Esquecidos: Os Juramentos Cumpridos (candidata)
- [x] Crônicas recentes incluem o voto da expedição, inclusive derrota. Vitória terminal sob maldição registra ID no conjunto permanente `curseCompletions` (máximo três IDs conhecidos, sem duplicação); decisão pendente não conta. Reconhecimento não concede atributos, itens ou vantagens.
- [x] Painel Votos dos Condenados 0–3 vencidos, integração à paginação Zero Scroll e histórico existente. Reconhecimento sobrevive à evicção de registros além dos 20 recentes. Backup valida IDs e conjuntos; histórico antigo permanece compatível, sem inferência retroativa de maldições não registradas.
- [x] Testes escritos de vitória/derrota, idempotência, evicção, storage indisponível e backup. Fixtures terminais controladas, não vitórias naturais.
- [ ] CI, smoke do painel e homologação. #96 passou lógica/build/propriedades, Chromium ainda pendente na consulta; candidata separada, sem integração ou publicação antes do gate. Feitos adicionais e ciclos permanecem pendentes.

## P6G.5.2 — A Glória dos Insepultos (candidata)
- [x] Oito feitos horizontais em modo 18: quatro estratos com descoberta, 300 passos, contrato cumprido e vestígio recuperado, 30 abates, vitória com Custódio derrotado, vitória com 1–5 PV, vitória com quatro ou mais poções, vitória em até 250 turnos iniciada no primeiro estrato. Os quatro primeiros admitem expedição terminal em derrota; os demais exigem vitória. Limiares provisórios.
- [x] Derivação de dados existentes, sem novos contadores no motor; arquivo permanente limitado a oito IDs, sem duplicatas, mesmo após evicção das 20 crônicas recentes. Painel por categoria com requisitos, integração Zero Scroll e validação de backup. Nenhum bônus ou alteração de combate, economia, RNG ou save de expedição. Sem atribuição retroativa a registros antigos.
- [x] Testes escritos de fronteiras, terminalidade, duplicação, evicção, backup inválido e falha de armazenamento; fixtures sintéticas não equivalem a partidas naturais.
- [ ] CI, smoke dedicado do painel e calibração dos limiares em playtest. Base #96 ainda em Chromium e #97 na fila na consulta. Candidata separada, sem merge/publicação; consolidar os feitos antes de P6G.6.

## P6G.5.QA — O Panteão dos Mortos / release contínua
- [x] Integração da cadeia até #95 na main pelo #99 (105 commits); CI da candidata aprovado. Publicação #47964351008 acionada, não confundida com deploy confirmado.
- [x] Perfil completo na entrada pública `/phaser/`: authored=18, ui=1, spoilsLoot=2, missionItems=1, mobileLaunch=1. Parâmetros explícitos e modos históricos preservados; nenhuma migração automática de save.
- [x] Build-info.json identifica release, SHA de origem, hash e cache. Publicação usa o artefato do próprio gate aprovado em vez de recompilar uma main possivelmente diferente. Push não forçado; revisão obsoleta bloqueada.
- [x] Testes escritos de perfil público, idempotência, compatibilidade e isolamento de save; verificação da identidade no build. #96–98 ainda em validação no início deste ciclo.
- [ ] Confirmar publicação e validar o endereço público antes de fechar o ciclo. Verificar conquistas na interface e persistência em dispositivos reais. Não acumular novas fases enquanto a entrega estiver bloqueada.

## Próximo: P6G.6.1 — Os Ciclos do Osso
- [ ] Após publicação confirmada de P6G.5.QA: seletor de nova expedição com seed explícita ou nova seed, histórico e desafio voluntário, sem substituir save existente antes de confirmação. Testar reprodutibilidade, reinício, offline e controles; publicar e verificar a versão antes de avançar.

### P6G.5.QA — situação da entrega
- [x] #96, #97, #98 e hotfix #100 passaram integralmente nos respectivos gates. #98 integrado na main em f53911f7df568eac11abc3ec97f61c0804f69d61; publicação 47979625698 acionada. Não declarar Pages atualizado até confirmar build-info.json.

### P6G.6.1 — Os Ciclos do Osso (implementação)
- [x] Nova expedição com seed aleatória não nula de 32 bits, entrada decimal/hexadecimal com prefixo 0x, repetição da última seed e de cada registro nas Crônicas do menu inicial. N/R, L3/R3, clique e toque. Modo completo público inclui cycles=1; URLs históricas explícitas preservadas.
- [x] Preparação não escreve no save nem consome RNG de simulação. Classe confirma e grava pelo fluxo existente de recuperação; seed inválida bloqueia confirmação. Repetir seed não restaura classe/contrato/voto/equipamento automaticamente; para reproduzir o mapa e a expedição, manter também configurações iguais. Saves antigos não migram por abrir a interface.
- [x] Testes escritos de limites, 9 combinações seed/classe, backup e três viewports Chromium, incluindo seed histórica, entrada inválida e reload offline. Build identificado P6G.6.1. Sem dependências novas.
- [ ] CI, merge, publicação do bundle e verificação de Pages. Homologação física L3/R3 e experiência em telas compactas pendentes.

## P6G.6.2 — O Selo da Expedição (próximo ciclo)
- [ ] Após entrega confirmada da 6.1 e feedback: código compartilhável de configuração (seed + classe + equipamento + contrato + voto + perfil de geração). Validação estrita e preview da configuração antes de iniciar. Sem transferir save, conceder desbloqueios ou misturar RNG. Testar roundtrip, parâmetros inválidos, bloqueios de equipamento, controles e offline. Publicar e confirmar versão antes de avançar.

### P6G.6.1 — correção do gate de entrega
- [x] P6G.5.QA publicada pelo workflow 47979625698: build 0626078f4d12, origem f53911f7df568eac11abc3ec97f61c0804f69d61.
- [x] CI 47980164278: 382/382 testes de lógica, build e propriedades aprovados; Chromium interrompido em `qa-cycles.cjs` por seletor inexistente. Cartas originais não possuem `data-loadout`; corrigido para `[data-preview-class="vigia"]:not([data-loadout])` e acrescentada verificação explícita de unicidade do seletor. Nenhum teste removido nem regra de jogo relaxada.
- [ ] Reexecutar gate P6G.6.1, integrar e publicar somente a revisão aprovada. P6G.6.2 permanece planejado até o playtest da 6.1.

### P6G.6.2 — O Selo da Expedição (implementação)
- [x] Formato GZ1 de seis campos: perfil de geração completo (estrato I, authored 18, loot 2, vestígios 1), seed hexadecimal de 32 bits, classe, configuração inicial, contrato e maldição. Validação estrita de catálogo e faixa; não é assinatura de segurança nem backup.
- [x] Menu inicial: exporta configuração da campanha compatível, valida selo recebido, mostra todos os componentes e prepara a classe correspondente sem gravar o save. Configuração ainda pode ser ajustada antes da confirmação; equipamento bloqueado localmente não pode ser preparado. Nenhum atributo permanente ou RNG transferido.
- [x] Testes escritos de 648 combinações de seed/carga/contrato/voto, geração idêntica com configuração igual, rejeição de formatos/IDs inválidos, controle de desbloqueio, três viewports e reload offline. Gate Chromium obrigatório; identificação do build P6G.6.2.
- [ ] Concluir publicação da 6.1 (48342680025), validar 6.2 e publicar somente depois do gate. Não alterar main enquanto deploy anterior em execução. Playtest físico e verificação externa do Pages pendentes.

## P6G.6.3 — Os Desafios da Carcaça (planejado)
- [ ] Depois do playtest publicado da 6.2: catálogo pequeno de desafios fixos baseados em selos GZ1; objetivos derivados do estado terminal, registro local de conclusão sem poder adicional, comparação de seed/classe/voto e critérios transparentes. Testar incompatibilidade de perfil, desbloqueios, derrotas, idempotência e offline; publicar e verificar o build antes de novo conteúdo.

### P6G.6 — situação da entrega
- [x] P6G.6.1 publicada: workflow 48342680025, build 05670804bac2, origem 090dd1a77f98c3224f5bd11863de6be35471dad2.
- [x] P6G.6.2: CI 48344705414 integralmente aprovado; #102 integrado em e9421b2d12c44b141a0c0c490349a02bb35c0913. Publicação pós-merge em execução na consulta inicial.

### P6G.6.3 — Os Desafios da Carcaça (implementação)
- [x] Cinco desafios oficiais GZ1, com seed fixa, classe original, contrato/voto e objetivo explícitos. Todos exigem vitória terminal no estrato V, chefe derrotado, herói vivo e selo exato; não há reconhecimento por alteração das condições iniciais. Preparação não altera o save até confirmação da classe.
- [x] Reconhecimento local limitado a cinco IDs, independente dos 20 registros recentes, idempotente e validado no backup. Sem atributos adicionais, novos contadores, dependências ou mudanças no motor de combate.
- [x] Catálogo no menu inicial, status cumprido/pendente, configuração e objetivo visíveis. Testes escritos de identidade, limites, derrota, persistência, backup e falha de storage; Chromium em três viewports com preparação e reload offline. Fixtures terminais controladas, não vitórias naturais.
- [ ] CI, merge, publicação e verificação externa. Seeds e limite de 250 turnos são provisórios até playtest; não afirmar que todos os desafios são vencíveis em partida natural sem evidência.

## P6G.6.4 — O Livro dos Recordes (próximo ciclo)
- [ ] Após entrega da 6.3: registrar melhores resultados locais por desafio concluído (menor número de turnos, abates e PV do recorde), com critérios de desempate documentados e sem duplicar o histórico. Preservar conquistas anteriores, não inventar recordes retroativos nem classificar jogadores online. Expor detalhes no catálogo e Crônicas; testar idempotência, backup e offline, publicar e verificar build.
