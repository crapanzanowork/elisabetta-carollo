#!/bin/zsh
# Trasforma il video di Higgsfield nei fotogrammi della scena a scorrimento.
# Uso:  ./media/prepara.sh orizzontale.mp4 [verticale.mp4]
# Scrive media/fotogrammi/0001.jpg… (e fotogrammi-verticali/ per il telefono)
# e aggiorna da solo il numero in js/contenuti.js.
set -e
A="${1:A}"; B="${2:+${2:A}}"  # percorsi assoluti prima di cambiare cartella
cd "${0:A:h}"
[[ -f "$A" ]] || { echo "Uso: ./media/prepara.sh orizzontale.mp4 [verticale.mp4]"; exit 1; }

estrai() { # $1 video, $2 cartella, $3 larghezza
  mkdir -p "$2"
  # tutti i 25 fotogrammi al secondo del video (la pagina sfuma anche tra uno e l'altro);
  # il nero più scuro diventa #0E0908 (--notte) e nell'ultimo secondo l'immagine sfuma tutta in quel colore,
  # così la fine si unisce alla sezione di Hyde senza stacco
  ffmpeg -loglevel error -y -i "$1" -vf "fps=25,scale=$3:-2,lutrgb=r='14+val*241/255':g='9+val*246/255':b='8+val*247/255',fade=t=out:st=3.9:d=1.2:color=0x0E0908" -q:v 6 "$2/%04d.jpg"
  ls "$2"/[0-9][0-9][0-9][0-9].jpg | wc -l | tr -d ' '
}

N=$(estrai "$A" fotogrammi 1600)
sed -i '' -E "s/fotogrammi: [0-9]+/fotogrammi: $N/" ../js/contenuti.js
echo "Orizzontale: $N fotogrammi"

if [[ -n "$B" && -f "$B" ]]; then
  V=$(estrai "$B" fotogrammi-verticali 900)
  sed -i '' -E "s/fotogrammiVerticali: [0-9]+/fotogrammiVerticali: $V/" ../js/contenuti.js
  echo "Verticale: $V fotogrammi"
fi
du -sh fotogrammi fotogrammi-verticali 2>/dev/null || true
