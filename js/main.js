/* =====================================================================
   Zanzibar · Bar — main.js
   Testi e dati arrivano da config.js (window.SITO).
   Animazioni con GSAP + ScrollTrigger + SplitText (in js/vendor, locali).
   Regole: solo transform / opacity / clip-path, nessuno scroll-jacking,
   ricalcoli solo quando cambia la LARGHEZZA della finestra.
   ===================================================================== */
(() => {
  'use strict';

  const S = window.SITO || {};
  const D = document, H = D.documentElement, B = D.body;
  const $ = (s, r = D) => r.querySelector(s);
  const $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, SplitText = window.SplitText;
  const ANIM = !RIDOTTO && !!(gsap && ScrollTrigger);
  H.classList.add('pronto');
  if (!ANIM) H.classList.add('no-anim');
  if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (SplitText) gsap.registerPlugin(SplitText);
    // niente ricalcoli quando si apre la tastiera o cambia la barra del browser
    ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
  }

  /* ---------- Utilità ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enfasi = s => esc(s).replace(/\*(.+?)\*([,.;:!?]+)/g, '*$1$2*').replace(/\*(.+?)\*/g, '<em>$1</em>');
  const prendi = p => p.split('.').reduce((o, k) => (o == null ? o : o[k]), S);
  const due = n => String(n).padStart(2, '0');
  const C = S.contatti || {};
  const T = S.testi || {};
  const LARGHEZZE = [640, 1280, 1920, 2560];
  const ICONA = {
    sx: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2.5 5 8l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    dx: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5 11 8l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8 4.5 2.8Z" fill="currentColor"/></svg>',
    meno: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    piu: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    spunta: '<svg class="spunta" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4 6.5 11.6 12.8 4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lente: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.2 10.2 13.5 13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    giu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    piatto: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 15c-9 0-15 5.2-15 13s6 12 15 12 15-4.2 15-12-6-13-15-13Z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M24 15c-3.6 0-6 5.6-6 12.5S20.4 40 24 40s6-5.6 6-12.5S27.6 15 24 15Z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M24 15c0-3 1-5.6 3.4-7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    reel: '<svg class="reel__icona" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 8.5h17M8.5 3.5l2.6 5M14 3.5l2.6 5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.3 11.6v5.2l4.3-2.6-4.3-2.6Z" fill="currentColor"/></svg>',
  };

  // Ricalcoli SOLO quando cambia la larghezza (non con tastiera o barra del browser)
  const allaLarghezza = [];
  let ultimaL = innerWidth, timerL = 0;
  addEventListener('resize', () => {
    if (innerWidth === ultimaL) return;
    ultimaL = innerWidth;
    clearTimeout(timerL);
    timerL = setTimeout(() => {
      allaLarghezza.forEach(f => f());
      if (ANIM) ScrollTrigger.refresh();
    }, 160);
  });

  /* ---------- Foto ---------- */
  const larghezzeDi = w => LARGHEZZE.filter(x => x <= w);
  const srcset = ([f, w]) => larghezzeDi(w).map(x => `assets/img/${f}-${x}.webp ${x}w`).join(', ');
  const src = ([f, w], pref = 1280) => { const ws = larghezzeDi(w); return `assets/img/${f}-${ws.includes(pref) ? pref : ws[ws.length - 1]}.webp`; };
  function img(foto, { sizes = '100vw', pref = 1280, stile = '' } = {}) {
    const [, w, h, alt] = foto;
    return `<img src="${src(foto, pref)}" srcset="${srcset(foto)}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" draggable="false"${stile ? ` style="${stile}"` : ''}>`;
  }

  /* ---------- Ora italiana e orari ---------- */
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const maiuscola = s => s.charAt(0).toUpperCase() + s.slice(1);
  function oraRoma() {
    const p = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
      return { g: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: (+p.hour % 24) * 60 + +p.minute, giorno: +p.day, mese: +p.month - 1 };
    } catch (e) {
      const d = new Date();
      return { g: d.getDay(), min: d.getHours() * 60 + d.getMinutes(), giorno: d.getDate(), mese: d.getMonth() };
    }
  }
  const minuti = s => { const [h, m] = String(s).split(':'); return +h * 60 + +m; };
  const fasce = g => S.orari?.giorni?.[g] || [];
  const ora = s => String(s).replace(/^0(\d)/, '$1');                       // '06:00' → '6:00'
  const alle = s => (/^0?(1|8|11):/.test(s) ? `all'${ora(s)}` : `alle ${ora(s)}`); // "all'1:00", "alle 6:00"
  // una fascia che chiude prima di quando apre (es. 6:00 – 1:00) finisce DOPO MEZZANOTTE, nel giorno dopo
  const fine = ([a, b]) => (minuti(b) <= minuti(a) ? minuti(b) + 1440 : minuti(b));
  const testoFasce = g => (fasce(g).length ? fasce(g).map(([a, b]) => `${ora(a)} – ${ora(b)}`).join(' · ') : 'Chiuso');
  function statoAdesso() {
    const { g, min } = oraRoma();
    // prima le fasce di ieri che continuano dopo mezzanotte (es. martedì alle 0:30 è ancora lunedì sera)
    for (const f of fasce((g + 6) % 7)) if (fine(f) > 1440 && min < fine(f) - 1440) return { aperto: true, testo: `Aperto ora · chiude ${alle(f[1])}` };
    for (const f of fasce(g)) if (min >= minuti(f[0]) && min < fine(f)) return { aperto: true, testo: `Aperto ora · chiude ${alle(f[1])}` };
    for (let k = 0; k < 7; k++) {
      const gg = (g + k) % 7;
      for (const [a] of fasce(gg)) {
        if (k === 0 && minuti(a) <= min) continue;
        return { aperto: false, testo: `Chiuso · apre ${k === 0 ? '' : k === 1 ? 'domani ' : GIORNI[gg] + ' '}${alle(a)}` };
      }
    }
    return { aperto: false, testo: 'Chiuso' };
  }
  function aggiornaOrari() {
    const st = statoAdesso(), { g, giorno, mese } = oraRoma();
    $$('[data-stato]').forEach(el => {
      el.classList.toggle('is-aperto', st.aperto); el.classList.toggle('is-chiuso', !st.aperto);
      const t = $('[data-stato-testo]', el); if (t) t.textContent = st.testo;
    });
    $$('[data-oggi]').forEach(el => { el.textContent = testoFasce(g); });
    $$('[data-oggi-data]').forEach(el => { el.textContent = `Oggi, ${GIORNI[g]} ${giorno} ${MESI[mese]}`; });
    const tb = $('[data-render="orari"]');
    if (tb) tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr${d === g ? ' class="is-oggi"' : ''}><th scope="row">${maiuscola(GIORNI[d])}${d === g ? '<span class="orari__oggi">Oggi</span>' : ''}</th><td>${testoFasce(d)}</td></tr>`).join('');
  }

  /* ---------- Collegamenti ---------- */
  const indirizzo = () => `${C.indirizzo}, ${C.cap} ${C.citta} (${C.provincia})`;
  const luogo = () => C.mappa || indirizzo();
  const linkWa = testo => `https://wa.me/${C.whatsapp || ''}?text=${encodeURIComponent(testo || '')}`;

  /* =====================================================================
     1. TESTI E DATI DA config.js
     ===================================================================== */
  const NOMI_SOCIAL = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' };
  // Un dato è "compilato" se non è vuoto e non è un segnaposto (esempio, Nome attività, tutti zeri)
  const compilato = v => typeof v === 'string' && v.trim() !== '' && !/esempio|nome attivit|segnaposto|^0+$/i.test(v.trim());
  function riempi() {
    // righe che compaiono solo se il dato in config.js è compilato (dati legali, email)
    $$('[data-se]').forEach(el => { el.hidden = !compilato(prendi(el.dataset.se)); });
    $$('[data-legale]').forEach(el => { el.hidden = !el.querySelector('[data-se]:not([hidden])'); });
    $$('[data-t]').forEach(el => { const v = prendi(el.dataset.t); if (v != null && typeof v !== 'object') { if (el.closest('[data-se]') && !compilato(v)) return; el.textContent = v; el.hidden = v === ''; } });
    $$('[data-h]').forEach(el => { const v = prendi(el.dataset.h); if (v != null) el.innerHTML = enfasi(v); });
    $$('[data-indirizzo]').forEach(el => { el.textContent = indirizzo(); });
    $$('[data-anno]').forEach(el => { el.textContent = new Date().getFullYear(); });
    $$('[data-tel-label]').forEach(a => a.setAttribute('aria-label', `Chiama ${S.nome || 'Zanzibar'} al ${C.telefono || ''}`));
    $$('[data-link]').forEach(a => {
      const t = a.dataset.link;
      // social: link veri da config.js; se il link è vuoto il pulsante non compare
      if (NOMI_SOCIAL[t]) {
        const url = S.social?.[t];
        const box = /^(P|LI)$/.test(a.parentElement.tagName) && a.parentElement.children.length === 1 ? a.parentElement : a;
        box.hidden = !url;
        if (!url) { a.removeAttribute('href'); return; }
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', `${S.nome || 'Zanzibar'} su ${NOMI_SOCIAL[t]}`);
        return;
      }
      const href = {
        tel: `tel:${C.telefonoLink || ''}`,
        mail: `mailto:${C.email || ''}`,
        'mail-privacy': `mailto:${S.legale?.emailPrivacy || ''}`,
        wa: linkWa(S.whatsapp?.generico),
        'wa-pranzo': linkWa(S.whatsapp?.pranzo),
        maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(luogo())}`,
        dir: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(luogo())}`,
        menu: S.link?.menu,
        catering: S.link?.catering,
      }[t] || S.social?.[t];
      if (href) a.href = href;
      if (!/^(tel|mail)/.test(t)) { a.target = '_blank'; a.rel = 'noopener'; }
    });
    aggiornaOrari();
  }

  /* =====================================================================
     2. CONTENUTI RIPETUTI (da config.js)
     ===================================================================== */
  function rendi() {
    const r = n => $(`[data-render="${n}"]`);
    let el;
    if ((el = r('momenti'))) el.innerHTML = (T.bar?.momenti || []).map((m, i) => `<li><span>${due(i + 1)}</span>${esc(m)}</li>`).join('');

    if ((el = r('colazione'))) el.innerHTML = (S.foto?.colazione || []).map(f => `
      <li class="mosaico__i"><figure><div class="mosaico__foto">${img(f, { sizes: '(min-width: 900px) 23vw, 46vw', pref: 640 })}</div><figcaption>${esc(f[4] || '')}</figcaption></figure></li>`).join('');

    // pausa pranzo: la disegna la sezione 11 (piatti di riserva da config.js o piatti del pannello)

    if ((el = r('titolo-aperitivo'))) {
      const righe = [].concat(T.aperitivo?.titolo || []);
      if (righe.length) el.innerHTML = righe.map(t => `<span class="riga-maschera"><span class="riga">${enfasi(t)}</span></span>`).join('');
    }

    if ((el = r('strisce'))) {
      const lista = S.foto?.aperitivo || [];
      el._foto = lista;
      const meta = Math.ceil(lista.length / 2);
      const righe = [lista.slice(0, meta).map((f, i) => [f, i]), lista.slice(meta).map((f, i) => [f, i + meta])];
      const alt = [[230, 400], [180, 310]]; // altezze telefono / computer (come nel CSS)
      el.innerHTML = righe.map((riga, ri) => `
        <div class="striscia striscia--${ri ? 'b' : 'a'}" data-dir="${ri ? 1 : -1}">
          <div class="striscia__vista"><div class="striscia__in"><ul class="striscia__traccia">
            ${riga.map(([f, i]) => {
              const k = f[1] / f[2];
              const sizes = `(max-width: 767px) ${Math.round(alt[ri][0] * k)}px, ${Math.round(alt[ri][1] * k)}px`;
              return `<li class="striscia__item"><button class="striscia__btn" type="button" data-lb="${i}" aria-label="Apri la foto: ${esc(f[3])}">${img(f, { sizes, pref: 640, stile: `--r-img:${f[1]}/${f[2]}` })}</button></li>`;
            }).join('')}
          </ul></div></div>
          <button class="striscia__freccia striscia__freccia--prev" type="button" aria-label="Foto precedenti">${ICONA.sx}</button>
          <button class="striscia__freccia striscia__freccia--next" type="button" aria-label="Foto successive">${ICONA.dx}</button>
        </div>`).join('');
    }

    if ((el = r('reel'))) el.innerHTML = (S.reel || []).map(([n, dida]) => `
      <li class="reel__i"><figure class="reel__box" role="button" tabindex="0" aria-label="Video: ${esc(dida)}">
        <video muted loop playsinline preload="none" poster="assets/video/${n}.webp" data-src="assets/video/${n}.mp4" width="720" height="1280" disablepictureinpicture disableremoteplayback aria-hidden="true" tabindex="-1"></video>
        ${ICONA.reel}<figcaption class="reel__dida">${ICONA.play}${esc(dida)}</figcaption></figure></li>`).join('');

    if ((el = r('recensioni'))) el.innerHTML = (S.recensioni || []).map(([q, chi, det]) => `
      <li><figure class="rec"><blockquote class="rec__q"><p>“${esc(q)}”</p></blockquote><figcaption class="rec__chi"><strong>${esc(chi)}</strong> · ${esc(det)}</figcaption></figure></li>`).join('');
  }

  /* =====================================================================
     3. HEADER, MENU DEL TELEFONO, BARRA IN BASSO
     ===================================================================== */
  function header() {
    const hd = $('[data-hd]'), hero = $('[data-hero]');
    if (!hd) return;
    if (!hero) { hd.classList.add('is-pieno'); return; }
    new IntersectionObserver(([e]) => hd.classList.toggle('is-pieno', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
  }

  function menuTelefono() {
    const btn = $('[data-burger]'), mm = $('[data-mm]');
    if (!btn || !mm) return;
    let t = 0;
    const apri = () => {
      clearTimeout(t); mm.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => mm.classList.add('is-aperto')));
      btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Chiudi il menu');
      H.classList.add('mm-aperto', 'blocca');
    };
    const chiudi = (focus = true) => {
      mm.classList.remove('is-aperto');
      btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Apri il menu');
      H.classList.remove('mm-aperto', 'blocca');
      t = setTimeout(() => { mm.hidden = true; }, 720);
      if (focus) btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? chiudi() : apri()));
    mm.addEventListener('click', e => { if (e.target.closest('a')) chiudi(false); });
    D.addEventListener('keydown', e => { if (e.key === 'Escape' && H.classList.contains('mm-aperto')) chiudi(); });
    allaLarghezza.push(() => { if (innerWidth >= 1100 && H.classList.contains('mm-aperto')) chiudi(false); });
  }

  function barraTelefono() {
    const bar = $('[data-mbar]'), azioni = $('.hero__azioni');
    if (!bar) return;
    if (!azioni) { bar.classList.add('is-su'); return; }
    // compare quando i pulsanti della hero sono passati sopra lo schermo
    new IntersectionObserver(([e]) => bar.classList.toggle('is-su', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(azioni);
  }

  /* =====================================================================
     4. HERO: momento della giornata, dissolvenza lenta, parola che cambia
     ===================================================================== */
  const ORDINE = ['colazione', 'pranzo', 'aperitivo'];
  let avviaCicloHero = () => {};
  function hero() {
    const el = $('[data-hero]');
    if (!el) return;
    if (!ORDINE.includes(H.dataset.momento)) H.dataset.momento = 'colazione';
    if (RIDOTTO) return; // ferma sul momento attuale
    const parole = Object.fromEntries($$('[data-parola]', el).map(p => [p.dataset.parola, p]));
    let i = ORDINE.indexOf(H.dataset.momento), timer = 0, visibile = true, partito = false;
    const vai = () => {
      const vecchia = parole[ORDINE[i]];
      i = (i + 1) % ORDINE.length;
      vecchia?.classList.add('is-esce');
      H.dataset.momento = ORDINE[i];
      setTimeout(() => {
        if (!vecchia) return;
        vecchia.classList.add('senza-trans'); vecchia.classList.remove('is-esce');
        requestAnimationFrame(() => requestAnimationFrame(() => vecchia.classList.remove('senza-trans')));
      }, 1150);
    };
    const ciclo = () => { clearInterval(timer); if (partito && visibile && !D.hidden) timer = setInterval(vai, 6000); };
    new IntersectionObserver(([e]) => { visibile = e.isIntersecting; ciclo(); }).observe(el);
    D.addEventListener('visibilitychange', ciclo);
    avviaCicloHero = () => { partito = true; ciclo(); };
  }

  function entrata() {
    const el = $('[data-hero]');
    if (!el) return;
    if (!ANIM) { avviaCicloHero(); return; }
    const nome = $('[data-nome]', el);
    const attiva = $(`[data-parola="${H.dataset.momento}"]`, el);
    const parti = () => {
      gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: avviaCicloHero })
        .fromTo('[data-hero-foto]', { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power3.out', clearProps: 'transform' }, 0)
        .set(nome, { visibility: 'visible' }, 0)
        .fromTo(nome, { clipPath: 'inset(0% 0% 100% 0%)', y: 24 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.25, ease: 'power3.inOut', clearProps: 'clipPath,transform' }, 0.1)
        .set('.hero__parola', { opacity: 1 }, 0.5)
        .fromTo(attiva, { yPercent: 110 }, { yPercent: 0, duration: 0.85, clearProps: 'transform' }, 0.5)
        .fromTo('[data-entra]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.07, clearProps: 'transform' }, 0.62)
        .fromTo('.hd__nav', { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0.8)
        // per ultima la riga dei contatti: prima il numero, poi le icone una dopo l'altra
        .fromTo('.hero__contatti > .hero__tel, .hero__contatti > .hero__punto, .hero__icone > li:not([hidden])', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' }, 1.05)
        .set('.hero__icone', { opacity: 1 }, 1.05);
    };
    // parte quando la foto del momento e i font sono pronti (al massimo dopo 1,3 s)
    const pronta = im => (im && !im.complete
      ? new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); })
      : Promise.resolve());
    const immagine = Promise.all([pronta($(`.hero__slide[data-slide="${H.dataset.momento}"] img`, el)), pronta($('img', nome))]);
    let fatto = false;
    const via = () => { if (!fatto) { fatto = true; parti(); } };
    Promise.all([D.fonts ? D.fonts.ready : null, immagine]).then(via, via);
    setTimeout(via, 1300);
  }

  /* =====================================================================
     5. LA LUCE DELLA GIORNATA: lo sfondo cambia con la sezione al centro
     ===================================================================== */
  function luce() {
    const sez = $$('main [data-mood]');
    if (!sez.length) return;
    const vis = new Set();
    // una linea sottile a metà schermo: la sezione che la attraversa decide la luce
    const io = new IntersectionObserver(es => {
      es.forEach(e => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)));
      const attiva = sez.find(s => vis.has(s));
      H.dataset.cielo = attiva ? attiva.dataset.mood : 'mattino';
    }, { rootMargin: '-50% 0px -49% 0px' });
    sez.forEach(s => io.observe(s));
  }

  /* =====================================================================
     6. MAPPA SOLO AL CLIC
     ===================================================================== */
  function mappa() {
    $$('[data-mappa-carica]').forEach(b => b.addEventListener('click', () => {
      const box = b.closest('[data-mappa]');
      const f = D.createElement('iframe');
      f.src = `https://www.google.com/maps?q=${encodeURIComponent(luogo())}&output=embed`;
      f.title = `Mappa: ${S.nome || 'Zanzibar'}, ${S.posizione || ''}`;
      f.loading = 'lazy'; f.allowFullscreen = true; f.referrerPolicy = 'no-referrer-when-downgrade';
      box.replaceChildren(f);
    }));
  }

  /* =====================================================================
     7. STRISCE DI FOTO: scorrimento continuo (rAF + translate3d)
     Non si fermano al passaggio del mouse. Si fermano solo fuori schermo
     e con la lightbox aperta; ripartono da dove erano. (Come nel catering.)
     ===================================================================== */
  const strisce = [];
  let rafId = 0, tPrec = 0, lbAperta = false;
  function ciclo(t) {
    const dt = tPrec ? Math.min(0.05, (t - tPrec) / 1000) : 0;
    tPrec = t;
    let vive = 0;
    for (const s of strisce) if (s.vai && s.visibile && !lbAperta) { s.passo(dt); vive++; }
    if (vive) rafId = requestAnimationFrame(ciclo);
    else { rafId = 0; tPrec = 0; }
  }
  const avvia = () => { if (!rafId) { tPrec = 0; rafId = requestAnimationFrame(ciclo); } };

  class Striscia {
    constructor(el) {
      this.el = el;
      this.vista = $('.striscia__vista', el);
      this.dentro = $('.striscia__in', el);
      this.traccia = $('.striscia__traccia', el);
      this.dir = +el.dataset.dir || -1;
      this.x = 0; this.spinta = 0; this.fattore = 1;
      this.vai = false; this.visibile = false; this.trascina = false; this.bloccaClic = 0;
      this.originali = $$('.striscia__item', this.traccia);
      $('.striscia__freccia--next', el).addEventListener('click', () => this.spingi(-1));
      $('.striscia__freccia--prev', el).addEventListener('click', () => this.spingi(1));
      if (RIDOTTO) return;
      this.costruisci();
      this.trascinamento();
      new IntersectionObserver(([e]) => { this.visibile = e.isIntersecting; if (this.visibile) avvia(); }, { rootMargin: '80px 0px' }).observe(el);
    }
    velocita() { return innerWidth < 768 ? 24 : 34; } // pixel al secondo
    costruisci() {
      $$('.is-clone', this.traccia).forEach(n => n.remove());
      const gap = parseFloat(getComputedStyle(this.traccia).columnGap) || 0;
      this.periodo = this.traccia.scrollWidth + gap;
      const copie = Math.ceil(this.vista.clientWidth / this.periodo) + 1;
      for (let k = 0; k < copie; k++) this.originali.forEach(n => {
        const c = n.cloneNode(true);
        c.classList.add('is-clone'); c.setAttribute('aria-hidden', 'true');
        $$('button', c).forEach(b => { b.tabIndex = -1; });
        this.traccia.append(c);
      });
      this.applica();
    }
    applica() {
      const P = this.periodo;
      if (!P) return;
      this.x = ((this.x % P) - P) % P; // sempre tra -periodo e 0: giro infinito senza salti
      this.traccia.style.transform = `translate3d(${this.x.toFixed(2)}px,0,0)`;
    }
    passo(dt) {
      if (this.trascina) return;
      const k = 1 - Math.exp(-dt * 5);
      const d = this.spinta * k;
      this.spinta -= d;
      if (Math.abs(this.spinta) < 0.5) { this.spinta = 0; this.fattore = Math.min(1, this.fattore + dt * 0.8); }
      this.x += this.dir * this.velocita() * this.fattore * dt + d;
      this.applica();
    }
    spingi(verso) {
      if (RIDOTTO) {
        this.vista.scrollBy({ left: -verso * this.vista.clientWidth * 0.8, behavior: 'auto' });
        this.traccia.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
        return;
      }
      this.spinta += verso * this.vista.clientWidth * 0.55;
      this.fattore = 0;
      if (!this.vai) { this.x += this.spinta; this.spinta = 0; this.applica(); }
      avvia();
    }
    trascinamento() {
      const v = this.vista;
      let id = null, x0 = 0, xs = 0, ult = 0, tUlt = 0, vel = 0, mosso = false;
      v.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        if (e.pointerType === 'mouse') e.preventDefault();
        id = e.pointerId; x0 = ult = e.clientX; xs = this.x; tUlt = performance.now(); vel = 0; mosso = false;
      });
      v.addEventListener('pointermove', e => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - x0;
        if (!mosso && Math.abs(dx) > 6) { mosso = true; this.trascina = true; v.setPointerCapture(id); v.classList.add('is-trascina'); }
        if (!mosso) return;
        this.x = xs + dx; this.applica();
        const ora = performance.now();
        vel = ((e.clientX - ult) / Math.max(1, ora - tUlt)) * 1000; ult = e.clientX; tUlt = ora;
      });
      const fine = e => {
        if (e.pointerId !== id) return;
        id = null;
        if (!mosso) return;
        this.trascina = false; v.classList.remove('is-trascina');
        this.spinta = Math.max(-1600, Math.min(1600, vel)) * 0.28; this.fattore = 0; this.bloccaClic = performance.now();
        avvia();
      };
      v.addEventListener('pointerup', fine);
      v.addEventListener('pointercancel', fine);
      v.addEventListener('click', e => { if (performance.now() - this.bloccaClic < 90) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
    entra(ritardo = 0) {
      if (!ANIM) { this.vai = true; avvia(); return; }
      const voci = $$('.striscia__item', this.traccia).slice(0, 9);
      const foto = voci.map(n => $('img', n));
      const da = this.dir < 0 ? 1 : -1; // riga alta entra da destra, riga bassa da sinistra
      gsap.timeline({ delay: ritardo, onComplete: () => { this.vai = true; avvia(); } })
        .fromTo(this.dentro, { x: da * innerWidth * 0.2 }, { x: 0, duration: 1.7, ease: 'power3.out', clearProps: 'transform' }, 0)
        .fromTo(voci, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: 0.09, ease: 'power3.inOut' }, 0)
        .fromTo(foto, { scale: 1.12 }, { scale: 1, duration: 1.5, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' }, 0.05);
    }
  }

  function avviaStrisce() {
    const box = $('[data-render="strisce"]');
    if (!box) return;
    if (RIDOTTO) box.classList.add('is-ferme');
    $$('.striscia', box).forEach(el => strisce.push(new Striscia(el)));
    allaLarghezza.push(() => strisce.forEach(s => !RIDOTTO && s.costruisci()));
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-lb]');
      if (b) apriLightbox(box._foto, +b.dataset.lb, b);
    });
    if (!ANIM) { strisce.forEach(s => s.entra()); return; }
    strisce.forEach(s => gsap.set($$('.striscia__item', s.traccia).slice(0, 9), { clipPath: 'inset(100% 0% 0% 0%)' }));
    ScrollTrigger.create({ trigger: box, start: 'top 85%', once: true, onEnter: () => strisce.forEach((s, i) => s.entra(i * 0.18)) });
  }

  /* =====================================================================
     8. LIGHTBOX (X da 52px, frecce, contatore, swipe, Esc)
     ===================================================================== */
  const LB = { el: null, foto: [], i: 0, ritorno: null, img: null, conta: null, dida: null };
  function creaLightbox() {
    const el = D.createElement('div');
    el.className = 'lb'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Galleria fotografica');
    el.innerHTML = `
      <div class="lb__barra"><p class="lb__conta" aria-live="polite"></p><button class="lb__chiudi" type="button" aria-label="Chiudi la galleria">${ICONA.x}</button></div>
      <div class="lb__palco"><img class="lb__img" alt="" draggable="false">
        <button class="lb__nav lb__nav--prev" type="button" aria-label="Foto precedente">${ICONA.sx}</button>
        <button class="lb__nav lb__nav--next" type="button" aria-label="Foto successiva">${ICONA.dx}</button></div>
      <p class="lb__dida"></p>`;
    B.append(el);
    Object.assign(LB, { el, img: $('.lb__img', el), conta: $('.lb__conta', el), dida: $('.lb__dida', el) });
    $('.lb__chiudi', el).addEventListener('click', chiudiLightbox);
    $('.lb__nav--prev', el).addEventListener('click', () => mostraFoto(LB.i - 1));
    $('.lb__nav--next', el).addEventListener('click', () => mostraFoto(LB.i + 1));
    el.tabIndex = -1; // un tocco sulla foto lascia il focus dentro la galleria
    D.addEventListener('keydown', e => {
      if (!lbAperta) return;
      if (e.key === 'Escape') chiudiLightbox();
      else if (e.key === 'ArrowLeft') mostraFoto(LB.i - 1);
      else if (e.key === 'ArrowRight') mostraFoto(LB.i + 1);
      else if (e.key === 'Tab') {
        const f = $$('button:not([hidden])', el), i = f.indexOf(D.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    const palco = $('.lb__palco', el);
    let x0 = null, y0 = 0;
    palco.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    palco.addEventListener('pointerup', e => {
      if (x0 == null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) mostraFoto(LB.i + (dx < 0 ? 1 : -1));
    });
    palco.addEventListener('click', e => { if (e.target === palco) chiudiLightbox(); });
  }
  function mostraFoto(i) {
    const n = LB.foto.length;
    LB.i = (i + n) % n;
    const f = LB.foto[LB.i];
    LB.img.classList.add('is-cambio');
    LB.conta.textContent = `${LB.i + 1} / ${n}`;
    if (!Array.isArray(f)) { // foto del pranzo: { dida, carica() → indirizzo }, scaricata solo ora
      LB.dida.textContent = f.dida;
      f.carica().then(u => {
        if (!u || LB.foto[LB.i] !== f) return;
        const nuova = new Image();
        nuova.src = u;
        const metti = () => {
          if (LB.foto[LB.i] !== f) return;
          LB.img.removeAttribute('srcset'); LB.img.removeAttribute('sizes');
          LB.img.src = u; LB.img.alt = f.dida;
          LB.img.width = nuova.naturalWidth || 900; LB.img.height = nuova.naturalHeight || 900;
          requestAnimationFrame(() => LB.img.classList.remove('is-cambio'));
        };
        if (nuova.decode) nuova.decode().then(metti, metti); else nuova.onload = metti;
      });
      return;
    }
    const nuova = new Image();
    nuova.sizes = '100vw'; nuova.srcset = srcset(f); nuova.src = src(f, 1920);
    const metti = () => {
      LB.img.sizes = '100vw'; LB.img.srcset = nuova.srcset; LB.img.src = nuova.src;
      LB.img.alt = f[3]; LB.img.width = f[1]; LB.img.height = f[2];
      requestAnimationFrame(() => LB.img.classList.remove('is-cambio'));
    };
    if (nuova.decode) nuova.decode().then(metti, metti); else nuova.onload = metti;
    LB.dida.textContent = f[3];
    [LB.i + 1, LB.i - 1].forEach(k => { const p = LB.foto[(k + n) % n]; if (!Array.isArray(p)) return; const im = new Image(); im.sizes = '100vw'; im.srcset = srcset(p); });
  }
  function apriLightbox(foto, i, ritorno) {
    if (!LB.el) creaLightbox();
    Object.assign(LB, { foto, ritorno });
    lbAperta = true;
    H.classList.add('blocca');
    $$('.lb__nav', LB.el).forEach(b => { b.hidden = foto.length < 2; });
    LB.conta.hidden = foto.length < 2;
    LB.el.hidden = false;
    mostraFoto(i);
    requestAnimationFrame(() => LB.el.classList.add('is-aperto'));
    $('.lb__chiudi', LB.el).focus();
  }
  function chiudiLightbox() {
    if (!LB.el || LB.el.hidden) return;
    LB.el.classList.remove('is-aperto');
    H.classList.remove('blocca');
    setTimeout(() => { LB.el.hidden = true; }, 360);
    lbAperta = false;
    avvia(); // le strisce ripartono da dove erano
    LB.ritorno?.focus({ preventScroll: true });
  }

  /* =====================================================================
     9. REEL: video muti in loop, solo sullo schermo, uno alla volta
     ===================================================================== */
  function reel() {
    const lista = $('[data-render="reel"]');
    if (!lista) return;
    const voci = $$('.reel__i', lista);
    const vid = li => $('video', li);
    const vis = new Map();
    let attivo = null, sopra = null, timer = 0, inVista = false;
    const suona = li => {
      const v = vid(li);
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      v.muted = true;
      const p = v.play(); if (p) p.catch(() => {});
      li.classList.add('is-attivo');
    };
    const ferma = li => { const v = vid(li); if (!v.paused) v.pause(); li.classList.remove('is-attivo'); };
    const candidati = () => voci.filter(li => (vis.get(li) || 0) >= 0.6);
    const piuCentrale = c => c.map(li => { const r = li.getBoundingClientRect(); return [li, Math.abs(r.left + r.width / 2 - innerWidth / 2)]; }).sort((a, b) => a[1] - b[1])[0][0];
    const metti = li => {
      if (li !== attivo) { if (attivo) ferma(attivo); attivo = li; }
      if (li && vid(li).paused) suona(li);
      ritmo();
    };
    const ritmo = () => { // sul computer (tanti reel visibili) passa al successivo ogni 6,5 s
      clearTimeout(timer);
      const c = candidati();
      if (!attivo || sopra || c.length < 3) return;
      timer = setTimeout(() => { const k = c.indexOf(attivo); metti(c[(k + 1) % c.length]); }, 6500);
    };
    const scegli = () => {
      if (RIDOTTO) return;
      const c = candidati();
      if (!inVista || D.hidden || !c.length) { clearTimeout(timer); if (attivo) ferma(attivo); attivo = null; return; }
      if (sopra && c.includes(sopra)) return metti(sopra);
      if (attivo && c.includes(attivo)) return metti(attivo);
      metti(c.length >= 3 ? c[0] : piuCentrale(c));
    };
    const io = new IntersectionObserver(es => { es.forEach(e => vis.set(e.target, e.intersectionRatio)); scegli(); }, { threshold: [0, 0.6, 1] });
    voci.forEach(li => io.observe(li));
    new IntersectionObserver(([e]) => { inVista = e.isIntersecting; scegli(); }, { threshold: 0.2 }).observe(lista);
    D.addEventListener('visibilitychange', scegli);
    if (matchMedia('(hover: hover)').matches) voci.forEach(li => {
      li.addEventListener('pointerenter', () => { sopra = li; scegli(); });
      li.addEventListener('pointerleave', () => { sopra = null; ritmo(); });
    });
    // tocco: avvia o ferma (con "riduci movimento" è l'unico modo per farli partire)
    voci.forEach(li => {
      const box = $('.reel__box', li);
      const tocca = () => { if (attivo === li && !vid(li).paused) { ferma(li); attivo = null; clearTimeout(timer); } else metti(li); };
      box.addEventListener('click', tocca);
      box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocca(); } });
    });
  }

  /* =====================================================================
     10. ANIMAZIONI ALLO SCORRIMENTO
     ===================================================================== */
  function scorrimento() {
    if (!ANIM) return;
    const una = (trigger, fn, start = 'top 86%') => ScrollTrigger.create({ trigger, start, once: true, onEnter: fn });

    // testi che salgono e compaiono
    $$('[data-rivela]').forEach(el => gsap.fromTo(el, { opacity: 0, y: 26 }, {
      opacity: 1, y: 0, duration: 1, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    }));

    // titoli riga per riga (divisi quando i font sono pronti; ridivisi se cambia la larghezza prima di comparire)
    const titoli = $$('[data-righe]').map(el => ({ el, split: null, visto: false }));
    const dividi = t => {
      t.split?.revert();
      t.split = SplitText ? new SplitText(t.el, { type: 'lines', mask: 'lines' }) : null;
      gsap.set(t.split ? t.split.lines : t.el, t.split ? { yPercent: 106 } : { opacity: 0, y: 24 });
    };
    const mostra = t => {
      t.visto = true;
      if (!t.split) return gsap.to(t.el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' });
      gsap.to(t.split.lines, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: 'power4.out', onComplete: () => { t.split.revert(); t.split = null; } });
    };
    (D.fonts?.ready || Promise.resolve()).then(() => {
      titoli.forEach(t => { dividi(t); una(t.el, () => mostra(t), 'top 88%'); });
      allaLarghezza.push(() => titoli.forEach(t => { if (!t.visto) dividi(t); }));
      ScrollTrigger.refresh();
    });

    // titolo dell'aperitivo: le righe scritte in config salgono una alla volta
    const righeApe = $$('#aperitivi-t .riga');
    if (righeApe.length) {
      gsap.set(righeApe, { yPercent: 108 });
      una('#aperitivi-t', () => gsap.to(righeApe, { yPercent: 0, duration: 1.2, stagger: 0.16, ease: 'power4.out' }), 'top 84%');
    }

    // foto grandi: tendina che scende + ritorno di scala
    $$('[data-tenda]').forEach(el => {
      const im = $('img', el);
      gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)' });
      una(el, () => gsap.timeline()
        .to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'power4.inOut' })
        .fromTo(im, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: 'power3.out', clearProps: 'transform' }, 0.1), 'top 82%');
    });

    // parallasse leggera (massimo 8%)
    $$('[data-para]').forEach(el => gsap.fromTo(el, { yPercent: -4 }, {
      yPercent: 4, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    }));

    // colazione: foto che entrano sfalsate
    const mos = $('.mosaico');
    if (mos) {
      const foto = $$('.mosaico__foto', mos), im = $$('.mosaico__foto img', mos), dida = $$('figcaption', mos);
      gsap.set(foto, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(dida, { opacity: 0 });
      una(mos, () => gsap.timeline()
        .to(foto, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, stagger: 0.14, ease: 'power4.inOut' })
        .fromTo(im, { scale: 1.16 }, { scale: 1, duration: 1.5, stagger: 0.14, ease: 'power3.out', clearProps: 'transform' }, 0.05)
        .to(dida, { opacity: 1, duration: 0.8, stagger: 0.14, ease: 'power2.out' }, 0.6), 'top 84%');
    }

    // piatti del pranzo: salgono uno dopo l'altro (anche quelli che arrivano dopo dal pannello)
    const pp = $('.pranzo__piatti');
    if (pp) {
      gsap.set($$('.pr-anima', pp), { opacity: 0, y: 40 });
      una(pp, () => { PR.visti = true; gsap.to($$('.pr-anima', pp), { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }); }, 'top 88%');
    }

    // reel e recensioni: salgono uno dopo l'altro
    [['.reel__i', '.reel'], ['.rec__lista > li', '.rec__lista']].forEach(([voci, box]) => {
      const v = $$(voci), b = $(box);
      if (!v.length || !b) return;
      gsap.set(v, { opacity: 0, y: 40 });
      una(b, () => gsap.to(v, { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' }), 'top 88%');
    });
  }

  /* =====================================================================
     11. PAUSA PRANZO
     Piatti di riserva da config.js; quando la sezione sta per comparire
     legge (solo lettura, senza login, senza cookie) i piatti disponibili e
     le impostazioni dal pannello del menù (Firestore, API REST).
     Gruppi dal pannello (lunchGroups: nome e ordine; vuota = Primi, Secondi, Contorni).
     Prenotazione online: si toccano i piatti, offerta, barra in basso, riepilogo e
     messaggio WhatsApp. Il sito non salva niente.
     ===================================================================== */
  const TP = T.pranzo || {};
  const tp = (k, d) => (TP[k] != null && TP[k] !== '' ? TP[k] : d);
  const PO = S.pranzoOnline || {};
  const FS_DOC = `projects/${PO.progetto || 'zanzibar-torredepasseri'}/databases/(default)/documents`;
  const FS = `https://firestore.googleapis.com/v1/${FS_DOC}`;
  // gruppi predefiniti: [id nel database, chiave dei piatti di riserva e del titolo in config.js]
  const GRUPPI = [['primo', 'primi', 'Primi'], ['secondo', 'secondi', 'Secondi'], ['contorno', 'contorni', 'Contorni']];
  const predefiniti = () => GRUPPI.map(([id, k, nome], i) => ({ id, nome: tp(k, nome), ordine: i + 1 }));
  const HHMM = /^([01]?\d|2[0-3]):[0-5]\d$/;
  const euro = n => `€ ${(Math.round(n * 100) / 100).toFixed(2).replace('.', ',')}`;
  const numero = v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
  const hhmm = t => `${due(Math.floor(t / 60))}:${due(t % 60)}`;

  // stato della sezione
  const PR = {
    fonte: 'config', gruppi: [], imp: null, stato: 'no', tardi: false,   // gruppi: [{ id, nome, piatti: [...] }] nell'ordine giusto
    carrello: new Map(), lb: [], visti: false, foto: new Map(),
  };

  /* ---------- Firestore (valori "incartati" → valori normali) ---------- */
  function plain(v) {
    if (!v) return undefined;
    if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return v.doubleValue;
    if ('booleanValue' in v) return v.booleanValue;
    if ('nullValue' in v) return null;
    if ('timestampValue' in v) return new Date(v.timestampValue);
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(plain);
    if ('mapValue' in v) return campi(v.mapValue.fields);
    return undefined;
  }
  function campi(f) { const o = {}; for (const k in f || {}) o[k] = plain(f[k]); return o; }
  async function chiedi(azione, corpo, segnale) {
    const r = await fetch(FS + azione, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo),
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: segnale,
    });
    if (!r.ok) throw new Error(`Firestore ${r.status}`);
    return r.json();
  }
  // batchGet: un documento che non esiste torna come "missing" (nessun errore 404 in console)
  const documenti = (nomi, segnale) => chiedi(':batchGet', { documents: nomi.map(n => `${FS_DOC}/${n}`) }, segnale)
    .then(righe => righe.filter(r => r.found).map(r => ({ id: r.found.name.split('/').pop(), ...campi(r.found.fields) })));
  const datoFoto = d => (typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(d) ? d : null);

  // Gruppi: documenti di lunchGroups nel loro ordine; vuota (o non leggibile) = i tre predefiniti.
  // Primi e Secondi ci sono sempre (servono all'offerta).
  async function leggiGruppi(segnale) {
    try {
      const r = await fetch(`${FS}/lunchGroups?pageSize=100`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: segnale });
      if (!r.ok) throw new Error(`Firestore ${r.status}`);
      const docs = ((await r.json()).documents || []).map(d => ({ id: d.name.split('/').pop(), ...campi(d.fields) }))
        .filter(g => typeof g.name === 'string' && g.name.trim())
        .map(g => ({ id: g.id, nome: g.name.trim().slice(0, 40), ordine: Number.isFinite(g.order) ? g.order : 9999 }));
      if (!docs.length) return predefiniti();
      predefiniti().slice(0, 2).forEach(p => { if (!docs.some(g => g.id === p.id)) docs.push(p); });
      return docs.sort((a, b) => (a.ordine - b.ordine) || a.nome.localeCompare(b.nome, 'it'));
    } catch (e) {
      if (segnale?.aborted) throw e;
      return predefiniti();
    }
  }

  async function leggiPannello() {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), +PO.attesa || 6000);
    try {
      const [righe, imp] = await Promise.all([
        chiedi(':runQuery', { structuredQuery: {
          from: [{ collectionId: 'lunchDishes' }],
          where: { fieldFilter: { field: { fieldPath: 'available' }, op: 'EQUAL', value: { booleanValue: true } } },
        } }, ctrl.signal),
        documenti(['lunchSettings/main'], ctrl.signal),
      ]);
      const piatti = righe.filter(r => r.document).map(r => ({ id: r.document.name.split('/').pop(), ...campi(r.document.fields) }))
        .filter(p => p.available === true && typeof p.name === 'string' && p.name.trim() && typeof p.group === 'string' && p.group)
        .map(p => ({
          id: p.id, nome: p.name.trim(), gruppo: p.group, prezzo: numero(p.price),
          ordine: Number.isFinite(p.order) ? p.order : 9999, pannello: p.hasPhoto === true,
          sito: /^[a-z0-9-]+$/.test(p.siteImage || '') ? p.siteImage : '',
        }));
      if (!piatti.length) return null; // nessun piatto disponibile: resta la riserva
      // poi, insieme: i gruppi e le foto piccole del pannello (una sola richiesta per tutte)
      const conFoto = piatti.filter(p => p.pannello);
      const [elenco] = await Promise.all([
        leggiGruppi(ctrl.signal),
        conFoto.length ? documenti(conFoto.map(p => `lunchThumbs/${p.id}`), ctrl.signal)
          .then(t => { const m = new Map(t.map(d => [d.id, datoFoto(d.data)])); conFoto.forEach(p => { p.mini = m.get(p.id) || null; }); })
          .catch(() => { /* senza foto piccole: foto del sito o icona */ }) : null,
      ]);
      const s = imp[0] || {};
      const ordina = (a, b) => (a.ordine - b.ordine) || a.nome.localeCompare(b.nome, 'it');
      // un gruppo senza piatti disponibili non compare
      const gruppi = elenco.map(g => ({ ...g, piatti: piatti.filter(p => p.gruppo === g.id).sort(ordina) })).filter(g => g.piatti.length);
      if (!gruppi.length) return null;
      return {
        gruppi,
        imp: {
          offerActive: s.offerActive === true,
          offerPrice: numero(s.offerPrice),
          ordersActive: s.ordersActive !== false, // campo mancante = prenotazioni attive
          ordersFrom: typeof s.ordersFrom === 'string' ? s.ordersFrom.trim() : '',
          ordersTo: typeof s.ordersTo === 'string' ? s.ordersTo.trim() : '',
          ordersDays: Array.isArray(s.ordersDays) ? s.ordersDays.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : [0, 1, 2, 3, 4, 5, 6],
        },
      };
    } finally { clearTimeout(timer); }
  }

  /* ---------- Orari delle prenotazioni (ora italiana) ----------
     "dalle"/"alle" del pannello (compresi) se ci sono, altrimenti l'apertura del bar di oggi
     (config.js → orari), mai oltre le 23:45. Ogni 15 minuti, almeno 30 minuti dopo adesso. */
  function orariOrdine() {
    const i = PR.imp;
    if (!i) return [];
    const { g, min } = oraRoma();
    const ULTIMO = 23 * 60 + 45;
    const tratti = HHMM.test(i.ordersFrom) && HHMM.test(i.ordersTo) && minuti(i.ordersTo) >= minuti(i.ordersFrom)
      ? [[minuti(i.ordersFrom), minuti(i.ordersTo)]]
      // fascia del bar: l'ultimo quarto d'ora prima della chiusura; se chiude dopo mezzanotte, le 23:45
      : fasce(g).map(([a, c]) => { const da = minuti(a), ch = minuti(c); return [da, ch > da ? ch - 15 : ULTIMO]; });
    const primo = min + new Date().getSeconds() / 60 + (+PO.anticipoMinuti || 30);
    const out = new Set();
    tratti.forEach(([da, a]) => {
      for (let t = Math.ceil(Math.max(da, primo) / 15) * 15; t <= Math.min(a, ULTIMO); t += 15) out.add(t);
    });
    return [...out].sort((x, y) => x - y).map(hhmm);
  }
  // 'no' = piatti di riserva; 'sospese' = spente nel pannello o oggi escluso; 'aperti' = piatti toccabili
  function statoOrdini() {
    const i = PR.imp;
    if (PR.fonte !== 'pannello' || !i) return 'no';
    if (!i.ordersActive || !i.ordersDays.includes(oraRoma().g)) return 'sospese';
    return 'aperti';
  }
  // prenotazioni aperte ma per oggi non resta nessun orario
  const tardiOggi = () => PR.stato === 'aperti' && !orariOrdine().length;
  const offertaVisibile = () => PR.fonte === 'pannello' && PR.imp?.offerActive && PR.imp.offerPrice != null;

  /* ---------- Carrello ---------- */
  const voci = () => [...PR.carrello.entries()].filter(([, v]) => v.qta > 0);
  const quantiPiatti = () => voci().reduce((n, [, v]) => n + v.qta * v.piatti, 0);
  const totale = () => { const v = voci(); return v.length && v.every(([, x]) => x.prezzo != null) ? v.reduce((t, [, x]) => t + x.prezzo * x.qta, 0) : null; };
  const piattiDi = id => PR.gruppi.find(g => g.id === id)?.piatti || [];
  const trovaPiatto = id => PR.gruppi.flatMap(g => g.piatti).find(p => p.id === id);
  function cambia(k, d) {
    let v = PR.carrello.get(k);
    if (!v && k.startsWith('p:')) {
      const p = trovaPiatto(k.slice(2));
      if (!p) return;
      v = { nome: p.nome, prezzo: p.prezzo, qta: 0, piatti: 1 };
      PR.carrello.set(k, v);
    }
    if (!v) return;
    v.qta = Math.max(0, Math.min(20, v.qta + d));
    if (!v.qta) PR.carrello.delete(k);
    aggiornaCarrello();
  }
  const testoPiatti = n => (n === 1 ? '1 piatto' : `${n} piatti`);
  const testoPersone = n => (n === 1 ? '1 persona' : `${n} persone`);

  /* ---------- Disegno della sezione ---------- */
  const qta = (k, nome, n) => `<span class="qta" role="group" aria-label="Quantità: ${esc(nome)}">
      <button class="qta__b" type="button" data-k="${esc(k)}" data-d="-1" aria-label="Togli uno: ${esc(nome)}"${n ? '' : ' disabled'}>${ICONA.meno}</button>
      <span class="qta__n" data-n="${esc(k)}" aria-live="polite">${n}</span>
      <button class="qta__b qta__b--piu" type="button" data-k="${esc(k)}" data-d="1" aria-label="Aggiungi uno: ${esc(nome)}">${ICONA.piu}</button></span>`;

  function rigaPiatto(p, ordina) {
    const k = `p:${p.id}`, n = PR.carrello.get(k)?.qta || 0;
    let foto = `<span class="piatti__foto piatti__foto--vuota">${ICONA.piatto}</span>`;
    if (p.mini || p.sito) {
      const im = p.mini
        ? `<img src="${esc(p.mini)}" width="240" height="240" alt="" loading="lazy" decoding="async" draggable="false">`
        : img([p.sito, 1280, 1280, ''], { sizes: '(min-width: 1024px) 104px, 88px', pref: 640 });
      PR.lb.push(p);
      foto = `<button class="piatti__foto" type="button" data-pr-lb="${PR.lb.length - 1}" aria-label="Apri la foto: ${esc(p.alt || p.nome)}">${im}<span class="piatti__lente" aria-hidden="true">${ICONA.lente}</span></button>`;
    }
    const prezzo = p.prezzo != null ? `<span class="piatti__prezzo">${euro(p.prezzo)}</span>` : '';
    if (!ordina) return `<li class="piatti__i pr-anima" data-riga="${esc(k)}">${foto}
      <span class="piatti__nome">${esc(p.nome)}</span>${prezzo}</li>`;
    return `<li class="piatti__i pr-anima piatti__i--ordina${n ? ' is-scelto' : ''}" data-riga="${esc(k)}">${foto}
      <button class="piatti__scegli" type="button" data-scegli="${esc(k)}" aria-pressed="${n ? 'true' : 'false'}">
        <span class="piatti__nome">${esc(p.nome)}</span>${prezzo}<span class="piatti__spunta" aria-hidden="true">${ICONA.piu}${ICONA.spunta}</span></button>
      ${qta(k, p.nome, n || 1)}</li>`;
  }

  function disegnaPranzo() {
    const sez = $('#pranzo');
    if (!sez) return;
    PR.stato = statoOrdini();
    PR.tardi = tardiOggi();
    PR.lb = [];
    const ordina = PR.stato === 'aperti';
    $$('.piatti__col', sez).forEach(c => c.remove());
    const nf0 = $('[data-foto-nota]', sez);
    if (nf0) nf0.insertAdjacentHTML('beforebegin', PR.gruppi.filter(g => g.piatti.length).map(g => `
      <div class="piatti__col" data-gruppo="${esc(g.id)}">
        <h3 class="piatti__t">${esc(g.nome)}</h3>
        <ul class="piatti">${g.piatti.map(p => rigaPiatto(p, ordina)).join('')}</ul>
      </div>`).join(''));
    // pulsante in alto: "Scegli i piatti" con la prenotazione aperta, altrimenti WhatsApp come sempre
    const az = $('[data-link="wa-pranzo"]', sez);
    if (az) {
      if (!az._wa) az._wa = az.innerHTML;
      if (ordina) {
        az.innerHTML = `${ICONA.giu}<span>${esc(tp('scegliPiatti', 'Scegli i piatti'))}</span>`;
        az.href = '#pranzo-piatti'; az.removeAttribute('target'); az.removeAttribute('rel');
      } else {
        az.innerHTML = az._wa;
        az.href = linkWa(S.whatsapp?.pranzo); az.target = '_blank'; az.rel = 'noopener';
      }
    }
    // nota "Foto indicative" solo se si vedono foto del sito
    const nf = $('[data-foto-nota]', sez);
    if (nf) nf.hidden = !PR.lb.some(p => !p.mini) || !tp('fotoNota', '');
    const nota = $('[data-pranzo-nota]', sez);
    if (nota) nota.textContent = PR.fonte === 'pannello' ? tp('notaPannello', '') : tp('nota', '');
    // riga degli ordini e offerta, sopra l'elenco
    const ex = $('[data-pranzo-extra]', sez);
    if (ex) {
      let h = '';
      const wa = `<a class="pranzo__wa" href="${esc(linkWa(S.whatsapp?.pranzo))}" target="_blank" rel="noopener">Apri WhatsApp</a>`;
      if (PR.stato === 'aperti') h += PR.tardi
        ? `<p class="pranzo__riga pranzo__riga--chiusi"><span>${esc(tp('ordiniTardi', 'Per oggi è tardi per prenotare online: scrivici su WhatsApp.'))}</span> ${wa}</p>`
        : `<p class="pranzo__riga">${esc(tp('ordiniAperti', 'Tocca i piatti che vuoi, poi scegli orario e numero di persone. Prenota almeno 30 minuti prima.'))}</p>`;
      if (PR.stato === 'sospese') h += `<p class="pranzo__riga pranzo__riga--chiusi"><span>${esc(tp('ordiniSospese', 'Oggi le prenotazioni online non sono attive: scrivici su WhatsApp.'))}</span> ${wa}</p>`;
      if (offertaVisibile()) {
        const scegli = ordina && piattiDi('primo').length && piattiDi('secondo').length;
        const opz = (l, v) => `<option value="">${v}</option>` + l.map(p => `<option value="${esc(p.id)}">${esc(p.nome)}</option>`).join('');
        h += `<div class="offerta">
          <div class="offerta__testa">
            <p class="offerta__t">${esc(tp('offerta', 'Menù pranzo: primo + secondo + caffè'))}</p>
            <p class="offerta__prezzo">${euro(PR.imp.offerPrice)}</p>
            ${scegli ? `<button class="btn btn--linea btn--piccolo offerta__apri" type="button" aria-expanded="false" aria-controls="offerta-scelta" data-offerta-apri>${esc(tp('offertaBottone', 'Scegli'))}</button>` : ''}
          </div>
          ${scegli ? `<div class="offerta__scelta" id="offerta-scelta" hidden>
            <div class="campo"><label for="off-primo">Primo</label><select id="off-primo">${opz(piattiDi('primo'), 'Scegli il primo')}</select></div>
            <div class="campo"><label for="off-secondo">Secondo</label><select id="off-secondo">${opz(piattiDi('secondo'), 'Scegli il secondo')}</select></div>
            <div class="offerta__fine">
              <button class="btn btn--rosso" type="button" data-offerta-aggiungi>${esc(tp('offertaAggiungi', "Aggiungi all'ordine"))}</button>
              <p class="offerta__msg" aria-live="polite"></p>
            </div>
          </div>` : ''}
        </div>`;
      }
      ex.innerHTML = h;
      ex.hidden = !h;
      ex.classList.add('pr-anima');
    }
    aggiornaCarrello();
  }

  // dopo un nuovo disegno: animazione dei piatti nuovi e ricalcolo delle posizioni
  function dopoDisegno() {
    if (!ANIM) return;
    const v = $$('.pranzo__piatti .pr-anima:not([hidden])');
    if (!PR.visti) gsap.set(v, { opacity: 0, y: 40 });
    else gsap.fromTo(v, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.04, ease: 'power3.out', clearProps: 'transform' });
    ScrollTrigger.refresh();
  }

  /* ---------- Barra della prenotazione (figlia diretta del body) ---------- */
  let barra = null, timerBarra = 0;
  function creaBarra() {
    barra = D.createElement('div');
    barra.className = 'obar'; barra.hidden = true;
    barra.innerHTML = `<div class="obar__in wrap"><button class="obar__btn" type="button" data-obar-apri aria-haspopup="dialog">
      <span class="obar__n" data-obar-n aria-hidden="true">0</span><span class="obar__eti">${esc(tp('barra', 'Vedi la tua prenotazione'))}</span><span class="obar__tot" data-obar-tot aria-hidden="true"></span></button></div>`;
    B.append(barra);
    $('[data-obar-apri]', barra).addEventListener('click', apriRiepilogo);
  }
  function aggiornaCarrello() {
    const sez = $('#pranzo');
    // numeri e pulsanti nell'elenco e nel foglio
    $$('[data-n]').forEach(el => { el.textContent = PR.carrello.get(el.dataset.n)?.qta || 0; });
    $$('.qta__b[data-d="-1"]').forEach(b => { b.disabled = !(PR.carrello.get(b.dataset.k)?.qta); });
    if (sez) $$('[data-riga]', sez).forEach(li => {
      const scelto = !!PR.carrello.get(li.dataset.riga)?.qta;
      li.classList.toggle('is-scelto', scelto);
      $('[data-scegli]', li)?.setAttribute('aria-pressed', String(scelto));
    });
    const n = quantiPiatti(), su = n > 0 && PR.stato === 'aperti';
    if (su || barra) {
      if (!barra) creaBarra();
      const tot = totale(), bn = $('[data-obar-n]', barra), prima = bn.textContent;
      bn.textContent = n;
      $('[data-obar-tot]', barra).textContent = tot != null ? euro(tot) : '';
      $('[data-obar-apri]', barra).setAttribute('aria-label', `${tp('barra', 'Vedi la tua prenotazione')}: ${testoPiatti(n)}${tot != null ? `, ${euro(tot)}` : ''}`);
      // il numero "salta" quando cambia (solo con il movimento attivo)
      if (!RIDOTTO && !barra.hidden && prima !== String(n)) { bn.classList.remove('is-salto'); void bn.offsetWidth; bn.classList.add('is-salto'); }
      clearTimeout(timerBarra);
      if (su && barra.hidden) { barra.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => barra.classList.add('is-su'))); }
      else if (!su && !barra.hidden) { barra.classList.remove('is-su'); timerBarra = setTimeout(() => { barra.hidden = true; }, RIDOTTO ? 0 : 520); }
      H.classList.toggle('ha-ordine', su);
    }
    if (RO.el && !RO.el.hidden) disegnaRiepilogo();
  }

  /* ---------- Foglio della prenotazione: una sola schermata ----------
     dal basso sul telefono (si chiude anche trascinandolo giù), al centro dal tablet in su */
  const RO = { el: null, ritorno: null, persone: 1, ora: '', tutti: false, orari: null };
  const PRIMI_ORARI = 12; // poi "Altri orari"
  const pulito = s => String(s || '').replace(/\s+/g, ' ').trim();
  function creaRiepilogo() {
    const el = D.createElement('div');
    el.className = 'ordine'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ordine-t');
    el.innerHTML = `<div class="ordine__pannello" tabindex="-1">
      <div class="ordine__testa"><span class="ordine__maniglia" aria-hidden="true"></span>
        <h2 class="ordine__titolo" id="ordine-t">${esc(tp('riepilogo', 'Riepilogo della prenotazione'))}</h2>
        <button class="ordine__chiudi" type="button" aria-label="Chiudi">${ICONA.x}</button></div>
      <div class="scontrino">
        <ul class="scontrino__righe" data-ro-lista></ul>
        <p class="ordine__vuoto" data-ro-vuoto hidden>Non hai ancora scelto nessun piatto.</p>
        <p class="scontrino__tot" data-ro-totale hidden><span>Totale</span><strong></strong></p>
      </div>
      <form class="ordine__form" data-ro-form novalidate>
        <fieldset class="ro-blocco" data-ro-orari>
          <legend class="ro-t">${esc(tp('domandaOra', 'A che ora passi?'))}</legend>
          <div class="pastiglie" data-ro-pastiglie></div>
          <button class="ro-altri" type="button" data-ro-altri hidden></button>
        </fieldset>
        <div class="ro-tardi" data-ro-tardi hidden>
          <p>${esc(tp('ordiniTardi', 'Per oggi è tardi per prenotare online: scrivici su WhatsApp.'))}</p>
          <a class="btn btn--rosso btn--blocco" href="${esc(linkWa(S.whatsapp?.pranzo))}" target="_blank" rel="noopener">Scrivici su WhatsApp</a>
        </div>
        <div class="ro-resto" data-ro-resto>
          <div class="ro-blocco ro-persone">
            <p class="ro-t" id="ro-persone-t">${esc(tp('domandaPersone', 'Quante persone?'))}</p>
            <span class="qta" role="group" aria-labelledby="ro-persone-t">
              <button class="qta__b" type="button" data-pers="-1" aria-label="Una persona in meno">${ICONA.meno}</button>
              <output class="qta__n" id="ro-persone" aria-live="polite">1</output>
              <button class="qta__b qta__b--piu" type="button" data-pers="1" aria-label="Una persona in più">${ICONA.piu}</button></span>
          </div>
          <div class="ordine__campi">
            <div class="campo"><label for="ro-nome">Nome</label><input id="ro-nome" name="nome" type="text" autocomplete="given-name" autocapitalize="words" maxlength="40" required aria-describedby="ro-stato"></div>
            <div class="campo"><label for="ro-cognome">Cognome</label><input id="ro-cognome" name="cognome" type="text" autocomplete="family-name" autocapitalize="words" maxlength="40" required aria-describedby="ro-stato"></div>
          </div>
          <p class="ordine__privacy">${esc(tp('privacyOrdine', 'I tuoi dati non vengono salvati dal sito: servono solo a scrivere il messaggio WhatsApp.'))} <a href="privacy.html">Privacy</a></p>
          <button class="btn btn--rosso btn--blocco ordine__invia" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 19.8l1.1-3.9A8.3 8.3 0 1 1 8.4 19l-4.2.8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>${esc(tp('invia', 'Invia la prenotazione su WhatsApp'))}</button>
          <p class="ordine__stato" id="ro-stato" data-ro-stato aria-live="polite"></p>
        </div>
      </form>
    </div>`;
    B.append(el);
    RO.el = el;
    const pan = $('.ordine__pannello', el);
    $('.ordine__chiudi', el).addEventListener('click', chiudiRiepilogo);
    el.addEventListener('click', e => {
      if (e.target === el) return chiudiRiepilogo();
      const p = e.target.closest('[data-pers]');
      if (p) {
        RO.persone = Math.max(1, Math.min(20, RO.persone + +p.dataset.pers));
        aggiornaPersone();
        if (p.disabled) $(`[data-pers="${-p.dataset.pers}"]`, el).focus();
        return;
      }
      if (e.target.closest('[data-ro-altri]')) {
        RO.tutti = true;
        aggiornaOrariRiepilogo();
        $$('input[name="ora"]', el)[PRIMI_ORARI]?.focus({ preventScroll: true });
        return;
      }
      const b = e.target.closest('.qta__b[data-k]');
      if (!b) return;
      const k = b.dataset.k, d = +b.dataset.d;
      cambia(k, d);
      // se la riga sparisce, il focus resta dentro il foglio
      if (!D.activeElement || !el.contains(D.activeElement) || D.activeElement.disabled) {
        const stesso = $(`.qta__b[data-k="${CSS.escape(k)}"][data-d="${d}"]`, el);
        (stesso && !stesso.disabled ? stesso : $('.scontrino .qta__b--piu', el) || $('.ordine__chiudi', el)).focus();
      }
    });
    el.addEventListener('change', e => {
      if (e.target.name !== 'ora') return;
      RO.ora = e.target.value;
      $$('.pastiglia', el).forEach(l => l.classList.toggle('is-on', l.firstElementChild.checked));
      $('[data-ro-orari]', el).classList.remove('is-errore');
      ricontrolla();
    });
    $$('input[type="text"]', el).forEach(c => c.addEventListener('input', () => { if (pulito(c.value)) c.setAttribute('aria-invalid', 'false'); ricontrolla(); }));
    $('[data-ro-form]', el).addEventListener('submit', invia);
    D.addEventListener('keydown', e => {
      if (el.hidden || lbAperta) return;
      if (e.key === 'Escape') { e.preventDefault(); chiudiRiepilogo(); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button, a[href], input, select', el).filter(x => !x.disabled && x.offsetParent !== null && !(x.type === 'radio' && !x.checked && $('input[name="ora"]:checked', el)));
      if (!f.length) return;
      const i = f.indexOf(D.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    });
    // trascinato verso il basso (solo telefono, solo dall'inizio del foglio): si chiude
    let y0 = null, dy = 0, t0 = 0;
    pan.addEventListener('touchstart', e => {
      y0 = null;
      if (innerWidth >= 768 || e.touches.length !== 1 || pan.scrollTop > 0) return;
      y0 = e.touches[0].clientY; dy = 0; t0 = performance.now();
    }, { passive: true });
    pan.addEventListener('touchmove', e => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy < 0 || pan.scrollTop > 0) { y0 = null; dy = 0; pan.style.transition = ''; pan.style.transform = ''; return; }
      pan.style.transition = 'none';
      pan.style.transform = `translate3d(0, ${dy}px, 0)`;
    }, { passive: true });
    const lascia = () => {
      if (y0 == null) return;
      const veloce = dy / Math.max(1, performance.now() - t0) > 0.6;
      y0 = null; pan.style.transition = ''; pan.style.transform = '';
      if (dy > 110 || (dy > 40 && veloce)) chiudiRiepilogo();
      dy = 0;
    };
    pan.addEventListener('touchend', lascia);
    pan.addEventListener('touchcancel', lascia);
  }
  function aggiornaPersone() {
    $('#ro-persone', RO.el).textContent = RO.persone;
    $('[data-pers="-1"]', RO.el).disabled = RO.persone <= 1;
    $('[data-pers="1"]', RO.el).disabled = RO.persone >= 20;
  }
  // orari a pastiglie: i primi 12, poi "Altri orari"; senza orari, il messaggio con WhatsApp
  function aggiornaOrariRiepilogo() {
    const el = RO.el, lista = orariOrdine();
    if (RO.ora && !lista.includes(RO.ora)) RO.ora = '';
    const tutti = RO.tutti || lista.length <= PRIMI_ORARI + 4 || lista.indexOf(RO.ora) >= PRIMI_ORARI;
    const chiave = `${lista.join()}|${tutti}`;
    const box = $('[data-ro-pastiglie]', el), tardi = !lista.length;
    const dentro = $('[data-ro-form]', el).contains(D.activeElement);
    if (chiave !== RO.orari) {
      const fuoco = box.contains(D.activeElement);
      RO.orari = chiave;
      const vis = tutti ? lista : lista.slice(0, PRIMI_ORARI);
      box.innerHTML = vis.map(o => `<label class="pastiglia${o === RO.ora ? ' is-on' : ''}"><input type="radio" name="ora" value="${o}"${o === RO.ora ? ' checked' : ''}><span>${ora(o)}</span></label>`).join('');
      const altri = $('[data-ro-altri]', el);
      altri.hidden = tutti;
      altri.textContent = `Altri orari (${lista.length - vis.length})`;
      if (fuoco && !tardi) ($('input[name="ora"]:checked', el) || $('input[name="ora"]', el)).focus({ preventScroll: true });
    }
    $('[data-ro-orari]', el).hidden = tardi;
    $('[data-ro-resto]', el).hidden = tardi;
    $('[data-ro-tardi]', el).hidden = !tardi;
    // se il cliente era nel modulo che sparisce, il focus passa al pulsante WhatsApp
    if (tardi && dentro && !$('[data-ro-tardi]', el).contains(D.activeElement)) $('[data-ro-tardi] a', el).focus({ preventScroll: true });
    return lista;
  }
  function disegnaRiepilogo() {
    const el = RO.el, v = voci();
    $('[data-ro-lista]', el).innerHTML = v.map(([k, x]) => `<li class="ordine__i">
      <span class="ordine__nome"><span class="ordine__x">${x.qta}×</span> ${esc(x.nome)}</span>
      <span class="ordine__prezzo">${x.prezzo != null ? euro(x.prezzo * x.qta) : ''}</span>
      ${qta(k, x.nome, x.qta)}</li>`).join('');
    $('[data-ro-vuoto]', el).hidden = v.length > 0;
    const tot = totale(), t = $('[data-ro-totale]', el);
    t.hidden = tot == null;
    if (tot != null) $('strong', t).textContent = euro(tot);
    ricontrolla();
  }
  // cosa manca per inviare: "Scegli un orario e scrivi il nome."
  function mancano() {
    const el = RO.el;
    const m = { piatti: !voci().length, ora: !$('input[name="ora"]:checked', el), nome: !pulito($('#ro-nome', el).value), cognome: !pulito($('#ro-cognome', el).value) };
    const parti = [];
    if (m.piatti) parti.push('scegli almeno un piatto');
    if (m.ora) parti.push('scegli un orario');
    if (m.nome && m.cognome) parti.push('scrivi nome e cognome');
    else if (m.nome) parti.push('scrivi il nome');
    else if (m.cognome) parti.push('scrivi il cognome');
    const t = parti.join(', ').replace(/, ([^,]*)$/, ' e $1');
    return { m, testo: t ? `${t[0].toUpperCase()}${t.slice(1)}.` : '' };
  }
  // dopo un errore, la riga sotto il pulsante si aggiorna mentre il cliente completa
  function ricontrolla() {
    const s = $('[data-ro-stato]', RO.el);
    if (s.classList.contains('is-errore')) { const { testo } = mancano(); s.textContent = testo; s.classList.toggle('is-errore', !!testo); }
    else if (s.textContent) s.textContent = '';
  }
  function apriRiepilogo(e) {
    if (!RO.el) creaRiepilogo();
    RO.ritorno = e?.currentTarget || D.activeElement;
    const s = $('[data-ro-stato]', RO.el);
    s.textContent = ''; s.classList.remove('is-errore');
    aggiornaPersone();
    aggiornaOrariRiepilogo();
    disegnaRiepilogo();
    RO.el.hidden = false;
    H.classList.add('blocca', 'ordine-aperto');
    $('.ordine__pannello', RO.el).scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => RO.el.classList.add('is-aperto')));
    $('.ordine__chiudi', RO.el).focus({ preventScroll: true });
  }
  function chiudiRiepilogo() {
    if (!RO.el || RO.el.hidden) return;
    RO.el.classList.remove('is-aperto');
    H.classList.remove('blocca', 'ordine-aperto');
    setTimeout(() => { if (!RO.el.classList.contains('is-aperto')) RO.el.hidden = true; }, RIDOTTO ? 0 : 420);
    const r = RO.ritorno && RO.ritorno.isConnected && RO.ritorno.offsetParent !== null ? RO.ritorno : $('#pranzo [data-scegli]') || $('#pranzo');
    r?.focus?.({ preventScroll: true });
  }
  function messaggio(nome, cognome, orario, persone) {
    // "Oggi alle 13:15", ma "Oggi all'11:30" (come negli orari del sito)
    const righe = [
      String(S.whatsapp?.ordine || 'Ciao! Nuova prenotazione del pranzo dal sito.'),
      `Nome: ${nome} ${cognome}`,
      `Oggi ${alle(orario)} · ${testoPersone(persone)}`,
    ];
    voci().forEach(([, x]) => righe.push(`- ${x.qta} × ${x.nome}${x.prezzo != null ? ` (${euro(x.prezzo * x.qta)})` : ''}`));
    const tot = totale();
    if (tot != null) righe.push(`Totale: ${euro(tot)}`);
    return righe.join('\n');
  }
  function invia(e) {
    e.preventDefault();
    const el = RO.el, stato = $('[data-ro-stato]', el);
    if (!aggiornaOrariRiepilogo().length) return; // nel frattempo è diventato tardi: resta il pulsante WhatsApp
    const { m, testo } = mancano();
    const [n, c] = ['#ro-nome', '#ro-cognome'].map(x => $(x, el));
    n.setAttribute('aria-invalid', String(m.nome));
    c.setAttribute('aria-invalid', String(m.cognome));
    $('[data-ro-orari]', el).classList.toggle('is-errore', m.ora);
    stato.classList.toggle('is-errore', !!testo);
    if (testo) { stato.textContent = testo; return; }
    stato.textContent = 'Ti abbiamo aperto WhatsApp: premi Invia nella chat per mandarci la prenotazione.';
    window.open(linkWa(messaggio(pulito(n.value), pulito(c.value), RO.ora, RO.persone)), '_blank', 'noopener');
  }

  /* ---------- Offerta: un primo + un secondo + caffè ---------- */
  function aggiungiOfferta(box) {
    const p = trovaPiatto($('#off-primo', box).value), s = trovaPiatto($('#off-secondo', box).value);
    const msg = $('.offerta__msg', box);
    if (!p || !s) { msg.textContent = 'Scegli un primo e un secondo.'; return; }
    const k = `m:${p.id}|${s.id}`;
    if (!PR.carrello.has(k)) {
      const nome = String(tp('offertaVoce', 'Menù pranzo: {primo} + {secondo} + caffè')).replace('{primo}', p.nome).replace('{secondo}', s.nome);
      PR.carrello.set(k, { nome, prezzo: PR.imp.offerPrice, qta: 0, piatti: 2 });
    }
    cambia(k, 1);
    $('#off-primo', box).value = ''; $('#off-secondo', box).value = '';
    msg.textContent = `Aggiunto all'ordine: ${p.nome} + ${s.nome}.`;
  }

  /* ---------- Orari che passano: ricontrolla ogni 30 secondi ---------- */
  function aggiornaPranzo() {
    const prima = `${PR.stato}${PR.tardi}`;
    PR.stato = statoOrdini();
    if (`${PR.stato}${tardiOggi()}` !== prima) { disegnaPranzo(); dopoDisegno(); }
    if (RO.el && !RO.el.hidden) {
      if (PR.stato !== 'aperti') chiudiRiepilogo(); // sospese da un momento all'altro (es. dopo mezzanotte)
      else { aggiornaOrariRiepilogo(); disegnaRiepilogo(); }
    }
  }

  function pranzo() {
    const sez = $('#pranzo');
    if (!sez) return;
    // riserva: piatti di config.js (nessun prezzo, nessun ordine)
    PR.gruppi = predefiniti().map((g, gi) => ({ ...g, piatti: (S.pranzo?.[GRUPPI[gi][1]] || []).map(([nome, foto, alt], i) => ({ id: `c-${g.id}-${i}`, nome, prezzo: null, sito: /^[a-z0-9-]+$/.test(foto || '') ? foto : '', alt })) }));
    disegnaPranzo();

    // tocchi: foto grande, quantità, offerta
    sez.addEventListener('click', e => {
      const f = e.target.closest('[data-pr-lb]');
      if (f) {
        const lista = PR.lb.map(p => ({
          dida: p.nome,
          carica: () => {
            if (p.pannello && PR.fonte === 'pannello') {
              if (!PR.foto.has(p.id)) PR.foto.set(p.id, documenti([`lunchPhotos/${p.id}`]).then(d => datoFoto(d[0]?.data)).catch(() => null));
              return PR.foto.get(p.id).then(u => u || p.mini || (p.sito ? `assets/img/${p.sito}-1280.webp` : null));
            }
            return Promise.resolve(p.mini || `assets/img/${p.sito}-1280.webp`);
          },
        }));
        apriLightbox(lista, +f.dataset.prLb, f);
        return;
      }
      const r = e.target.closest('[data-scegli]');
      if (r) { // tocco sulla riga: entra con quantità 1, un altro tocco la toglie
        const k = r.dataset.scegli, n = PR.carrello.get(k)?.qta || 0;
        cambia(k, n ? -n : 1);
        return;
      }
      const b = e.target.closest('.qta__b');
      if (b) {
        const k = b.dataset.k;
        cambia(k, +b.dataset.d);
        // a quantità 0 il selettore sparisce: il focus torna sulla riga
        if (!PR.carrello.get(k)) $(`[data-scegli="${CSS.escape(k)}"]`, sez)?.focus({ preventScroll: true });
        return;
      }
      const apri = e.target.closest('[data-offerta-apri]');
      if (apri) {
        const sc = $('#offerta-scelta', sez), su = sc.hidden;
        sc.hidden = !su;
        apri.setAttribute('aria-expanded', String(su));
        if (ANIM) { if (su) gsap.fromTo(sc, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }); ScrollTrigger.refresh(); }
        return;
      }
      if (e.target.closest('[data-offerta-aggiungi]')) aggiungiOfferta($('.offerta', sez));
    });

    // lettura dal pannello solo quando la sezione sta per comparire
    if (!('IntersectionObserver' in window) || !window.fetch || !window.AbortController) return;
    const io = new IntersectionObserver(es => {
      if (!es.some(x => x.isIntersecting)) return;
      io.disconnect();
      leggiPannello().then(dati => {
        if (!dati) return;
        PR.fonte = 'pannello'; PR.gruppi = dati.gruppi; PR.imp = dati.imp;
        disegnaPranzo();
        dopoDisegno();
        setInterval(aggiornaPranzo, 30000); // orari che passano, giorno che cambia
      }).catch(() => { /* database lento o non raggiungibile: resta la riserva */ });
    }, { rootMargin: '600px 0px 600px 0px' });
    io.observe(sez);
  }

  /* =====================================================================
     AVVIO
     ===================================================================== */
  riempi();
  rendi();
  pranzo();
  header();
  menuTelefono();
  barraTelefono();
  hero();
  entrata();
  luce();
  mappa();
  avviaStrisce();
  reel();
  scorrimento();
  setInterval(aggiornaOrari, 60000);
})();
