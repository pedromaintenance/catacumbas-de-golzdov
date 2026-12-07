# P6D.5 — segurança do progresso

Acesse Menu principal → Saves e backups. Exportar salva JSON local; importar mostra resumo antes de confirmar e recarregar. O arquivo da prévia tem game CATACUMBAS_DE_GOLZDOV_PHASER, version 1, run e history. Uma cópia do clássico com game CATACUMBAS_DE_GOLZDOV e version 2 é aceita se em andamento e compatível estruturalmente; o jogo original não é alterado. Não converter v1 sem RNG verificável. Crônicas do clássico não são importadas.

A cópia local usa chave própria; um arquivo externo é a única proteção contra limpeza do navegador. Evite jogar em várias abas durante restauração; localStorage não oferece transação multi-chave nativa. O journal permite rollback de uma restauração interrompida, não garante recuperação de falhas persistentes de quota/disco. Não há autenticação, criptografia, nuvem ou anticheat. Dados omitidos (null) não apagam o progresso correspondente.

Atualizações do PWA: nova instalação completa aguarda o fechamento dos clientes antigos; o HTML servido pertence ao cache ativo. A nova política protege as atualizações posteriores à sua instalação; o SW antigo ainda tem seu comportamento anterior. Adicionado teste Chromium de duas versões reduzidas com o template real; ainda não são duas builds completas do jogo.

## Gate de release candidata (não publicada)
- [ ] CI da revisão e publicação isolada /phaser/.
- [ ] Teste de atualização PWA entre duas builds reais, com aba antiga aberta, recarga offline e opção de rollback.
- [ ] Playtest natural das três classes até desfecho, sem fixtures.
- [ ] Hardware mobile/desktop/Xbox, mixagem, screenshots baseline e acessibilidade.
- [ ] Revisão explícita do jogador antes de promover rota principal ou marcar release.

Resultado P6D.4: 254 testes e 500 casos; 560949→41373 bytes de PNG; benchmark isolado sem ganho mensurável de FPS.
