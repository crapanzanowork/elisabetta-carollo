/* Motore del sito: tema, lingua, penna, lettera, magazine, pozione a scorrimento, scrittoio, giochi.
   I testi stanno in js/contenuti.js. */
{
const S = window.SITO, D = document, R = D.documentElement;
const $ = (s, el = D) => el.querySelector(s), $$ = (s, el = D) => [...el.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mem = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dormi = ms => new Promise(r => setTimeout(r, ms));
const caso = a => a[Math.floor(Math.random() * a.length)];
const mescola = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

/* ───── Lingua ───── */
const qs = new URLSearchParams(location.search).get('lang');
let L = qs === 'en' || qs === 'it' ? qs : mem.get('lingua') || ((navigator.language || 'it').startsWith('it') ? 'it' : 'en');
const t = (k, v = {}) => (S.t[L][k] ?? S.t.it[k] ?? k).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
const tr = o => typeof o === 'string' ? o : o[L] ?? o.it;
const disegnatori = [];
function applicaLingua() {
  R.lang = L;
  $$('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $$('[data-th]').forEach(el => el.innerHTML = t(el.dataset.th)); // solo testi del proprietario, da contenuti.js
  $$('[data-ta]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.ta)); el.title = t(el.dataset.ta) });
  $$('[data-lingua]').forEach(el => el.hidden = el.dataset.lingua !== L);
  $$('[data-esempio]').forEach(el => el.hidden = !(S.scrittoio || []).some(x => x.esempio));
  const lb = $('#lingua'); if (lb) lb.textContent = L === 'it' ? 'EN' : 'IT';
  disegnatori.forEach(f => f());
}

/* ───── Tema: luce del giorno o della candela, secondo l'ora ───── */
const ora = new Date().getHours();
let tema = mem.get('tema') || (ora >= 7 && ora < 19 ? 'giorno' : 'notte');
function applicaTema() {
  if (tema === 'notte') R.dataset.tema = 'notte'; else delete R.dataset.tema;
  const b = $('#tema'); if (b) { b.dataset.ta = tema === 'notte' ? 'tema.giorno' : 'tema.notte'; b.setAttribute('aria-label', t(b.dataset.ta)); b.title = t(b.dataset.ta);
    b.innerHTML = tema === 'notte'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg>' }
  D.dispatchEvent(new Event('tema'));
}
applicaTema();

/* ───── Logo: il pennino diviso in due. A sinistra Jekyll (contorno), a destra Hyde (pieno), sotto la goccia ───── */
const PENNINO = `<svg class="pennino" viewBox="0 0 48 64" aria-hidden="true"><defs><mask id="mp"><rect width="48" height="64" fill="#fff"/><circle cx="24" cy="26" r="3.4" fill="#000"/></mask></defs><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="12" y="4" width="24" height="5" rx="1"/><path d="M12 14H36V18C36 29.6 30.4 38.3 24 50.2C17.6 38.3 12 29.6 12 18Z"/><circle cx="24" cy="26" r="3.4"/></g><path d="M24 3H35A2 2 0 0 1 37 5V8A2 2 0 0 1 35 10H24Z" fill="currentColor"/><path d="M24 13H37V18C37 30 31 39 24 52Z" fill="currentColor" mask="url(#mp)"/><circle cx="24" cy="59.5" r="4" fill="currentColor"/></svg>`;
$$('[data-logo]').forEach(el => el.innerHTML = PENNINO + `<span>${esc(S.nome)} <span class="cognome">${esc(S.cognome)}</span></span>`);
$$('[data-pennino]').forEach(el => el.innerHTML = PENNINO);
$$('[data-nome]').forEach(el => el.textContent = S.nome);
$$('[data-nomecompleto]').forEach(el => el.textContent = S.nome + ' ' + S.cognome);
function contatti() {
  $$('[data-email]').forEach(el => { el.textContent = S.email; if (el.tagName === 'A') el.href = 'mailto:' + S.email });
  $$('[data-linkedin]').forEach(el => el.href = S.linkedin);
  $$('[data-instagram]').forEach(el => el.href = S.instagram);
}

/* ───── Testata, menu, barra di lettura, comparse ───── */
const testata = $('.testata'), barra = $('.barra'), BUIO_T = '.hyde,.ceralacca,.goccia.buia';
const testataBuia = () => testata?.classList.toggle('hyde', !!D.elementFromPoint(innerWidth / 2, testata.offsetHeight + 2)?.closest(BUIO_T));
addEventListener('scroll', () => {
  testata?.classList.toggle('scesa', scrollY > 40); testataBuia();
  if (barra) barra.style.transform = `scaleX(${scrollY / Math.max(1, D.body.scrollHeight - innerHeight)})`;
}, { passive: true });
$('#menu')?.addEventListener('click', e => { const n = $('.testata nav'); const a = n.classList.toggle('aperto'); e.currentTarget.setAttribute('aria-expanded', a) });
$$('.testata nav a').forEach(a => a.addEventListener('click', () => { $('.testata nav').classList.remove('aperto'); $('#menu')?.setAttribute('aria-expanded', 'false') }));
$('#tema')?.addEventListener('click', () => { tema = tema === 'notte' ? 'giorno' : 'notte'; mem.set('tema', tema); applicaTema() });
$('#lingua')?.addEventListener('click', () => { L = L === 'it' ? 'en' : 'it'; mem.set('lingua', L); applicaLingua() });
const vede = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vista'); vede.unobserve(e.target) } }), { threshold: .12 });
const osserva = () => $$('.entra:not(.vista)').forEach(el => vede.observe(el));

/* ───── La penna con la piuma: la scia cambia spessore con la velocità, e colore nelle stanze di Hyde ───── */
const BUIO = '.hyde,.ceralacca,.porte,.goccia.buia,.lettore';
const inchiostro = () => getComputedStyle(R).getPropertyValue('--inchiostro').trim() || '#6E1423';
if (!calmo) {
  const cv = D.createElement('canvas'); cv.id = 'scia'; D.body.append(cv);
  const g = cv.getContext('2d'); let dpr = 1, punti = [], macchie = [], gira = false, chiaro = inchiostro(), buio = false;
  const colore = () => buio ? '#D1A852' : chiaro;
  const misura = () => { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr };
  misura(); addEventListener('resize', misura); D.addEventListener('tema', () => chiaro = inchiostro());
  const VITA = 650;
  let penna = null, px = 0, py = 0, inclina = 0;
  if (matchMedia('(pointer: fine)').matches) {
    R.classList.add('ha-penna');
    D.body.insertAdjacentHTML('beforeend', `<svg id="penna" viewBox="0 0 64 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M33 2C46 10 50 30 40 50C38 55 36 58 34 60H32C27 52 22 44 21 32C20 18 25 8 33 2Z" fill="var(--carta)" stroke-width="1.6"/><path d="M33 4C33 25 33 45 32 66" stroke-width="1.6"/><path d="M33 14L42 10M33 22L45 17M33 30L46 25M33 38L44 34M33 46L41 44M33 16L25 12M33 25L22 22M33 34L22 33M33 43L25 44" stroke-width=".9" opacity=".55"/></g><path d="M30 63H34.4L32.2 78Z" fill="#8E1B2C"/></svg>`);
    penna = $('#penna');
  }
  const muoviPenna = () => { if (penna) penna.style.transform = `translate(${px - 26}px,${py - 63.4}px) rotate(${32 + inclina}deg)` };
  const ciclo = now => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    punti = punti.filter(p => now - p.t < VITA); macchie = macchie.filter(m => now - m.t < 900);
    g.lineCap = 'round';
    for (let i = 1; i < punti.length; i++) {
      const a = punti[i - 1], b = punti[i]; if (b.salto) continue;
      g.strokeStyle = b.c; g.globalAlpha = Math.max(0, 1 - (now - b.t) / VITA) * .9; g.lineWidth = b.w;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    macchie.forEach(m => { g.fillStyle = m.c; g.globalAlpha = (1 - (now - m.t) / 900) * .8; m.g.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(m.x + dx, m.y + dy, r, 0, 7); g.fill() }) });
    g.globalAlpha = 1; inclina *= .9; muoviPenna();
    if (punti.length || macchie.length || Math.abs(inclina) > .1) requestAnimationFrame(ciclo); else gira = false;
  };
  const avvia = () => { if (!gira) { gira = true; requestAnimationFrame(ciclo) } };
  let ultimo = null;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    buio = !!e.target.closest?.(BUIO); penna?.classList.toggle('al-buio', buio);
    const c = colore(), evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) {
      const x = ev.clientX, y = ev.clientY, now = performance.now();
      if (ultimo) {
        const dx = x - ultimo.x, dy = y - ultimo.y, d = Math.hypot(dx, dy), dt = Math.max(1, now - ultimo.t);
        if (d < 1.5) continue;
        const v = d / dt, punta = .45 + .55 * Math.abs(Math.sin(Math.atan2(dy, dx) - Math.PI / 4));
        const w = Math.min(6, Math.max(1.1, 6 - v * 2.4)) * punta;
        punti.push({ x, y, t: now, c, w: ultimo.w ? ultimo.w + (w - ultimo.w) * .35 : w, salto: now - ultimo.t > 120 });
        inclina = Math.max(-14, Math.min(14, inclina + dx * .25));
      } else punti.push({ x, y, t: now, c, w: 2, salto: true });
      ultimo = punti[punti.length - 1];
      px = x; py = y;
    }
    if (punti.length > 90) punti.splice(0, punti.length - 90);
    penna?.classList.add('attiva'); avvia();
  }, { passive: true });
  addEventListener('pointerdown', e => {
    const n = 3 + Math.floor(Math.random() * 3);
    macchie.push({ x: e.clientX, y: e.clientY, t: performance.now(), c: colore(), g: Array.from({ length: n }, (_, i) => i ? [(Math.random() - .5) * 18, (Math.random() - .5) * 18, 1 + Math.random() * 2.2] : [0, 0, 3.6]) });
    if (penna) { penna.animate([{ scale: 1 }, { scale: .86 }, { scale: 1 }], { duration: 260 }) }
    avvia();
  });
  D.addEventListener('pointerleave', () => penna?.classList.remove('attiva'));
}

