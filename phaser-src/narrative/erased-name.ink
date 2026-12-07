-> entry

=== entry ===
Entre os nomes riscados, um traço ainda pulsa. Uma voz sem rosto pergunta: o que merece sobreviver? # stage:entry
* [Restaurar a inscrição]
    -> restored
* [Investigar o vestígio]
    -> investigation
* [Apagar a inscrição]
    -> erased
* [Deixar o eco para trás]
    -> refused

=== investigation ===
Sob a raspagem há dois traços distintos: uma mão gravou o nome, outra tentou suprimi-lo. A voz hesita. Você pode preservar a inscrição, registrar o testemunho ou desfazer o vestígio. # stage:investigation
* [Restaurar a inscrição]
    -> restored
* [Registrar o testemunho]
    -> recorded
* [Apagar a inscrição]
    -> erased
* [Deixar o eco para trás]
    -> refused

=== restored ===
O traço volta a brilhar. A voz reconhece a própria existência, embora não revele seu nome. # outcome:restore
-> END

=== recorded ===
Você conserva uma cópia do testemunho. O original permanece ferido, mas a memória já não depende apenas do osso. # outcome:record
-> END

=== erased ===
A última centelha se dissolve. Resta uma superfície lisa, e uma ausência que a pedra parece recordar. # outcome:erase
-> END

=== refused ===
Você se afasta. A inscrição permanece como estava. # outcome:skip
-> END
