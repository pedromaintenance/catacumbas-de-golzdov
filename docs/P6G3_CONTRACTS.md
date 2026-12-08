# P6G.3 — Os Contratos da Resistência
Candidata cumulativa `?authored=16`, nova expedição. Cinco missões opcionais, uma por partida, sem custo, sem bônus permanente ou prêmio econômico. A opção inicial é sem contrato. C, LB/RB ou toque alternam o contrato antes da confirmação da classe/configuração. Diário exibe objetivo e estado; Crônicas guardam resultado e conjunto limitado de missões cumpridas. A progressão é horizontal: registro de feito, não ganho de poder.
## Objetivos
- Os Nomes dos Esquecidos: restaurar/registrar inscrição, copiar testemunho do prisioneiro ou registrar juramento.
- Romper as Correntes: libertar prisioneiro.
- O Último Carcereiro: derrotar Custódio, não apenas invocá-lo.
- A Palavra dos Ancestrais: concluir rito da Raiz (vitalidade, clareza ou fundamento).
- Contra o Monopólio dos Nomes: vencer Escrivão e escolher Luz/Raiz/Sonho/Destruição, não Decreto.
## Geração
Diretor prioriza a sala necessária enquanto não foi oferecida, dentro da janela (1–5; arena 2–4). Usa validação de geometria e fallback originais, sem rerrolar seed ou forçar sala inviável. Após primeira oferta, volta à ordem regular. Não promete 100% de oportunidade nem revela sala oculta. Se todos estratos elegíveis forem gerados, nenhuma sala correspondente surgir e a janela tiver terminado (ou expedição encerrada), registra sem oportunidade procedural, não falha. Morte precoce antes da janela completa é não cumprido. Sem contrato, mapa/RNG/atributos equivalentes ao modo 15. Alteração de ordem pode alterar demais oportunidades narrativas; escolha é explícita. Objetivo cumprido conta mesmo em derrota, exceto vitória final que depende da escolha. Abandono não arquiva. Não há penalidade.
## Dados
contractVersion=1, contractId nulo ou ID conhecido. Estado derivado do histórico, Custódio e final. Sem copiar contadores do combate. Crônicas schema 1 com contract opcional {id,status} e contractCompletions (até 5 IDs), persistência após evicção; backup valida IDs e estados terminais. Sem nova chave. Importação não reavalia meta. 
## QA
300 mapas sem contrato comparados ao modo 15; 500 trajetórias geradas (2.500 estratos) e oportunidades, sem combate natural, teleportes controlados; ações reais para três objetivos narrativos, predicados isolados de Custódio/final, backup e idempotência. CI e navegador específico ainda pendentes. Valores/textos provisórios. Sem merge/publicação. Próximo P6G.4 modificadores voluntários.

Segundo commit: teste de invocação e derrota real do Custódio, abate do chefe e escolha de Raiz via motor (fixtures com PV dos chefes reduzidos), mais smoke da escolha do contrato e diário offline. CI final pendente.