/* ───── Il foglio che si corregge da solo ───── */
let giroHero = 0;
async function hero() {
  const h = $('#titolo'); if (!h) return;
  const mio = ++giroHero, H = tr(S.hero);
  const i = H.bozza.indexOf(H.via), pre = H.bozza.slice(0, i), post = H.bozza.slice(i + H.via.length);
  const base = (pre + post).replace(/\s+/g, ' ').trim(), aggiunta = H.finale.slice(base.length).trimStart();
  h.setAttribute('aria-label', H.finale + '.');
  // misura il titolo finito e tiene quell'altezza: il foglio non cresce mentre si scrive
  h.style.minHeight = ''; h.innerHTML = `${esc(pre + H.via + post)}<br>${esc(aggiunta)}.`; h.style.minHeight = h.offsetHeight + 'px';
  h.innerHTML = `<span aria-hidden="true"><span class="a"></span><span class="cancella" style="--tratto:0"></span><span class="b"></span><span class="c"></span><span class="punto"></span><span class="caret"></span></span>`;
  const [a, via, b, c, punto] = ['.a', '.cancella', '.b', '.c', '.punto'].map(s => $(s, h)), nota = $('.nota-1');
  nota.textContent = H.nota; nota.classList.remove('vista');
  const aCapo = () => c.before(D.createElement('br')); // la seconda riga parte già a capo: niente salti mentre si scrive
  const caret = $('.caret', h);
  if (calmo) { a.textContent = pre; via.textContent = H.via; via.style.setProperty('--tratto', 1); b.textContent = post; aCapo(); c.textContent = aggiunta; punto.textContent = '.'; nota.classList.add('vista'); return }
  // il titolo intero c'è già, invisibile: le righe sono quelle finali e nessuna parola salta a capo mentre si scrive (sul telefono)
  const pezzi = [[a, pre], [via, H.via], [b, post], [c, aggiunta]].map(([el, s]) => { el.innerHTML = '<span></span><span class="ombra"></span>'; el.lastChild.textContent = s; return [el, s] });
  aCapo(); punto.textContent = '.'; punto.classList.add('ombra'); a.firstChild.after(caret);
  const scrivi = async ([el, s], ms = 55) => { const v = el.firstChild, o = $('.ombra', el); v.after(caret);
    for (const ch of s) { if (mio !== giroHero) return; v.textContent += ch; o.textContent = s.slice(v.textContent.length); await dormi(ms + Math.random() * 40) } };
  await dormi(500); await scrivi(pezzi[0]); await scrivi(pezzi[1]); await scrivi(pezzi[2]);
  await dormi(650); if (mio !== giroHero) return;
  via.style.setProperty('--tratto', 1); await dormi(300); nota.classList.add('vista');
  await dormi(900); await scrivi(pezzi[3], 48); if (mio !== giroHero) return;
  await dormi(250); punto.after(caret); punto.classList.remove('ombra');
  punto.animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.1,1)' });
}
disegnatori.push(hero);
let larghezzaHero = innerWidth;
addEventListener('resize', () => { if (innerWidth !== larghezzaHero) { larghezzaHero = innerWidth; const h = $('#titolo'); if (h) h.style.minHeight = '' } });

