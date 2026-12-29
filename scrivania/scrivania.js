/* La scrivania: Elisabetta scrive i suoi testi e li salva nel repository del sito (dati/scrittoio.json).
   La chiave GitHub sta cifrata in chiave.json: si apre solo con la sua parola d'ordine (la crea strumenti/cifra-chiave.mjs). */
{
const API = 'https://api.github.com/repos/crapanzanowork/elisabetta-carollo/contents/dati/scrittoio.json';
const $ = s => document.querySelector(s);
const TIPI = { poesia: 'Poesia', racconto: 'Racconto', pensiero: 'Pensiero' };
let token = null, testi = [], sha = null, aperto = null, sporco = false;

const b64 = {
  byte: s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)),
  testo: s => new TextDecoder().decode(b64.byte(s)),
  di: str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) }
};
const mostra = id => { ['porta', 'elenco', 'foglio'].forEach(x => $('#' + x).hidden = x !== id); $('#esci').hidden = id === 'porta'; scrollTo(0, 0) };
const di = (el, msg) => { $(el).textContent = msg };

async function apriChiave(parola) {
  const r = await fetch('chiave.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('manca');
  const k = await r.json(), c = crypto.subtle;
  const base = await c.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveKey']);
  const aes = await c.deriveKey({ name: 'PBKDF2', salt: b64.byte(k.sale), iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  try { return new TextDecoder().decode(await c.decrypt({ name: 'AES-GCM', iv: b64.byte(k.iv) }, aes, b64.byte(k.dati))) }
  catch { throw new Error('parola') }
}

async function gh(metodo, corpo) {
  let r;
  try {
    r = await fetch(API + (metodo === 'GET' ? '?ref=main' : ''), { method: metodo, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, body: corpo && JSON.stringify(corpo) });
  } catch { throw new Error('rete') }
  if (r.status === 401 || r.status === 403 || r.status === 404) { esci(); di('#avviso-porta', 'La chiave della scrivania non funziona più. Scrivi a Mattia.'); throw new Error('chiave') }
  if (r.status === 409 || r.status === 422) throw new Error('conflitto');
  if (!r.ok) throw new Error('rete');
  return r.json();
}
async function leggi() { const j = await gh('GET'); sha = j.sha; testi = JSON.parse(b64.testo(j.content)) }
// cambia() rifà la modifica sull'ultima versione se nel frattempo il file è cambiato (es. salvato da un altro dispositivo)
async function cambia(fn, messaggio) {
  const manda = () => gh('PUT', { message: messaggio, branch: 'main', sha, content: b64.di(JSON.stringify(fn(testi), null, 2) + '\n') });
  let j;
  try { j = await manda() } catch (e) { if (e.message !== 'conflitto') throw e; await leggi(); j = await manda() }
  testi = fn(testi); sha = j.content.sha;
}
const errore = e => e.message === 'rete' ? 'Non riesco a salvare: controlla la connessione e riprova. Il testo resta qui.'
  : e.message === 'chiave' ? '' : 'Qualcosa non è andato: riprova tra poco. Se succede ancora, scrivi a Mattia.';

function elenco(msg = '') {
  mostra('elenco'); di('#avviso-elenco', msg);
  $('#testi').replaceChildren(...testi.map((x, i) => {
    const li = document.createElement('li'), apri = document.createElement('button');
    li.className = 'foglietto scheda'; apri.type = 'button'; apri.className = 'apri';
    const parti = [['span', 'etichetta', TIPI[x.tipo] || x.tipo], ['b', '', x.titolo.it],
      ['span', 'condizione', x.pubblicato === false ? 'Bozza: la vedi solo tu' : x.esempio ? 'Testo d’esempio: puoi eliminarlo' : 'Sul sito']];
    apri.append(...parti.map(([t, c, s]) => { const e = document.createElement(t); e.className = c; e.textContent = s; return e }));
    apri.onclick = () => foglio(x.id);
    li.append(apri, sposta('↑', 'Sposta su', x.id, -1, i === 0), sposta('↓', 'Sposta giù', x.id, 1, i === testi.length - 1));
    return li;
  }));
}
function sposta(segno, nome, id, d, fermo) {
  const b = document.createElement('button');
  Object.assign(b, { type: 'button', className: 'sposta', textContent: segno, disabled: fermo, title: nome });
  b.setAttribute('aria-label', nome);
  b.onclick = async () => {
    di('#avviso-elenco', 'Salvo l’ordine…');
    try {
      await cambia(a => { const n = [...a], i = n.findIndex(x => x.id === id), j = i + d; if (i < 0 || j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n }, 'Scrittoio: nuovo ordine');
      elenco('Ordine salvato. Sul sito cambia tra un paio di minuti.');
    } catch (e) { di('#avviso-elenco', errore(e)) }
  };
  return b;
}

function foglio(id) {
  const x = testi.find(y => y.id === id);
  aperto = x ? id : null; sporco = false;
  $('#tipo').value = x?.tipo || 'poesia'; $('#titolo').value = x?.titolo.it || ''; $('#testo').value = x?.testo.it || '';
  $('#perche').value = x?.perche?.it || ''; $('#epoca').value = x?.epoca?.it || ''; $('#pubblicato').checked = x ? x.pubblicato !== false : true;
  $('#elimina').hidden = !x; etichetta(); perTipo(); di('#avviso-foglio', ''); mostra('foglio');
}
// i campi cambiano con il tipo: sotto le poesie la nota è «Dietro i versi», solo i pensieri hanno la versione d'epoca
const perTipo = () => { const t = $('#tipo').value, poesia = t === 'poesia';
  $('#nome-perche').textContent = poesia ? 'Dietro i versi' : 'Da dove nasce';
  $('#spiega-perche').textContent = poesia ? 'Facoltativo: cosa racconta la poesia, da dove arriva. Sul sito ha un suo spazio sotto i versi.' : 'Facoltativo: compare in fondo al testo, come una nota.';
  $('#perche').rows = poesia ? 8 : 3; $('#campo-epoca').hidden = t !== 'pensiero' };
$('#tipo').addEventListener('change', perTipo);
const etichetta = () => { $('#salva').textContent = $('#pubblicato').checked ? 'Salva e pubblica' : 'Salva come bozza' };
// l'inglese di un campo resta solo se l'italiano non è cambiato
const campo = (v, prima) => prima && prima.it === v && prima.en ? { it: v, en: prima.en } : { it: v };
const nuovoId = t => {
  const base = t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'testo';
  let id = base, n = 2; while (testi.some(x => x.id === id)) id = `${base}-${n++}`; return id;
};

$('#entra').onsubmit = async e => {
  e.preventDefault(); di('#avviso-porta', 'Apro…');
  try {
    token = await apriChiave($('#parola').value);
    await leggi();
    ($('#ricorda').checked ? localStorage : sessionStorage).setItem('scrivania', token);
    $('#parola').value = ''; elenco();
  } catch (e) {
    token = null;
    if (e.message === 'parola') di('#avviso-porta', 'Parola d’ordine sbagliata.');
    else if (e.message === 'manca') di('#avviso-porta', 'La scrivania non è ancora pronta: Mattia deve darti la parola d’ordine.');
    else if (e.message !== 'chiave') di('#avviso-porta', 'Non riesco a collegarmi: controlla la connessione e riprova.');
  }
};
function esci() { token = null; localStorage.removeItem('scrivania'); sessionStorage.removeItem('scrivania'); mostra('porta') }
$('#esci').onclick = () => { if (!sporco || confirm('Hai modifiche non salvate. Esci lo stesso?')) { sporco = false; esci() } };
$('#nuovo').onclick = () => foglio(null);
$('#indietro').onclick = () => { if (!sporco || confirm('Hai modifiche non salvate. Le lasci?')) { sporco = false; elenco() } };
$('#modulo').oninput = () => { sporco = true; etichetta() };
addEventListener('beforeunload', e => { if (sporco) e.preventDefault() });

$('#modulo').onsubmit = async e => {
  e.preventDefault();
  const vecchio = testi.find(x => x.id === aperto), titolo = $('#titolo').value.trim(), testo = $('#testo').value.replace(/\s+$/, ''), perche = $('#perche').value.trim(), epoca = $('#tipo').value === 'pensiero' ? $('#epoca').value.replace(/\s+$/, '') : '';
  const x = { ...(vecchio || {}), id: vecchio?.id || nuovoId(titolo), tipo: $('#tipo').value, titolo: campo(titolo, vecchio?.titolo), testo: campo(testo, vecchio?.testo), pubblicato: $('#pubblicato').checked };
  if (perche) x.perche = campo(perche, vecchio?.perche); else delete x.perche;
  if (epoca) x.epoca = campo(epoca, vecchio?.epoca); else delete x.epoca;
  if (vecchio && (vecchio.titolo.it !== titolo || vecchio.testo.it !== testo)) delete x.esempio;
  $('#salva').disabled = true; di('#avviso-foglio', 'Salvo…');
  try {
    await cambia(a => a.some(y => y.id === x.id) ? a.map(y => y.id === x.id ? x : y) : [x, ...a], `Scrittoio: ${titolo}`);
    sporco = false;
    elenco(x.pubblicato ? `«${titolo}» è salvato. Sul sito lo vedi tra un paio di minuti.` : `«${titolo}» è salvato come bozza.`);
  } catch (e) { di('#avviso-foglio', errore(e)) }
  $('#salva').disabled = false;
};
$('#elimina').onclick = async () => {
  const x = testi.find(y => y.id === aperto); if (!x || !confirm(`Eliminare «${x.titolo.it}»? Dal sito sparisce.`)) return;
  di('#avviso-foglio', 'Elimino…');
  try { await cambia(a => a.filter(y => y.id !== x.id), `Scrittoio: tolto ${x.titolo.it}`); sporco = false; elenco(`«${x.titolo.it}» è eliminato.`) }
  catch (e) { di('#avviso-foglio', errore(e)) }
};

token = localStorage.getItem('scrivania') || sessionStorage.getItem('scrivania');
if (token) leggi().then(() => elenco(), e => { if (e.message !== 'chiave') { mostra('porta'); di('#avviso-porta', 'Non riesco a collegarmi: controlla la connessione e riprova.') } });
}
