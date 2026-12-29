# dati/scrittoio.json

Le poesie, i racconti e i pensieri dello scrittoio. Li scrive Elisabetta dall'area privata `/scrivania/`, che salva questo file direttamente su GitHub (ramo main).

La versione buona è quella del repository online, non questa copia: prima di lavorare sul sito scaricala (`git pull`) e non sovrascriverla con una copia vecchia.

Campi di ogni testo: `id`, `tipo` (poesia, racconto, pensiero), `titolo`, `testo`, `perche` (la nota «Da dove nasce»; sotto le poesie si chiama «Dietro i versi» e ha un suo spazio; facoltativa), `epoca` (solo per i pensieri: la versione scritta come nel 1886, facoltativa), `pubblicato` (false = bozza, il sito non la mostra), `esempio` (testi di prova, si possono eliminare). Ogni campo di testo ha `it` e, se c'è, `en`.

La chiave per scrivere su GitHub sta cifrata in `scrivania/chiave.json`; si prepara con `strumenti/cifra-chiave.mjs` (che resta fuori dal repository).
