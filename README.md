# tools

Raccolta di strumenti web statici, pubblicati con GitHub Pages.

## Strumenti

I due strumenti qui sotto lavorano in coppia: **Parziali** segna i tempi durante la prova ed esporta un file `.md`; **Taglia la prova** usa quel file per ritagliare la registrazione in brani.

- **[Parziali della prova](parziali/)** — timer da usare durante la prova: segni l'inizio e la fine di ogni brano e alla fine esporti il file dei parziali (`.md`) con i tempi. Lo stato resta salvato nel browser (`localStorage`), così la pagina si può chiudere e riaprire senza perdere i segni.
- **[Taglia la prova in brani](taglia-prova/)** — carica una registrazione MP3 e il file dei parziali (`.md`) e taglia l'audio in brani. L'elaborazione avviene interamente nel browser, sul dispositivo: nessun file viene caricato su server.
- **[Ritaglia i brani](ritaglia-brani/)** — per le prove già divise in file: carica tutti gli MP3 della prova (uno per brano), dai a ciascuno titolo e giudizio, ritaglia inizio e fine con lo stesso editor di "Taglia la prova" e scarica i brani in uno ZIP. Ogni file nello ZIP si chiama come in lista: numero e titolo (`01 - Fraseggi.mp3`), oppure `01 - Brano.mp3` se non ha titolo. "Scarica le modifiche" crea un file `.md` (una riga per brano: file, titolo, inizio, fine, giudizio) che, ricaricato insieme agli stessi MP3, fa riprendere il lavoro. Anche qui tutto avviene nel browser.

## Gruppi

Le pagine sono una sola per strumento; il gruppo (Sweet 'n' Queer o Piccola Manovra) decide colori, font, logo, lista canzoni e il nome che finisce nei file esportati.

- **Link per gruppo**: `?gruppo=sweet-n-queer` oppure `?gruppo=piccola-manovra`. Il dispositivo ricorda l'ultimo gruppo usato; senza link e senza memoria vale Sweet 'n' Queer. Si cambia anche dal pulsante nella barra in alto.
- **Brand**: `brand/brand.js` (elenco dei gruppi e scelta) e `brand/brand.css` (colori e font per ruolo). Le pagine usano solo i ruoli (`--accento`, `--secondo`, `--evidenza`…), mai i colori di un gruppo.
- **Immagine coordinata di Piccola Manovra**: [brand/piccola-manovra/](brand/piccola-manovra/), la guida a logo, colori, caratteri e tono. È la pagina generata da `Piccola-manovra_genera-loghi.py` (cartella dell'immagine coordinata): si rigenera lì e si copia qui, non si modifica a mano.
- **Lista canzoni**: `parziali/brani-<gruppo>.md`, un titolo per riga.
- **File esportati**: Parziali scrive `Gruppo: …` nel file `.md`; Taglia la prova lo legge, lo usa come artista nei metadati MP3 e lo mette nel nome dello ZIP (`tracce-prova-<gruppo>-<data>.zip`).

## Note tecniche

Lo strumento "Taglia la prova" nasce come artefatto Claude. La versione qui pubblicata include una piccola correzione (`index.html`, script in fondo al `<body>`) che ripristina le URL blob native del browser: l'artefatto originale usava uno schema `blob-request://` valido solo dentro claude.ai, che impediva riproduzione audio e download ZIP su hosting statico.
