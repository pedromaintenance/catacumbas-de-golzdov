# P6F.2a — A Memória dos Ossos
Candidata experimental cumulativa `?authored=9`, nova expedição; modos 1–8 não são migrados. A memória é global dentro de uma expedição (todos os estratos), não entre personagens/expedições. As Crônicas de expedições terminadas não mudam.
## Modelo
Estado adicional: memoryVersion=1 e memoryDiscoveries [{floor,room,turn}], até cinco registros. Descoberta quando evento real enter-room é emitido, ou interação válida abre encontro. Não projeta directorHistory, não revela salas geradas mas não visitadas. Uma descoberta por estrato, valida ID, estrato, ordem, turno e correspondência com relatório do diretor. Cada evento resolvido ou pendente deve corresponder a uma descoberta. As escolhas, investigação e Custódio são derivados de roomEventHistory, inkState e guardianOutcome existentes, sem duplicar estado. Projeção pura, sem turno/RNG/storage.
## Diário
Aba Diário mantém últimos sete logs e acrescenta Memória dos Ossos: salas descobertas, estrato/turno, descrição, decisões e investigação, situação do Custódio quando invocado. Não exibe escolhas não tomadas, recompensas futuras, mapa oculto ou facções ainda não implementadas. Reutiliza HTML e estilos existentes.
## Testes
Movimento e interação reais, todas as três classes, cinco eventos, investigação e resolução, idempotência, descida, save/backup, rejeição de dados forjados, projeção sem mutação e compatibilidade com modo 8. CI e smoke específico da UI ainda pendentes. Sem novas dependências. Não integrar/publicar; P6F.1 offline e lock definitivo precisam ser confirmados, além de homologação humana. Próximo P6F.2b: expansão das vozes/encounters, depois reputação/Dívida, chefe e finais.

## Evidência InkJS herdada
Job 146406856732 / run 47752035004 (primeiro commit #76): 294 testes, zero falhas, roteiro compilado 2.023 bytes. Bundle principal Vite 2.132,45 kB (533,68 kB gzip) contra 1.996,87 kB (499,37 kB gzip) na #75: +135,58 kB bruto, +34,31 kB gzip; comparação arredondada do chunk principal, não custo exclusivo da biblioteca. Checksum oficial do log registrado no lockfile; verificador não reescreve mais o arquivo.

Smoke de diário incorporado à suíte qa-ink-pilot: escolha resolvida, logs recentes substituídos, abertura do diário, ausência de spoilers, recarga offline e comparação do save antes/depois da projeção. Resultado a confirmar.
