# Video a scorrimento con Higgsfield

In home, tra il lato di Jekyll (il lavoro) e quello di Hyde (lo scrittoio), c'è la scena **«La pozione»**: scorrendo, una goccia bordeaux cade sulla carta, si allarga e spegne la luce fino al quasi nero della sezione di Hyde.

Dal 13/12/2026 la scena usa i fotogrammi del video vero (130 orizzontali, 130 verticali per il telefono, che finiscono sfumando nel nero della notte), scaricati solo quando chi legge si avvicina alla scena. Se mancano, la disegna il codice (WebGL).

Gli originali (immagini scelte, video MP4, fotogramma finale verticale ritagliato da quello orizzontale) stanno fuori dal sito, in `_Lavori in corso/Portfolio copywriter - Higgsfield`.

Le prossime immagini si fanno con Nano Banana su Gemini, non con i crediti di Higgsfield: Higgsfield serve per i video.

## Cosa generare (metodo già provato con la bistecca)

1. **Immagine iniziale** (gpt_image_2_6, 16:9, circa 2 crediti)
   > Extreme macro photograph of an antique fountain pen nib seen from the side, hovering just above a sheet of warm cream laid paper (#F3ECE1) on an old wooden writing desk. A single round drop of deep bordeaux ink (#6E1423), almost like wine, hangs from the tip of the nib. Warm candle light from the left, Victorian study atmosphere, shallow depth of field, lots of empty paper, no text.

2. **Immagine finale** (stessa immagine come riferimento, circa 2 crediti)
   > Same paper seen from above, now completely swallowed by dark bordeaux ink that fades into near-black (#0E0908): the frame is almost entirely black-brown, with faint wine-red organic swirls only near the centre. No pen, no paper visible, no text.

3. **Video** (MAGI-2, 5 s, 1080p, immagine iniziale e finale, circa 12,5 crediti)
   > The bordeaux ink drop falls from the nib onto the paper in slow motion, splashes softly and blooms outward in organic tendrils like wine in water, darkening as it spreads, until the whole frame sinks into near-black. The candle light fades with it. Locked-off camera, no camera movement.

4. **Versione verticale 9:16** per il telefono: stessi tre passaggi in formato verticale (facoltativa, altri ~16 crediti).

Totale: circa 16,5 crediti per l'orizzontale, 33 con il verticale.
L'ultimo fotogramma deve essere quasi nero (#0E0908), così si unisce alla sezione di Hyde senza stacchi.

## Come metterlo nel sito

```
./media/prepara.sh goccia-16x9.mp4 goccia-9x16.mp4
```

Lo script crea `media/fotogrammi/` (e `fotogrammi-verticali/`) e aggiorna da solo i numeri in `js/contenuti.js`. Per tornare all'animazione disegnata basta rimettere `fotogrammi: 0`.

Peso: 5 s a 20 fotogrammi al secondo sono 100 immagini, circa 6–10 MB. La pagina carica prima un fotogramma ogni sei, poi gli altri.
