VAR memory = 0
-> entry

=== entry ===
Uma lembrança fossilizada pulsa na medula. A inscrição 夢 projeta possibilidades que ainda não se tornaram realidade. # stage:entry
{ memory == 1: A lembrança acolhe os vestígios que você decidiu conservar. }
{ memory == 2: Uma lacuna repete o silêncio deixado por um vestígio apagado. }
{ memory == 0: A lembrança ainda não encontrou outro testemunho com que dialogar. }
* [Absorver a lembrança]
    -> end_absorb
* [Examinar a inscrição]
    -> inquiry
* [Destilar o fragmento]
    -> end_distill
* [Recusar e seguir]
    -> end_skip

=== inquiry ===
A memória não oferece uma profecia inevitável. Entre seus fragmentos há futuros imaginados e versões que jamais chegaram a existir. # stage:inquiry
* [Absorver a lembrança]
    -> end_absorb
* [Preservar a possibilidade]
    -> end_preserve
* [Destilar o fragmento]
    -> end_distill
* [Recusar e seguir]
    -> end_skip

=== end_absorb ===
A visão atravessa seu corpo. O possível cobra seu preço. # outcome:absorb
-> END

=== end_distill ===
A lembrança se condensa em âmbar. Parte de sua forma se perde. # outcome:distill
-> END

=== end_preserve ===
Você registra a visão sem confundi-la com um destino obrigatório. # outcome:preserve
-> END

=== end_skip ===
Você se afasta. O vestígio permanece como estava. # outcome:skip
-> END