/* ───── Chi sono: la stessa lettera, oggi o nel 1886 ───── */
let versione = mem.get('lettera') === 'epoca' ? 'epoca' : 'oggi';
function lettera(anima) {
  const box = $('#lettera'); if (!box) return;
  const metti = () => {
    box.innerHTML = tr(S.lettera[versione]) + `<p class="firma">${esc(S.nome)}</p>`; // HTML del proprietario, da contenuti.js
    box.classList.toggle('epoca', versione === 'epoca');
    $$('[data-versione]').forEach(b => b.setAttribute('aria-pressed', b.dataset.versione === versione));
  };
  if (anima !== true || calmo) return metti();
  box.animate([{ opacity: 1 }, { opacity: 0, filter: 'blur(3px)' }], { duration: 220 }).onfinish = () => { metti(); box.animate([{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1 }], { duration: 380 }) };
}
disegnatori.push(lettera);
$$('[data-versione]').forEach(b => b.addEventListener('click', () => { if (b.dataset.versione === versione) return; versione = b.dataset.versione; mem.set('lettera', versione); lettera(true) }));

/* ───── Il magazine da sfogliare ───── */
let foglio = 0;
function rivista() {
  const lib = $('#libro'); if (!lib) return;
  const P = S.rivista.pagine || [], link = $('#rivista-link');
  if (link) link.href = S.rivista.url;
  const pag = [`<div class="copertina"><span>${esc(t('rivista.etichetta'))} · FinLogic</span><b>Forme<br>di Futuro</b><span>${esc(S.nome + ' ' + S.cognome)}</span></div>`,
    ...P.map((src, i) => `<img src="${esc(src)}" alt="${esc(t('rivista.titolo'))}, ${i + 1}" loading="lazy">`)];
  if (!P.length) pag.push(`<div class="copertina retro"><span>${esc(t('rivista.titolo'))}</span><p>${esc(t('rivista.attesa'))}</p><span>FinLogic</span></div>`);
  lib.innerHTML = pag.map((h, i) => `<div class="pagina-r" style="z-index:${pag.length - i}">${h}</div>`).join('');
  foglio = Math.min(foglio, pag.length - 1); sfoglia();
}
function sfoglia() {
  const ps = $$('#libro .pagina-r'); if (!ps.length) return;
  ps.forEach((p, i) => p.classList.toggle('girata', i < foglio));
  $('#pagina-n').textContent = `${foglio + 1} / ${ps.length}`;
  $('#pagina-prima').disabled = foglio === 0; $('#pagina-dopo').disabled = foglio >= ps.length - 1;
}
const volta = d => { const n = $$('#libro .pagina-r').length; foglio = Math.max(0, Math.min(n - 1, foglio + d)); sfoglia() };
$('#pagina-prima')?.addEventListener('click', () => volta(-1));
$('#pagina-dopo')?.addEventListener('click', () => volta(1));
$('#libro')?.addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); volta(e.clientX - r.left < r.width / 3 ? -1 : 1) });
$('#libro')?.addEventListener('keydown', e => { if (e.key === 'ArrowRight') volta(1); if (e.key === 'ArrowLeft') volta(-1) });
disegnatori.push(rivista);

