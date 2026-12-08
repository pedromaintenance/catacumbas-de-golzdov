VAR memory = 0
-> entry

=== entry ===
Um círculo de duelo guarda juramentos que perderam seus destinatários. A inscrição exige que você distinga compromisso de obediência. # stage:entry
{ memory == 1: O círculo reconhece um testemunho preservado. }
{ memory == 2: O círculo recorda que uma inscrição também pode ser destruída. }
{ memory == 0: O círculo aguarda uma palavra que possa reconhecer. }
* [Jurar pelo sangue]
    -> end_blood
* [Examinar a inscrição]
    -> inquiry
* [Jurar pela palavra]
    -> end_focus
* [Desafiar o Custódio dos Juramentos Mortos]
    -> end_challenge
* [Recusar e seguir]
    -> end_skip

=== inquiry ===
Entre as marcas do círculo, uma promessa sobrevive à autoridade que a exigiu. Você pode renovar um vínculo ou enfrentar aquele que ainda o guarda. # stage:inquiry
* [Jurar pelo sangue]
    -> end_blood
* [Registrar o juramento]
    -> end_witness
* [Jurar pela palavra]
    -> end_focus
* [Desafiar o Custódio dos Juramentos Mortos]
    -> end_challenge
* [Recusar e seguir]
    -> end_skip

=== end_blood ===
O sangue sela sua palavra. O círculo aceita a oferenda. # outcome:blood
-> END

=== end_focus ===
A palavra reverbera no osso; nenhuma voz exige que você se ajoelhe. # outcome:focus
-> END

=== end_witness ===
Você conserva o compromisso sem aceitar o título de quem o impôs. # outcome:witness
-> END

=== end_challenge ===
O Custódio aceita o desafio. O duelo começa na próxima ação. # outcome:challenge
-> END

=== end_skip ===
Você se afasta. O vestígio permanece como estava. # outcome:skip
-> END
