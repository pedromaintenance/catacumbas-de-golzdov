VAR memory = 0
-> entry

=== entry ===
Uma voz atravessa as grades de osso. Não há corpo visível. A inscrição de custódia exige que alguém responda pelo nome que nela falta. # stage:entry
{ memory == 1: A voz reconhece um gesto anterior de preservação. }
{ memory == 2: A voz hesita diante de quem já fez desaparecer um vestígio. }
{ memory == 0: A voz ainda não sabe o que você fará com sua história. }
* [Romper o selo]
    -> end_release
* [Examinar a inscrição]
    -> inquiry
* [Interrogar o eco]
    -> end_question
* [Recusar e seguir]
    -> end_skip

=== inquiry ===
A voz distingue o nome de nascimento do título imposto pelo carcereiro. Não pede um novo senhor: pede que sua palavra possa atravessar as grades. # stage:inquiry
* [Romper o selo]
    -> end_release
* [Copiar o testemunho]
    -> end_testify
* [Interrogar o eco]
    -> end_question
* [Recusar e seguir]
    -> end_skip

=== end_release ===
O eco atravessa as grades. Pela primeira vez, sua voz não pede licença. # outcome:release
-> END

=== end_question ===
A voz entrega um fragmento de memória. O selo permanece intacto. # outcome:question
-> END

=== end_testify ===
Você registra as palavras sem reivindicar autoridade sobre quem as pronunciou. # outcome:testify
-> END

=== end_skip ===
Você se afasta. O vestígio permanece como estava. # outcome:skip
-> END