/* ───── La goccia di pozione: legata allo scorrimento, finisce nel nero di Hyde ─────
   Con i fotogrammi del video (contenuti.js → video) mostra quelli; altrimenti la disegna in WebGL. */
const goccia = $('#goccia');
if (goccia) {
  const palco = $('.palco', goccia), frasi = $$('.frase', goccia);
  let p = 0, disegna = () => {};
  const progresso = () => { const r = goccia.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) };
  const coloreDi = s => { const c = D.createElement('canvas').getContext('2d'); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map(v => v / 255) };
  const vr = k => getComputedStyle(R).getPropertyValue(k).trim();
  const tinte = () => ({ carta: coloreDi(vr('--carta')), ink: coloreDi(vr('--vino')), fondo: coloreDi(vr('--notte')) });
  const V = S.video, verticale = innerHeight > innerWidth && V.fotogrammiVerticali > 0, N = verticale ? V.fotogrammiVerticali : V.fotogrammi;
  const cv = D.createElement('canvas'); palco.prepend(cv);
  if (N > 0) {
    goccia.classList.add('video');
    const g = cv.getContext('2d'), cartella = verticale ? V.cartellaVerticale : V.cartella, img = [];
    const carica = i => { if (!img[i]) { img[i] = new Image(); img[i].src = cartella + String(i + 1).padStart(4, '0') + '.jpg'; img[i].onload = () => disegna() } return img[i] };
    // ~15 MB: si scaricano solo quando la scena è a uno schermo e mezzo di distanza; prima un fotogramma ogni sei, poi tutti
    const oss = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; oss.disconnect();
      for (let i = 0; i < N; i += 6) carica(i); setTimeout(() => { for (let i = 0; i < N; i++) carica(i) }, 600) }, { rootMargin: '150% 0px' });
    oss.observe(goccia);
    const pronta = im => im && im.complete && im.naturalWidth;
    const metti = (im, a) => { const k = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      g.globalAlpha = a; g.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h) };
    disegna = () => {
      const W = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2)), H = Math.round(cv.clientHeight * Math.min(devicePixelRatio, 2));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
      // tra due fotogrammi si sfuma dal primo al secondo: lo scorrimento resta morbido anche tra uno e l'altro
      const f = p * (N - 1); let i = Math.floor(f); while (i > 0 && !pronta(img[i])) i--;
      if (!pronta(img[i])) return;
      metti(img[i], 1); const b = img[Math.floor(f) + 1];
      if (i === Math.floor(f) && pronta(b) && f > i) metti(b, f - i);
      g.globalAlpha = 1;
    };
  } else {
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) {
      cv.remove();
      disegna = () => { const tt = tinte(), c = a => `rgb(${a.map(v => v * 255).join(',')})`; palco.style.background = `radial-gradient(circle at 50% 50%, ${c(tt.fondo)} ${p * 90}%, ${c(tt.ink)} ${p * 120}%, ${c(tt.carta)} ${p * 140 + 4}%)` };
    } else {
      const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 r;uniform float p,tm;uniform vec3 carta,ink,fondo;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
  float caduta=clamp(p/.17,0.,1.);
  vec2 gp=vec2(0.,mix(.75,0.,caduta*caduta));
  float goccia=1.-smoothstep(.028,.036,length((uv-gp)*vec2(1.,mix(.55,1.,caduta))));
  float q=clamp((p-.16)/.84,0.,1.);q=q*q*(3.-2.*q);
  float R=mix(.035,1.75,q);
  float w=fbm(uv*2.2+vec2(0.,-tm*.05));
  float w2=fbm(uv*5.+w*2.2+tm*.03);
  float w3=fbm(uv*13.+w2*3.-tm*.02);
  float d=length(uv)+(w-.5)*.6*R+(w2-.5)*.18*R+(w3-.5)*.07*R;
  float macchia=smoothstep(R,R-.008-.1*R,d)*step(.16,p);
  float cuore=smoothstep(R*.1,R*.85,R-d+w3*.2);
  macchia*=mix(.6,1.,cuore);
  float onda=(1.-smoothstep(0.,.012,abs(length(uv)-(p-.16)*2.4)))*(1.-smoothstep(.16,.3,p))*step(.16,p)*.5;
  float tono=mix(.7,1.25,w2*w2+w3*.3);
  float pieno=smoothstep(.8,1.,p);
  float k=clamp(max(max(goccia,macchia),onda),0.,1.);
  vec3 vino=mix(ink*tono,fondo,cuore*smoothstep(.25,.9,q));
  vec3 col=mix(carta,vino,k);
  col=mix(col,fondo,pieno*pieno);
  gl_FragColor=vec4(col,1.);
}`));
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = k => gl.getUniformLocation(pr, k); let tt = tinte();
      D.addEventListener('tema', () => { tt = tinte(); disegna() });
      disegna = (tempo = 0) => {
        const sc = Math.min(devicePixelRatio || 1, 1.5) * .7, w = Math.round(cv.clientWidth * sc), h = Math.round(cv.clientHeight * sc);
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) }
        gl.uniform2f(u('r'), w, h); gl.uniform1f(u('p'), p); gl.uniform1f(u('tm'), calmo ? 0 : tempo / 1000);
        gl.uniform3fv(u('carta'), tt.carta); gl.uniform3fv(u('ink'), tt.ink); gl.uniform3fv(u('fondo'), tt.fondo); gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    }
  }
  let visibile = false, ultimoT = 0, ultimoP = -1;
  new IntersectionObserver(([e]) => { visibile = e.isIntersecting; if (visibile) requestAnimationFrame(vivi) }).observe(goccia);
  const fasi = [[.0, .17], [.42, .68], [.74, 1.01]];
  function vivi(tempo) {
    if (!visibile) return;
    // la scena insegue lo scorrimento invece di saltarci: i colpi di rotella diventano un movimento continuo
    const q = progresso(); p = calmo || Math.abs(q - p) < .0005 ? q : p + (q - p) * .18;
    if (goccia.classList.contains('buia') !== p > .5) { goccia.classList.toggle('buia', p > .5); testataBuia() }
    frasi.forEach((f, i) => f.classList.toggle('vista', p >= fasi[i][0] && p < fasi[i][1]));
    if (N > 0) { if (p !== ultimoP) { disegna(); ultimoP = p } }  // fotogrammi: a ogni schermata, solo se è cambiato qualcosa
    else if (tempo - ultimoT > 33) { disegna(tempo); ultimoT = tempo }
    requestAnimationFrame(vivi);
  }
  addEventListener('resize', () => disegna(performance.now()));
}

/* ───── Dottor Jekyll: dove ha scritto, servizi, percorso ───── */
function jekyll() {
  const lv = $('#lavori');
  if (lv) lv.innerHTML = S.lavori.map(l => `<article class="lavoro scheda entra">
    <span class="dove">${esc(tr(l.dove))}</span><h3>${esc(tr(l.titolo))}</h3><p>${esc(tr(l.cosa))}</p>
    ${l.link?.length ? `<ul>${l.link.map(a => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.titolo)}</a></li>`).join('')}</ul>` : ''}
    ${l.riservato ? `<span class="nota">${esc(t('riservato'))}</span>` : l.nota ? `<span class="nota">${esc(tr(l.nota))}</span>` : ''}</article>`).join('');
  const pd = $('#confronti'), P = S.primaDopo, riga = s => esc(s).replace(/\n/g, '<br>');
  if (pd) { $('#pd-link').href = P.link; pd.innerHTML = P.coppie.map(c => `<article class="confronto scheda entra"><h3>${esc(tr(c.titolo))}</h3>
    <div class="colonne"><div class="prima"><span class="etichetta">${esc(t('pd.prima'))}</span>${c.prima ? `<p>${riga(tr(c.prima))}</p>` : `<p class="manca">${esc(t('pd.manca.prima'))}</p>`}</div>
    <div class="dopo"><span class="etichetta">${esc(t('pd.dopo'))}</span><p>${riga(tr(c.dopo))}</p></div></div>
    <p class="ragione"><b>${esc(t('pd.perche'))}.</b> ${c.perche ? esc(tr(c.perche)) : `<span class="manca">${esc(t('pd.manca.perche'))}</span>`}</p></article>`).join('') }
  const sv = $('#servizi'); if (sv) sv.innerHTML = S.servizi.map(s => `<div class="servizio entra"><h3>${esc(tr(s.titolo))}</h3><p>${esc(tr(s.testo))}</p></div>`).join('');
  const pc = $('#tappe'); if (pc) pc.innerHTML = S.percorso.map(s => `<li class="entra"><b>${esc(tr(s.anno))}</b><div>${esc(tr(s.titolo))}<span>${esc(tr(s.dove))}</span></div></li>`).join('');
  osserva();
}
disegnatori.push(jekyll);
// lavori, Prima e dopo, servizi, percorso, magazine e contatti: li scrive Elisabetta dalla scrivania
fetch('dati/lavoro.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { Object.assign(S, d); contatti(); jekyll(); rivista() });

/* ───── Sulla parete: frecce e vista grande degli attestati ───── */
{
  const b = $('#parete'), v = $('#vista');
  if (b) {
    const passo = d => b.scrollBy({ left: d * b.clientWidth * .8 });
    $('#parete-prima').onclick = () => passo(-1); $('#parete-dopo').onclick = () => passo(1);
    const apri = g => { v.innerHTML = `<button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` + g.innerHTML; v.showModal() };
    $$('.guarda', b).forEach(g => { g.onclick = () => apri(g); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apri(g) } } });
    v.onclick = () => v.close();
  }
}

