/* La scrivania: Elisabetta cambia il suo sito e salva i file nel repository (dati/scrittoio.json, dati/lavoro.json, img/rivista/).
   La chiave GitHub sta cifrata in chiave.json: si apre solo con la sua parola d'ordine (la crea strumenti/cifra-chiave.mjs). */
{
const API = 'https://api.github.com/repos/crapanzanowork/elisabetta-carollo/contents/';
const $ = s => document.querySelector(s);
const TIPI = { poesia: 'Poesia', racconto: 'Racconto', pensiero: 'Pensiero' };
const F = { s: { path: 'dati/scrittoio.json' }, l: { path: 'dati/lavoro.json' } };
let token = null, testi = [], aperto = null, sporco = false, sez = null, voci = [];
const anteprime = {}; // pagine appena caricate: il sito le pubblica dopo un paio di minuti, intanto si vede la copia locale

const b64 = {
  byte: s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)),
  testo: s => new TextDecoder().decode(b64.byte(s)),
  bytes: b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) },
  di: str => b64.bytes(new TextEncoder().encode(str))
};
const mostra = id => {
  ['porta', 'elenco', 'foglio', 'sezione'].forEach(x => $('#' + x).hidden = x !== id);
  $('#esci').hidden = $('#menu').hidden = id === 'porta';
  const qui = id === 'sezione' ? sez : 'scrittoio';
  document.querySelectorAll('[data-vai]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vai === qui));
  scrollTo(0, 0);
};
const di = (el, msg) => { $(el).textContent = msg };
const crea = (tag, { dataset, ...prop } = {}, ...figli) => { const e = Object.assign(document.createElement(tag), prop); Object.assign(e.dataset, dataset); e.append(...figli); return e };

async function apriChiave(parola) {
  const r = await fetch('chiave.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('manca');
  const k = await r.json(), c = crypto.subtle;
  const base = await c.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveKey']);
  const aes = await c.deriveKey({ name: 'PBKDF2', salt: b64.byte(k.sale), iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  try { return new TextDecoder().decode(await c.decrypt({ name: 'AES-GCM', iv: b64.byte(k.iv) }, aes, b64.byte(k.dati))) }
  catch { throw new Error('parola') }
}

async function gh(metodo, path, corpo) {
  let r;
  try {
    r = await fetch(API + path + (metodo === 'GET' ? '?ref=main' : ''), { method: metodo, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, body: corpo && JSON.stringify(corpo) });
  } catch { throw new Error('rete') }
  if (r.status === 401 || r.status === 403 || r.status === 404) { esci(); di('#avviso-porta', 'La chiave della scrivania non funziona più. Scrivi a Mattia.'); throw new Error('chiave') }
  if (r.status === 409 || r.status === 422) throw new Error('conflitto');
  if (!r.ok) throw new Error('rete');
  return r.json();
}
async function leggi(f) { const j = await gh('GET', f.path); f.sha = j.sha; f.dati = JSON.parse(b64.testo(j.content)); if (f === F.s) testi = f.dati }
// cambia() rifà la modifica sull'ultima versione se nel frattempo il file è cambiato (es. salvato da un altro dispositivo)
async function cambia(f, fn, messaggio) {
  const manda = () => gh('PUT', f.path, { message: messaggio, branch: 'main', sha: f.sha, content: b64.di(JSON.stringify(fn(f.dati), null, 2) + '\n') });
  let j;
  try { j = await manda() } catch (e) { if (e.message !== 'conflitto') throw e; await leggi(f); j = await manda() }
  f.dati = fn(f.dati); f.sha = j.content.sha; if (f === F.s) testi = f.dati;
}
const errore = e => e.message === 'rete' ? 'Non riesco a salvare: controlla la connessione e riprova. Il testo resta qui.'
  : e.message === 'chiave' ? '' : 'Qualcosa non è andato: riprova tra poco. Se succede ancora, scrivi a Mattia.';
const sposta = (segno, nome, fermo, fai) => {
  const b = crea('button', { type: 'button', className: 'sposta', textContent: segno, disabled: fermo, title: nome, onclick: fai });
  b.setAttribute('aria-label', nome); return b;
};

/* ───── Lo scrittoio: poesie, racconti, pensieri ───── */
function elenco(msg = '') {
  mostra('elenco'); di('#avviso-elenco', msg);
  $('#testi').replaceChildren(...testi.map((x, i) => {
    const apri = crea('button', { type: 'button', className: 'apri', onclick: () => foglio(x.id) },
      crea('span', { className: 'etichetta', textContent: TIPI[x.tipo] || x.tipo }), crea('b', { textContent: x.titolo.it }),
      crea('span', { className: 'condizione', textContent: x.pubblicato === false ? 'Bozza: la vedi solo tu' : x.esempio ? 'Testo d’esempio: puoi eliminarlo' : 'Sul sito' }));
    const ordina = d => async () => {
      di('#avviso-elenco', 'Salvo l’ordine…');
      try {
        await cambia(F.s, a => { const n = [...a], i = n.findIndex(y => y.id === x.id), j = i + d; if (i < 0 || j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n }, 'Scrittoio: nuovo ordine');
        elenco('Ordine salvato. Sul sito cambia tra un paio di minuti.');
      } catch (e) { di('#avviso-elenco', errore(e)) }
    };
    return crea('li', { className: 'foglietto scheda' }, apri, sposta('↑', 'Sposta su', i === 0, ordina(-1)), sposta('↓', 'Sposta giù', i === testi.length - 1, ordina(1)));
  }));
}

function foglio(id) {
  const x = testi.find(y => y.id === id);
  aperto = x ? id : null; sporco = false;
  $('#tipo').value = x?.tipo || 'poesia'; $('#titolo').value = x?.titolo.it || ''; $('#testo').value = x?.testo.it || '';
  $('#perche').value = x?.perche?.it || ''; $('#epoca').value = x?.epoca?.it || '';
  ['titolo', 'testo', 'perche', 'epoca'].forEach(k => $('#' + k + '-en').value = x?.[k]?.en || ''); $('#pubblicato').checked = x ? x.pubblicato !== false : true;
  $('#elimina').hidden = !x; etichetta(); perTipo(); di('#avviso-foglio', ''); mostra('foglio');
}
// i campi cambiano con il tipo: sotto le poesie la nota è «Dietro i versi», solo i pensieri hanno la versione d'epoca
const perTipo = () => { const t = $('#tipo').value, poesia = t === 'poesia';
  $('#nome-perche').textContent = $('#nome-perche-en').textContent = poesia ? 'Dietro i versi' : 'Da dove nasce';
  $('#spiega-perche').textContent = poesia ? 'Facoltativo: cosa racconta la poesia, da dove arriva. Sul sito ha un suo spazio sotto i versi.' : 'Facoltativo: compare in fondo al testo, come una nota.';
  $('#perche').rows = poesia ? 8 : 3; $('#campo-epoca').hidden = $('#campo-epoca-en').hidden = t !== 'pensiero' };
$('#tipo').addEventListener('change', perTipo);
const etichetta = () => { $('#salva').textContent = $('#pubblicato').checked ? 'Salva e pubblica' : 'Salva come bozza' };
// ogni testo ha la sua versione inglese, facoltativa: se manca, chi legge in inglese vede l'italiano
const bi = (it, en) => en ? { it, en } : { it };
const en = id => $('#' + id + '-en').value;
const nuovoId = t => {
  const base = t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'testo';
  let id = base, n = 2; while (testi.some(x => x.id === id)) id = `${base}-${n++}`; return id;
};

$('#modulo').onsubmit = async e => {
  e.preventDefault();
  const vecchio = testi.find(x => x.id === aperto), titolo = $('#titolo').value.trim(), testo = $('#testo').value.replace(/\s+$/, ''), perche = $('#perche').value.trim(), epoca = $('#tipo').value === 'pensiero' ? $('#epoca').value.replace(/\s+$/, '') : '';
  const x = { ...(vecchio || {}), id: vecchio?.id || nuovoId(titolo), tipo: $('#tipo').value, titolo: bi(titolo, en('titolo').trim()), testo: bi(testo, en('testo').replace(/\s+$/, '')), pubblicato: $('#pubblicato').checked };
  if (perche) x.perche = bi(perche, en('perche').trim()); else delete x.perche;
  if (epoca) x.epoca = bi(epoca, en('epoca').replace(/\s+$/, '')); else delete x.epoca;
  if (vecchio && (vecchio.titolo.it !== titolo || vecchio.testo.it !== testo)) delete x.esempio;
  $('#salva').disabled = true; di('#avviso-foglio', 'Salvo…');
  try {
    await cambia(F.s, a => a.some(y => y.id === x.id) ? a.map(y => y.id === x.id ? x : y) : [x, ...a], `Scrittoio: ${titolo}`);
    sporco = false;
    elenco(x.pubblicato ? `«${titolo}» è salvato. Sul sito lo vedi tra un paio di minuti.` : `«${titolo}» è salvato come bozza.`);
  } catch (e) { di('#avviso-foglio', errore(e)) }
  $('#salva').disabled = false;
};
$('#elimina').onclick = async () => {
  const x = testi.find(y => y.id === aperto); if (!x || !confirm(`Eliminare «${x.titolo.it}»? Dal sito sparisce.`)) return;
  di('#avviso-foglio', 'Elimino…');
  try { await cambia(F.s, a => a.filter(y => y.id !== x.id), `Scrittoio: tolto ${x.titolo.it}`); sporco = false; elenco(`«${x.titolo.it}» è eliminato.`) }
  catch (e) { di('#avviso-foglio', errore(e)) }
};

/* ───── Le altre parti del sito: dati/lavoro.json ─────
   campi: [chiave, nome, righe, spiegazione]. lingue: i valori sono { it, en }, l'inglese lo scrive lei (i link restano come sono). */
const SEZ = {
  primaDopo: { nome: 'Prima e dopo', voce: 'Confronto', nuovo: 'Aggiungi un confronto', lingue: true,
    spiega: 'I confronti tra la bozza di partenza e la tua versione, nella parte della Dottoressa Jekyll. Sul sito compaiono in quest’ordine.',
    lista: d => d.primaDopo.coppie, metti: (d, v) => ({ ...d, primaDopo: { ...d.primaDopo, coppie: v } }),
    sopra: [['primaDopo.link', 'Link alla pagina dove si vedono i testi', 'url']],
    campi: [['titolo', 'Frase di apertura', 1], ['prima', 'Prima', 4, 'La bozza di partenza'], ['dopo', 'Dopo', 4, 'La tua versione'], ['perche', 'Perché l’ho cambiato', 4]] },
  lavori: { nome: 'Lavori', voce: 'Lavoro', nuovo: 'Aggiungi un lavoro', lingue: true,
    spiega: 'Le schede «Dove ho scritto» nella parte della Dottoressa Jekyll.',
    lista: d => d.lavori, metti: (d, v) => ({ ...d, lavori: v }),
    campi: [['titolo', 'Titolo', 1], ['dove', 'Con chi o dove', 1], ['cosa', 'Cosa ho fatto', 5], ['nota', 'Nota', 2, 'Facoltativa: compare in piccolo sotto la scheda.'],
      ['link', 'Articoli da linkare', 3, 'Facoltativi: uno per riga, il titolo e poi l’indirizzo, separati da |. Esempio: Il mio articolo | https://…']] },
  servizi: { nome: 'Servizi', voce: 'Servizio', nuovo: 'Aggiungi un servizio', lingue: true,
    spiega: 'Cosa offri, nella parte della Dottoressa Jekyll.',
    lista: d => d.servizi, metti: (d, v) => ({ ...d, servizi: v }),
    campi: [['titolo', 'Titolo', 1], ['testo', 'Testo', 3]] },
  percorso: { nome: 'Percorso', voce: 'Tappa', nuovo: 'Aggiungi una tappa', lingue: true,
    spiega: 'Le tappe del tuo percorso, dalla prima all’ultima.',
    lista: d => d.percorso, metti: (d, v) => ({ ...d, percorso: v }),
    campi: [['anno', 'Anno o etichetta', 1, 'Per esempio 2026, Laurea, Oggi.'], ['titolo', 'Titolo', 1], ['dove', 'Sotto, in piccolo', 2]] },
  rivista: { nome: 'Magazine', voce: 'Pagina', nuovo: '',
    spiega: 'Le pagine di Forme di Futuro da sfogliare sul sito, dopo la copertina. Carica le foto o gli screenshot delle pagine: la scrivania le rimpicciolisce prima di salvarle.',
    lista: d => d.rivista.pagine, metti: (d, v) => ({ ...d, rivista: { ...d.rivista, pagine: v } }), sopra: [['rivista.url', 'Link al magazine online', 'url']] },
  contatti: { nome: 'Contatti', spiega: 'Dove ti scrivono e ti trovano: in fondo al sito e nella pagina della privacy.',
    sopra: [['email', 'Email', 'email'], ['linkedin', 'Profilo LinkedIn', 'url'], ['instagram', 'Profilo Instagram', 'url']] }
};
const prendi = (d, k) => k.split('.').reduce((o, x) => o?.[x], d);
const posa = (d, k, v) => { const [a, b] = k.split('.'); return b ? { ...d, [a]: { ...d[a], [b]: v } } : { ...d, [a]: v } };
// i confronti più vecchi hanno testi semplici, senza inglese
const valore = (x, k, lingue, l = 'it') => k === 'link' ? (x.link || []).map(a => `${a.titolo} | ${a.url}`).join('\n')
  : (!lingue ? x[k] : typeof x[k] === 'string' ? (l === 'it' ? x[k] : '') : x[k]?.[l]) ?? '';

function sezione(nome, msg = '') {
  sez = nome; sporco = false; const S = SEZ[nome];
  voci = S.lista ? structuredClone(S.lista(F.l.dati)) : [];
  $('#s-titolo').textContent = S.nome; $('#s-spiega').textContent = S.spiega;
  $('#s-sopra').replaceChildren(...(S.sopra || []).map(([k, n, tipo]) => crea('label', {}, n, crea('input', { type: tipo, value: prendi(F.l.dati, k) || '', dataset: { k } }))));
  $('#s-aggiungi').hidden = !S.nuovo; $('#s-aggiungi').textContent = S.nuovo || '';
  $('#s-carica').hidden = nome !== 'rivista';
  voce(); di('#avviso-s', msg); mostra('sezione');
}
// legge i campi dal foglio dentro voci, così spostare o aggiungere non perde quello che è scritto
function raccogli() {
  const S = SEZ[sez]; if (!S.campi) return;
  document.querySelectorAll('#voci > li').forEach((li, i) => {
    const x = voci[i];
    S.campi.forEach(([k]) => {
      const v = li.querySelector(`[data-k="${k}"]`).value.trim();
      if (k === 'link') { const a = v.split('\n').map(r => r.split('|').map(s => s.trim())).filter(([t, u]) => t && /^https?:\/\//.test(u || '')).map(([titolo, url]) => ({ titolo, url })); if (a.length) x.link = a; else delete x.link; return }
      if (!v) { delete x[k]; return }
      x[k] = S.lingue ? bi(v, li.querySelector(`[data-ke="${k}"]`).value.trim()) : v;
    });
  });
}
function voce() {
  const S = SEZ[sez], n = voci.length;
  $('#voci').replaceChildren(...voci.map((x, i) => {
    const giro = d => () => { raccogli(); [voci[i], voci[i + d]] = [voci[i + d], voci[i]]; sporco = true; voce() };
    const togli = crea('button', { type: 'button', className: 'togli', textContent: 'Togli', onclick: () => { if (!confirm(`Togliere questa voce? Dal sito sparisce quando salvi.`)) return; raccogli(); voci.splice(i, 1); sporco = true; voce() } });
    const casella = (k, righe, l, dataset) => righe > 1 ? crea('textarea', { rows: righe, value: valore(x, k, S.lingue, l), dataset }) : crea('input', { value: valore(x, k, S.lingue, l), dataset });
    const corpo = sez === 'rivista'
      ? [crea('div', { className: 'pagina-m' }, crea('img', { src: anteprime[x] || '../' + x, alt: '' }), crea('span', { textContent: `Pagina ${i + 1}` }))]
      : S.campi.map(([k, nome, righe, spiega]) => crea('label', {}, nome, ...(spiega ? [crea('span', { textContent: spiega })] : []), casella(k, righe, 'it', { k })));
    if (S.lingue) corpo.push(crea('details', { className: 'inglese' }, crea('summary', { textContent: 'In inglese' }),
      crea('p', { className: 'spiega', textContent: 'Facoltativo. Se un campo resta vuoto, chi legge in inglese vede l’italiano.' }),
      ...S.campi.filter(([k]) => k !== 'link').map(([k, nome, righe]) => crea('label', {}, nome, casella(k, righe, 'en', { ke: k })))));
    return crea('li', { className: 'voce scheda' }, ...corpo,
      crea('div', { className: 'comandi' }, togli, sposta('↑', 'Sposta su', i === 0, giro(-1)), sposta('↓', 'Sposta giù', i === n - 1, giro(1))));
  }));
}
$('#s-aggiungi').onclick = () => {
  raccogli(); voci.push({}); sporco = true; voce();
  $('#voci > li:last-child').querySelector('input, textarea')?.focus();
};
// le pagine nuove del magazine: rimpicciolite a 1600 px di lato e salvate subito in img/rivista/
$('#s-file').onchange = async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  raccogli();
  try {
    for (const [i, f] of files.entries()) {
      di('#avviso-s', `Carico la pagina ${i + 1} di ${files.length}…`);
      const img = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = crea('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
      const path = `img/rivista/${Date.now()}-${i + 1}.jpg`;
      await gh('PUT', path, { message: 'Magazine: nuova pagina', branch: 'main', content: b64.bytes(new Uint8Array(await blob.arrayBuffer())) });
      anteprime[path] = URL.createObjectURL(blob); voci.push(path); voce();
    }
    await salva(`Pagine caricate e salvate. Sul sito le vedi tra un paio di minuti.`);
  } catch (err) { di('#avviso-s', err.message === 'chiave' ? '' : 'Non riesco a caricare l’immagine: controlla la connessione e riprova. Se è un file molto grande, prova con uno screenshot.') }
};
async function salva(msg) {
  raccogli(); const S = SEZ[sez];
  const sopra = [...document.querySelectorAll('#s-sopra [data-k]')].map(el => [el.dataset.k, el.value.trim()]);
  if (S.campi && voci.some(x => !x[S.campi[0][0]])) { di('#avviso-s', `Manca «${S.campi[0][1]}» in una voce: scrivilo o togli la voce.`); return }
  $('#s-salva').disabled = true; di('#avviso-s', 'Salvo…');
  try {
    await cambia(F.l, d => { let n = S.metti ? S.metti(d, voci) : d; sopra.forEach(([k, v]) => n = posa(n, k, v)); return n }, `Sito: ${S.nome}`);
    sezione(sez, msg || 'Salvato. Sul sito lo vedi tra un paio di minuti.');
  } catch (e) { di('#avviso-s', errore(e)) }
  $('#s-salva').disabled = false;
}
$('#modulo-s').onsubmit = e => { e.preventDefault(); salva() };
$('#modulo-s').oninput = () => { sporco = true };

/* ───── Entrare, uscire, cambiare parte ───── */
const tutto = () => Promise.all([leggi(F.s), leggi(F.l)]);
$('#entra').onsubmit = async e => {
  e.preventDefault(); di('#avviso-porta', 'Apro…');
  try {
    token = await apriChiave($('#parola').value);
    await tutto();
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
const lascia = msg => !sporco || confirm(msg);
$('#esci').onclick = () => { if (lascia('Hai modifiche non salvate. Esci lo stesso?')) { sporco = false; esci() } };
$('#menu').onclick = e => { const b = e.target.closest('[data-vai]'); if (!b || !lascia('Hai modifiche non salvate. Le lasci?')) return;
  sporco = false; b.dataset.vai === 'scrittoio' ? elenco() : sezione(b.dataset.vai) };
$('#nuovo').onclick = () => foglio(null);
$('#indietro').onclick = () => { if (lascia('Hai modifiche non salvate. Le lasci?')) { sporco = false; elenco() } };
$('#modulo').oninput = () => { sporco = true; etichetta() };
addEventListener('beforeunload', e => { if (sporco) e.preventDefault() });

token = localStorage.getItem('scrivania') || sessionStorage.getItem('scrivania');
if (token) tutto().then(() => elenco(), e => { if (e.message !== 'chiave') { mostra('porta'); di('#avviso-porta', 'Non riesco a collegarmi: controlla la connessione e riprova.') } });
}
