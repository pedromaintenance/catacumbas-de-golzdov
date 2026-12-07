# Playtest P6G.3b — mochila e espólios
Fonte congelada: 06163e050956458769e61815ab872f5bcb1d4e75. CI 47773792487 aprovado: 343 testes, zero falhas, smoke Chromium completo (inclui comparação de mochila e compra/equipamento/pergaminho offline). A publicação usa fonte já homologada por CI; recompila e verifica bundle e isolamento. Rota /playtest-p6g3b/, modo padrão 18, prefixos próprios de save/cache e manifesto independente. Não altera /phaser/ ou /playtest-p6g3/. Homologação física mobile pendente.

## Ajuste mobile
Convite de instalação na entrada, prompt nativo somente após toque, instruções Chrome/Safari se indisponível. Manifesto da rota publicada usa fullscreen com fallback standalone e paisagem. Nova/Continuar solicitam fullscreen por gesto, sem travar o usuário se negado. Saves e cache namespace preservados. Testes focados bloqueiam publicação em caso de falha. A versão física permanece a homologar.

## HUD mobile fixo
Tela de jogo limitada ao viewport visual (inclusive fora do PWA), sem scroll do documento, HUD compacto, controles 2×3, acesso direto a mochila/mapa/diário/menu. Detalhes e manual abrem no menu pausado; painéis longos têm paginação explícita interna. Teste de geometria e navegação no bundle publicado em 806×360, 640×280 e 360×640. Publicação depende desse smoke. Nenhuma mudança em saves/RNG; desktop permanece inalterado. A interface ainda precisa de teste físico.

O primeiro gate do HUD compilou com sucesso, mas falhou na instalação do Chromium por ubuntu-latest resolver para 26.04, incompatível com Playwright fixado. Runner da publicação fixado em 24.04, mesma versão do smoke principal. Nenhuma publicação parcial.

Gate 806×360 passou, 640×280 revelou direcional fora da tela (x=-14). Corrigida a largura conforme a zona lateral, adicionados 568×260 e 390×560. Teste exige que painel de crônicas seja alcançado com botões de página, sem scroll automático pelo Playwright; screenshots arquivadas. Timeout da regressão ampliado de 10 para 20 min após o último job expirar ao final da suíte. Sem alteração de save, RNG ou versão anterior publicada até gate verde.
