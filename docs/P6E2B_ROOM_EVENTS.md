# P6E.2b — Os Ecos dos Mortos
Base #69, CI aprovado. Experimento opcional na nova expedição com `?authored=3`; mantém `?authored=1/2` e saves antigos. Cinco eventos em salas correspondentes, a Câmara dos Ecos Sepultados permanece puramente arquitetônica. Interagir (3 / botão / controle) dentro da sala depois de afastar ameaças; coleta, altar e escada têm precedência. Duas escolhas e recusa; no máximo um evento resolvido por estrato, incluindo recusa. Não consome RNG, não avança turno nem cria encontros; escolha explícita com custos e ganhos exibidos, sem morte por custo, PV/foco limitados. Reutiliza modal de itens, sem dependências novas, sem alterar clássico ou publicar.
| Evento | Escolha A | Escolha B |
| --- | --- | --- |
| O Nome Riscado | 4 foco → 12 âmbar | 8 âmbar → até 6 foco |
| O Prisioneiro sem Sombra | 8 âmbar → 1 poção | 3 foco → 9 âmbar |
| A Oferenda da Raiz | 10 âmbar → até 14 PV | 1 poção → até 6 foco e 6 PV |
| O Juramento Partido | 5 PV → 15 âmbar | 5 foco → 1 poção |
| A Memória da Medula | 6 PV → até 8 foco | 4 foco → 12 âmbar |
A terceira escolha encerra sem custo/ganho. Juramento é troca ritual, não duelo efetivo; prisioneiro é eco sem corpo, não NPC persistente. Valores e narrativa são provisórios. Histórico por estrato e pendência opcionais validados em save e backup, não modificam as Crônicas globais. InkJS e efeitos de facções/Dívida ficam em P6F; sem instalar biblioteca para cinco trocas declarativas. QA: 45 combinações classe/evento/escolha, custos, ameaças, duplicação, turno, RNG, cap, backup e descida. Smoke Chromium existente; teste específico de UI/offline e homologação física/balanceamento ainda necessários antes da adoção. Não promover automaticamente.