/* ───── Una notizia, sei voci ───── */
let voce = 1, giroVoce = 0;
function toni() {
  const box = $('#voce'); if (!box) return;
  const V = tr(S.toni), r = $('#cursore-tono');
  r.max = V.length - 1; r.value = voce;
  $('#scala').innerHTML = V.map((v, i) => `<button aria-pressed="${i === voce}" data-v="${i}">${esc(v.chi)}</button>`).join('');
  mostraVoce(true);
}
async function mostraVoce(subito) {
  const v = tr(S.toni)[voce], box = $('#voce'), mio = ++giroVoce;
  $$('#scala button').forEach((b, i) => b.setAttribute('aria-pressed', i === voce));
  box.innerHTML = `<span class="chi">${esc(v.chi)}</span><span class="tx"></span>`;
  const tx = $('.tx', box);
  if (subito || calmo) { tx.textContent = v.testo; return }
  const segni = 'abcdefghilmnoprstuvz';
  for (let k = 0; k <= 14; k++) {
    if (mio !== giroVoce) return;
    const fin = Math.floor(v.testo.length * k / 14);
    tx.textContent = v.testo.slice(0, fin) + [...v.testo.slice(fin)].map(c => c === ' ' ? ' ' : caso(segni)).join('');
    await dormi(28);
  }
  tx.textContent = v.testo;
}
disegnatori.push(toni);
$('#cursore-tono')?.addEventListener('input', e => { voce = +e.target.value; mostraVoce() });
$('#scala')?.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { voce = +b.dataset.v; $('#cursore-tono').value = voce; mostraVoce() } });

