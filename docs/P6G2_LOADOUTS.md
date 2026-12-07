# P6G.2 — As Armas da Memória
Candidata cumulativa `?authored=15`, nova expedição. Três configurações originais sempre livres, mais seis alternativas independentes. Nada aumenta com número de partidas. Não alterar core, habilidades, crit, recursos iniciais, relíquias ou talentos.
| Classe | Configuração | Delta sobre original | Requisito |
|---|---|---|---|
| Vigia | Bastião das Costelas | +6 PV, -2 foco, -1 ATK, +1 DEF | Descobrir arena |
| Vigia | Martelo do Juramento | -5 PV, +2 ATK, -1 DEF | Custódio vencido |
| Arcanista | Leitor de Sonhos | -5 PV, +5 foco, -2 esquiva | Testemunho |
| Arcanista | Escriba da Luz | +5 PV, -5 foco, +1 DEF, -2 esquiva | Purificação |
| Errante | Caçador de Precisão | -6 PV, +1 ATK, +1 alcance básico, -6 esquiva | Descobrir cárcere |
| Errante | Guardião dos Espinhos | +6 PV, +3 foco, -1 ATK, -1 alcance básico, -5 esquiva | Descobrir santuário |
Esquiva em pontos percentuais. Alcance das habilidades inalterado. Nomes de equipamento alternativos, arte reutilizada; não são itens adicionais nem relíquias. Valores provisórios, trocas não provam equilíbrio.
## Implementação
Legado já validado fornece elegibilidade no início; opções bloqueadas mostram requisito e não podem ser ativadas. Cartas 1–3 originais, 4–9 alternativas; teclado/setas/direcional, toque. Seleção só na criação; estatísticas iniciais atribuídas uma vez após geração. Save guarda loadoutVersion e hero.startingLoadout, valida classe/ID; não reavalia desbloqueio ao importar uma expedição em andamento. Crônicas guardam ID opcional, backups anteriores intactos; não nova chave. Equipamento alternativo mostrado no painel existente. 
## QA
900 mapas (9 configurações ×20 seeds ×5 estratos), equivalência de mapa/inimigos/itens/RNG, atributos exatos, bloqueio de combinações, persistência na descida, arquivamento e backup, ausência de reaplicação. CI e smoke específico pendentes. Não comprova balanceamento humano; sem merge/publicação. Próximo P6G.3 Contratos da Resistência.

Segundo commit: smoke Chromium com histórico controlado (testemunho), quatro cartas disponíveis e cinco bloqueadas, rejeição da tecla de configuração indisponível, seleção de Leitor de Sonhos e retomada offline sem reaplicar atributos. CI a confirmar.

Terceiro commit: CI inicial encontrou uma asserção estática do P5B.1 sobre o caminho de confirmação do controle. Preservado explicitamente o caminho original nos modos anteriores a 15, sem alterar o teste ou a proteção contra A segurado. Revalidação pendente.
