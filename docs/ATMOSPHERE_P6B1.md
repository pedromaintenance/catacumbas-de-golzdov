# P6B.1 — As Sombras da Carcaça

A renderização prévia usa uma textura Canvas 2D dentro do Phaser, sem normal maps separados. Por isso, a iluminação atmosférica consiste em duas camadas:

1. Passagem Canvas 2D, apenas sobre terreno no recorte exato da interseção seen/visible. A penumbra e os gradientes radiais são desenhados antes de inimigos, itens, barras, marcadores, rota e herói. Células ocultas não são iluminadas; nenhuma fonte oculta é usada. A luz tem caráter visual e não simula propagação física/oclusão dentro de todo o campo visível.
2. Vinheta nativa do Phaser 4.2.1, `camera.filters.internal.addVignette(.5,.5,1,.12,0x000000)`, apenas WebGL. O filtro escurece levemente bordas; Canvas e indisponibilidade da API usam apenas a primeira camada. Não usamos PointLight sem máscara, pois poderia clarear células ocultas. [Fonte da API](https://github.com/phaserjs/phaser/blob/v4.2.1/src/filters/Vignette.js).

| Estrato | Temperatura visual |
|---|---|
| Costelas do Silêncio | Âmbar e osso |
| Medula Fraturada | Azul frio |
| Veias Petrificadas | Carmesim |
| Salão das Vértebras | Ouro envelhecido |
| O Nome Sepultado | Violeta e sangue |

Luz do personagem diferenciada por classe: Vigia quente, Arcanista ciano e Errante verde pálido; altar ativo, escada e itens de foco/relíquia visíveis emitem gradientes estáticos. Máximo 8 fontes de itens mais 3 centrais. Sem novos pacotes npm, assets, CDN, normal maps, flicker ou trabalho de gradiente por frame. Recalculada no draw existente, não avança turnos nem altera RNG, FOV ou save.

Diagnóstico: `?lighting=0` desativa ambas as camadas; `?renderer=canvas` força renderizador Canvas para verificar fallback. Não persistem configuração nem alteram a campanha clássica. Vinheta reduz luminosidade das bordas de todo o viewport; homologação visual física ainda necessária, incluindo contraste e performance móvel.
