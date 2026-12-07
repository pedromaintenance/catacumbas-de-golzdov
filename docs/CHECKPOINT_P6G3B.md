# Playtest P6G.3b — mochila e espólios
Fonte congelada: 06163e050956458769e61815ab872f5bcb1d4e75. CI 47773792487 aprovado: 343 testes, zero falhas, smoke Chromium completo (inclui comparação de mochila e compra/equipamento/pergaminho offline). A publicação usa fonte já homologada por CI; recompila e verifica bundle e isolamento. Rota /playtest-p6g3b/, modo padrão 18, prefixos próprios de save/cache e manifesto independente. Não altera /phaser/ ou /playtest-p6g3/. Homologação física mobile pendente.

## Ajuste mobile
Convite de instalação na entrada, prompt nativo somente após toque, instruções Chrome/Safari se indisponível. Manifesto da rota publicada usa fullscreen com fallback standalone e paisagem. Nova/Continuar solicitam fullscreen por gesto, sem travar o usuário se negado. Saves e cache namespace preservados. Testes focados bloqueiam publicação em caso de falha. A versão física permanece a homologar.
