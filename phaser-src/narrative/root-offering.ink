VAR memory = 0
-> entry

=== entry ===
Uma inscrição 根 pulsa entre as raízes gravadas no osso. Pertencer a um lugar não é o mesmo que possuí-lo. # stage:entry
{ memory == 1: A raiz parece reconhecer a memória que você preservou. }
{ memory == 2: Há uma falha no traço, como se o osso lembrasse uma ausência. }
{ memory == 0: A raiz não conhece ainda a intenção de suas palavras. }
* [Oferecer âmbar à Raiz]
    -> end_vitality
* [Examinar a inscrição]
    -> inquiry
* [Derramar uma poção no osso]
    -> end_clarity
* [Recusar e seguir]
    -> end_skip

=== inquiry ===
Os traços antigos falam de sustentação e vínculo. O rito não exige submissão a um senhor: exige que algo seja devolvido ao fundamento. # stage:inquiry
* [Oferecer âmbar à Raiz]
    -> end_vitality
* [Honrar o fundamento]
    -> end_remember
* [Derramar uma poção no osso]
    -> end_clarity
* [Recusar e seguir]
    -> end_skip

=== end_vitality ===
O osso acolhe a oferenda; a raiz devolve vigor. # outcome:vitality
-> END

=== end_clarity ===
O líquido percorre os traços. Corpo e palavra reencontram equilíbrio. # outcome:clarity
-> END

=== end_remember ===
Você pronuncia a inscrição sem reivindicar o direito de possuir aquilo que a sustenta. # outcome:remember
-> END

=== end_skip ===
Você se afasta. O vestígio permanece como estava. # outcome:skip
-> END