/* ───── Forbici ───── */
const parole = s => s.split(/\s+/).filter(Boolean).length;
let giro = 0;
function forbici() {
  const box = $('#forbici'); if (!box) return;
  const F = tr(S.forbici), fr = F[giro % F.length];
  box.innerHTML = fr.map(([s], i) => `${i && !/^[,.;:]/.test(s) ? ' ' : ''}<span class="pz" role="button" tabindex="0" data-i="${i}">${esc(s)}</span>`).join('') + '.';
  $('#forbici-esito').textContent = ''; $('#forbici-avanti').hidden = true;
}
function finita(fr) {
  const tenuto = fr.filter(x => !x[1]).map(x => x[0]).join(' ').replace(/\s+,/g, ',');
  return tenuto.charAt(0).toUpperCase() + tenuto.slice(1) + '.';
}
$('#forbici')?.addEventListener('click', e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const F = tr(S.forbici), fr = F[giro % F.length], [, via] = fr[+b.dataset.i], esito = $('#forbici-esito');
  if (!via) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); esito.textContent = t('forbici.no'); return }
  b.classList.add('tolto'); b.setAttribute('aria-disabled', 'true'); b.tabIndex = -1; esito.textContent = t('forbici.ok');
  if ($$('#forbici .pz').every((x, i) => !fr[i][1] || x.classList.contains('tolto'))) {
    const tutte = fr.map(x => x[0]).join(' '), fin = finita(fr);
    $('#forbici').innerHTML = `<span class="evidenzia">${esc(fin)}</span>`;
    esito.textContent = t('forbici.fine', { a: parole(tutte), b: parole(fin) }) + (giro % F.length === F.length - 1 ? ' ' + t('forbici.tutte') : '');
    const av = $('#forbici-avanti'); av.hidden = false; av.textContent = t(giro % F.length === F.length - 1 ? 'forbici.daccapo' : 'forbici.avanti');
  }
});
$('#forbici')?.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.i) { e.preventDefault(); e.target.click() } });
$('#forbici-avanti')?.addEventListener('click', () => { giro++; forbici() });
disegnatori.push(forbici);

