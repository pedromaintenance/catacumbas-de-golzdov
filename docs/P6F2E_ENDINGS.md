# P6F.2e — Os Nomes que Restam
Candidata cumulativa `?authored=13`, nova expedição. Mantém os dois finais originais, não altera o core clássico. #80 apresentou falha no smoke: lista de ameaças recolhida; correção no commit 01f5146, resultado ainda a verificar.
## Disponibilidade
- Luz/Raiz: sempre após derrotar o Escrivão.
- Sonho Recuperado: preservar possibilidade em A Memória da Medula, OU Yokai >=+2 e testemunho preservado (restore/record/testify/witness).
- Decreto da Corte: Corte >=+1.
- Nome Destruído: Dívida >=3 OU Nome Roubado equipado.
Critérios e textos provisórios, inspirados no design 2.0; não novo cânone obrigatório. Vários caminhos podem coexistir. Nenhum automático. Escolhas bloqueadas exibem requisitos, não podem ser acionadas por teclado, toque ou controle; seleção ignora indisponíveis. Teclas 1–5, setas/direcional+A. O epílogo deriva dos testemunhos, libertação, Custódio, dívida e relações, sem estado duplicado. O texto original de Luz/Raiz permanece; complementos apenas no modo 13.
## Dados
endingsVersion=1, três IDs terminais novos; saves validam condição e estado terminal. Crônicas schema 1 mantido com contadores opcionais, existentes preservados; novo final conta como vitória uma vez. Backup aceita contadores opcionais não negativos e IDs novos; clássico não ganha campos. Builds anteriores à implementação não são leitoras de novos desfechos (compatibilidade retroativa, não downgrade).
## QA
Testes de critérios, ações finais reais nas três classes, decisões anteriores e descidas, crônicas idempotentes, backups e rejeição de adulterações; fixtures controladas, não campanhas naturais. CI e smoke específico pendentes. Sem merge/publicação. Próximo: P6F.QA (consolidação da narrativa 2.0), depois P6G metaprogressão horizontal.

Segundo commit: smoke Chromium touch em modo avião (fixture de derrota real do chefe com Nome Roubado), cinco opções, rejeição pelo teclado de final bloqueado, seleção e crônica uma vez após recarga. Estilo desabilitado legível, foco navega com rolagem; preservado texto do status original Luz/Raiz. CI final pendente.
