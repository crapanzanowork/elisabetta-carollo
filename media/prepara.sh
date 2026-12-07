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
  # 20 fotogrammi al secondo bastano per lo scorrimento e tengono leggero il sito
  ffmpeg -loglevel error -y -i "$1" -vf "fps=20,scale=$3:-2" -q:v 6 "$2/%04d.jpg"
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