/* ───── Mister Hyde: lo scrittoio ───── */
let filtro = null;
function scrittoio() {
  const box = $('#pezzi'); if (!box) return;
  const tipi = [...new Set(S.scrittoio.map(x => x.tipo))];
  $('#filtri').innerHTML = [null, ...tipi].map(k => `<button class="chip" aria-pressed="${k === filtro}" data-f="${k ?? ''}">${esc(k ? tr(S.tipi[k]) : t('tutti'))}</button>`).join('');
  box.innerHTML = S.scrittoio.map(x => { const tx = tr(x.testo), n = parole(tx); return `
    <button class="pezzo scheda entra${filtro && x.tipo !== filtro ? ' nascosto' : ''}" data-apri="${esc(x.id)}">
      <span class="etichetta">${esc(tr(S.tipi[x.tipo].uno))}</span>${x.esempio ? `<span class="stato">${esc(t('esempio.breve'))}</span>` : ''}
      <h3>${esc(tr(x.titolo))}</h3><p class="anteprima">${esc(tx)}</p>
      <span class="piede"><span>${n} ${esc(t('parole'))} · ${Math.max(1, Math.round(n / 200))} ${esc(t('minuti'))}</span><span aria-hidden="true">→</span></span>
    </button>` }).join('');
  osserva();
}
disegnatori.push(scrittoio);
// i testi li scrive Elisabetta dall'area privata /scrivania/: stanno in un file a parte, chiesto sempre fresco
S.scrittoio = [];
if ($('#pezzi')) fetch('dati/scrittoio.json', { cache: 'no-cache' }).then(r => r.json()).then(a => {
  S.scrittoio = a.filter(x => x.pubblicato !== false);
  $$('[data-esempio]').forEach(el => el.hidden = !S.scrittoio.some(x => x.esempio));
  scrittoio();
}).catch(() => {});
D.addEventListener('click', e => {
  const f = e.target.closest('[data-f]'); if (f) { filtro = f.dataset.f || null; scrittoio(); $$('.pezzo').forEach(el => el.classList.add('vista')) }
  const a = e.target.closest('[data-apri]'); if (a) { e.preventDefault(); apri(a.dataset.apri) }
  const v = e.target.closest('[data-versione-p]'); if (v && v.dataset.versioneP !== versioneP) { versioneP = v.dataset.versioneP; mem.set('lettera', versioneP); apri($('#lettore').dataset.id, true) }
});
// un pensiero può avere anche la versione d'epoca (campo epoca): si sceglie come per la lettera "Chi sono"
let versioneP = versione;
function apri(id, cambio) {
  const x = S.scrittoio.find(z => z.id === id), dl = $('#lettore'); if (!x || !dl) return;
  const ep = x.epoca ? tr(x.epoca) : '', inEpoca = ep && versioneP === 'epoca';
  const scelta = ep ? `<div class="versioni" role="group">${['oggi', 'epoca'].map(k => `<button class="chip" data-versione-p="${k}" aria-pressed="${(k === 'epoca') === !!inEpoca}">${esc(t('lettera.' + k))}</button>`).join('')}</div>` : '';
  // sotto le poesie la nota diventa «Dietro i versi», un pezzo a sé; negli altri testi resta «Da dove nasce»
  const nota = !x.perche ? '' : x.tipo === 'poesia' ? `<section class="dietro"><h4>${esc(t('dietro'))}</h4><div class="testo">${esc(tr(x.perche))}</div></section>`
    : `<p class="perche"><b>${esc(t('brief'))}.</b> ${esc(tr(x.perche))}</p>`;
  dl.dataset.id = id;
  $('.dentro', dl).innerHTML = `<span class="etichetta">${esc(tr(S.tipi[x.tipo].uno))}</span><h3>${esc(tr(x.titolo))}</h3>${scelta}
    <div class="testo${inEpoca ? ' epoca' : ''}">${esc(inEpoca ? ep : tr(x.testo))}</div>${nota}<p class="licenza-opera">${esc(t('licenza.opera'))}</p>`;
  $('.chiudi', dl).textContent = t('chiudi');
  if (!cambio) { dl.showModal(); dl.scrollTop = 0 }
}
$('#lettore')?.addEventListener('click', e => { if (e.target.id === 'lettore' || e.target.closest('.chiudi')) $('#lettore').close() });

