# P6D.1 — O Crivo dos Ossos

## Execução local (Node 22)
```sh
npm ci --prefix phaser-src
npm run --prefix phaser-src build
npm install --prefix /tmp/golzdov-qa --no-save playwright@1.56.1 fast-check@4.11.0 axe-core@4.14.1
/tmp/golzdov-qa/node_modules/.bin/playwright install chromium
FAST_CHECK_MODULE=/tmp/golzdov-qa/node_modules/fast-check node scripts/qa-properties.cjs
# Em outro terminal, manter npm run --prefix phaser-src preview -- --port 4173 --strictPort
PLAYWRIGHT_MODULE=/tmp/golzdov-qa/node_modules/playwright AXE_MODULE=/tmp/golzdov-qa/node_modules/axe-core/axe.min.js node scripts/qa-evidence.cjs
```

CI arquiva golzdov-qa-evidence por 14 dias, inclusive quando há falha. properties.json contém contagens, seed e contraexemplos; browser-report.json contém auditorias, erros, requisições e hashes dos PNGs. FC_SEED permite variar a geração. Para reproduzir um caso reduzido, use o seed e counterexamplePath do relatório na propriedade correspondente (fc.check com opção path).
 
Os screenshots são evidência inicial, não aprovação automática de estética. A comparação histórica requer baseline revisado e ambiente fixo. Auditoria axe é diagnóstica exceto três regras de nomes/idioma explicitamente bloqueantes. Teste de recarga offline não substitui migração entre versões de SW. Emulação touch/Canvas não substitui hardware físico, Xbox, WebGL ou leitor de tela; o smoke anterior cobre WebGL e entradas adicionais. Nenhuma alteração no jogo ou save.