/* ───── La macchina da scrivere: una parola del visitatore, il resto lo batte lei ───── */
let audio = null, giroM = 0, ultimaM = -1;
const tasto = (fine) => {
  if (calmo) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const a = audio, o = a.currentTime, gn = a.createGain(); gn.connect(a.destination);
    if (fine) { // il campanello a fine riga
      const s = a.createOscillator(); s.frequency.value = 2100; s.connect(gn);
      gn.gain.setValueAtTime(.08, o); gn.gain.exponentialRampToValueAtTime(.0001, o + .9); s.start(o); s.stop(o + .9); return;
    }
    const b = a.createBuffer(1, a.sampleRate * .03, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    const sr = a.createBufferSource(), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 900;
    sr.buffer = b; sr.connect(f); f.connect(gn); gn.gain.value = .35; sr.start(o);
  } catch {}
};
async function batti(parola, suono) {
  const fm = $('#foglio-m'); if (!fm) return;
  const M = tr(S.macchina); let i; do { i = Math.floor(Math.random() * M.length) } while (M.length > 1 && i === ultimaM); ultimaM = i;
  const frase = M[i].replace('{p}', parola), mio = ++giroM;
  fm.innerHTML = '<span class="tx"></span><span class="caret"></span>'; const tx = $('.tx', fm);
  if (!suono || calmo) { tx.textContent = frase; return }
  for (const ch of frase) { if (mio !== giroM) return; tx.textContent += ch; if (ch !== ' ') tasto(); await dormi(45 + Math.random() * 70) }
  tasto(true);
}
$('#macchina')?.addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#parola').value.trim().split(/\s+/)[0]?.slice(0, 30);
  if (!v) { $('#foglio-m').textContent = t('macchina.vuota'); return }
  batti(v, true);
});
disegnatori.push(() => { const i = $('#parola'); if (!i) return; i.placeholder = t('macchina.esempio'); ultimaM = -1; batti(t('macchina.esempio').split(': ').pop(), false) });

/* ───── Jekyll o Hyde? ───── */
let jh = { ordine: [], i: 0, p: 0, fermo: false };
function partitaJH() {
  if (!$('#jh-frase')) return;
  jh = { ordine: mescola(tr(S.jh)), i: 0, p: 0, fermo: false }; turnoJH();
}
function turnoJH() {
  const n = jh.ordine.length;
  $('#jh-punti').textContent = `${t('jh.punti')}: ${jh.p}/${n}`;
  if (jh.i >= n) {
    $('#jh-frase').textContent = ''; $('#jh-scelte').innerHTML = '';
    $('#jh-esito').textContent = t('jh.fine', { p: jh.p, n });
    const d = $('#jh-daccapo'); d.hidden = false; d.textContent = t('jh.daccapo'); return;
  }
  $('#jh-daccapo').hidden = true; $('#jh-esito').textContent = ''; jh.fermo = false;
  $('#jh-frase').textContent = jh.ordine[jh.i].f;
  $('#jh-scelte').innerHTML = ['j', 'h'].map(c => `<button class="btn${c === 'j' ? ' vuoto' : ''}" data-c="${c}">${esc(t('jh.' + c))}</button>`).join('');
}
$('#jh-scelte')?.addEventListener('click', async e => {
  const b = e.target.closest('[data-c]'); if (!b || jh.fermo) return; jh.fermo = true;
  const giusta = jh.ordine[jh.i].c, ok = b.dataset.c === giusta; if (ok) jh.p++;
  $$('#jh-scelte [data-c]').forEach(x => x.disabled = x.dataset.c !== giusta);
  $('#jh-esito').textContent = ok ? t('jh.si') : t('jh.no', { c: t('jh.' + giusta) });
  $('#jh-punti').textContent = `${t('jh.punti')}: ${jh.p}/${jh.ordine.length}`;
  await dormi(1500); jh.i++; turnoJH();
});
$('#jh-daccapo')?.addEventListener('click', partitaJH);
disegnatori.push(partitaJH);

/* ───── Contatti, 404 ───── */
$('#copia-mail')?.addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(S.email); e.currentTarget.textContent = t('copiato') } catch { e.currentTarget.textContent = S.email }
});
$('#spunto')?.addEventListener('click', () => { const s = $('#testo-spunto'); s.textContent = caso(tr(S.spunti)); s.animate?.([{ opacity: 0 }, { opacity: 1 }], 400) });

applicaLingua();
osserva();
}
